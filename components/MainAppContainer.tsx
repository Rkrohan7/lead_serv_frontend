


import React from 'react';
import { Lead, Message, NewLeadData, NewSiteVisitData, SiteVisit, NewTaskData, Task, User, NewFollowUpData, TaskStatus, LifecycleStage, LeadLifecycleStatus, SiteVisitStatus, Project, BookingDetails, PaymentPlan, FinancialSettings, UnitType, Source, LocationSetting, Budget, ClientProfile, LivingPlace, CustomerDocument } from '../types';
import Sidebar from './Sidebar';
import MainContent from './MainContent';
import LeadModal from './LeadModal';
import SiteVisitModal from './SiteVisitModal'; // Import new SiteVisitModal
import FollowUpModal from './FollowUpModal';
import BookingModal from './BookingModal';
import TokenEntryModal from './TokenEntryModal';
import { v4 as uuidv4 } from 'uuid';

interface MainAppContainerProps {
  leads: Lead[];
  users: User[];
  projects: Project[];
  paymentPlans: PaymentPlan[];
  financialSettings: FinancialSettings;
  unitTypes: UnitType[];
  locationSettings: LocationSetting[];
  sources: Source[];
  budgets: Budget[];
  clientProfiles: ClientProfile[];
  livingPlaces: LivingPlace[];
  onLeadsUpdate: (updatedLeads: Lead[]) => void;
  onProjectsUpdate: (updatedProjects: Project[]) => void;
  onNavigateToAdmin: () => void; // New: Prop to navigate to Admin Panel
  onLogout: () => void;
  onUpdateTaskStatus: (leadId: string, taskId: string, newStatus: TaskStatus) => void;
  onUpdateLeadLifecycle: (leadId: string, stage: LifecycleStage, newStatus: LeadLifecycleStatus) => void;
  onUpdateLeadOwner: (leadId: string, ownerId: string) => void;
}

