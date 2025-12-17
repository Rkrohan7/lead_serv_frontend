
import React from 'react';
import { CompanyProfile, NewProjectData, NewUserData, Project, User, NewSourceData, FinancialSettings, Source } from '../types';
import NewProjectModal from './admin/NewProjectModal';
import NewUserModal from './admin/NewUserModal';
import AdminFinancialSettings from './admin/AdminFinancialSettings';
import NewSourceModal from './admin/NewSourceModal';

interface SetupWizardProps {
    user: User;
    onComplete: () => void;
    companyProfile: CompanyProfile;
    onUpdateCompanyProfile: (profile: CompanyProfile) => void;
    onAddProject: (data: NewProjectData) => void;
    onAddUser: (data: NewUserData) => void;
    onUpdateFinancialSettings: (settings: FinancialSettings) => void;
    onAddSource: (data: NewSourceData) => void;
    projects: Project[];
    users: User[];
    financialSettings: FinancialSettings;
    sources: Source[];
}

const helpContent: Record<number, { title: string; description: string; tips: string[] }> = {
    2: {
        title: "Why add a Project?",
        description: "Projects are the foundation of LeadSarv. They contain your inventory (units, flats), pricing models, and are linked to every lead.",
        tips: [
            "Add your currently active project first.",
            "Ensure the RERA number is correct for generated documents.",
            "You can generate unit inventory (e.g., Flat 101, 102) inside the project settings later."
        ]
    },
    3: {
        title: "Team & Roles",
        description: "Invite your team members to collaborate. LeadSarv uses role-based access control.",
        tips: [
            "Admin: Full access to everything.",
            "Sales: Can manage assigned leads and create bookings.",
            "User: Limited view access.",
            "You can create reporting hierarchies (e.g., Sales Exec reports to Manager)."
        ]
    },
    4: {
        title: "Lead Sources",
        description: "Tracking where your leads come from is vital for optimizing marketing spend.",
        tips: [
            "Add distinct sources like 'Facebook Ads', 'Walk-in', or specific 'Channel Partners'.",
            "Group them by Channel (e.g., Digital, Offline) for better reporting."
        ]
    },
    5: {
        title: "Financial Setup",
        description: "Automate your cost sheet calculations. These settings apply globally but can be tweaked per unit.",
        tips: [
            "GST: Set your standard GST rate (e.g., 5%).",
            "Stamp Duty: Configure value-based slabs (e.g., 5% above 45L).",
            "Add standard charges like 'Legal Fees' or 'Club Membership' here to auto-populate them in every booking."
        ]
    }
};

