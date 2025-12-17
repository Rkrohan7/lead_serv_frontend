import React from 'react';
import { Lead, LeadStatus, AgreementStatus, User, ActiveLeadTab, PossessionStatus } from '../types';
import Avatar from './Avatar';

type ActiveMenu = 'Leads' | 'Visits' | 'Booking' | 'Agreement' | 'Possession';

interface ChatItemProps {
  lead: Lead;
  users: User[];
  isActive: boolean;
  onClick: (id: string) => void;
  activeMenu?: ActiveMenu;
  activeLeadTab?: ActiveLeadTab;
  onScheduleSiteVisit: (leadId: string) => void;
  onScheduleFollowUp: (leadId: string) => void;
  onConfirmBooking?: (leadId: string) => void;
}

const getLeadStatusColorClass = (status: LeadStatus) => {
    switch (status) {
      case 'New': return 'bg-blue-500 text-white';
      case 'Contacted': return 'bg-yellow-500 text-black';
      case 'Qualified': return 'bg-purple-500 text-white';
      case 'Converted': return 'bg-green-500 text-white';
      case 'Unqualified': return 'bg-red-500 text-white';
      default: return 'bg-gray-500 text-white';
    }
};

const getAgreementStatusColorClass = (status: AgreementStatus) => {
    switch (status) {
      case 'Drafted': return 'bg-blue-600/80 text-blue-100';
      case 'Sent for Signature': return 'bg-indigo-600/80 text-indigo-100';
      case 'Registered': return 'bg-purple-600/80 text-purple-100';
      default: return 'bg-gray-600/80 text-gray-100';
    }
};

const getPossessionStatusColorClass = (status: PossessionStatus) => {
    switch (status) {
      case 'Pending': return 'bg-orange-600/80 text-orange-100';
      case 'Scheduled': return 'bg-teal-600/80 text-teal-100';
      case 'Handed Over': return 'bg-cyan-600/80 text-cyan-100';
      default: return 'bg-gray-600/80 text-gray-100';
    }
};