const MainAppContainer: React.FC<MainAppContainerProps> = ({
  leads,
  users,
  projects,
  paymentPlans,
  financialSettings,
  unitTypes,
  locationSettings,
  sources,
  budgets,
  clientProfiles,
  livingPlaces,
  onLeadsUpdate,
  onProjectsUpdate,
  onNavigateToAdmin,
  onLogout,
  onUpdateTaskStatus,
  onUpdateLeadLifecycle,
  onUpdateLeadOwner,
}) => {
  const [selectedLeadId, setSelectedLeadId] = React.useState<string | null>(
    leads.length > 0 ? leads[0].id : null
  );
  const [isMainContentVisible, setIsMainContentVisible] = React.useState<boolean>(false);
  const [showLeadModal, setShowLeadModal] = React.useState<boolean>(false);
  const [leadToEdit, setLeadToEdit] = React.useState<Lead | null>(null);
  const [showSiteVisitModal, setShowSiteVisitModal] = React.useState<boolean>(false);
  const [showFollowUpModal, setShowFollowUpModal] = React.useState<boolean>(false);
  const [editingVisit, setEditingVisit] = React.useState<SiteVisit | null>(null);
  const [showBookingModal, setShowBookingModal] = React.useState(false);
  const [bookingLeadId, setBookingLeadId] = React.useState<string | null>(null);
  const [isEditingBooking, setIsEditingBooking] = React.useState(false);
  const [showTokenEntryModal, setShowTokenEntryModal] = React.useState(false);
  const [tokenEntryLeadId, setTokenEntryLeadId] = React.useState<string | null>(null);

  const selectedLead = React.useMemo(() => {
    return leads.find((lead) => lead.id === selectedLeadId) || null;
  }, [leads, selectedLeadId]);

  const bookingLead = React.useMemo(() => {
    return leads.find(lead => lead.id === bookingLeadId) || null;
  }, [leads, bookingLeadId]);
  
  const tokenEntryLead = React.useMemo(() => {
    return leads.find(lead => lead.id === tokenEntryLeadId) || null;
  }, [leads, tokenEntryLeadId]);

  const bookingProject = React.useMemo(() => {
      if (!bookingLead) return null;
      return projects.find(p => p.name === bookingLead.leadProject) || null;
  }, [projects, bookingLead]);

  const handleSelectLead = React.useCallback((leadId: string) => {
    setSelectedLeadId(leadId);
    // Mark as read when selected
    const updatedLeads = leads.map(lead =>
      lead.id === leadId ? { ...lead, read: true } : lead
    );
    onLeadsUpdate(updatedLeads);
    // For mobile, show main content
    setIsMainContentVisible(true);
  }, [leads, onLeadsUpdate]);

  const handleSendMessage = React.useCallback((leadId: string, message: Message) => {
    const updatedLeads = leads.map((lead) =>
      lead.id === leadId
          ? {
              ...lead,
              messages: [...lead.messages, message],
              lastMessage: message.content, // Update last message preview
              time: message.time, // Update time
            }
          : lead
    );
    onLeadsUpdate(updatedLeads);
  }, [leads, onLeadsUpdate]);

  const handleBackButtonClick = React.useCallback(() => {
    setIsMainContentVisible(false);
  }, []);

  const handleToggleAddLeadModal = React.useCallback(() => {
    setLeadToEdit(null);
    setShowLeadModal(true);
  }, []);

  const handleToggleEditLeadModal = React.useCallback((lead: Lead) => {
    setLeadToEdit(lead);
    setShowLeadModal(true);
  }, []);

  const handleCloseLeadModal = React.useCallback(() => {
    setShowLeadModal(false);
    setLeadToEdit(null);
  }, []);

  const handleAddLead = React.useCallback((leadData: NewLeadData) => {
    const fullName = `${leadData.firstName} ${leadData.lastName}`.trim();
    
    const interestText = leadData.initialInterest.length > 0 
        ? leadData.initialInterest.join(', ')
        : 'a property';

    const initialMessageContent = leadData.message 
        ? leadData.message
        : `Hello, this is ${fullName}. I'm interested in ${interestText}.`;

    const newLead: Lead = {
      id: uuidv4(),
      name: fullName,
      avatarInitials: `${leadData.firstName[0] || ''}${leadData.lastName[0] || ''}`.toUpperCase(),
      lastMessage: leadData.message || `Interested in: ${interestText}`,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      chatStatus: 'offline',
      leadStatus: leadData.leadStatus,
      read: false,
      messages: [
        {
          id: uuidv4(),
          content: initialMessageContent,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          sender: 'received',
        },
      ],
      email: leadData.email,
      phone: leadData.phone,
      initialInterest: leadData.initialInterest,
      preferredLocation: leadData.preferredLocation,
      budget: leadData.budget,
      clientProfile: leadData.clientProfile,
      livingPlace: leadData.livingPlace,
      siteVisits: [],
      tasks: [],
      channelSource: leadData.channelSource,
      leadSource: leadData.sourceName,
      propertyImages: [],
      ownerId: users.find(u => u.role === 'Sales')?.id || users[0]?.id || '',
      leadProject: 'Not Assigned',
      leadDate: new Date().toISOString().split('T')[0],
      bookingStatus: 'Pending',
      agreementStatus: 'Drafted',
      possessionStatus: 'Pending',
    };
    onLeadsUpdate([...leads, newLead]);
  }, [leads, onLeadsUpdate, users]);

  const handleUpdateLead = React.useCallback((updatedLeadData: Lead) => {
    const updatedLeads = leads.map(lead =>
      lead.id === updatedLeadData.id ? updatedLeadData : lead
    );
    onLeadsUpdate(updatedLeads);
  }, [leads, onLeadsUpdate]);


  const handleToggleSiteVisitModal = React.useCallback((visitToEdit?: SiteVisit) => {
    setEditingVisit(visitToEdit || null);
    setShowSiteVisitModal(true);
  }, []);

  const handleCloseSiteVisitModal = React.useCallback(() => {
    setEditingVisit(null);
    setShowSiteVisitModal(false);
  }, []);

  const handleSaveSiteVisit = React.useCallback((visitData: NewSiteVisitData) => {
    if (editingVisit) {
      // Update existing visit
      const updatedVisit: SiteVisit = {
        ...editingVisit,
        date: visitData.date,
        time: visitData.time,
        propertyOfInterest: visitData.propertyOfInterest,
        notes: visitData.notes,
        status: 'Visit Scheduled', // Rescheduling moves it back to scheduled
      };
      const updatedLeads = leads.map(lead =>
        lead.id === updatedVisit.leadId
          ? { ...lead, siteVisits: lead.siteVisits.map(v => v.id === updatedVisit.id ? updatedVisit : v) }
          : lead
      );
      onLeadsUpdate(updatedLeads);
    } else {
      // Add new visit
      if (!selectedLeadId) return;
      const newSiteVisit: SiteVisit = {
        id: uuidv4(),
        leadId: selectedLeadId,
        date: visitData.date,
        time: visitData.time,
        propertyOfInterest: visitData.propertyOfInterest,
        notes: visitData.notes,
        status: 'Visit Scheduled',
      };
      const updatedLeads = leads.map(lead =>
        lead.id === selectedLeadId
          ? { ...lead, siteVisits: [...lead.siteVisits, newSiteVisit] }
          : lead
      );
      onLeadsUpdate(updatedLeads);
    }
    setEditingVisit(null);
  }, [leads, onLeadsUpdate, selectedLeadId, editingVisit]);

  const handleUpdateSiteVisitStatus = React.useCallback((leadId: string, visitId: string, newStatus: SiteVisitStatus) => {
    const updatedLeads = leads.map(lead => {
      if (lead.id === leadId) {
        const updatedVisits = lead.siteVisits.map(visit =>
          visit.id === visitId ? { ...visit, status: newStatus } : visit
        );
        return { ...lead, siteVisits: updatedVisits };
      }
      return lead;
    });
    onLeadsUpdate(updatedLeads);
  }, [leads, onLeadsUpdate]);

  const handleToggleFollowUpModal = React.useCallback(() => {
    setShowFollowUpModal(prev => !prev);
  }, []);

  const handleAddFollowUp = React.useCallback((followUpData: NewFollowUpData) => {
    if (!selectedLeadId) return;

    const newTask: Task = {
      id: uuidv4(),
      leadId: selectedLeadId,
      title: `Follow-up: ${followUpData.type}`,
      description: `Scheduled for ${followUpData.time}. \nNotes: ${followUpData.notes || 'N/A'}`,
      dueDate: followUpData.date,
      priority: 'Medium', // Default priority for follow-ups
      status: 'Pending',
      assignedTo: followUpData.assignedTo,
    };

    const updatedLeads = leads.map(lead =>
      lead.id === selectedLeadId
        ? { ...lead, tasks: [...lead.tasks, newTask] }
        : lead
    );
    onLeadsUpdate(updatedLeads);
  }, [leads, onLeadsUpdate, selectedLeadId]);

  const handleAddPropertyImage = React.useCallback((leadId: string, base64Image: string) => {
    const updatedLeads = leads.map(lead =>
      lead.id === leadId
        ? { ...lead, propertyImages: [...lead.propertyImages, { id: uuidv4(), url: base64Image }] }
        : lead
    );
    onLeadsUpdate(updatedLeads);
  }, [leads, onLeadsUpdate]);

  const handleRemovePropertyImage = React.useCallback((leadId: string, imageId: string) => {
    const updatedLeads = leads.map(lead =>
      lead.id === leadId
        ? { ...lead, propertyImages: lead.propertyImages.filter(img => img.id !== imageId) }
        : lead
    );
    onLeadsUpdate(updatedLeads);
  }, [leads, onLeadsUpdate]);

  const handleToggleBookingModal = React.useCallback((leadId: string) => {
    setBookingLeadId(leadId);
    setIsEditingBooking(false);
    setShowBookingModal(true);
  }, []);
  
  const handleToggleEditBookingModal = React.useCallback((leadId: string) => {
    setBookingLeadId(leadId);
    setIsEditingBooking(true);
    setShowBookingModal(true);
  }, []);

  const handleCloseBookingModal = React.useCallback(() => {
    setShowBookingModal(false);
    setBookingLeadId(null);
    setIsEditingBooking(false);
  }, []);

  const handleConfirmBooking = React.useCallback((leadId: string, bookingDetails: BookingDetails) => {
    // 1. Update Lead
    const updatedLeads = leads.map(lead => 
        lead.id === leadId 
            ? { 
                ...lead, 
                bookingStatus: 'Booked' as const, 
                bookingDetails: bookingDetails 
              } 
            : lead
    );
    onLeadsUpdate(updatedLeads);

    // 2. Update Project Inventory
    const leadToBook = leads.find(l => l.id === leadId);
    if (leadToBook) {
        const updatedProjects = projects.map(proj => {
            if (proj.name === leadToBook.leadProject) {
                const updatedInventory = proj.inventory.map(unit => 
                    unit.id === bookingDetails.unitId ? { ...unit, status: 'Booked' as const } : unit
                );
                const updatedParking = proj.parkingInventory.map(slot => 
                    slot.id === bookingDetails.parkingId ? { ...slot, status: 'Booked' as const, assignedUnitId: bookingDetails.unitId } : slot
                );
                return { ...proj, inventory: updatedInventory, parkingInventory: updatedParking };
            }
            return proj;
        });
        onProjectsUpdate(updatedProjects);
    }
    handleCloseBookingModal();
  }, [leads, projects, onLeadsUpdate, onProjectsUpdate, handleCloseBookingModal]);
  
  const handleUpdateBooking = React.useCallback((leadId: string, updatedBookingDetails: BookingDetails, closeModal: boolean = true) => {
    const originalLead = leads.find(l => l.id === leadId);
    if (!originalLead || !originalLead.bookingDetails) return;
    const originalBookingDetails = originalLead.bookingDetails;

    let inventoryUpdated = false;
    const updatedProjects = projects.map(proj => {
        let tempProj = { ...proj };
        let inventoryChangedInThisProject = false;

        if (originalBookingDetails.unitId !== updatedBookingDetails.unitId) {
            inventoryUpdated = true;
            inventoryChangedInThisProject = true;
            tempProj.inventory = tempProj.inventory.map(unit => {
                if (unit.id === originalBookingDetails.unitId) return { ...unit, status: 'Available' as const };
                if (unit.id === updatedBookingDetails.unitId) return { ...unit, status: 'Booked' as const };
                return unit;
            });
        }
        if (originalBookingDetails.parkingId !== updatedBookingDetails.parkingId) {
            inventoryUpdated = true;
            inventoryChangedInThisProject = true;
            tempProj.parkingInventory = tempProj.parkingInventory.map(slot => {
                if (slot.id === originalBookingDetails.parkingId) return { ...slot, status: 'Available' as const, assignedUnitId: undefined };
                if (slot.id === updatedBookingDetails.parkingId) return { ...slot, status: 'Booked' as const, assignedUnitId: updatedBookingDetails.unitId };
                return slot;
            });
        }
        return inventoryChangedInThisProject ? tempProj : proj;
    });

    if (inventoryUpdated) {
        onProjectsUpdate(updatedProjects);
    }
    
    const updatedLeads = leads.map(lead =>
        lead.id === leadId ? { ...lead, bookingDetails: updatedBookingDetails } : lead
    );
    onLeadsUpdate(updatedLeads);
    
    if (closeModal) {
        handleCloseBookingModal();
    }
  }, [leads, projects, onLeadsUpdate, onProjectsUpdate, handleCloseBookingModal]);

  const handleToggleTokenEntryModal = React.useCallback((leadId: string) => {
    setTokenEntryLeadId(leadId);
    setShowTokenEntryModal(true);
  }, []);

  const handleConfirmToken = React.useCallback((leadId: string, tokenAmount: number) => {
    const updatedLeads = leads.map(lead =>
      lead.id === leadId ? { ...lead, tokenAmount } : lead
    );
    onLeadsUpdate(updatedLeads);
    setShowTokenEntryModal(false);
    setTokenEntryLeadId(null);
  }, [leads, onLeadsUpdate]);

  const handleUpdateApplicantDocument = React.useCallback((leadId: string, applicantId: string, docType: string, newDoc: CustomerDocument) => {
    const updatedLeads = leads.map(lead => {
        if (lead.id === leadId && lead.bookingDetails) {
            const updatedBookingDetails = { ...lead.bookingDetails };

            // Update Primary Applicant
            if (updatedBookingDetails.primaryApplicant.id === applicantId) {
                const newDocs = { ...updatedBookingDetails.primaryApplicant.customerDocuments, [docType]: newDoc };
                updatedBookingDetails.primaryApplicant = { ...updatedBookingDetails.primaryApplicant, customerDocuments: newDocs };
            } 
            // Update Co-Applicants
            else {
                updatedBookingDetails.coApplicants = updatedBookingDetails.coApplicants.map(coApp => {
                    if (coApp.id === applicantId) {
                        const newDocs = { ...coApp.customerDocuments, [docType]: newDoc };
                        return { ...coApp, customerDocuments: newDocs };
                    }
                    return coApp;
                });
            }
            return { ...lead, bookingDetails: updatedBookingDetails };
        }
        return lead;
    });
    onLeadsUpdate(updatedLeads);
  }, [leads, onLeadsUpdate]);

  return (
    <div className="flex h-full w-full relative">
      <div
        className={`w-full flex-shrink-0 md:w-1/3 md:flex ${
          isMainContentVisible ? 'hidden' : 'flex'
        }`}
      >
        <Sidebar
          leads={leads}
          users={users}
          selectedLeadId={selectedLeadId}
          onSelectLead={handleSelectLead}
          onToggleNewLeadModal={handleToggleAddLeadModal}
          onToggleSiteVisitModal={handleToggleSiteVisitModal}
          onToggleFollowUpModal={handleToggleFollowUpModal}
          onNavigateToAdmin={onNavigateToAdmin}
          onLogout={onLogout}
          onUpdateSiteVisitStatus={handleUpdateSiteVisitStatus}
          onToggleBookingModal={handleToggleBookingModal}
          onToggleTokenEntryModal={handleToggleTokenEntryModal}
        />
      </div>
      <div
        className={`flex-1 min-w-0 md:flex ${
          isMainContentVisible ? 'flex' : 'hidden'
        }`}
      >
        <MainContent
          selectedLead={selectedLead}
          users={users}
          projects={projects}
          paymentPlans={paymentPlans}
          onSendMessage={handleSendMessage}
          onBackButtonClick={handleBackButtonClick}
          onToggleFollowUpModal={handleToggleFollowUpModal}
          onToggleEditLeadModal={handleToggleEditLeadModal}
          onToggleBookingModal={handleToggleBookingModal}
          onToggleEditBookingModal={handleToggleEditBookingModal}
          onUpdateBooking={handleUpdateBooking} // Added
          onAddPropertyImage={handleAddPropertyImage}
          onRemovePropertyImage={handleRemovePropertyImage}
          onUpdateTaskStatus={onUpdateTaskStatus}
          onUpdateLeadLifecycle={onUpdateLeadLifecycle}
          onUpdateLeadOwner={onUpdateLeadOwner}
          onUpdateApplicantDocument={handleUpdateApplicantDocument}
        />
      </div>

      <LeadModal
        isOpen={showLeadModal}
        onClose={handleCloseLeadModal}
        onAddLead={handleAddLead}
        onUpdateLead={handleUpdateLead}
        leadToEdit={leadToEdit}
        unitTypes={unitTypes}
        locationSettings={locationSettings}
        sources={sources}
        budgets={budgets}
        clientProfiles={clientProfiles}
        livingPlaces={livingPlaces}
      />

      <SiteVisitModal
        isOpen={showSiteVisitModal}
        onClose={handleCloseSiteVisitModal}
        onAddVisit={handleSaveSiteVisit}
        visitToEdit={editingVisit}
      />

      <FollowUpModal
        isOpen={showFollowUpModal}
        onClose={handleToggleFollowUpModal}
        onAddFollowUp={handleAddFollowUp}
        users={users}
      />

      <BookingModal
        isOpen={showBookingModal}
        onClose={handleCloseBookingModal}
        onConfirmBooking={handleConfirmBooking}
        onUpdateBooking={handleUpdateBooking}
        lead={bookingLead}
        bookingToEdit={isEditingBooking ? bookingLead?.bookingDetails : null}
        project={bookingProject}
        paymentPlans={paymentPlans}
        financialSettings={financialSettings}
      />
      
      <TokenEntryModal
        isOpen={showTokenEntryModal}
        onClose={() => setShowTokenEntryModal(false)}
        onConfirmToken={handleConfirmToken}
        lead={tokenEntryLead}
      />
    </div>
  );
};

export default MainAppContainer;
