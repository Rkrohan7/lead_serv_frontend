
import React from 'react';
import { Lead, LeadStatus, SiteVisit, Task, SiteVisitStatus, User, ActiveLeadTab, AgreementStatus, PossessionStatus } from '../types';
import { USER_AVATAR_INITIALS, USER_NAME, USER_ROLE } from '../constants';
import Avatar from './Avatar';
import ChatItem from './ChatItem';
import VisitItem from './VisitItem';

interface SidebarProps {
  leads: Lead[];
  users: User[];
  selectedLeadId: string | null;
  onSelectLead: (leadId: string) => void;
  onToggleNewLeadModal: () => void;
  onToggleSiteVisitModal: (visitToEdit?: SiteVisit) => void;
  onToggleFollowUpModal: () => void;
  onNavigateToAdmin: () => void;
  onLogout: () => void;
  onUpdateSiteVisitStatus: (leadId: string, visitId: string, newStatus: SiteVisitStatus) => void;
  onToggleBookingModal: (leadId: string) => void;
  onToggleTokenEntryModal: (leadId: string) => void;
}

// New type for the menu
type ActiveMenu = 'Leads' | 'Visits' | 'Booking' | 'Agreement' | 'Possession';

type ActiveVisitTab = 'Scheduled' | 'Pending' | 'Completed';
type ActiveBookingTab = 'Token Booking' | 'Confirmed Booking';

const leadTabs: ActiveLeadTab[] = ['Follow-up', 'Active', 'Inactive'];
const visitTabs: ActiveVisitTab[] = ['Scheduled', 'Pending', 'Completed'];
const bookingTabs: ActiveBookingTab[] = ['Token Booking', 'Confirmed Booking'];
const agreementTabs: (AgreementStatus | 'All')[] = ['All', 'Drafted', 'Sent for Signature', 'Registered'];
const possessionTabs: (PossessionStatus | 'All')[] = ['All', 'Pending', 'Scheduled', 'Handed Over'];


// Helper function to extract time from a task description
const parseTimeFromTaskDescription = (description?: string): string => {
    if (!description) return 'N/A';
    const timeMatch = description.match(/Scheduled for (.*?)\. /);
    return timeMatch ? timeMatch[1] : 'N/A';
};


