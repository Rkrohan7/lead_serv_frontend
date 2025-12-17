


import React from 'react';
import { Lead, Message, TaskStatus, SiteVisitStatus, LifecycleStage, LeadLifecycleStatus, User, Project, PaymentPlan, CustomerDocument, BookingDetails } from '../types';
import Avatar from './Avatar';
import MessageBubble from './MessageBubble';
import LeadDetail from './LeadDetail'; // Import the new LeadDetail component
import BookingDetailTab from './BookingDetailTab';
import DocumentHub from './DocumentHub';
import { v4 as uuidv4 } from 'uuid'; // For generating unique IDs for new messages

type ContentTab = 'chat' | 'history' | 'details' | 'siteVisit' | 'booking' | 'documents';

interface MainContentProps {
  selectedLead: Lead | null;
  users: User[];
  projects: Project[];
  paymentPlans: PaymentPlan[];
  onSendMessage: (leadId: string, message: Message) => void;
  onBackButtonClick: () => void;
  onToggleFollowUpModal: () => void; // New Prop
  onToggleEditLeadModal: (lead: Lead) => void;
  onToggleBookingModal: (leadId: string) => void;
  onToggleEditBookingModal: (leadId: string) => void;
  onUpdateBooking: (leadId: string, bookingDetails: BookingDetails, close?: boolean) => void; // Updated signature
  // Add new props for image handling
  onAddPropertyImage: (leadId: string, base64Image: string) => void;
  onRemovePropertyImage: (leadId: string, imageId: string) => void;
  onUpdateTaskStatus: (leadId: string, taskId: string, newStatus: TaskStatus) => void;
  onUpdateLeadLifecycle: (leadId: string, stage: LifecycleStage, newStatus: LeadLifecycleStatus) => void;
  onUpdateLeadOwner: (leadId: string, ownerId: string) => void;
  onUpdateApplicantDocument: (leadId: string, applicantId: string, docType: string, newDoc: CustomerDocument) => void;
}

const PlaceholderContent: React.FC<{title: string; message: string; icon: string}> = ({ title, message, icon }) => (
    <div className="flex-1 p-5 flex flex-col items-center justify-center text-center text-[var(--text-secondary)]">
      <div className="p-8 bg-[var(--medium-bg)] rounded-lg shadow-lg max-w-sm border border-[var(--border-color)]">
        <i className={`${icon} text-4xl mb-4 text-[var(--primary-color)]`}></i>
        <h3 className="text-xl font-bold text-[var(--text-primary)] mb-2">{title}</h3>
        <p className="text-sm">{message}</p>
      </div>
    </div>
);