const SetupWizard: React.FC<SetupWizardProps> = ({
    user,
    onComplete,
    companyProfile,
    onAddProject,
    onAddUser,
    onUpdateFinancialSettings,
    onAddSource,
    projects,
    users,
    financialSettings,
    sources
}) => {
    const [step, setStep] = React.useState(1);
    const [maxStepReached, setMaxStepReached] = React.useState(1);
    const [showProjectModal, setShowProjectModal] = React.useState(false);
    const [showUserModal, setShowUserModal] = React.useState(false);
    const [showSourceModal, setShowSourceModal] = React.useState(false);
    const [showHelp, setShowHelp] = React.useState(true);

    const handleNext = () => {
        const nextStep = step + 1;
        setStep(nextStep);
        if (nextStep > maxStepReached) {
            setMaxStepReached(nextStep);
        }
    };

    const handleJumpToStep = (targetStep: number) => {
        if (targetStep <= maxStepReached) {
            setStep(targetStep);
        }
    };

    const handleSkip = () => {
        onComplete();
    };

    // Step 1: Introduction
    const Step1Welcome = () => (
        <div className="flex flex-col items-center text-center space-y-8 animate-fadeIn py-10">
            <div className="relative">
                <div className="w-24 h-24 bg-gradient-to-br from-[var(--primary-color)] to-[#128c7e] rounded-full flex items-center justify-center text-5xl text-white shadow-xl mb-4 animate-bounce">
                    <i className="fas fa-rocket"></i>
                </div>
                <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-yellow-400 rounded-full flex items-center justify-center text-yellow-900 text-sm font-bold shadow-md">
                    Hi!
                </div>
            </div>
            
            <div>
                <h2 className="text-4xl font-extrabold text-[var(--text-primary)] mb-3">Welcome to LeadSarv</h2>
                <p className="text-xl text-[var(--text-secondary)] max-w-2xl mx-auto leading-relaxed">
                    Let's get your workspace ready for business. We'll guide you through setting up your projects, team, and financial rules.
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full max-w-3xl mt-8 text-left">
                 <div className="bg-[var(--dark-bg)] p-4 rounded-lg border border-[var(--light-bg)] flex items-start gap-3">
                    <div className="bg-blue-500/10 text-blue-500 p-2 rounded-md"><i className="fas fa-building"></i></div>
                    <div><h4 className="font-bold text-[var(--text-primary)]">Projects</h4><p className="text-xs text-[var(--text-secondary)]">Setup your inventory</p></div>
                 </div>
                 <div className="bg-[var(--dark-bg)] p-4 rounded-lg border border-[var(--light-bg)] flex items-start gap-3">
                    <div className="bg-purple-500/10 text-purple-500 p-2 rounded-md"><i className="fas fa-users"></i></div>
                    <div><h4 className="font-bold text-[var(--text-primary)]">Team</h4><p className="text-xs text-[var(--text-secondary)]">Invite members</p></div>
                 </div>
                 <div className="bg-[var(--dark-bg)] p-4 rounded-lg border border-[var(--light-bg)] flex items-start gap-3">
                    <div className="bg-green-500/10 text-green-500 p-2 rounded-md"><i className="fas fa-calculator"></i></div>
                    <div><h4 className="font-bold text-[var(--text-primary)]">Financials</h4><p className="text-xs text-[var(--text-secondary)]">Automate costs</p></div>
                 </div>
            </div>

            <div className="mt-8 flex flex-col items-center gap-3">
                <button 
                    onClick={handleNext} 
                    className="px-10 py-4 rounded-full bg-[var(--primary-color)] text-white font-bold text-lg hover:bg-[#128c7e] transition-all hover:scale-105 shadow-lg flex items-center gap-3"
                >
                    Start Configuration <i className="fas fa-arrow-right"></i>
                </button>
                 <button 
                    type="button"
                    onClick={handleSkip} 
                    className="px-6 py-2 rounded-full border border-[var(--light-bg)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--light-bg)] text-sm font-medium transition-colors"
                >
                    Skip setup and go to Dashboard
                </button>
            </div>
        </div>
    );

    // Step 2: Projects
    const Step2Projects = () => (
        <div className="flex flex-col h-full animate-fadeIn">
            <div className="mb-6 border-b border-[var(--light-bg)] pb-4">
                <h2 className="text-2xl font-bold text-[var(--text-primary)]">1. Setup Projects</h2>
                <p className="text-[var(--text-secondary)]">Add the real estate projects you are currently marketing.</p>
            </div>

            <div className="flex-1 flex flex-col items-center justify-center bg-[var(--dark-bg)] border-2 border-dashed border-[var(--light-bg)] rounded-xl p-8 relative overflow-hidden">
                {projects.length === 0 ? (
                    <div className="text-center z-10">
                        <div className="w-20 h-20 bg-[var(--medium-bg)] rounded-full flex items-center justify-center mx-auto mb-4 text-[var(--text-secondary)]">
                             <i className="fas fa-city text-4xl"></i>
                        </div>
                        <h3 className="text-[var(--text-primary)] font-bold text-xl mb-2">No Projects Yet</h3>
                        <p className="text-[var(--text-secondary)] mb-6 max-w-md mx-auto">You need at least one project to start managing leads and bookings.</p>
                        <button 
                            onClick={() => setShowProjectModal(true)}
                            className="px-6 py-3 rounded-md bg-blue-600 text-white font-medium hover:bg-blue-700 transition-colors flex items-center gap-2 mx-auto shadow-md"
                        >
                            <i className="fas fa-plus"></i> Create First Project
                        </button>
                    </div>
                ) : (
                     <div className="w-full max-w-md bg-[var(--medium-bg)] p-6 rounded-lg shadow-xl border border-green-500/50 z-10 animate-fadeInPopup">
                        <div className="flex items-center gap-4 mb-4">
                             <div className="w-12 h-12 bg-green-100 text-green-600 rounded-full flex items-center justify-center text-xl shadow-sm">
                                 <i className="fas fa-check"></i>
                             </div>
                             <div>
                                 <h3 className="font-bold text-[var(--text-primary)] text-lg">Project Created!</h3>
                                 <p className="text-sm text-[var(--text-secondary)]">You're off to a great start.</p>
                             </div>
                        </div>
                        <div className="space-y-3">
                            {projects.map(p => (
                                <div key={p.id} className="p-3 bg-[var(--dark-bg)] rounded border border-[var(--light-bg)] flex justify-between items-center">
                                    <div>
                                        <p className="font-semibold text-[var(--text-primary)]">{p.name}</p>
                                        <p className="text-xs text-[var(--text-secondary)]">{p.location}</p>
                                    </div>
                                    <span className="text-xs bg-blue-900/30 text-blue-300 px-2 py-1 rounded">{p.projectType}</span>
                                </div>
                            ))}
                        </div>
                        <button 
                            onClick={() => setShowProjectModal(true)}
                            className="mt-4 w-full py-2 rounded border border-dashed border-[var(--text-secondary)] text-[var(--text-secondary)] hover:bg-[var(--light-bg)] hover:text-[var(--text-primary)] text-sm transition-colors"
                        >
                            + Add Another Project
                        </button>
                     </div>
                )}
                {/* Background decoration */}
                <div className="absolute inset-0 opacity-5 pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
            </div>
            
             <div className="mt-6 flex justify-between items-center pt-4 border-t border-[var(--light-bg)]">
                 <button onClick={() => setStep(1)} className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] px-4 py-2 font-medium">Back</button>
                 <button 
                    onClick={handleNext} 
                    disabled={projects.length === 0}
                    className={`px-6 py-2.5 rounded-md font-bold shadow-md transition-all ${projects.length > 0 ? 'bg-[var(--primary-color)] text-white hover:bg-[#128c7e] hover:translate-x-1' : 'bg-gray-700 text-gray-500 cursor-not-allowed'}`}
                 >
                    Next: Add Team <i className="fas fa-chevron-right ml-1"></i>
                 </button>
            </div>
            <NewProjectModal isOpen={showProjectModal} onClose={() => setShowProjectModal(false)} onAddProject={onAddProject} />
        </div>
    );

    // Step 3: Team
    const Step3Team = () => (
        <div className="flex flex-col h-full animate-fadeIn">
             <div className="mb-6 border-b border-[var(--light-bg)] pb-4 flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold text-[var(--text-primary)]">2. Build Team</h2>
                    <p className="text-[var(--text-secondary)]">Add your sales staff and managers.</p>
                </div>
                <button 
                    onClick={() => setShowUserModal(true)}
                    className="text-sm px-4 py-2 rounded-md bg-[var(--primary-color)] text-white hover:bg-[#128c7e] shadow-sm"
                >
                    <i className="fas fa-user-plus mr-2"></i> Add Member
                </button>
            </div>

             <div className="flex-1 flex flex-col bg-[var(--dark-bg)] border border-[var(--light-bg)] rounded-xl overflow-hidden shadow-inner">
                {users.length === 1 ? (
                     <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
                        <div className="w-16 h-16 bg-[var(--medium-bg)] rounded-full flex items-center justify-center mb-3 text-[var(--text-secondary)]">
                            <i className="fas fa-user-friends text-2xl"></i>
                        </div>
                        <p className="text-[var(--text-secondary)] max-w-xs mb-4">You are currently the only user. Add your team to start assigning leads.</p>
                     </div>
                ) : (
                    <div className="flex-1 overflow-y-auto p-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {users.map(u => (
                                <div key={u.id} className="flex items-center p-3 bg-[var(--medium-bg)] rounded-lg border border-[var(--light-bg)] shadow-sm hover:border-[var(--primary-color)] transition-colors">
                                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-white flex items-center justify-center font-bold shadow-md">
                                        {u.name.charAt(0)}
                                    </div>
                                    <div className="ml-3 flex-1">
                                        <p className="text-sm font-bold text-[var(--text-primary)]">{u.name} {u.id === user.id && <span className="text-xs font-normal text-[var(--text-secondary)]">(You)</span>}</p>
                                        <p className="text-xs text-[var(--text-secondary)] flex items-center gap-2">
                                            <i className="fas fa-shield-alt text-[var(--primary-color)]"></i> {u.role}
                                        </p>
                                    </div>
                                    <div className={`w-2 h-2 rounded-full ${u.isActive ? 'bg-green-500' : 'bg-red-500'}`}></div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
             </div>

             <div className="mt-6 flex justify-between items-center pt-4 border-t border-[var(--light-bg)]">
                 <button onClick={() => setStep(2)} className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] px-4 py-2 font-medium">Back</button>
                 <button 
                    onClick={handleNext} 
                    className="px-6 py-2.5 rounded-md bg-[var(--primary-color)] text-white font-bold shadow-md hover:bg-[#128c7e] hover:translate-x-1 transition-all"
                 >
                    Next: Sources <i className="fas fa-chevron-right ml-1"></i>
                 </button>
            </div>
            <NewUserModal isOpen={showUserModal} onClose={() => setShowUserModal(false)} onAddUser={onAddUser} users={users} />
        </div>
    );

    // Step 4: Sources
    const Step4Sources = () => (
        <div className="flex flex-col h-full animate-fadeIn">
            <div className="mb-6 border-b border-[var(--light-bg)] pb-4 flex justify-between items-center">
                 <div>
                    <h2 className="text-2xl font-bold text-[var(--text-primary)]">3. Lead Sources</h2>
                    <p className="text-[var(--text-secondary)]">Define where your leads originate.</p>
                 </div>
                 <button 
                    onClick={() => setShowSourceModal(true)}
                    className="text-sm px-4 py-2 rounded-md bg-[var(--primary-color)] text-white hover:bg-[#128c7e] shadow-sm"
                >
                    <i className="fas fa-bullhorn mr-2"></i> Add Source
                </button>
            </div>

            <div className="flex-1 flex flex-col bg-[var(--dark-bg)] border border-[var(--light-bg)] rounded-xl overflow-hidden shadow-inner">
                <div className="flex-1 overflow-y-auto p-4 grid grid-cols-2 md:grid-cols-3 gap-3 content-start">
                    {sources.map(source => (
                        <div key={source.id} className="p-4 bg-[var(--medium-bg)] rounded-lg border border-[var(--light-bg)] flex flex-col hover:border-[var(--primary-color)] transition-colors">
                            <div className="flex justify-between items-start mb-2">
                                <span className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-wider bg-[var(--light-bg)] px-2 py-0.5 rounded">{source.channelSource}</span>
                                <i className="fas fa-rss text-[var(--text-secondary)] opacity-20"></i>
                            </div>
                            <span className="font-bold text-[var(--text-primary)]">{source.name}</span>
                        </div>
                    ))}
                     <button 
                        onClick={() => setShowSourceModal(true)}
                        className="p-4 border-2 border-dashed border-[var(--light-bg)] rounded-lg flex flex-col items-center justify-center text-[var(--text-secondary)] hover:text-[var(--primary-color)] hover:border-[var(--primary-color)] hover:bg-[var(--light-bg)] transition-all"
                    >
                        <i className="fas fa-plus text-xl mb-1"></i>
                        <span className="text-sm font-medium">Add New</span>
                    </button>
                </div>
            </div>
            
            <div className="mt-6 flex justify-between items-center pt-4 border-t border-[var(--light-bg)]">
                 <button onClick={() => setStep(3)} className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] px-4 py-2 font-medium">Back</button>
                 <button 
                    onClick={handleNext} 
                    className="px-6 py-2.5 rounded-md bg-[var(--primary-color)] text-white font-bold shadow-md hover:bg-[#128c7e] hover:translate-x-1 transition-all"
                 >
                    Next: Financials <i className="fas fa-chevron-right ml-1"></i>
                 </button>
            </div>
            <NewSourceModal isOpen={showSourceModal} onClose={() => setShowSourceModal(false)} onAddSource={onAddSource} sources={sources} />
        </div>
    );

    // Step 5: Financials
    const Step5Financials = () => (
        <div className="flex flex-col h-full animate-fadeIn">
            <div className="mb-4 flex-shrink-0 border-b border-[var(--light-bg)] pb-4">
                 <h2 className="text-2xl font-bold text-[var(--text-primary)]">4. Financial Settings</h2>
                 <p className="text-[var(--text-secondary)]">Configure global tax rates and standard charges for cost sheets.</p>
            </div>
            
            <div className="flex-1 overflow-hidden bg-[var(--dark-bg)] border border-[var(--light-bg)] rounded-xl relative shadow-inner">
                 <div className="absolute inset-0 overflow-auto custom-scrollbar">
                     {/* Wrapper to provide padding for the inner component */}
                     <div className="p-2 h-full"> 
                        <AdminFinancialSettings settings={financialSettings} onUpdateSettings={onUpdateFinancialSettings} />
                     </div>
                 </div>
            </div>

            <div className="mt-4 flex justify-between items-center pt-4 border-t border-[var(--light-bg)] flex-shrink-0">
                 <button onClick={() => setStep(4)} className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] px-4 py-2 font-medium">Back</button>
                 <button 
                    onClick={handleNext} 
                    className="px-8 py-2.5 rounded-md bg-gradient-to-r from-[var(--primary-color)] to-[#128c7e] text-white font-bold shadow-lg hover:shadow-xl transition-all transform hover:-translate-y-0.5"
                 >
                    Finish Setup <i className="fas fa-check-circle ml-2"></i>
                 </button>
            </div>
        </div>
    );

    // Step 6: Complete
    const Step6Complete = () => (
        <div className="flex flex-col items-center justify-center h-full text-center animate-fadeIn relative overflow-hidden">
            {/* Confetti CSS effect (simulated) */}
            <div className="absolute inset-0 pointer-events-none">
                 {[...Array(20)].map((_, i) => (
                     <div key={i} className="absolute w-2 h-2 bg-yellow-400 rounded-full animate-ping" style={{ top: `${Math.random()*100}%`, left: `${Math.random()*100}%`, animationDuration: `${Math.random()*2 + 1}s`, animationDelay: `${Math.random()}s` }}></div>
                 ))}
            </div>

            <div className="w-32 h-32 bg-green-500 rounded-full flex items-center justify-center text-6xl text-white shadow-2xl mb-8 animate-[bounce_2s_infinite]">
                <i className="fas fa-check"></i>
            </div>
            <h2 className="text-5xl font-extrabold text-[var(--text-primary)] mb-4 tracking-tight">All Systems Go!</h2>
            <p className="text-xl text-[var(--text-secondary)] max-w-xl mb-10 leading-relaxed">
                Your LeadSarv workspace is configured. You can now start managing leads, scheduling site visits, and closing deals with ease.
            </p>
            
            <button 
                onClick={onComplete}
                className="px-12 py-5 rounded-full bg-gradient-to-r from-[var(--primary-color)] to-[#128c7e] text-white font-bold text-2xl hover:shadow-2xl transition-all transform hover:scale-110"
            >
                Go to Dashboard
            </button>
        </div>
    );

    const currentHelp = helpContent[step];

    return (
        <div className="fixed inset-0 z-50 bg-[var(--dark-bg)] flex items-center justify-center p-4">
            <div className="w-full h-full max-w-[95vw] lg:max-w-7xl bg-[var(--medium-bg)] rounded-2xl shadow-2xl flex overflow-hidden border border-[var(--light-bg)] max-h-[90vh]">
                
                {/* Sidebar Navigation */}
                <div className="w-64 bg-[var(--dark-bg)] border-r border-[var(--light-bg)] flex-col hidden lg:flex flex-shrink-0">
                    <div className="p-6 border-b border-[var(--light-bg)]">
                        <div className="flex items-center gap-3 text-[var(--primary-color)]">
                             <i className="fas fa-cube text-2xl"></i>
                             <h1 className="text-xl font-bold text-[var(--text-primary)]">Setup Wizard</h1>
                        </div>
                        <p className="text-xs text-[var(--text-secondary)] mt-2 pl-1">Step {step > 6 ? 6 : step} of 6</p>
                    </div>
                    <div className="flex-1 p-4 space-y-3 overflow-y-auto">
                        {[
                            { id: 1, label: "Welcome", icon: "fas fa-home" },
                            { id: 2, label: "Projects", icon: "fas fa-building" },
                            { id: 3, label: "Team", icon: "fas fa-users" },
                            { id: 4, label: "Sources", icon: "fas fa-bullhorn" },
                            { id: 5, label: "Financials", icon: "fas fa-calculator" },
                            { id: 6, label: "Complete", icon: "fas fa-flag-checkered" },
                        ].map(item => {
                             const isActive = step === item.id;
                             const isCompleted = step > item.id;
                             const isClickable = item.id <= maxStepReached;

                             return (
                                <div 
                                    key={item.id}
                                    onClick={() => isClickable && handleJumpToStep(item.id)}
                                    className={`p-3 rounded-lg flex items-center gap-3 text-sm font-medium transition-all ${
                                        isActive 
                                            ? 'bg-[var(--primary-color)] text-white shadow-lg transform scale-105' 
                                            : isCompleted 
                                                ? 'text-green-500 cursor-pointer hover:bg-[var(--light-bg)]' 
                                                : 'text-[var(--text-secondary)] opacity-60 cursor-not-allowed'
                                    } ${isClickable && !isActive ? 'hover:pl-4' : ''}`}
                                >
                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center border transition-colors ${
                                        isActive 
                                            ? 'border-white bg-white/20' 
                                            : isCompleted 
                                                ? 'border-green-500 bg-green-500/10' 
                                                : 'border-[var(--text-secondary)]'
                                    }`}>
                                        {isCompleted ? <i className="fas fa-check text-xs"></i> : <span className="text-xs font-bold">{item.id}</span>}
                                    </div>
                                    <span>{item.label}</span>
                                </div>
                             );
                        })}
                    </div>
                    <div className="p-4 border-t border-[var(--light-bg)]">
                         <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                             <i className="fas fa-info-circle"></i>
                             <span>Progress saved automatically</span>
                         </div>
                    </div>
                </div>

                {/* Main Content Area */}
                <div className="flex-1 flex flex-col relative min-w-0">
                    
                    {/* Mobile Header */}
                    <div className="lg:hidden p-4 border-b border-[var(--light-bg)] flex justify-between items-center bg-[var(--dark-bg)]">
                         <span className="font-bold text-[var(--text-primary)]">Step {step}/6</span>
                         <div className="flex gap-1">
                             {[1,2,3,4,5,6].map(i => (
                                 <div key={i} className={`w-2 h-2 rounded-full ${i === step ? 'bg-[var(--primary-color)]' : i < step ? 'bg-green-500' : 'bg-[var(--light-bg)]'}`}></div>
                             ))}
                         </div>
                    </div>

                    {/* Top Controls */}
                    <div className="absolute top-4 right-4 z-20 flex items-center gap-3">
                         {step < 6 && (
                             <button 
                                onClick={handleSkip}
                                className="px-3 py-2 rounded-lg bg-[var(--light-bg)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--dark-bg)] text-xs font-medium transition-colors shadow-sm border border-[var(--border-color)]"
                            >
                                Skip Setup
                            </button>
                         )}

                        {currentHelp && (
                            <button 
                                onClick={() => setShowHelp(!showHelp)}
                                className={`p-2 rounded-full shadow-md transition-colors ${showHelp ? 'bg-[var(--primary-color)] text-white' : 'bg-[var(--light-bg)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}`}
                                title={showHelp ? "Hide Help" : "Show Help"}
                            >
                                <i className="fas fa-lightbulb"></i>
                            </button>
                        )}
                    </div>

                    <div className="flex flex-1 overflow-hidden">
                        <div className="flex-1 p-6 md:p-10 overflow-y-auto">
                            {step === 1 && <Step1Welcome />}
                            {step === 2 && <Step2Projects />}
                            {step === 3 && <Step3Team />}
                            {step === 4 && <Step4Sources />}
                            {step === 5 && <Step5Financials />}
                            {step === 6 && <Step6Complete />}
                        </div>

                        {/* Help Panel */}
                        {showHelp && currentHelp && (
                             <div className="w-72 bg-[var(--dark-bg)] border-l border-[var(--light-bg)] p-6 overflow-y-auto hidden xl:block animate-slideInRight shadow-xl z-10">
                                <div className="sticky top-0">
                                    <div className="w-12 h-12 bg-yellow-500/20 text-yellow-500 rounded-full flex items-center justify-center text-xl mb-4">
                                        <i className="fas fa-lightbulb"></i>
                                    </div>
                                    <h3 className="text-lg font-bold text-[var(--text-primary)] mb-2">{currentHelp.title}</h3>
                                    <p className="text-sm text-[var(--text-secondary)] mb-6 leading-relaxed">{currentHelp.description}</p>
                                    
                                    <h4 className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wider mb-3 border-b border-[var(--light-bg)] pb-1">Quick Tips</h4>
                                    <ul className="space-y-3">
                                        {currentHelp.tips.map((tip, idx) => (
                                            <li key={idx} className="text-sm text-[var(--text-secondary)] flex gap-2 items-start">
                                                <i className="fas fa-check text-green-500 mt-1 flex-shrink-0"></i>
                                                <span>{tip}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                             </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SetupWizard;
