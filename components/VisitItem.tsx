import React from 'react';
import { Lead, SiteVisit } from '../types';
import Avatar from './Avatar';

interface VisitItemProps {
  visit: SiteVisit;
  lead: Lead;
  activeTab: 'Scheduled' | 'Pending' | 'Completed';
  onMarkAsCompleted: (leadId: string, visitId: string) => void;
  onReschedule: (visit: SiteVisit) => void;
  onClick: (leadId: string) => void;
  onBooking: (leadId: string) => void;
  onTokenEntry: (leadId: string) => void;
  isActive: boolean;
}

const VisitItem: React.FC<VisitItemProps> = ({ visit, lead, activeTab, onMarkAsCompleted, onReschedule, onClick, onBooking, onTokenEntry, isActive }) => {
  const handleCompleteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onMarkAsCompleted(visit.leadId, visit.id);
  };

  const handleRescheduleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onReschedule(visit);
  };
  
  const handleBookingClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onBooking(lead.id);
  };

  const handleTokenEntryClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onTokenEntry(lead.id);
  };

  return (
    <div
      onClick={() => onClick(visit.leadId)}
      className={`group flex p-3 gap-3 cursor-pointer border-b border-[var(--light-bg)] transition-colors hover:bg-[var(--medium-bg)] ${
        isActive ? 'bg-[var(--light-bg)]' : ''
      }`}
    >
      <Avatar initials={lead.avatarInitials} size="lg" />
      <div className="flex-1 overflow-hidden">
        <div className="flex justify-between items-center">
          <p className="font-semibold whitespace-nowrap overflow-hidden text-ellipsis text-base text-white">
            {lead.name}
          </p>
          <p className="text-xs text-[var(--text-secondary)] flex-shrink-0">
            {new Date(visit.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          </p>
        </div>
        <p className="text-sm text-[var(--text-secondary)] mt-0.5 whitespace-nowrap overflow-hidden text-ellipsis">
          {visit.propertyOfInterest}
        </p>
        <div className="flex justify-between items-center mt-1">
          <p className="text-sm text-[var(--text-secondary)]">
            <i className="far fa-clock mr-1 text-[var(--primary-color)]"></i>
            {visit.time}
          </p>
          {(activeTab === 'Scheduled' || activeTab === 'Pending') && (
            <div className="flex items-center gap-2">
              <button
                onClick={handleCompleteClick}
                className="px-2 py-1 text-xs rounded-md bg-green-600 text-white font-medium hover:bg-green-700 transition-colors"
                aria-label="Mark as Completed"
              >
                Complete
              </button>
              <button
                onClick={handleRescheduleClick}
                className="px-2 py-1 text-xs rounded-md bg-blue-600 text-white font-medium hover:bg-blue-700 transition-colors"
                aria-label="Reschedule Visit"
              >
                Reschedule
              </button>
            </div>
          )}
          {activeTab === 'Completed' && lead.bookingStatus !== 'Booked' && (
             <div className="flex items-center gap-2">
                <button
                    onClick={handleTokenEntryClick}
                    className="px-3 py-1 text-xs rounded-md bg-yellow-600 text-white font-medium hover:bg-yellow-700 transition-colors"
                    aria-label="Token Entry"
                >
                    Token Entry
                </button>
                <button
                    onClick={handleBookingClick}
                    className="px-3 py-1 text-xs rounded-md bg-purple-600 text-white font-medium hover:bg-purple-700 transition-colors"
                    aria-label="Book Now"
                >
                    Book Now
                </button>
             </div>
          )}
           {activeTab === 'Completed' && lead.bookingStatus === 'Booked' && (
             <span className="px-2 py-1 text-xs rounded-md bg-green-800 text-green-100 font-semibold">
                <i className="fas fa-check-circle mr-1"></i> Booked
             </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default VisitItem;