const Sidebar: React.FC<SidebarProps> = ({
  leads,
  users,
  selectedLeadId,
  onSelectLead,
  onToggleNewLeadModal,
  onToggleSiteVisitModal,
  onToggleFollowUpModal,
  onNavigateToAdmin,
  onLogout,
  onUpdateSiteVisitStatus,
  onToggleBookingModal,
  onToggleTokenEntryModal,
}) => {
  const [searchTerm, setSearchTerm] = React.useState<string>('');
  const [isSearchPopupOpen, setIsSearchPopupOpen] = React.useState<boolean>(false);
  const [projectFilter, setProjectFilter] = React.useState<string>('all');
  const [statusFilter, setStatusFilter] = React.useState<string>('all');
  const [sourceFilter, setSourceFilter] = React.useState<string>('all');
  const [startDate, setStartDate] = React.useState<string>('');
  const [endDate, setEndDate] = React.useState<string>('');
  const [isFilterPopupOpen, setIsFilterPopupOpen] = React.useState(false);
  const [isAgendaPopupOpen, setIsAgendaPopupOpen] = React.useState(false); // New state for Agenda popup
  
  const searchPopupRef = React.useRef<HTMLDivElement>(null);
  const searchButtonRef = React.useRef<HTMLButtonElement>(null);
  const filterPopupRef = React.useRef<HTMLDivElement>(null);
  const filterButtonRef = React.useRef<HTMLButtonElement>(null);
  const agendaPopupRef = React.useRef<HTMLDivElement>(null); // Ref for Agenda popup
  const agendaButtonRef = React.useRef<HTMLButtonElement>(null); // Ref for Agenda button
  
  const [activeMenu, setActiveMenu] = React.useState<ActiveMenu>('Leads');
  const [activeLeadTab, setActiveLeadTab] = React.useState<ActiveLeadTab>('Active');
  const [activeVisitTab, setActiveVisitTab] = React.useState<ActiveVisitTab>('Scheduled');
  const [activeBookingTab, setActiveBookingTab] = React.useState<ActiveBookingTab>('Token Booking');
  const [activeAgreementTab, setActiveAgreementTab] = React.useState<AgreementStatus | 'All'>('All');
  const [activePossessionTab, setActivePossessionTab] = React.useState<PossessionStatus | 'All'>('All');

  const menuItems: { id: ActiveMenu; label: string; icon: string }[] = [
    { id: 'Leads', label: 'Leads', icon: 'fas fa-users' },
    { id: 'Visits', label: 'Visits', icon: 'fas fa-map-marked-alt' },
    { id: 'Booking', label: 'Booking', icon: 'fas fa-file-signature' },
    { id: 'Agreement', label: 'Agreement', icon: 'fas fa-file-contract' },
    { id: 'Possession', label: 'Possession', icon: 'fas fa-key' },
  ];

  const filterOptions = React.useMemo(() => {
    const projects = ['all', ...Array.from(new Set(leads.map(lead => lead.leadProject)))];
    const statuses: Array<'all' | LeadStatus> = ['all', 'New', 'Contacted', 'Qualified', 'Unqualified', 'Converted'];
    const sources = ['all', ...Array.from(new Set(leads.map(lead => lead.leadSource)))];
    return { projects, statuses, sources };
  }, [leads]);
  
  const isFilterActive = projectFilter !== 'all' || (activeMenu === 'Leads' && statusFilter !== 'all') || sourceFilter !== 'all' || startDate !== '' || endDate !== '';

  const filteredLeads = React.useMemo(() => {
    // Helper predicates for pipeline stages
    const hasCompletedVisit = (lead: Lead) => lead.siteVisits.some(v => v.status === 'Completed');
    const hasToken = (lead: Lead) => !!lead.tokenAmount && lead.tokenAmount > 0 && lead.bookingStatus === 'Pending';
    const isBooked = (lead: Lead) => lead.bookingStatus === 'Booked';

    // Buckets for exclusive pipeline stages
    const bookedLeads = leads.filter(l => isBooked(l));
    const tokenLeads = leads.filter(l => hasToken(l) && !isBooked(l));
    const completedVisitLeads = leads.filter(l => hasCompletedVisit(l) && !hasToken(l) && !isBooked(l));
    const generalLeads = leads.filter(l => !isBooked(l) && !hasToken(l) && !hasCompletedVisit(l));

    let menuFilteredLeads: Lead[];

    switch (activeMenu) {
        case 'Leads':
            if (activeLeadTab === 'Follow-up') {
                menuFilteredLeads = generalLeads.filter(lead =>
                    lead.tasks.some(task =>
                        task.title.startsWith('Follow-up:') && task.status === 'Pending'
                    )
                ).sort((a, b) => {
                    const getEarliestDue = (lead: Lead) => {
                        const tasks = lead.tasks.filter(t => t.title.startsWith('Follow-up:') && t.status === 'Pending');
                        if (tasks.length === 0) return '9999-99-99';
                        return tasks.reduce((min, t) => t.dueDate < min ? t.dueDate : min, tasks[0].dueDate);
                    };
                    return getEarliestDue(a).localeCompare(getEarliestDue(b));
                });
            } else if (activeLeadTab === 'Active') {
                menuFilteredLeads = generalLeads.filter(lead => lead.leadStatus !== 'Unqualified');
            } else { // Inactive
                menuFilteredLeads = generalLeads.filter(lead => lead.leadStatus === 'Unqualified');
            }
            break;
        case 'Visits':
            const todayVisit = new Date();
            todayVisit.setHours(0, 0, 0, 0);

            if (activeVisitTab === 'Completed') {
                menuFilteredLeads = completedVisitLeads;
            } else {
                // Scheduled and Pending visits are for leads that are still in the general pool
                menuFilteredLeads = generalLeads.filter(lead =>
                    lead.siteVisits.some(visit => {
                        const visitDateLocal = new Date(visit.date + 'T00:00:00');
                        if (activeVisitTab === 'Scheduled') {
                            return visit.status === 'Visit Scheduled' && visitDateLocal >= todayVisit;
                        }
                        if (activeVisitTab === 'Pending') {
                            return visit.status === 'Visit Scheduled' && visitDateLocal < todayVisit;
                        }
                        return false;
                    })
                );
            }
            break;
        case 'Booking':
            if (activeBookingTab === 'Token Booking') {
                menuFilteredLeads = tokenLeads;
            } else { // Confirmed Booking
                menuFilteredLeads = bookedLeads;
            }
            break;
        case 'Agreement':
            menuFilteredLeads = bookedLeads;
            if (activeAgreementTab !== 'All') {
                menuFilteredLeads = menuFilteredLeads.filter(lead => lead.agreementStatus === activeAgreementTab);
            }
            break;
        case 'Possession':
            menuFilteredLeads = bookedLeads;
            if (activePossessionTab !== 'All') {
                menuFilteredLeads = menuFilteredLeads.filter(lead => lead.possessionStatus === activePossessionTab);
            }
            break;
        default:
            menuFilteredLeads = leads;
            break;
    }

    if (!menuFilteredLeads) {
        menuFilteredLeads = [];
    }
    
    // Now apply the secondary filters from the popup
    return menuFilteredLeads.filter((lead) => {
        const searchMatch = lead.name.toLowerCase().includes(searchTerm.toLowerCase());
        const projectMatch = projectFilter === 'all' || lead.leadProject === projectFilter;
        // Only apply status filter if on 'Leads' menu
        const statusMatch = activeMenu !== 'Leads' || statusFilter === 'all' || lead.leadStatus === statusFilter;
        const sourceMatch = sourceFilter === 'all' || lead.leadSource === sourceFilter;
        
        let dateMatch = true;
        if (startDate && lead.leadDate < startDate) {
            dateMatch = false;
        }
        if (endDate && lead.leadDate > endDate) {
            dateMatch = false;
        }

        return searchMatch && projectMatch && statusMatch && sourceMatch && dateMatch;
    });
  }, [leads, searchTerm, projectFilter, statusFilter, sourceFilter, startDate, endDate, activeMenu, activeLeadTab, activeVisitTab, activeBookingTab, activeAgreementTab, activePossessionTab]);

  const visitsToRender = React.useMemo(() => {
    if (activeMenu !== 'Visits') return [];
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return filteredLeads.flatMap(lead => 
        lead.siteVisits
            .filter(visit => {
                const visitDateLocal = new Date(visit.date + 'T00:00:00');
                if (activeVisitTab === 'Scheduled') return visit.status === 'Visit Scheduled' && visitDateLocal >= today;
                if (activeVisitTab === 'Pending') return visit.status === 'Visit Scheduled' && visitDateLocal < today;
                if (activeVisitTab === 'Completed') return visit.status === 'Completed';
                return false;
            })
            .map(visit => ({ visit, lead }))
    ).sort((a, b) => new Date(a.visit.date).getTime() - new Date(b.visit.date).getTime());
  }, [filteredLeads, activeVisitTab, activeMenu]);
  
  const todaysEvents = React.useMemo(() => {
    const today = new Date().toISOString().split('T')[0]; // Format: "YYYY-MM-DD"
    const siteVisits: (SiteVisit & { leadName: string, type: 'visit', leadId: string })[] = leads.flatMap(lead =>
        lead.siteVisits
            .filter(visit => visit.date === today)
            .map(visit => ({ ...visit, leadName: lead.name, type: 'visit', leadId: lead.id }))
    );
    const followUps: (Task & { leadName: string, type: 'follow-up' })[] = leads.flatMap(lead =>
        lead.tasks
            .filter(task => task.dueDate === today)
            .map(task => ({ ...task, leadName: lead.name, type: 'follow-up' }))
    );
    return { siteVisits, followUps };
  }, [leads]);

  const todaysEventsCount = todaysEvents.siteVisits.length + todaysEvents.followUps.length;

  const handleAgendaItemClick = (leadId: string) => {
    onSelectLead(leadId);
    setIsAgendaPopupOpen(false); // Close popup after selection
  };

  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      // Close Search Popup
      if (
        searchPopupRef.current &&
        !searchPopupRef.current.contains(event.target as Node) &&
        searchButtonRef.current &&
        !searchButtonRef.current.contains(event.target as Node)
      ) {
        setIsSearchPopupOpen(false);
      }

      // Close Filter Popup
      if (
        filterPopupRef.current &&
        !filterPopupRef.current.contains(event.target as Node) &&
        filterButtonRef.current &&
        !filterButtonRef.current.contains(event.target as Node)
      ) {
        setIsFilterPopupOpen(false);
      }

      // Close Agenda Popup
      if (
        agendaPopupRef.current &&
        !agendaPopupRef.current.contains(event.target as Node) &&
        agendaButtonRef.current &&
        !agendaButtonRef.current.contains(event.target as Node)
      ) {
        setIsAgendaPopupOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleScheduleSiteVisit = React.useCallback((leadId: string) => {
    onSelectLead(leadId);
    onToggleSiteVisitModal();
  }, [onSelectLead, onToggleSiteVisitModal]);

  const handleScheduleFollowUp = React.useCallback((leadId: string) => {
    onSelectLead(leadId);
    onToggleFollowUpModal();
  }, [onSelectLead, onToggleFollowUpModal]);

  const searchPlaceholder = React.useMemo(() => {
    switch (activeMenu) {
        case 'Leads': return 'Search leads...';
        case 'Visits': return 'Search visits by lead...';
        case 'Booking': return 'Search booked leads...';
        case 'Agreement': return 'Search agreements...';
        case 'Possession': return 'Search possessions...';
        default: return 'Search...';
    }
  }, [activeMenu]);

  return (
    <div className="bg-[var(--medium-bg)] w-full flex flex-col h-full border-r border-[var(--border-color)]">
      
      {/* Menu (Shifted to Top, Grid Layout) */}
      <div className="border-b border-[var(--border-color)] bg-[var(--dark-bg)] grid grid-cols-5 flex-shrink-0">
        {menuItems.map(item => (
          <button 
              key={item.id}
              onClick={() => setActiveMenu(item.id)} 
              className={`flex flex-col items-center justify-center py-2.5 text-[10px] sm:text-xs transition-colors border-b-2 ${
                  activeMenu === item.id 
                  ? 'bg-[var(--light-bg)] text-[var(--primary-color)] border-[var(--primary-color)] font-semibold' 
                  : 'text-[var(--text-secondary)] border-transparent hover:bg-[var(--light-bg)] hover:text-[var(--text-primary)]'
              }`}
              title={item.label}
          >
              <i className={`${item.icon} text-lg mb-1`}></i>
              <span className="truncate w-full text-center px-1">{item.label}</span>
          </button>
        ))}
      </div>


      {/* Search and Actions Toolbar */}
      <div className="p-2 border-b border-[var(--border-color)] relative flex-shrink-0 flex items-center justify-between gap-2">
          
          <div className="flex items-center gap-2 w-full justify-end">
              {/* Quick Actions (Shifted before Search) */}
              <div className="flex items-center gap-1 border-r border-[var(--border-color)] pr-2 mr-1">
                  <button
                      onClick={onToggleNewLeadModal}
                      className="flex-shrink-0 text-sm h-8 w-8 rounded-full flex items-center justify-center transition-colors bg-[var(--dark-bg)] text-[var(--text-secondary)] hover:bg-[var(--light-bg)] hover:text-[var(--primary-color)]"
                      title="New Lead"
                  >
                      <i className="fas fa-user-plus"></i>
                  </button>
                  <button
                      onClick={() => onToggleSiteVisitModal()}
                      className="flex-shrink-0 text-sm h-8 w-8 rounded-full flex items-center justify-center transition-colors bg-[var(--dark-bg)] text-[var(--text-secondary)] hover:bg-[var(--light-bg)] hover:text-[var(--primary-color)]"
                      title="Schedule Site Visit"
                  >
                      <i className="fas fa-calendar-check"></i>
                  </button>
                  <button
                      onClick={() => {
                          if (selectedLeadId) {
                              onToggleBookingModal(selectedLeadId);
                          } else {
                              alert("Please select a lead to create a booking.");
                          }
                      }}
                      className={`flex-shrink-0 text-sm h-8 w-8 rounded-full flex items-center justify-center transition-colors bg-[var(--dark-bg)] text-[var(--text-secondary)] hover:bg-[var(--light-bg)] hover:text-[var(--primary-color)] ${!selectedLeadId ? 'opacity-50 cursor-not-allowed' : ''}`}
                      title={selectedLeadId ? "New Booking" : "Select a lead to book"}
                      disabled={!selectedLeadId}
                  >
                      <i className="fas fa-file-contract"></i>
                  </button>
              </div>

              {/* Search Button */}
              <button 
                  ref={searchButtonRef}
                  onClick={() => setIsSearchPopupOpen(!isSearchPopupOpen)}
                  className={`flex-shrink-0 text-sm h-8 w-8 rounded-full flex items-center justify-center transition-colors ${isSearchPopupOpen ? 'bg-[var(--primary-color)] text-white' : 'bg-[var(--dark-bg)] text-[var(--text-secondary)] hover:bg-[var(--light-bg)]'}`}
                  title="Search"
              >
                  <i className="fas fa-search"></i>
              </button>
              
              {/* Filter Button */}
              <button 
                  ref={filterButtonRef}
                  onClick={() => setIsFilterPopupOpen(prev => !prev)}
                  title="Filters"
                  className={`flex-shrink-0 text-sm h-8 w-8 rounded-full flex items-center justify-center transition-colors ${isFilterActive ? 'bg-[var(--primary-color)] text-white' : 'bg-[var(--dark-bg)] text-[var(--text-secondary)] hover:bg-[var(--light-bg)]'}`}
              >
                  <i className="fas fa-filter"></i>
              </button>

              {/* Agenda Button */}
              <button 
                  ref={agendaButtonRef}
                  onClick={() => setIsAgendaPopupOpen(prev => !prev)}
                  title="Agenda"
                  className="flex-shrink-0 text-sm h-8 w-8 rounded-full bg-[var(--dark-bg)] text-[var(--text-secondary)] hover:bg-[var(--light-bg)] flex items-center justify-center relative"
              >
                  <i className="fas fa-calendar-day"></i>
                  {todaysEventsCount > 0 && (
                      <span className="absolute -top-1 -right-1 w-4 h-4 text-[10px] bg-red-600 text-white rounded-full flex items-center justify-center">{todaysEventsCount}</span>
                  )}
              </button>
          </div>
          
          {/* Search Popup - Small & Floating */}
          {isSearchPopupOpen && (
            <div ref={searchPopupRef} className="absolute top-full right-0 mt-2 w-72 bg-[var(--medium-bg)] p-3 z-30 rounded-lg border border-[var(--border-color)] shadow-lg animate-fadeIn">
                <div className="relative">
                    <input
                        autoFocus
                        type="text"
                        placeholder={searchPlaceholder}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full bg-[var(--dark-bg)] rounded-full pl-10 pr-10 py-2 border border-transparent focus:outline-none focus:border-[var(--primary-color)] text-[var(--text-primary)] text-sm"
                    />
                    <i className="fas fa-search absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]"></i>
                    {searchTerm && (
                         <button 
                            onClick={() => setSearchTerm('')}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                        >
                            <i className="fas fa-times"></i>
                        </button>
                    )}
                </div>
            </div>
          )}

          {isFilterPopupOpen && (
            <div ref={filterPopupRef} className="absolute top-full mt-2 right-0 w-80 bg-[var(--medium-bg)] p-4 rounded-lg shadow-lg border border-[var(--border-color)] z-20 animate-fadeIn">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-[var(--text-secondary)] mb-1">Project</label>
                  <select value={projectFilter} onChange={e => setProjectFilter(e.target.value)} className="w-full text-sm p-2 rounded-md border border-[var(--border-color)] bg-[var(--dark-bg)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--primary-color)]">
                    {filterOptions.projects.map(p => <option key={p} value={p}>{p === 'all' ? 'All Projects' : p}</option>)}
                  </select>
                </div>
                {activeMenu === 'Leads' && (
                  <div>
                    <label className="block text-xs text-[var(--text-secondary)] mb-1">Status</label>
                    <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="w-full text-sm p-2 rounded-md border border-[var(--border-color)] bg-[var(--dark-bg)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--primary-color)]">
                      {filterOptions.statuses.map(s => <option key={s} value={s}>{s === 'all' ? 'All Statuses' : s}</option>)}
                    </select>
                  </div>
                )}
                 <div>
                  <label className="block text-xs text-[var(--text-secondary)] mb-1">Source</label>
                  <select value={sourceFilter} onChange={e => setSourceFilter(e.target.value)} className="w-full text-sm p-2 rounded-md border border-[var(--border-color)] bg-[var(--dark-bg)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--primary-color)]">
                    {filterOptions.sources.map(s => <option key={s} value={s}>{s === 'all' ? 'All Sources' : s}</option>)}
                  </select>
                </div>
                <div className="col-span-2 grid grid-cols-2 gap-4">
                  <div>
                      <label className="block text-xs text-[var(--text-secondary)] mb-1">From Date</label>
                      <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className="w-full text-sm p-2 rounded-md border border-[var(--border-color)] bg-[var(--dark-bg)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--primary-color)]" />
                  </div>
                  <div>
                      <label className="block text-xs text-[var(--text-secondary)] mb-1">To Date</label>
                      <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} className="w-full text-sm p-2 rounded-md border border-[var(--border-color)] bg-[var(--dark-bg)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--primary-color)]" />
                  </div>
                </div>
              </div>
            </div>
          )}
          
          {isAgendaPopupOpen && (
            <div ref={agendaPopupRef} className="absolute top-full mt-2 right-0 w-80 bg-[var(--medium-bg)] p-3 rounded-lg shadow-lg border border-[var(--border-color)] z-20 animate-fadeIn">
                <h4 className="font-semibold text-sm mb-3 text-center text-[var(--text-primary)]">Today's Agenda</h4>
                {todaysEventsCount === 0 ? (
                    <p className="text-center text-xs text-[var(--text-secondary)] py-4">No site visits or follow-ups scheduled for today.</p>
                ) : (
                    <div className="space-y-2 max-h-64 overflow-y-auto pr-2">
                        {todaysEvents.followUps.map(task => (
                          <div key={task.id} onClick={() => handleAgendaItemClick(task.leadId)} className="p-2 rounded-md bg-[var(--dark-bg)] hover:bg-[var(--light-bg)] cursor-pointer">
                              <p className="text-xs font-semibold text-[var(--text-primary)]">{task.leadName}</p>
                              <div className="flex justify-between items-center text-xs text-[var(--text-secondary)] mt-1">
                                  <span><i className="fas fa-headset mr-1 text-yellow-500"></i> {task.title.replace('Follow-up: ', '')}</span>
                                  <span>{parseTimeFromTaskDescription(task.description)}</span>
                              </div>
                          </div>
                        ))}
                        {todaysEvents.siteVisits.map(visit => (
                           <div key={visit.id} onClick={() => handleAgendaItemClick(visit.leadId)} className="p-2 rounded-md bg-[var(--dark-bg)] hover:bg-[var(--light-bg)] cursor-pointer">
                              <p className="text-xs font-semibold text-[var(--text-primary)]">{visit.leadName}</p>
                              <div className="flex justify-between items-center text-xs text-[var(--text-secondary)] mt-1">
                                  <span><i className="fas fa-map-marked-alt mr-1 text-blue-500"></i> Site Visit</span>
                                  <span>{visit.time}</span>
                              </div>
                          </div>
                        ))}
                    </div>
                )}
            </div>
          )}
      </div>

      {activeMenu === 'Leads' && (
        <div className="flex justify-around p-1 border-b border-[var(--border-color)] bg-[var(--dark-bg)] flex-shrink-0">
          {leadTabs.map(tab => (
            <button
              key={tab}
              onClick={() => setActiveLeadTab(tab)}
              className={`flex-1 text-center py-2 text-sm font-medium transition-colors rounded-md ${
                activeLeadTab === tab
                  ? 'bg-[var(--light-bg)] text-[var(--primary-color)]'
                  : 'text-[var(--text-secondary)] hover:bg-[var(--medium-bg)]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      )}

      {activeMenu === 'Visits' && (
        <div className="flex justify-around p-1 border-b border-[var(--border-color)] bg-[var(--dark-bg)] flex-shrink-0">
          {visitTabs.map(tab => (
            <button
              key={tab}
              onClick={() => setActiveVisitTab(tab)}
              className={`flex-1 text-center py-2 text-sm font-medium transition-colors rounded-md ${
                activeVisitTab === tab
                  ? 'bg-[var(--light-bg)] text-[var(--primary-color)]'
                  : 'text-[var(--text-secondary)] hover:bg-[var(--medium-bg)]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      )}

      {activeMenu === 'Booking' && (
        <div className="flex justify-around p-1 border-b border-[var(--border-color)] bg-[var(--dark-bg)] flex-shrink-0">
          {bookingTabs.map(tab => (
            <button
              key={tab}
              onClick={() => setActiveBookingTab(tab)}
              className={`flex-1 text-center py-2 text-sm font-medium transition-colors rounded-md ${
                activeBookingTab === tab
                  ? 'bg-[var(--light-bg)] text-[var(--primary-color)]'
                  : 'text-[var(--text-secondary)] hover:bg-[var(--medium-bg)]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      )}

      {activeMenu === 'Agreement' && (
        <div className="flex justify-around p-1 border-b border-[var(--border-color)] bg-[var(--dark-bg)] flex-shrink-0">
          {agreementTabs.map(tab => (
            <button
              key={tab}
              onClick={() => setActiveAgreementTab(tab)}
              className={`flex-1 text-center py-2 text-sm font-medium transition-colors rounded-md ${
                activeAgreementTab === tab
                  ? 'bg-[var(--light-bg)] text-[var(--primary-color)]'
                  : 'text-[var(--text-secondary)] hover:bg-[var(--medium-bg)]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      )}
      
      {activeMenu === 'Possession' && (
        <div className="flex justify-around p-1 border-b border-[var(--border-color)] bg-[var(--dark-bg)] flex-shrink-0">
          {possessionTabs.map(tab => (
            <button
              key={tab}
              onClick={() => setActivePossessionTab(tab)}
              className={`flex-1 text-center py-2 text-sm font-medium transition-colors rounded-md ${
                activePossessionTab === tab
                  ? 'bg-[var(--light-bg)] text-[var(--primary-color)]'
                  : 'text-[var(--text-secondary)] hover:bg-[var(--medium-bg)]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      )}


      <div className="flex-1 overflow-y-auto">
          {activeMenu !== 'Visits' && (
            <>
              {filteredLeads.length === 0 ? (
                  <div className="text-center text-[var(--text-secondary)] p-8 flex flex-col items-center">
                      <i className="fas fa-inbox text-4xl mb-4"></i>
                      <p className="font-semibold">No leads found</p>
                      <p className="text-sm mt-1">Try adjusting your filters or creating a new lead.</p>
                  </div>
              ) : (
                  filteredLeads.map((lead) => (
                      <ChatItem
                          key={lead.id}
                          lead={lead}
                          users={users}
                          isActive={lead.id === selectedLeadId}
                          onClick={onSelectLead}
                          activeMenu={activeMenu}
                          activeLeadTab={activeLeadTab}
                          onScheduleSiteVisit={handleScheduleSiteVisit}
                          onScheduleFollowUp={handleScheduleFollowUp}
                          onConfirmBooking={onToggleBookingModal}
                      />
                  ))
              )}
            </>
          )}

          {activeMenu === 'Visits' && (
             <>
              {visitsToRender.length === 0 ? (
                  <div className="text-center text-[var(--text-secondary)] p-8 flex flex-col items-center">
                      <i className="fas fa-calendar-times text-4xl mb-4"></i>
                      <p className="font-semibold">No visits found</p>
                      <p className="text-sm mt-1">Try adjusting your filters or schedule a new visit.</p>
                      <button
                        onClick={() => onToggleSiteVisitModal()}
                        disabled={!selectedLeadId}
                        className="mt-6 px-4 py-2 rounded-md bg-[var(--primary-color)] text-white font-medium transition-colors flex items-center gap-2 disabled:bg-gray-600 disabled:cursor-not-allowed enabled:hover:bg-[#128c7e]"
                      >
                          <i className="fas fa-calendar-plus"></i> Schedule a Visit
                      </button>
                  </div>
              ) : (
                  visitsToRender.map(({ visit, lead }) => (
                      <VisitItem
                          key={visit.id}
                          visit={visit}
                          lead={lead}
                          activeTab={activeVisitTab}
                          onMarkAsCompleted={(leadId, visitId) => onUpdateSiteVisitStatus(leadId, visitId, 'Completed')}
                          onReschedule={(v) => onToggleSiteVisitModal(v)}
                          onClick={onSelectLead}
                          onBooking={onToggleBookingModal}
                          onTokenEntry={onToggleTokenEntryModal}
                          isActive={visit.leadId === selectedLeadId}
                      />
                  ))
              )}
            </>
          )}
      </div>

      {/* Footer (User Profile) */}
      <div className="p-4 flex justify-between items-center border-t border-[var(--border-color)] flex-shrink-0 bg-[var(--medium-bg)]">
          <div className="flex items-center gap-3">
          <Avatar initials={USER_AVATAR_INITIALS} size="md" />
          <div>
              <div className="font-semibold text-[var(--text-primary)]">{USER_NAME}</div>
              <div className="text-xs text-[var(--text-secondary)]">{USER_ROLE}</div>
          </div>
          </div>
          <div className="flex gap-3">
              <button 
                  onClick={onNavigateToAdmin}
                  className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors" 
                  title="Admin Panel"
              >
                  <i className="fas fa-shield-alt"></i>
              </button>
              <i className="fas fa-cog text-[var(--text-secondary)] cursor-pointer hover:text-[var(--text-primary)]" title="Settings"></i>
              <button onClick={onLogout} className="text-[var(--text-secondary)] cursor-pointer hover:text-red-500 transition-colors" title="Logout">
                <i className="fas fa-sign-out-alt"></i>
              </button>
          </div>
      </div>
    </div>
  );
};

export default Sidebar;
