
import React from 'react';
// FIX: Import the 'LeadStatus' type to resolve a 'Cannot find name' error.
import { Lead, TaskStatus, TaskPriority, AgreementStatus, BookingStatus, PossessionStatus, LifecycleStage, LeadLifecycleStatus, LeadStatus, User } from '../types';
import Avatar from './Avatar';

interface LeadDetailProps {
  lead: Lead;
  users: User[];
  onAddPropertyImage: (leadId: string, base64Image: string) => void;
  onRemovePropertyImage: (leadId: string, imageId: string) => void;
  onUpdateLeadLifecycle: (leadId: string, stage: LifecycleStage, newStatus: LeadLifecycleStatus) => void;
  onUpdateLeadOwner: (leadId: string, ownerId: string) => void;
  onToggleEditLeadModal: (lead: Lead) => void;
}

// New component for the status item with tooltip
const LifecycleStatusItem: React.FC<{
  icon: string;
  label: string;
  value: string;
  colorClass: string;
  description: React.ReactNode;
}> = ({ icon, label, value, colorClass, description }) => (
  <div className="bg-[var(--dark-bg)] p-4 rounded-lg flex items-start gap-4">
    <div className={`w-10 h-10 flex-shrink-0 rounded-full flex items-center justify-center text-xl ${colorClass}`}>
      <i className={icon}></i>
    </div>
    <div className="flex-1">
      <div className="flex items-center gap-2">
        <h4 className="text-sm font-semibold text-[var(--text-secondary)]">{label}</h4>
        <div className="relative group">
          <i className="fas fa-info-circle text-xs text-[var(--text-secondary)] cursor-pointer"></i>
          <div className="absolute bottom-full mb-2 w-64 p-3 bg-[var(--light-bg)] text-xs text-white rounded-md shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10 pointer-events-none -translate-x-1/2 left-1/2">
            {description}
          </div>
        </div>
      </div>
      <p className="text-base font-bold text-[var(--text-primary)] mt-1">{value}</p>
    </div>
  </div>
);

const LeadScoreGauge: React.FC<{ score: number }> = ({ score }) => {
    const radius = 36;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (score / 100) * circumference;
    
    let color = 'text-red-500';
    let text = 'Cold';
    if (score >= 70) { color = 'text-green-500'; text = 'Hot'; }
    else if (score >= 40) { color = 'text-yellow-500'; text = 'Warm'; }

    return (
        <div className="relative flex flex-col items-center">
             <div className="relative w-24 h-24">
                 <svg className="w-full h-full transform -rotate-90">
                     <circle
                         className="text-[var(--light-bg)]"
                         strokeWidth="8"
                         stroke="currentColor"
                         fill="transparent"
                         r={radius}
                         cx="48"
                         cy="48"
                     />
                     <circle
                         className={`${color} transition-all duration-1000 ease-out`}
                         strokeWidth="8"
                         strokeDasharray={circumference}
                         strokeDashoffset={offset}
                         strokeLinecap="round"
                         stroke="currentColor"
                         fill="transparent"
                         r={radius}
                         cx="48"
                         cy="48"
                     />
                 </svg>
                 <div className="absolute top-0 left-0 w-full h-full flex items-center justify-center flex-col">
                     <span className={`text-2xl font-bold ${color}`}>{score}</span>
                 </div>
             </div>
             <span className={`text-sm font-bold mt-1 ${color}`}>{text} Lead</span>
        </div>
    );
};