const MainContent: React.FC<MainContentProps> = ({
  selectedLead,
  users,
  projects,
  paymentPlans,
  onSendMessage,
  onBackButtonClick,
  onToggleFollowUpModal,
  onToggleEditLeadModal,
  onToggleBookingModal,
  onToggleEditBookingModal,
  onUpdateBooking,
  onAddPropertyImage,
  onRemovePropertyImage,
  onUpdateTaskStatus,
  onUpdateLeadLifecycle,
  onUpdateLeadOwner,
  onUpdateApplicantDocument,
}) => {
  const [inputMessage, setInputMessage] = React.useState<string>('');
  const [activeContentTab, setActiveContentTab] = React.useState<ContentTab>('chat'); // New state for content tabs
  const chatContainerRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    // Scroll to bottom when messages change or component mounts
    if (activeContentTab === 'chat' && chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [selectedLead?.messages, activeContentTab]); // Added activeContentTab to dependency array

  React.useEffect(() => {
    // Reset to chat tab when a new lead is selected
    setActiveContentTab('chat');
  }, [selectedLead?.id]); // Reset tab when selectedLead changes

  const handleSendMessage = React.useCallback(() => {
    if (inputMessage.trim() === '' || !selectedLead) return;

    const newMessage: Message = {
      id: uuidv4(),
      content: inputMessage.trim(),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      sender: 'sent',
    };

    onSendMessage(selectedLead.id, newMessage);
    setInputMessage('');

    // Simulate a reply from the AI/Lead after a short delay
    setTimeout(() => {
      const replyMessage: Message = {
        id: uuidv4(),
        content: `Thanks for your message, ${selectedLead.name.split(' ')[0]}. I'll get back to you shortly.`,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        sender: 'received',
      };
      onSendMessage(selectedLead.id, replyMessage);
    }, 1500);
  }, [inputMessage, selectedLead, onSendMessage]);

  const handleKeyPress = React.useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'Enter') {
        handleSendMessage();
      }
    },
    [handleSendMessage]
  );
  
  const getSiteVisitStatusColorClass = (status: SiteVisitStatus) => {
    switch (status) {
      case 'Visit Scheduled':
        return 'bg-indigo-600';
      case 'Completed':
        return 'bg-green-600';
      case 'Canceled':
        return 'bg-red-600';
      default:
        return 'bg-gray-600';
    }
  };

  if (!selectedLead) {
    return (
      <div className="flex-1 main-content-bg flex flex-col justify-center items-center text-[var(--text-secondary)] text-xl">
        Select a lead to start chatting.
      </div>
    );
  }

  const renderContent = () => {
    if (activeContentTab === 'chat') {
      return (
        <>
          {/* Chat Container */}
          <div ref={chatContainerRef} className="flex-1 p-5 overflow-y-auto flex flex-col gap-4">
            {selectedLead.messages.map((message) => (
              <MessageBubble key={message.id} message={message} />
            ))}
          </div>

          {/* Input Container */}
          <div className="bg-[var(--medium-bg)] p-4 flex items-center gap-4 sticky bottom-0 z-10">
            <i className="far fa-smile text-[var(--text-secondary)] cursor-pointer text-lg"></i>
            <i className="fas fa-paperclip text-[var(--text-secondary)] cursor-pointer text-lg"></i>
            <input
              type="text"
              className="flex-1 bg-[var(--input-bg)] rounded-full px-5 py-3 border border-[var(--border-color)] text-[var(--text-primary)] outline-none text-base"
              placeholder="Type a message"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyPress={handleKeyPress}
            />
            {inputMessage.trim() ? (
              <button
                onClick={handleSendMessage}
                className="bg-[var(--primary-color)] w-11 h-11 rounded-full flex items-center justify-center text-white transition-transform transform hover:scale-110 flex-shrink-0"
                aria-label="Send message"
              >
                <i className="fas fa-paper-plane"></i>
              </button>
            ) : (
              <i className="fas fa-microphone text-[var(--text-secondary)] cursor-pointer text-lg"></i>
            )}
          </div>
        </>
      );
    }

    if (activeContentTab === 'history') {
      const followUpTasks = selectedLead.tasks
        .filter(task => task.title.startsWith('Follow-up:'))
        .sort((a, b) => new Date(b.dueDate).getTime() - new Date(a.dueDate).getTime()); // Sort descending by date

      const isOverdue = (dueDate: string, status: TaskStatus) => {
        if (status === 'Completed') return false;
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const due = new Date(dueDate);
        return due < today;
      };

      const summary = followUpTasks.reduce((acc, task) => {
        acc.total++;
        if (task.status === 'Completed') {
          acc.completed++;
        } else if (isOverdue(task.dueDate, task.status)) {
          acc.overdue++;
        } else {
          acc.pending++;
        }
        return acc;
      }, { total: 0, pending: 0, completed: 0, overdue: 0 });

      const parseFollowUpDescription = (description: string) => {
        const timeMatch = description.match(/Scheduled for (.*?)\. /);
        const notesMatch = description.match(/Notes: (.*)/s);
        return {
          time: timeMatch ? timeMatch[1] : 'N/A',
          notes: notesMatch ? (notesMatch[1] === 'N/A' ? '' : notesMatch[1]) : '',
        };
      };

      const getIconClass = (type: string) => {
        switch (type) {
          case 'Call': return 'fas fa-phone';
          case 'Email': return 'fas fa-envelope';
          case 'Meeting': return 'fas fa-users';
          default: return 'fas fa-calendar-check';
        }
      };
      
      const getStatusDetails = (task: typeof followUpTasks[0]) => {
          if (task.status === 'Completed') {
              return { text: 'Completed', color: 'bg-green-600' };
          }
          if (isOverdue(task.dueDate, task.status)) {
              return { text: 'Overdue', color: 'bg-red-600' };
          }
          return { text: 'Pending', color: 'bg-blue-600' };
      };

      const SummaryCard: React.FC<{ title: string; count: number; icon: string; color: string }> = ({ title, count, icon, color }) => (
        <div className="bg-[var(--medium-bg)] p-4 rounded-lg flex items-center gap-4 border border-[var(--border-color)]">
          <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white ${color}`}>
            <i className={icon}></i>
          </div>
          <div>
            <p className="text-2xl font-bold text-[var(--text-primary)]">{count}</p>
            <p className="text-xs text-[var(--text-secondary)]">{title}</p>
          </div>
        </div>
      );

      return (
        <div className="flex-1 p-5 overflow-y-auto bg-[var(--dark-bg)]">
          {followUpTasks.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center">
                <i className="far fa-calendar-times text-5xl text-[var(--text-secondary)] mb-4"></i>
                <h3 className="text-xl font-semibold text-[var(--text-primary)]">No Follow-ups Scheduled</h3>
                <p className="text-[var(--text-secondary)] mt-2 max-w-sm">Keep track of your communication by scheduling a call, email, or meeting with this lead.</p>
                <button 
                    onClick={onToggleFollowUpModal}
                    className="mt-6 px-5 py-2 rounded-md bg-[var(--primary-color)] text-white font-medium hover:bg-[#128c7e] transition-colors flex items-center gap-2"
                >
                    <i className="fas fa-plus"></i> Schedule First Follow-up
                </button>
            </div>
          ) : (
            <>
              {/* Summary Section */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                <SummaryCard title="Total Follow-ups" count={summary.total} icon="fas fa-list-ol" color="bg-gray-600" />
                <SummaryCard title="Pending" count={summary.pending} icon="far fa-clock" color="bg-blue-600" />
                <SummaryCard title="Completed" count={summary.completed} icon="fas fa-check-circle" color="bg-green-600" />
                <SummaryCard title="Overdue" count={summary.overdue} icon="fas fa-exclamation-triangle" color="bg-red-600" />
              </div>
              
              {/* Timeline Section */}
              <div className="relative pl-8">
                <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-[var(--border-color)]"></div>
                {followUpTasks.map((task, index) => {
                  const { time, notes } = parseFollowUpDescription(task.description || '');
                  const followUpType = task.title.replace('Follow-up: ', '');
                  const status = getStatusDetails(task);
                  
                  return (
                    <div key={task.id} className={`relative mb-8 ${index === followUpTasks.length - 1 ? 'pb-0' : ''}`}>
                      <div className="absolute -left-4 top-1 w-8 h-8 rounded-full bg-[var(--medium-bg)] border-4 border-[var(--dark-bg)] flex items-center justify-center">
                        <i className={`${getIconClass(followUpType)} text-[var(--primary-color)] text-sm`}></i>
                      </div>
                      <div className="ml-8 bg-[var(--medium-bg)] p-4 rounded-lg shadow-md border border-[var(--border-color)]">
                        <div className="flex flex-col sm:flex-row justify-between sm:items-start mb-2">
                          <p className="font-semibold text-[var(--text-primary)]">{task.title}</p>
                          <span className={`px-2 py-1 rounded-full text-xs font-semibold text-white ${status.color} mt-2 sm:mt-0`}>
                            {status.text}
                          </span>
                        </div>
                        <div className="flex items-center text-sm text-[var(--text-secondary)] mb-2 flex-wrap gap-x-4 gap-y-1">
                          <div className="flex items-center" title="Due Date">
                            <i className="far fa-calendar-alt mr-2 text-[var(--primary-color)]"></i>
                            <span>{task.dueDate}</span>
                          </div>
                          <div className="flex items-center" title="Time">
                            <i className="far fa-clock mr-2 text-[var(--primary-color)]"></i>
                            <span>{time}</span>
                          </div>
                          <div className="flex items-center" title="Assigned To">
                            <i className="fas fa-user-tag mr-2 text-[var(--primary-color)]"></i>
                            <span>{task.assignedTo}</span>
                          </div>
                        </div>
                        {notes && (
                          <p className="text-sm text-[var(--text-secondary)] mt-3 italic border-l-2 border-[var(--primary-color)] pl-3 bg-[var(--dark-bg)] p-2 rounded-r-md">
                            {notes}
                          </p>
                        )}
                        {task.status !== 'Completed' && (
                            <div className="flex justify-end mt-4">
                                <button
                                    onClick={() => onUpdateTaskStatus(selectedLead.id, task.id, 'Completed')}
                                    className="px-4 py-1.5 text-xs rounded-md bg-green-600 text-white font-medium hover:bg-green-700 transition-colors flex items-center gap-2"
                                >
                                    <i className="fas fa-check"></i> Mark as Complete
                                </button>
                            </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      );
    }
    
    if (activeContentTab === 'details') {
      return (
        <LeadDetail
          lead={selectedLead}
          users={users}
          onAddPropertyImage={onAddPropertyImage}
          onRemovePropertyImage={onRemovePropertyImage}
          onUpdateLeadLifecycle={onUpdateLeadLifecycle}
          onUpdateLeadOwner={onUpdateLeadOwner}
          onToggleEditLeadModal={onToggleEditLeadModal}
        />
      );
    }
    
    if (activeContentTab === 'siteVisit') {
      return (
        <div className="flex-1 p-5 overflow-y-auto bg-[var(--dark-bg)]">
          <div className="bg-[var(--medium-bg)] p-6 rounded-lg shadow-md mb-6">
            <h3 className="text-lg font-semibold mb-4 text-[var(--text-primary)]">Site Visits</h3>
            {selectedLead.siteVisits.length === 0 ? (
              <p className="text-[var(--text-secondary)] text-center">No site visits scheduled for this lead.</p>
            ) : (
              <div className="space-y-4">
                {selectedLead.siteVisits.map((visit) => (
                  <div key={visit.id} className="border border-[var(--border-color)] p-4 rounded-md bg-[var(--dark-bg)]">
                    <div className="flex justify-between items-start mb-2">
                      <p className="font-semibold text-[var(--text-primary)]">{visit.propertyOfInterest}</p>
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold text-white ${getSiteVisitStatusColorClass(visit.status)}`}>
                        {visit.status}
                      </span>
                    </div>
                    <div className="flex items-center text-sm text-[var(--text-secondary)] mb-1 flex-wrap gap-x-4 gap-y-1">
                      <div className="flex items-center">
                        <i className="far fa-calendar-alt mr-2 text-[var(--primary-color)]"></i>
                        <span>{visit.date}</span>
                      </div>
                      <div className="flex items-center">
                        <i className="far fa-clock mr-2 text-[var(--primary-color)]"></i>
                        <span>{visit.time}</span>
                      </div>
                    </div>
                    {visit.notes && (
                      <p className="text-sm text-[var(--text-secondary)] mt-2 italic border-l-2 border-[var(--primary-color)] pl-3">
                        {visit.notes}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      );
    }
    
    if (activeContentTab === 'booking') {
        const projectForLead = projects.find(p => p.name === selectedLead.leadProject);
        return (
            <BookingDetailTab
                lead={selectedLead}
                project={projectForLead || null}
                paymentPlans={paymentPlans}
                onStartBooking={() => onToggleBookingModal(selectedLead.id)}
                onEditBooking={() => onToggleEditBookingModal(selectedLead.id)}
                onUpdateBooking={(leadId, details) => onUpdateBooking(leadId, details, false)}
            />
        );
    }

    if (activeContentTab === 'documents') {
        const projectForLead = projects.find(p => p.name === selectedLead.leadProject);
        return (
            <DocumentHub
              lead={selectedLead}
              project={projectForLead || null}
              onUpdateApplicantDocument={onUpdateApplicantDocument}
            />
        );
    }

    return null; // Should not happen
  };

  return (
    <div className="flex-1 main-content-bg flex flex-col relative">
      {/* Content Header */}
      <div className="bg-[var(--medium-bg)] p-4 flex justify-between items-center sticky top-0 z-10">
        <div className="flex items-center gap-4">
          <button onClick={onBackButtonClick} className="block md:hidden text-[var(--text-secondary)] text-lg">
            <i className="fas fa-arrow-left"></i>
          </button>
          <Avatar initials={selectedLead.avatarInitials} chatStatus={selectedLead.chatStatus} /> {/* Updated to chatStatus */}
          <div>
            <div className="text-[var(--text-primary)] font-semibold">
              {selectedLead.name} <span className="bg-[var(--primary-color)] text-[var(--dark-bg)] text-xs px-2 py-1 rounded-full ml-2 font-bold">SECURE</span>
            </div>
            <div className="text-xs text-[var(--text-secondary)]">
              {selectedLead.chatStatus === 'online' ? 'Online' : 'Offline'} {/* Updated to chatStatus */}
            </div>
          </div>
        </div>
        <div className="flex gap-3 sm:gap-5 text-[var(--text-secondary)] items-center">
          <a href={`tel:${selectedLead.phone}`} aria-label="Call lead" title={`Call ${selectedLead.name}`}>
            <i className="fas fa-phone-alt cursor-pointer text-lg hover:text-[var(--text-primary)] transition-colors"></i>
          </a>
          <i
            className="fas fa-calendar-plus cursor-pointer text-lg hover:text-[var(--text-primary)] transition-colors"
            onClick={onToggleFollowUpModal}
            role="button"
            aria-label="Schedule follow-up"
            tabIndex={0}
            onKeyPress={(e) => { if (e.key === 'Enter' || e.key === ' ') onToggleFollowUpModal(); }}
            title="Schedule Follow-up"
          ></i>
          <i className="fas fa-search cursor-pointer text-lg hover:text-[var(--text-primary)] transition-colors"></i>
          <i className="fas fa-paperclip cursor-pointer text-lg hover:text-[var(--text-primary)] transition-colors"></i>
          <i className="fas fa-ellipsis-v cursor-pointer text-lg hover:text-[var(--text-primary)] transition-colors"></i>
        </div>
      </div>

      {/* Tabs for Chat/Details */}
      <div className="flex flex-wrap bg-[var(--dark-bg)] border-b border-[var(--border-color)] sticky top-[72px] z-10">
        <button
          className={`px-6 py-3 text-center cursor-pointer border-b-2 transition-all text-sm whitespace-nowrap flex-shrink-0
            ${activeContentTab === 'chat' ? 'border-[var(--primary-color)] text-[var(--primary-color)]' : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--primary-color)] hover:border-[var(--primary-color)]'}`}
          onClick={() => setActiveContentTab('chat')}
        >
          Chat
        </button>
        <button
          className={`px-6 py-3 text-center cursor-pointer border-b-2 transition-all text-sm whitespace-nowrap flex-shrink-0
            ${activeContentTab === 'history' ? 'border-[var(--primary-color)] text-[var(--primary-color)]' : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--primary-color)] hover:border-[var(--primary-color)]'}`}
          onClick={() => setActiveContentTab('history')}
        >
          Follow-up History
        </button>
        <button
          className={`px-6 py-3 text-center cursor-pointer border-b-2 transition-all text-sm whitespace-nowrap flex-shrink-0
            ${activeContentTab === 'details' ? 'border-[var(--primary-color)] text-[var(--primary-color)]' : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--primary-color)] hover:border-[var(--primary-color)]'}`}
          onClick={() => setActiveContentTab('details')}
        >
          Lead Details
        </button>
        <button
          className={`px-6 py-3 text-center cursor-pointer border-b-2 transition-all text-sm whitespace-nowrap flex-shrink-0
            ${activeContentTab === 'siteVisit' ? 'border-[var(--primary-color)] text-[var(--primary-color)]' : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--primary-color)] hover:border-[var(--primary-color)]'}`}
          onClick={() => setActiveContentTab('siteVisit')}
        >
          Site Visits
        </button>
         <button
          className={`px-6 py-3 text-center cursor-pointer border-b-2 transition-all text-sm whitespace-nowrap flex-shrink-0
            ${activeContentTab === 'booking' ? 'border-[var(--primary-color)] text-[var(--primary-color)]' : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--primary-color)] hover:border-[var(--primary-color)]'}`}
          onClick={() => setActiveContentTab('booking')}
        >
          Booking Details
        </button>
        <button
          className={`px-6 py-3 text-center cursor-pointer border-b-2 transition-all text-sm whitespace-nowrap flex-shrink-0
            ${activeContentTab === 'documents' ? 'border-[var(--primary-color)] text-[var(--primary-color)]' : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--primary-color)] hover:border-[var(--primary-color)]'}`}
          onClick={() => setActiveContentTab('documents')}
        >
          Documents
        </button>
      </div>
      
      {renderContent()}

    </div>
  );
};

export default MainContent;
