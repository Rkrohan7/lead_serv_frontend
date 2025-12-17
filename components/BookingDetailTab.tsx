
import React from 'react';
import { Lead, Project, PaymentPlan, BookingDetails, PaymentRecord, DemandRecord, PaymentPlanMilestone } from '../types';
import AddPaymentModal from './modals/AddPaymentModal';
import GenerateDemandModal from './modals/GenerateDemandModal';
import UnitDocumentViewerModal from './modals/UnitDocumentViewerModal';
import { v4 as uuidv4 } from 'uuid';

interface BookingDetailTabProps {
  lead: Lead;
  project: Project | null;
  paymentPlans: PaymentPlan[];
  onStartBooking: () => void;
  onEditBooking: () => void;
  onUpdateBooking: (leadId: string, bookingDetails: BookingDetails) => void;
}

const BookingDetailTab: React.FC<BookingDetailTabProps> = ({ lead, project, paymentPlans, onStartBooking, onEditBooking, onUpdateBooking }) => {
  const [showPaymentModal, setShowPaymentModal] = React.useState(false);
  const [showDemandModal, setShowDemandModal] = React.useState(false);
  const [viewingDoc, setViewingDoc] = React.useState<{ type: 'Payment Receipt' | 'Demand Letter', data: any } | null>(null);
  
  // State for settlement allocation
  const [tempSettlement, setTempSettlement] = React.useState<Record<string, number>>({});

  React.useEffect(() => {
      if (lead.bookingDetails?.settlementMapping) {
          setTempSettlement(lead.bookingDetails.settlementMapping);
      } else {
          setTempSettlement({});
      }
  }, [lead.bookingDetails]);

  if (lead.bookingStatus !== 'Booked' || !lead.bookingDetails) {
    return (
      <div className="flex-1 p-8 flex flex-col items-center justify-center text-center h-full bg-[var(--dark-bg)]">
        <i className="fas fa-file-signature text-5xl text-[var(--text-secondary)] mb-4"></i>
        <h3 className="text-xl font-bold text-[var(--text-primary)]">No Booking Active</h3>
        <p className="text-[var(--text-secondary)] mt-2 mb-6 max-w-md">
          This lead has not booked a unit yet. Start the booking process to track payments, demands, and agreements.
        </p>
        <button 
          onClick={onStartBooking}
          className="px-6 py-3 rounded-md bg-[var(--primary-color)] text-white font-bold hover:bg-[#128c7e] transition-colors shadow-lg"
        >
          Book Unit Now
        </button>
      </div>
    );
  }

  const { priceBreakup, tokenDetails, payments = [], demands = [] } = lead.bookingDetails;
  const unit = project?.inventory.find(u => u.id === lead.bookingDetails?.unitId);
  const plan = paymentPlans.find(p => p.id === lead.bookingDetails?.paymentPlanId);

  const totalPaid = (tokenDetails.amount || 0) + payments.reduce((sum, p) => sum + p.amount, 0);
  const totalDue = priceBreakup.grandTotal;
  const balanceDue = totalDue - totalPaid;
  const progress = Math.min((totalPaid / totalDue) * 100, 100);

  // Calculate Settlement Stats
  const currentAllocatedTotal: number = (Object.values(tempSettlement) as number[]).reduce((sum: number, val: number) => sum + (val || 0), 0);
  const unallocatedAmount = totalPaid - currentAllocatedTotal;

  const handleAddPayment = (payment: PaymentRecord) => {
      const updatedBookingDetails: BookingDetails = {
          ...lead.bookingDetails!,
          payments: [...(lead.bookingDetails!.payments || []), payment]
      };
      onUpdateBooking(lead.id, updatedBookingDetails);
  };

  const handleGenerateDemand = (data: { milestoneId: string; demandDate: string; dueDate: string; milestoneDate: string }) => {
      const newDemand: DemandRecord = {
          milestoneId: data.milestoneId,
          generatedDate: data.demandDate,
          dueDate: data.dueDate,
          milestoneDate: data.milestoneDate
      };
      const updatedBookingDetails: BookingDetails = {
          ...lead.bookingDetails!,
          demands: [...(lead.bookingDetails!.demands || []), newDemand]
      };
      onUpdateBooking(lead.id, updatedBookingDetails);
  };

  const handleSaveSettlement = () => {
      const updatedBookingDetails: BookingDetails = {
          ...lead.bookingDetails!,
          settlementMapping: tempSettlement
      };
      onUpdateBooking(lead.id, updatedBookingDetails);
      alert("Settlement updated!");
  };

  const handleSettlementChange = (key: string, value: string) => {
      const numVal = parseFloat(value) || 0;
      setTempSettlement(prev => ({ ...prev, [key]: numVal }));
  };

  const costHeads = [
      { key: 'basicSalePrice', label: 'Basic Sale Price' },
      { key: 'floorPLC', label: 'Floor PLC' },
      { key: 'otherCharges', label: 'Other Charges' },
      { key: 'gst', label: 'GST' },
      { key: 'stampDuty', label: 'Stamp Duty' },
      { key: 'registrationCharges', label: 'Registration' },
      { key: 'societyFormationCharges', label: 'Society Formation' },
      { key: 'legalCharges', label: 'Legal Charges' },
      { key: 'maintenanceCharges', label: 'Maintenance' },
      { key: 'corpusFund', label: 'Corpus Fund' },
  ];
  
  // Add custom charges to cost heads if they exist
  if (priceBreakup.customCharges) {
      Object.keys(priceBreakup.customCharges).forEach(key => {
          costHeads.push({ key: key, label: key });
      });
  }

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-[var(--dark-bg)] space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-[var(--medium-bg)] p-4 rounded-lg shadow border border-[var(--light-bg)]">
          <p className="text-sm text-[var(--text-secondary)]">Grand Total</p>
          <p className="text-2xl font-bold text-[var(--text-primary)]">₹{totalDue.toLocaleString('en-IN')}</p>
        </div>
        <div className="bg-[var(--medium-bg)] p-4 rounded-lg shadow border border-[var(--light-bg)]">
          <p className="text-sm text-[var(--text-secondary)]">Total Paid</p>
          <p className="text-2xl font-bold text-green-500">₹{totalPaid.toLocaleString('en-IN')}</p>
          <div className="w-full bg-[var(--dark-bg)] h-1.5 mt-2 rounded-full">
            <div className="bg-green-500 h-1.5 rounded-full" style={{ width: `${progress}%` }}></div>
          </div>
        </div>
        <div className="bg-[var(--medium-bg)] p-4 rounded-lg shadow border border-[var(--light-bg)]">
          <p className="text-sm text-[var(--text-secondary)]">Balance Due</p>
          <p className="text-2xl font-bold text-red-500">₹{balanceDue.toLocaleString('en-IN')}</p>
        </div>
      </div>

      {/* Unit & Plan Info */}
      <div className="bg-[var(--medium-bg)] p-6 rounded-lg shadow-md relative">
          <div className="absolute top-4 right-4">
              <button onClick={onEditBooking} className="text-sm text-[var(--primary-color)] hover:underline"><i className="fas fa-edit mr-1"></i> Edit Details</button>
          </div>
          <h4 className="font-bold text-[var(--text-primary)] mb-4 flex items-center gap-2"><i className="fas fa-info-circle"></i> Booking Info</h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-sm">
              <div>
                  <p className="text-[var(--text-secondary)]">Unit</p>
                  <p className="font-semibold text-[var(--text-primary)]">{unit ? `${unit.unitNumber} (${unit.type})` : 'N/A'}</p>
              </div>
              <div>
                  <p className="text-[var(--text-secondary)]">Parking</p>
                  <p className="font-semibold text-[var(--text-primary)]">{lead.bookingDetails.parkingId ? 'Allocated' : 'None'}</p>
              </div>
              <div>
                  <p className="text-[var(--text-secondary)]">Payment Plan</p>
                  <p className="font-semibold text-[var(--text-primary)]">{plan?.name || 'Custom'}</p>
              </div>
              <div>
                  <p className="text-[var(--text-secondary)]">Booking Date</p>
                  <p className="font-semibold text-[var(--text-primary)]">{tokenDetails.transactionDate}</p>
              </div>
          </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Payment History */}
          <div className="bg-[var(--medium-bg)] p-6 rounded-lg shadow-md flex flex-col">
              <div className="flex justify-between items-center mb-4">
                  <h4 className="font-bold text-[var(--text-primary)]"><i className="fas fa-history mr-2"></i> Payment History</h4>
                  <button onClick={() => setShowPaymentModal(true)} className="text-xs bg-[var(--primary-color)] text-white px-3 py-1.5 rounded hover:bg-[#128c7e] transition-colors">
                      + Record Payment
                  </button>
              </div>
              <div className="flex-1 overflow-y-auto max-h-64 pr-2 space-y-3">
                  {/* Token Payment */}
                  <div className="bg-[var(--dark-bg)] p-3 rounded border border-[var(--light-bg)] flex justify-between items-center">
                      <div>
                          <p className="font-semibold text-[var(--text-primary)]">Token / Booking Amount</p>
                          <p className="text-xs text-[var(--text-secondary)]">{tokenDetails.transactionDate} • {tokenDetails.mode}</p>
                      </div>
                      <div className="text-right">
                          <p className="font-bold text-green-400">₹{tokenDetails.amount.toLocaleString('en-IN')}</p>
                          <button 
                            onClick={() => setViewingDoc({ 
                                type: 'Payment Receipt', 
                                data: { 
                                    id: 'TOKEN', 
                                    amount: tokenDetails.amount, 
                                    date: tokenDetails.transactionDate, 
                                    mode: tokenDetails.mode, 
                                    transactionId: tokenDetails.transactionId, 
                                    bankName: tokenDetails.bankName,
                                    milestoneName: 'Booking Token' 
                                } 
                            })}
                            className="text-[10px] text-blue-400 hover:underline"
                          >
                              View Receipt
                          </button>
                      </div>
                  </div>
                  {/* Subsequent Payments */}
                  {payments.length === 0 && <p className="text-sm text-[var(--text-secondary)] text-center italic py-2">No additional payments recorded.</p>}
                  {payments.map(payment => (
                      <div key={payment.id} className="bg-[var(--dark-bg)] p-3 rounded border border-[var(--light-bg)] flex justify-between items-center">
                          <div>
                              <p className="font-semibold text-[var(--text-primary)]">{payment.milestoneName || 'Part Payment'}</p>
                              <p className="text-xs text-[var(--text-secondary)]">{payment.date} • {payment.mode}</p>
                          </div>
                          <div className="text-right">
                              <p className="font-bold text-green-400">₹{payment.amount.toLocaleString('en-IN')}</p>
                              <button 
                                onClick={() => setViewingDoc({ type: 'Payment Receipt', data: payment })}
                                className="text-[10px] text-blue-400 hover:underline"
                              >
                                  View Receipt
                              </button>
                          </div>
                      </div>
                  ))}
              </div>
          </div>

          {/* Payment Plan & Demands */}
          <div className="bg-[var(--medium-bg)] p-6 rounded-lg shadow-md flex flex-col">
              <div className="flex justify-between items-center mb-4">
                  <h4 className="font-bold text-[var(--text-primary)]"><i className="fas fa-tasks mr-2"></i> Plan & Demands</h4>
                  <button onClick={() => setShowDemandModal(true)} className="text-xs bg-blue-600 text-white px-3 py-1.5 rounded hover:bg-blue-700 transition-colors">
                      Generate Demand
                  </button>
              </div>
              <div className="flex-1 overflow-y-auto max-h-64 pr-2 space-y-3">
                  {plan?.milestones.map((milestone) => {
                      const demand = demands.find(d => d.milestoneId === milestone.id);
                      const isPaid = payments.some(p => p.milestoneName === milestone.name) || (milestone.name === 'On Booking' && tokenDetails.amount > 0);
                      
                      return (
                          <div key={milestone.id} className="bg-[var(--dark-bg)] p-3 rounded border border-[var(--light-bg)]">
                              <div className="flex justify-between items-center mb-1">
                                  <span className="font-semibold text-[var(--text-primary)] text-sm">{milestone.name}</span>
                                  <span className="text-xs font-bold bg-[var(--light-bg)] px-2 py-0.5 rounded text-[var(--text-secondary)]">{milestone.percentage}%</span>
                              </div>
                              <div className="flex justify-between items-end mt-2">
                                  <div className="text-xs text-[var(--text-secondary)]">
                                      {demand ? (
                                          <>
                                            <span className="text-yellow-500 block"><i className="fas fa-exclamation-circle mr-1"></i> Demand Raised: {demand.generatedDate}</span>
                                            <span className="block mt-0.5">Due: {demand.dueDate}</span>
                                          </>
                                      ) : (
                                          <span>Not Demanded Yet</span>
                                      )}
                                  </div>
                                  <div>
                                      {demand && (
                                          <button 
                                            onClick={() => setViewingDoc({ type: 'Demand Letter', data: { milestone, demandDate: demand.generatedDate, dueDate: demand.dueDate, milestoneDate: demand.milestoneDate } })}
                                            className="text-[10px] text-blue-400 hover:underline block text-right mb-1"
                                          >
                                              View Letter
                                          </button>
                                      )}
                                      {isPaid && <span className="text-xs text-green-500 font-bold"><i className="fas fa-check mr-1"></i> Paid</span>}
                                  </div>
                              </div>
                          </div>
                      );
                  })}
              </div>
          </div>
      </div>

      {/* Settlement / Ledger Allocation */}
      <div className="bg-[var(--medium-bg)] p-6 rounded-lg shadow-md">
          <div className="flex justify-between items-center mb-4">
              <h4 className="font-bold text-[var(--text-primary)]"><i className="fas fa-balance-scale mr-2"></i> Payment Allocation (Settlement)</h4>
              <div className="text-right">
                  <p className="text-xs text-[var(--text-secondary)]">Unallocated Amount</p>
                  <p className={`font-bold ${unallocatedAmount < 0 ? 'text-red-500' : 'text-green-500'}`}>₹{unallocatedAmount.toLocaleString('en-IN')}</p>
              </div>
          </div>
          
          <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                  <thead className="text-[var(--text-secondary)] font-medium border-b border-[var(--light-bg)]">
                      <tr>
                          <th className="py-2">Cost Head</th>
                          <th className="py-2 text-right">Total Due</th>
                          <th className="py-2 text-right">Settled Amount</th>
                          <th className="py-2 text-right">Balance</th>
                      </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--light-bg)]">
                      {costHeads.map(head => {
                          // Use any here because we know the structure of priceBreakup matches
                          const due = (priceBreakup as any)[head.key] || (priceBreakup.customCharges && priceBreakup.customCharges[head.key]) || 0;
                          if (due === 0) return null;
                          
                          const settled = tempSettlement[head.key] || 0;
                          const balance = due - settled;
                          
                          return (
                              <tr key={head.key} className="group hover:bg-[var(--dark-bg)] transition-colors">
                                  <td className="py-2 text-[var(--text-primary)]">{head.label}</td>
                                  <td className="py-2 text-right text-[var(--text-secondary)]">₹{due.toLocaleString('en-IN')}</td>
                                  <td className="py-2 text-right">
                                      <input 
                                          type="number" 
                                          value={settled} 
                                          onChange={(e) => handleSettlementChange(head.key, e.target.value)}
                                          className="bg-[var(--dark-bg)] border border-[var(--light-bg)] rounded px-2 py-1 text-right text-[var(--text-primary)] w-32 focus:outline-none focus:border-[var(--primary-color)]"
                                      />
                                  </td>
                                  <td className={`py-2 text-right font-medium ${balance > 0 ? 'text-red-400' : 'text-green-400'}`}>₹{balance.toLocaleString('en-IN')}</td>
                              </tr>
                          );
                      })}
                  </tbody>
              </table>
          </div>
          <div className="mt-4 flex justify-end">
              <button onClick={handleSaveSettlement} className="px-4 py-2 rounded bg-[var(--primary-color)] text-white font-medium hover:bg-[#128c7e] transition-colors">
                  Save Allocation
              </button>
          </div>
      </div>

      <AddPaymentModal 
        isOpen={showPaymentModal} 
        onClose={() => setShowPaymentModal(false)} 
        onSave={handleAddPayment}
        milestones={plan?.milestones || []}
      />

      <GenerateDemandModal 
        isOpen={showDemandModal}
        onClose={() => setShowDemandModal(false)}
        onGenerate={handleGenerateDemand}
        milestones={plan?.milestones || []}
      />

      {viewingDoc && (
          <UnitDocumentViewerModal 
            isOpen={!!viewingDoc}
            onClose={() => setViewingDoc(null)}
            templateType={viewingDoc.type}
            lead={lead}
            project={project}
            extraData={viewingDoc.data}
          />
      )}
    </div>
  );
};

export default BookingDetailTab;