const LeadDetail: React.FC<LeadDetailProps> = ({ lead, users, onAddPropertyImage, onRemovePropertyImage, onUpdateLeadLifecycle, onUpdateLeadOwner, onToggleEditLeadModal }) => {
  if (!lead) {
    return (
      <div className="flex-1 p-5 flex flex-col items-center justify-center text-[var(--text-secondary)]">
        No lead selected.
      </div>
    );
  }

  // Calculate Lead Score
  const calculateLeadScore = () => {
      let score = 20; // Base score
      if (lead.email) score += 10;
      if (lead.phone) score += 10;
      if (lead.budget) score += 10;
      if (lead.preferredLocation) score += 5;
      
      if (lead.leadStatus === 'Qualified') score += 20;
      if (lead.leadStatus === 'Contacted') score += 10;
      if (lead.leadStatus === 'Converted') score = 100;
      
      if (lead.siteVisits && lead.siteVisits.length > 0) score += 15;
      if (lead.tasks && lead.tasks.filter(t => t.status === 'Completed').length > 0) score += 10;

      return Math.min(score, 100);
  };
  
  const leadScore = calculateLeadScore();
  
  const getNextBestAction = (score: number, status: string) => {
      if (status === 'Converted') return "Ask for referrals or testimonials.";
      if (score > 80) return "Schedule closing meeting immediately.";
      if (score > 60) return "Propose a site visit or send customized offers.";
      if (score > 40) return "Follow up with more property details.";
      return "Qualify lead with initial discovery call.";
  };


  // Helper to determine badge color based on status
  const getLeadStatusColorClass = (status: string) => {
    switch (status) {
      case 'New':
        return 'bg-blue-600';
      case 'Contacted':
        return 'bg-yellow-600';
      case 'Qualified':
        return 'bg-green-600';
      case 'Unqualified':
        return 'bg-red-600';
      case 'Converted':
        return 'bg-[var(--primary-color)]';
      default:
        return 'bg-gray-600';
    }
  };

  const getTaskPriorityColorClass = (priority: TaskPriority) => {
    switch (priority) {
      case 'Low':
        return 'bg-gray-500';
      case 'Medium':
        return 'bg-yellow-600';
      case 'High':
        return 'bg-red-600';
      default:
        return 'bg-gray-600';
    }
  };

  const getTaskStatusColorClass = (status: TaskStatus) => {
    switch (status) {
      case 'Pending':
        return 'bg-blue-600';
      case 'Completed':
        return 'bg-green-600';
      case 'Overdue':
        return 'bg-red-700';
      default:
        return 'bg-gray-600';
    }
  };

  const isOverdue = (dueDate: string, status: TaskStatus) => {
    if (status === 'Completed') return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Normalize today's date
    const due = new Date(dueDate);
    due.setHours(0, 0, 0, 0); // Normalize due date
    return due < today;
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          onAddPropertyImage(lead.id, reader.result);
        }
      };
      reader.readAsDataURL(file);
      event.target.value = ''; // Clear the input so same file can be uploaded again
    }
  };

  const handleRemoveImage = (imageId: string) => {
    onRemovePropertyImage(lead.id, imageId);
  };

  // Helper objects for descriptions and colors
  const statusDescriptions = {
    leadProject: "This is the specific real estate project the lead is interested in.",
    leadDate: "The date when the lead first contacted you or was entered into the system.",
    siteVisit: (
      <>
        Tracks a potential customer's visit to the property.
        <ul className="list-disc list-inside mt-1">
          <li><strong>Visit Scheduled:</strong> A visit is booked.</li>
          <li><strong>Completed:</strong> The lead has visited the site.</li>
          <li><strong>Canceled:</strong> The visit was called off.</li>
        </ul>
      </>
    ),
  };
  
  // Color helpers for new statuses
  const getBookingStatusColorClass = (status: BookingStatus) => {
    switch (status) {
      case 'Pending': return 'bg-yellow-600/80 text-yellow-100';
      case 'Booked': return 'bg-green-600/80 text-green-100';
      default: return 'bg-gray-600/80 text-gray-100';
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
  
  const handleStatusChange = (stage: LifecycleStage, newStatus: LeadLifecycleStatus) => {
    onUpdateLeadLifecycle(lead.id, stage, newStatus);
  };

  const handleOwnerChange = (newOwnerId: string) => {
    onUpdateLeadOwner(lead.id, newOwnerId);
  };

  const LifecycleStageEditor: React.FC<{
    icon: string;
    label: string;
    stage: LifecycleStage;
    currentValue: string;
    options: { value: string; label: string }[];
    colorClass: string;
  }> = ({ icon, label, stage, currentValue, options, colorClass }) => (
    <div className="bg-[var(--dark-bg)] p-4 rounded-lg flex items-start gap-4">
      <div className={`w-10 h-10 flex-shrink-0 rounded-full flex items-center justify-center text-xl ${colorClass}`}>
        <i className={icon} />
      </div>
      <div className="flex-1">
        <label htmlFor={`${stage}-select`} className="text-sm font-semibold text-[var(--text-secondary)] cursor-pointer">{label}</label>
        <div className="relative">
          <select
            id={`${stage}-select`}
            value={currentValue}
            onChange={(e) => handleStatusChange(stage, e.target.value as LeadLifecycleStatus)}
            className="w-full mt-1 bg-transparent text-base font-bold text-[var(--text-primary)] border-none focus:outline-none cursor-pointer appearance-none pr-6"
            style={{ WebkitAppearance: 'none', MozAppearance: 'none' }}
          >
            {options.map(opt => <option key={opt.value} value={opt.value} className="bg-[var(--medium-bg)] text-[var(--text-primary)]">{opt.label}</option>)}
          </select>
          <i className="fas fa-chevron-down absolute right-0 top-1/2 -translate-y-1/2 text-xs text-[var(--text-secondary)] pointer-events-none"></i>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex-1 p-5 overflow-y-auto bg-[var(--dark-bg)]">
      
      {/* Header Card */}
      <div className="bg-[var(--medium-bg)] p-6 rounded-lg shadow-md mb-6">
          <div className="flex flex-col sm:flex-row gap-6 items-center sm:items-start">
              {/* Left: Avatar & Basics */}
              <div className="flex flex-col items-center sm:w-1/3 border-b sm:border-b-0 sm:border-r border-[var(--border-color)] pb-6 sm:pb-0 sm:pr-6">
                <Avatar initials={lead.avatarInitials} size="lg" chatStatus={lead.chatStatus} />
                <h2 className="text-2xl font-bold mt-4 text-[var(--text-primary)] flex items-center gap-3 text-center">
                    <span>{lead.name}</span>
                    <button
                        onClick={() => onToggleEditLeadModal(lead)}
                        className="text-[var(--text-secondary)] hover:text-[var(--primary-color)] text-base"
                        title="Edit Lead Details"
                    >
                        <i className="fas fa-pencil-alt"></i>
                    </button>
                </h2>
                <p className={`text-sm mt-1 ${lead.chatStatus === 'online' ? 'text-[var(--primary-color)]' : 'text-[var(--text-secondary)]'}`}>
                  {lead.chatStatus === 'online' ? 'Online' : 'Offline'}
                </p>
                 <div className="relative mt-4">
                    <select
                        value={lead.leadStatus}
                        onChange={(e) => handleStatusChange('leadStatus', e.target.value as LeadStatus)}
                        className={`px-4 py-2 rounded-full text-sm font-bold text-white ${getLeadStatusColorClass(lead.leadStatus)} border-2 border-transparent focus:outline-none focus:border-white appearance-none text-center cursor-pointer pr-8 shadow-sm`}
                        style={{ WebkitAppearance: 'none', MozAppearance: 'none' }}
                        aria-label="Change lead status"
                    >
                        <option value="New" className="bg-[var(--medium-bg)]">New</option>
                        <option value="Contacted" className="bg-[var(--medium-bg)]">Contacted</option>
                        <option value="Qualified" className="bg-[var(--medium-bg)]">Qualified</option>
                        <option value="Unqualified" className="bg-[var(--medium-bg)]">Unqualified</option>
                        <option value="Converted" className="bg-[var(--medium-bg)]">Converted</option>
                    </select>
                    <i className="fas fa-chevron-down absolute right-3 top-1/2 -translate-y-1/2 text-xs text-white pointer-events-none"></i>
                </div>
              </div>

              {/* Right: AI Score & Contact */}
              <div className="flex-1 w-full flex flex-col sm:flex-row gap-6 items-center justify-around">
                  <div className="flex flex-col gap-4 w-full sm:w-auto">
                      <h3 className="text-sm font-bold text-[var(--text-secondary)] uppercase tracking-wider mb-1">Contact Info</h3>
                       <div className="flex items-center gap-3 text-[var(--text-primary)]">
                            <div className="w-8 h-8 rounded-full bg-[var(--dark-bg)] flex items-center justify-center text-[var(--primary-color)]">
                                <i className="fas fa-envelope"></i>
                            </div>
                            <span>{lead.email}</span>
                        </div>
                        <div className="flex items-center gap-3 text-[var(--text-primary)]">
                            <div className="w-8 h-8 rounded-full bg-[var(--dark-bg)] flex items-center justify-center text-[var(--primary-color)]">
                                <i className="fas fa-phone"></i>
                            </div>
                            <span>{lead.phone}</span>
                        </div>
                         <div className="flex items-center gap-3 text-[var(--text-primary)]">
                             <div className="w-8 h-8 rounded-full bg-[var(--dark-bg)] flex items-center justify-center text-[var(--primary-color)]">
                                <i className="fas fa-user-tag"></i>
                            </div>
                            <div className="relative">
                                <select
                                    value={lead.ownerId}
                                    onChange={(e) => handleOwnerChange(e.target.value)}
                                    className="bg-transparent border-none text-[var(--text-primary)] focus:outline-none cursor-pointer pr-4 appearance-none"
                                >
                                    {users.map(user => (
                                    <option key={user.id} value={user.id} className="bg-[var(--medium-bg)]">{user.name}</option>
                                    ))}
                                </select>
                                <i className="fas fa-pencil-alt absolute right-0 top-1/2 -translate-y-1/2 text-[10px] text-[var(--text-secondary)] pointer-events-none"></i>
                            </div>
                        </div>
                  </div>
                  
                  {/* Lead AI Insights */}
                  <div className="bg-[var(--dark-bg)] rounded-xl p-4 border border-[var(--light-bg)] flex flex-col items-center w-full sm:w-64">
                      <div className="flex items-center gap-2 mb-2">
                          <i className="fas fa-robot text-[var(--primary-color)]"></i>
                          <span className="text-xs font-bold text-[var(--text-secondary)] uppercase">AI Insight</span>
                      </div>
                      <LeadScoreGauge score={leadScore} />
                      <div className="mt-3 pt-3 border-t border-[var(--light-bg)] w-full text-center">
                          <p className="text-[10px] text-[var(--text-secondary)] mb-1">Next Best Action:</p>
                          <p className="text-xs font-semibold text-[var(--text-primary)] leading-tight">{getNextBestAction(leadScore, lead.leadStatus)}</p>
                      </div>
                  </div>
              </div>
          </div>
      </div>

      <div className="bg-[var(--medium-bg)] p-6 rounded-lg shadow-md mb-6">
        <h3 className="text-lg font-semibold mb-4 text-[var(--text-primary)]">Lead Lifecycle Status</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <LifecycleStatusItem 
            icon="fas fa-building"
            label="Lead Project"
            value={lead.leadProject}
            colorClass="bg-gray-600/80 text-gray-100"
            description={statusDescriptions.leadProject}
          />
          <LifecycleStatusItem 
            icon="fas fa-calendar-day"
            label="Lead Date"
            value={lead.leadDate}
            colorClass="bg-gray-600/80 text-gray-100"
            description={statusDescriptions.leadDate}
          />
           <LifecycleStatusItem 
            icon="fas fa-map-marked-alt"
            label="Site Visit Status"
            value={lead.siteVisits.length > 0 ? lead.siteVisits[lead.siteVisits.length-1].status : 'Not Scheduled'}
            colorClass="bg-blue-600/80 text-blue-100"
            description={statusDescriptions.siteVisit}
          />
          <LifecycleStageEditor
            icon="fas fa-file-signature"
            label="Booking Status"
            stage="bookingStatus"
            currentValue={lead.bookingStatus}
            options={[{value: 'Pending', label: 'Pending'}, {value: 'Booked', label: 'Booked'}]}
            colorClass={getBookingStatusColorClass(lead.bookingStatus)}
          />
          <LifecycleStageEditor
            icon="fas fa-file-contract"
            label="Agreement Status"
            stage="agreementStatus"
            currentValue={lead.agreementStatus}
            options={[
              {value: 'Drafted', label: 'Drafted'}, 
              {value: 'Sent for Signature', label: 'Sent for Signature'},
              {value: 'Registered', label: 'Registered'}
            ]}
            colorClass={getAgreementStatusColorClass(lead.agreementStatus)}
          />
          <LifecycleStageEditor
            icon="fas fa-key"
            label="Possession Status"
            stage="possessionStatus"
            currentValue={lead.possessionStatus}
            options={[
              {value: 'Pending', label: 'Pending'}, 
              {value: 'Scheduled', label: 'Scheduled'},
              {value: 'Handed Over', label: 'Handed Over'}
            ]}
            colorClass={getPossessionStatusColorClass(lead.possessionStatus)}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
           <div className="bg-[var(--medium-bg)] p-6 rounded-lg shadow-md">
            <h3 className="text-lg font-semibold mb-4 text-[var(--text-primary)]">Lead Source</h3>
            <p className="text-[var(--text-secondary)] leading-relaxed flex items-center">
            <i className="fas fa-bullhorn mr-3 text-[var(--primary-color)]"></i>
            <span>
                {lead.channelSource && `${lead.channelSource} > `}
                {lead.leadSource || "Not specified."}
            </span>
            </p>
        </div>

        <div className="bg-[var(--medium-bg)] p-6 rounded-lg shadow-md">
            <h3 className="text-lg font-semibold mb-4 text-[var(--text-primary)]">Lead Preferences</h3>
            <div className="grid grid-cols-2 gap-4">
            <div>
                <p className="text-sm font-medium text-[var(--text-secondary)]">Initial Interest</p>
                <div className="flex flex-wrap gap-2 mt-1">
                {lead.initialInterest.length > 0 ? (
                    lead.initialInterest.map(interest => (
                    <span key={interest} className="px-2 py-1 text-xs rounded-full font-semibold bg-[var(--light-bg)] text-[var(--text-secondary)]">
                        {interest}
                    </span>
                    ))
                ) : (
                    <p className="text-sm text-[var(--text-secondary)]">Not specified.</p>
                )}
                </div>
            </div>
            <div>
                <p className="text-sm font-medium text-[var(--text-secondary)]">Preferred Location</p>
                <p className="text-sm text-[var(--text-primary)] mt-1">{lead.preferredLocation || "Not specified."}</p>
            </div>
            <div>
                <p className="text-sm font-medium text-[var(--text-secondary)]">Budget</p>
                <p className="text-sm text-[var(--text-primary)] mt-1">{lead.budget || "Not specified."}</p>
            </div>
            <div>
                <p className="text-sm font-medium text-[var(--text-secondary)]">Client Profile</p>
                <p className="text-sm text-[var(--text-primary)] mt-1">{lead.clientProfile || "Not specified."}</p>
            </div>
             <div className="col-span-2">
                <p className="text-sm font-medium text-[var(--text-secondary)]">Current Living Place</p>
                <p className="text-sm text-[var(--text-primary)] mt-1">{lead.livingPlace || "Not specified."}</p>
            </div>
            </div>
        </div>
      </div>

      <div className="bg-[var(--medium-bg)] p-6 rounded-lg shadow-md mb-6">
        <h3 className="text-lg font-semibold mb-4 text-[var(--text-primary)]">Property Images</h3>
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-center p-4 border-2 border-dashed border-[var(--border-color)] rounded-md cursor-pointer hover:border-[var(--primary-color)] transition-colors">
            <label htmlFor="image-upload" className="flex flex-col items-center cursor-pointer text-[var(--text-secondary)]">
              <i className="fas fa-cloud-upload-alt text-3xl mb-2 text-[var(--primary-color)]"></i>
              <span className="text-sm">Click to upload property images</span>
              <input
                id="image-upload"
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleImageUpload}
                aria-label="Upload property image"
              />
            </label>
          </div>
          {lead.propertyImages.length === 0 ? (
            <p className="text-[var(--text-secondary)] text-center">No images uploaded for this property yet.</p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {lead.propertyImages.map((image) => (
                <div key={image.id} className="relative group w-full pt-[75%] rounded-md overflow-hidden shadow-sm"> {/* Using pt-[75%] for 4:3 aspect ratio */}
                  <img src={image.url} alt="Property" className="absolute top-0 left-0 w-full h-full object-cover" />
                  <button
                    onClick={() => handleRemoveImage(image.id)}
                    className="absolute top-2 right-2 bg-red-600 text-white p-1 rounded-full text-xs opacity-0 group-hover:opacity-100 transition-opacity focus:opacity-100"
                    aria-label="Remove image"
                  >
                    <i className="fas fa-times"></i>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="bg-[var(--medium-bg)] p-6 rounded-lg shadow-md mb-6">
        <h3 className="text-lg font-semibold mb-4 text-[var(--text-primary)]">Tasks</h3>
        {lead.tasks.length === 0 ? (
          <p className="text-[var(--text-secondary)]">No tasks assigned for this lead.</p>
        ) : (
          <div className="space-y-4">
            {lead.tasks.map((task) => (
              <div key={task.id} className="border border-[var(--border-color)] p-4 rounded-md">
                <div className="flex justify-between items-start mb-2">
                  <p className="font-semibold text-[var(--text-primary)]">{task.title}</p>
                  <div className="flex gap-2">
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold text-white ${getTaskPriorityColorClass(task.priority)}`}>
                      {task.priority}
                    </span>
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold text-white ${getTaskStatusColorClass(task.status)}`}>
                      {isOverdue(task.dueDate, task.status) ? 'Overdue' : task.status}
                    </span>
                  </div>
                </div>
                {task.description && (
                  <p className="text-sm text-[var(--text-secondary)] mt-1">
                    {task.description}
                  </p>
                )}
                <div className="flex items-center text-sm text-[var(--text-secondary)] mt-2">
                  <i className="far fa-calendar-check mr-2 text-[var(--primary-color)]"></i>
                  <span>Due: {task.dueDate}</span>
                  <i className="fas fa-user-tag ml-4 mr-2 text-[var(--primary-color)]"></i>
                  <span>Assigned to: {task.assignedTo}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default LeadDetail;