const ChatItem: React.FC<ChatItemProps> = ({ lead, users, isActive, onClick, activeMenu = 'Leads', activeLeadTab = 'Active', onScheduleSiteVisit, onScheduleFollowUp, onConfirmBooking }) => {
  const { id, avatarInitials, name, time, lastMessage, chatStatus, read, leadStatus, leadSource, agreementStatus, ownerId } = lead;

  const handleItemClick = React.useCallback(() => {
    onClick(id);
  }, [id, onClick]);
  
  const handleScheduleSiteVisitClick = React.useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    onScheduleSiteVisit(id);
  }, [id, onScheduleSiteVisit]);
  
  const handleScheduleFollowUpClick = React.useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    onScheduleFollowUp(id);
  }, [id, onScheduleFollowUp]);

  const handleConfirmBookingClick = React.useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    if (onConfirmBooking) {
        onConfirmBooking(id);
    }
  }, [id, onConfirmBooking]);

  const customerId = React.useMemo(() => {
    let hash = 0;
    for (let i = 0; i < lead.name.length; i++) {
        const char = lead.name.charCodeAt(i);
        hash = (hash << 5) - hash + char;
        hash |= 0;
    }
    return `LS${(Math.abs(hash) % 899) + 101}`; // e.g., LS101
  }, [lead.name]);

  const leadIdShort = React.useMemo(() => {
      let hash = 0;
      for (let i = 0; i < lead.id.length; i++) {
          const char = lead.id.charCodeAt(i);
          hash = (hash << 5) - hash + char;
          hash |= 0;
      }
      return (Math.abs(hash) % 8999) + 1000; // e.g., 4567
  }, [lead.id]);
  
  const owner = React.useMemo(() => users.find(u => u.id === ownerId), [users, ownerId]);

  const relevantFollowUp = React.useMemo(() => {
    if (activeLeadTab !== 'Follow-up') return null;

    const pendingFollowUps = lead.tasks
        .filter(task => task.title.startsWith('Follow-up:') && task.status === 'Pending')
        .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());
    
    return pendingFollowUps.length > 0 ? pendingFollowUps[0] : null;
  }, [lead.tasks, activeLeadTab]);

  const followUpStatus = React.useMemo(() => {
      if (!relevantFollowUp) return null;

      const todayStr = new Date().toISOString().split('T')[0];
      
      if (relevantFollowUp.dueDate < todayStr) {
          return { text: 'Overdue', color: 'bg-red-600/80 text-red-100' };
      }
      if (relevantFollowUp.dueDate === todayStr) {
          return { text: 'Due Today', color: 'bg-yellow-600/80 text-yellow-100' };
      }
      return { text: 'Upcoming', color: 'bg-blue-600/80 text-blue-100' };

  }, [relevantFollowUp]);

  return (
    <div
      className={`group flex p-3 gap-3 cursor-pointer border-b border-[var(--border-color)] transition-colors hover:bg-[var(--medium-bg)] ${
        isActive ? 'bg-[var(--light-bg)]' : ''
      }`}
      onClick={handleItemClick}
    >
      <Avatar initials={avatarInitials} size="lg" chatStatus={chatStatus} />
      <div className="flex-1 overflow-hidden">
        {/* Line 1: IDs and Time */}
        <div className="flex justify-between items-center">
            <div className="text-[10px] text-gray-500 flex items-center gap-3 font-mono">
                <span>CUST:{customerId}</span>
                <span>LEAD: {leadIdShort}</span>
            </div>
            <div className="text-xs text-[var(--text-secondary)] flex-shrink-0">
                <span className="group-hover:hidden transition-opacity">{time}</span>
                <div className="hidden group-hover:flex items-center gap-4 text-base">
                    <button 
                        title="Schedule Follow-up" 
                        onClick={handleScheduleFollowUpClick}
                        className="text-[var(--text-secondary)] hover:text-[var(--primary-color)] transition-colors"
                        aria-label={`Schedule follow-up for ${name}`}
                    >
                        <i className="fas fa-headset"></i>
                    </button>
                    <button 
                        title="Schedule Site Visit" 
                        onClick={handleScheduleSiteVisitClick}
                        className="text-[var(--text-secondary)] hover:text-[var(--primary-color)] transition-colors"
                        aria-label={`Schedule site visit for ${name}`}
                    >
                        <i className="fas fa-calendar-check"></i>
                    </button>
                </div>
            </div>
        </div>

        {/* Line 2: Name and Project */}
        <div className="font-semibold whitespace-nowrap overflow-hidden text-ellipsis text-base text-[var(--text-primary)] mt-0.5">
          <span>{name}</span>
          <span className="text-sm font-normal text-[var(--text-secondary)]"> - {lead.leadProject}</span>
        </div>

        {/* Line 3: Last Message or Agreement Status */}
        <div className="text-sm text-[var(--text-secondary)] flex justify-between items-center mt-1">
          {activeMenu === 'Booking' || activeMenu === 'Agreement' || activeMenu === 'Possession' ? (
              <div className="flex items-center justify-between w-full">
                {activeMenu === 'Possession' ? (
                     <div className="flex items-center gap-2">
                        <span className="font-semibold">Possession:</span>
                        <span className={`px-2 py-0.5 text-[10px] rounded-full font-semibold ${getPossessionStatusColorClass(lead.possessionStatus)}`}>
                            {lead.possessionStatus}
                        </span>
                    </div>
                ) : lead.bookingStatus === 'Booked' ? (
                    <div className="flex items-center gap-2">
                        <span className="font-semibold">Agreement:</span>
                        <span className={`px-2 py-0.5 text-[10px] rounded-full font-semibold ${getAgreementStatusColorClass(agreementStatus)}`}>
                            {agreementStatus}
                        </span>
                    </div>
                ) : (
                    <>
                       <div className="flex items-center gap-2">
                           <span className="font-semibold">Token:</span>
                           <span className="px-2 py-0.5 text-[10px] rounded-full font-semibold bg-yellow-600/80 text-yellow-100">
                               ₹{lead.tokenAmount?.toLocaleString('en-IN')}
                           </span>
                       </div>
                       {onConfirmBooking && (
                         <button
                           onClick={handleConfirmBookingClick}
                           className="px-2 py-1 text-[10px] rounded-md bg-purple-600 text-white font-semibold hover:bg-purple-700 transition-colors"
                         >
                           Confirm Booking
                         </button>
                       )}
                    </>
                )}
              </div>
          ) : activeLeadTab === 'Follow-up' && relevantFollowUp ? (
              <div className="flex items-center justify-between w-full">
                  <div className="flex items-center gap-2 truncate">
                      <i className="fas fa-headset text-[var(--primary-color)]"></i>
                      <span className="font-semibold truncate" title={relevantFollowUp.title}>{relevantFollowUp.title}</span>
                      <span>-</span>
                      <span>{relevantFollowUp.dueDate}</span>
                  </div>
                  {followUpStatus && (
                    <span className={`px-2 py-0.5 text-[10px] rounded-full font-semibold ${followUpStatus.color}`}>
                        {followUpStatus.text}
                    </span>
                  )}
              </div>
          ) : (
            <>
              <span className="whitespace-nowrap overflow-hidden text-ellipsis">{lastMessage}</span>
              {read && (
                <i className="fas fa-check-double text-[#53bdeb] ml-2 flex-shrink-0"></i>
              )}
              {!read && (
                <i className="fas fa-check-double text-[var(--text-secondary)] ml-2 flex-shrink-0"></i>
              )}
            </>
          )}
        </div>
        
        {/* Line 4: Status and Source Tags */}
        <div className="flex items-center gap-2 mt-2 flex-wrap">
            <span className={`px-2 py-0.5 text-[10px] rounded-full font-semibold ${getLeadStatusColorClass(leadStatus)}`}>
                {leadStatus}
            </span>
            <span className="px-2 py-0.5 text-[10px] rounded-full font-semibold bg-[var(--light-bg)] text-[var(--text-secondary)]">
                {leadSource}
            </span>
            {owner && (
              <span className="px-2 py-0.5 text-[10px] rounded-full font-semibold bg-gray-700 text-gray-300 flex items-center gap-1" title={`Owned by ${owner.name}`}>
                  <i className="fas fa-user-tag text-xs"></i>
                  {owner.name.split(' ')[0]}
              </span>
            )}
        </div>
      </div>
    </div>
  );
};

export default ChatItem;