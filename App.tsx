
import React from 'react';
import LoginPage from './components/LoginPage';
import MainAppContainer from './components/MainAppContainer';
import { Lead, User, Source, NewUserData, NewSourceData, Project, NewProjectData, Budget, NewBudgetData, ClientProfile, NewClientProfileData, UnitType, NewUnitTypeData, LocationSetting, NewLocationSettingData, LivingPlace, NewLivingPlaceData, Template, NewTemplateData, TaskStatus, LifecycleStage, LeadLifecycleStatus, LeadStatusType, NewLeadStatusTypeData, SiteVisitStatusType, NewSiteVisitStatusTypeData, TaskPriorityType, NewTaskPriorityTypeData, BookingStatusType, NewBookingStatusTypeData, AgreementStatusType, NewAgreementStatusTypeData, PossessionStatusType, NewPossessionStatusTypeData, InventoryStatusType, NewInventoryStatusTypeData, ProjectTypeType, NewProjectTypeTypeData, ProjectStatusType, NewProjectStatusTypeData, UserRoleSetting, NewUserRoleSettingData, UserDesignation, NewUserDesignationData, CompanyProfile, PaymentPlan, FinancialSettings, ApplicationSettings } from './types';
import AdminPanel from './components/admin/AdminPanel';
import { v4 as uuidv4 } from 'uuid';
import InstallationWizard from './components/InstallationWizard';
import SetupWizard from './components/SetupWizard';
import { db } from './db';
import { useLiveQuery } from 'dexie-react-hooks';
import { Table } from 'dexie';
import { INITIAL_COMPANY_PROFILE, INITIAL_USERS } from './constants';

// Helper function to get theme from localStorage
const getInitialTheme = (): string => {
  try {
    const savedTheme = localStorage.getItem('leadSarvThemeColor');
    return savedTheme || '#00a884'; // Default color
  } catch (error) {
    console.error("Could not read theme from localStorage", error);
    return '#00a884';
  }
};

const getInitialThemeMode = (): 'light' | 'dark' => {
  try {
    const savedMode = localStorage.getItem('leadSarvThemeMode');
    return savedMode === 'light' ? 'light' : 'dark';
  } catch (error) {
    console.error("Could not read theme mode from localStorage", error);
    return 'dark';
  }
};


const App: React.FC = () => {
  const [isInstalled, setIsInstalled] = React.useState<boolean>(() => {
    return localStorage.getItem('isLeadSarvInstalled') === 'true';
  });
  const [showInstallationWizard, setShowInstallationWizard] = React.useState<boolean>(false);
  const [isLoggedIn, setIsLoggedIn] = React.useState<boolean>(false);
  const [currentUser, setCurrentUser] = React.useState<User | null>(null);
  const [themeColor, setThemeColorState] = React.useState<string>(getInitialTheme);
  const [themeMode, setThemeModeState] = React.useState<'light' | 'dark'>(getInitialThemeMode);
  const [currentAppView, setCurrentAppView] = React.useState<'main' | 'admin'>('main');

  // --- Data Management via Dexie ---
  const leads = useLiveQuery(() => db.leads.toArray(), []);
  const users = useLiveQuery(() => db.users.toArray(), []);
  const projects = useLiveQuery(() => db.projects.toArray(), []);
  const sources = useLiveQuery(() => db.sources.toArray(), []);
  const templates = useLiveQuery(() => db.templates.toArray(), []);
  const paymentPlans = useLiveQuery(() => db.paymentPlans.toArray(), []);
  const budgets = useLiveQuery(() => db.budgets.toArray(), []);
  const clientProfiles = useLiveQuery(() => db.clientProfiles.toArray(), []);
  const unitTypes = useLiveQuery(() => db.unitTypes.toArray(), []);
  const locationSettings = useLiveQuery(() => db.locationSettings.toArray(), []);
  const livingPlaces = useLiveQuery(() => db.livingPlaces.toArray(), []);
  const leadStatusTypes = useLiveQuery(() => db.leadStatusTypes.toArray(), []);
  const siteVisitStatusTypes = useLiveQuery(() => db.siteVisitStatusTypes.toArray(), []);
  const taskPriorityTypes = useLiveQuery(() => db.taskPriorityTypes.toArray(), []);
  const bookingStatusTypes = useLiveQuery(() => db.bookingStatusTypes.toArray(), []);
  const agreementStatusTypes = useLiveQuery(() => db.agreementStatusTypes.toArray(), []);
  const possessionStatusTypes = useLiveQuery(() => db.possessionStatusTypes.toArray(), []);
  const inventoryStatusTypes = useLiveQuery(() => db.inventoryStatusTypes.toArray(), []);
  const projectTypeTypes = useLiveQuery(() => db.projectTypeTypes.toArray(), []);
  const projectStatusTypes = useLiveQuery(() => db.projectStatusTypes.toArray(), []);
  const userRoleSettings = useLiveQuery(() => db.userRoleSettings.toArray(), []);
  const userDesignations = useLiveQuery(() => db.userDesignations.toArray(), []);
  const companyProfile = useLiveQuery(async () => (await db.companyProfile.toArray())[0]);
  const financialSettings = useLiveQuery(async () => (await db.financialSettings.toArray())[0]);
  const applicationSettings = useLiveQuery(async () => (await db.applicationSettings.toArray())[0]);

  // Ensure default users exist if DB is empty
  React.useEffect(() => {
    const seedUsers = async () => {
        if (users !== undefined && users.length === 0) {
            // Check directly on DB to be safe
            const count = await db.users.count();
            if (count === 0) {
                console.log("Seeding initial users...");
                await db.users.bulkAdd(INITIAL_USERS);
            }
        }
    };
    seedUsers();
  }, [users]);


  // Effect to apply theme color to the document
  React.useEffect(() => {
    document.documentElement.style.setProperty('--primary-color', themeColor);
  }, [themeColor]);

  // Effect to apply theme mode class to body
  React.useEffect(() => {
    const body = document.body;
    if (themeMode === 'light') {
      body.classList.add('light');
    } else {
      body.classList.remove('light');
    }
  }, [themeMode]);

  // Function to set theme and persist to localStorage
  const handleThemeColorChange = (color: string) => {
    try {
      localStorage.setItem('leadSarvThemeColor', color);
      setThemeColorState(color);
    } catch (error) {
      console.error("Could not save theme to localStorage", error);
      setThemeColorState(color);
    }
  };

  const handleThemeModeChange = (mode: 'light' | 'dark') => {
    try {
      localStorage.setItem('leadSarvThemeMode', mode);
      setThemeModeState(mode);
    } catch (error) {
      console.error("Could not save theme mode to localStorage", error);
      setThemeModeState(mode);
    }
  };

  const handleInstallComplete = React.useCallback(async (adminData: NewUserData) => {
    const newAdmin: User = {
      id: uuidv4(),
      name: adminData.name,
      username: adminData.username,
      password: adminData.password,
      email: adminData.email,
      phone: adminData.phone,
      role: 'Admin',
      isActive: true,
      assignedProjectIds: [],
    };

    await db.users.clear();
    await db.users.add(newAdmin);
    
    setIsInstalled(true);
    localStorage.setItem('isLeadSarvInstalled', 'true');
    setShowInstallationWizard(false);
  }, []);

  const handleExitWizard = React.useCallback(() => setShowInstallationWizard(false), []);
  const handleGoToInstall = React.useCallback(() => setShowInstallationWizard(true), []);
  const handleLoginSuccess = React.useCallback((user: User) => {
    setIsLoggedIn(true);
    setCurrentUser(user);
  }, []);
  
  const handleLogout = React.useCallback(() => {
    setIsLoggedIn(false);
    setCurrentUser(null);
    setCurrentAppView('main');
  }, []);
  
  const handleNavigateToAdmin = React.useCallback(() => setCurrentAppView('admin'), []);
  const handleNavigateToMain = React.useCallback(() => setCurrentAppView('main'), []);

  // --- Data Update Handlers (using Dexie) ---

  const handleLeadsUpdate = React.useCallback(async (updatedLeads: Lead[]) => {
    await db.leads.bulkPut(updatedLeads);
  }, []);
  
  const handleUpdateTaskStatus = React.useCallback(async (leadId: string, taskId: string, newStatus: TaskStatus) => {
    await db.leads.where({ id: leadId }).modify(lead => {
        const taskIndex = lead.tasks.findIndex(t => t.id === taskId);
        if (taskIndex > -1) {
            lead.tasks[taskIndex].status = newStatus;
        }
    });
  }, []);

  const handleUpdateLeadLifecycle = React.useCallback(async (leadId: string, stage: LifecycleStage, newStatus: LeadLifecycleStatus) => {
    // FIX: Cast update object to any to resolve type mismatch with Dexie UpdateSpec when using computed property keys.
    await db.leads.update(leadId, { [stage]: newStatus } as any);
  }, []);

  const handleUpdateLeadOwner = React.useCallback(async (leadId: string, ownerId: string) => {
    await db.leads.update(leadId, { ownerId: ownerId });
  }, []);

  const handleUsersUpdate = React.useCallback(async (updatedUsers: User[]) => {
    await db.users.bulkPut(updatedUsers);
  }, []);

  const handleAddUser = React.useCallback(async (userData: NewUserData) => {
    const newUser: User = {
      id: uuidv4(),
      name: userData.name,
      username: userData.username,
      password: userData.password,
      email: userData.email,
      phone: userData.phone,
      role: userData.role,
      isActive: true,
      assignedProjectIds: [],
      reportsTo: userData.reportsTo,
    };
    await db.users.add(newUser);
  }, []);
  
  const handleUpdateUser = React.useCallback(async (updatedUser: User) => {
    await db.users.put(updatedUser);
  }, []);
  
  const handleSourcesUpdate = React.useCallback(async (updatedSources: Source[]) => {
    await db.sources.bulkPut(updatedSources);
  }, []);

  const handleAddSource = React.useCallback(async (sourceData: NewSourceData) => {
    const newSource: Source = { id: uuidv4(), ...sourceData };
    await db.sources.add(newSource);
  }, []);
  
  const handleProjectsUpdate = React.useCallback(async (updatedProjects: Project[]) => {
    await db.projects.bulkPut(updatedProjects);
  }, []);
  
  const handleAddProject = React.useCallback(async (projectData: NewProjectData) => {
    const newProject: Project = { id: uuidv4(), ...projectData, inventory: [], parkingInventory: [] };
    await db.projects.add(newProject);
  }, []);
  
  const handleDeleteProject = React.useCallback(async (projectId: string) => {
    await db.projects.delete(projectId);
  }, []);

  const handleUpdateTemplates = React.useCallback(async (updatedTemplates: Template[]) => {
    await db.templates.bulkPut(updatedTemplates);
  }, []);

  const handleAddTemplate = React.useCallback(async (templateData: NewTemplateData) => {
    const newTemplate: Template = { id: uuidv4(), ...templateData };
    await db.templates.add(newTemplate);
  }, []);

  const handleUpdatePaymentPlans = React.useCallback(async (updatedPlans: PaymentPlan[]) => {
    await db.paymentPlans.bulkPut(updatedPlans);
  }, []);
  
  const handleDeletePaymentPlan = React.useCallback(async (planId: string) => {
    await db.paymentPlans.delete(planId);
  }, []);

  // Generic Settings Handlers
  const createGenericUpdateHandler = <T,>(table: Table<T>) => async (items: T[]) => { await table.bulkPut(items); };
  const createGenericAddHandler = <T, U>(table: Table<T>) => async (data: U) => { await table.add({ id: uuidv4(), ...data } as any); };

  // Setup Completion Handler
  const handleSetupComplete = React.useCallback(async () => {
      // Fetch the profile directly to ensure we have the latest object and avoid closure staleness
      const profiles = await db.companyProfile.toArray();
      if (profiles.length > 0) {
          await db.companyProfile.put({ ...profiles[0], setupCompleted: true });
      } else {
          // Fallback if no profile exists (unlikely), use initial constant
          await db.companyProfile.add({ ...INITIAL_COMPANY_PROFILE, setupCompleted: true });
      }
      setCurrentAppView('admin'); // Switch to Admin Panel (Dashboard)
  }, []);


  if (showInstallationWizard) {
    return <InstallationWizard onComplete={handleInstallComplete} onGoToLogin={handleExitWizard} />;
  }
  
  // Loading state while Dexie initializes
  if (
    leads === undefined || users === undefined || projects === undefined || sources === undefined || templates === undefined || paymentPlans === undefined ||
    budgets === undefined || clientProfiles === undefined || unitTypes === undefined || locationSettings === undefined || livingPlaces === undefined ||
    leadStatusTypes === undefined || siteVisitStatusTypes === undefined || taskPriorityTypes === undefined || bookingStatusTypes === undefined ||
    agreementStatusTypes === undefined || possessionStatusTypes === undefined || inventoryStatusTypes === undefined || projectTypeTypes === undefined ||
    projectStatusTypes === undefined || userRoleSettings === undefined || userDesignations === undefined || companyProfile === undefined || financialSettings === undefined || applicationSettings === undefined
  ) {
    return <div className="flex h-screen w-screen justify-center items-center bg-[var(--dark-bg)] text-white">Loading database...</div>;
  }
  
  // Check for Setup Wizard condition
  const showSetupWizard = isLoggedIn && currentUser?.role === 'Admin' && companyProfile && !companyProfile.setupCompleted;

  return (
    <div className="app-container relative flex h-screen w-screen bg-[var(--dark-bg)] overflow-hidden">
      {isLoggedIn ? (
        showSetupWizard ? (
            <SetupWizard 
                user={currentUser!}
                onComplete={handleSetupComplete}
                companyProfile={companyProfile!}
                onUpdateCompanyProfile={async (profile) => await db.companyProfile.put(profile)}
                onAddProject={handleAddProject}
                onAddUser={handleAddUser}
                onUpdateFinancialSettings={async (settings) => await db.financialSettings.put(settings)}
                onAddSource={handleAddSource}
                projects={projects}
                users={users}
                financialSettings={financialSettings!}
                sources={sources}
            />
        ) : (
            currentAppView === 'main' ? (
            <MainAppContainer
                leads={leads}
                users={users}
                projects={projects}
                paymentPlans={paymentPlans}
                financialSettings={financialSettings}
                unitTypes={unitTypes}
                locationSettings={locationSettings}
                sources={sources}
                budgets={budgets}
                clientProfiles={clientProfiles}
                livingPlaces={livingPlaces}
                onLeadsUpdate={handleLeadsUpdate}
                onProjectsUpdate={handleProjectsUpdate}
                onNavigateToAdmin={handleNavigateToAdmin}
                onLogout={handleLogout}
                onUpdateTaskStatus={handleUpdateTaskStatus}
                onUpdateLeadLifecycle={handleUpdateLeadLifecycle}
                onUpdateLeadOwner={handleUpdateLeadOwner}
            />
            ) : (
            <AdminPanel
                leads={leads} onUpdateLeads={handleLeadsUpdate}
                users={users} onUpdateUsers={handleUsersUpdate} onAddUser={handleAddUser} onUpdateUser={handleUpdateUser}
                sources={sources} onUpdateSources={handleSourcesUpdate} onAddSource={handleAddSource}
                projects={projects} onUpdateProjects={handleProjectsUpdate} onAddProject={handleAddProject} onDeleteProject={handleDeleteProject}
                templates={templates} onUpdateTemplates={handleUpdateTemplates} onAddTemplate={handleAddTemplate}
                paymentPlans={paymentPlans} onUpdatePaymentPlans={handleUpdatePaymentPlans} onDeletePaymentPlan={handleDeletePaymentPlan}
                
                budgets={budgets} onUpdateBudgets={createGenericUpdateHandler(db.budgets)} onAddBudget={createGenericAddHandler(db.budgets)}
                clientProfiles={clientProfiles} onUpdateClientProfiles={createGenericUpdateHandler(db.clientProfiles)} onAddClientProfile={createGenericAddHandler(db.clientProfiles)}
                unitTypes={unitTypes} onUpdateUnitTypes={createGenericUpdateHandler(db.unitTypes)} onAddUnitType={createGenericAddHandler(db.unitTypes)}
                locationSettings={locationSettings} onUpdateLocationSettings={createGenericUpdateHandler(db.locationSettings)} onAddLocationSetting={createGenericAddHandler(db.locationSettings)}
                livingPlaces={livingPlaces} onUpdateLivingPlaces={createGenericUpdateHandler(db.livingPlaces)} onAddLivingPlace={createGenericAddHandler(db.livingPlaces)}
                leadStatusTypes={leadStatusTypes} onUpdateLeadStatusTypes={createGenericUpdateHandler(db.leadStatusTypes)} onAddLeadStatusType={createGenericAddHandler(db.leadStatusTypes)}
                siteVisitStatusTypes={siteVisitStatusTypes} onUpdateSiteVisitStatusTypes={createGenericUpdateHandler(db.siteVisitStatusTypes)} onAddSiteVisitStatusType={createGenericAddHandler(db.siteVisitStatusTypes)}
                taskPriorityTypes={taskPriorityTypes} onUpdateTaskPriorityTypes={createGenericUpdateHandler(db.taskPriorityTypes)} onAddTaskPriorityType={createGenericAddHandler(db.taskPriorityTypes)}
                bookingStatusTypes={bookingStatusTypes} onUpdateBookingStatusTypes={createGenericUpdateHandler(db.bookingStatusTypes)} onAddBookingStatusType={createGenericAddHandler(db.bookingStatusTypes)}
                agreementStatusTypes={agreementStatusTypes} onUpdateAgreementStatusTypes={createGenericUpdateHandler(db.agreementStatusTypes)} onAddAgreementStatusType={createGenericAddHandler(db.agreementStatusTypes)}
                possessionStatusTypes={possessionStatusTypes} onUpdatePossessionStatusTypes={createGenericUpdateHandler(db.possessionStatusTypes)} onAddPossessionStatusType={createGenericAddHandler(db.possessionStatusTypes)}
                inventoryStatusTypes={inventoryStatusTypes} onUpdateInventoryStatusTypes={createGenericUpdateHandler(db.inventoryStatusTypes)} onAddInventoryStatusType={createGenericAddHandler(db.inventoryStatusTypes)}
                projectTypeTypes={projectTypeTypes} onUpdateProjectTypeTypes={createGenericUpdateHandler(db.projectTypeTypes)} onAddProjectTypeType={createGenericAddHandler(db.projectTypeTypes)}
                projectStatusTypes={projectStatusTypes} onUpdateProjectStatusTypes={createGenericUpdateHandler(db.projectStatusTypes)} onAddProjectStatusType={createGenericAddHandler(db.projectStatusTypes)}
                userRoleSettings={userRoleSettings} onUpdateUserRoleSettings={createGenericUpdateHandler(db.userRoleSettings)} onAddUserRoleSetting={createGenericAddHandler(db.userRoleSettings)} 
                onUpdateUserRoleMenuAccess={async (roleId, menus) => await db.userRoleSettings.update(roleId, { menuAccess: menus })}
                userDesignations={userDesignations} onUpdateUserDesignations={createGenericUpdateHandler(db.userDesignations)} onAddUserDesignation={createGenericAddHandler(db.userDesignations)}
                companyProfile={companyProfile} onUpdateCompanyProfile={async (profile) => { if(profile) await db.companyProfile.put(profile) }}
                financialSettings={financialSettings} onUpdateFinancialSettings={async (settings) => { if(settings) await db.financialSettings.put(settings)}}
                applicationSettings={applicationSettings} onUpdateApplicationSettings={async (s) => { if(s) await db.applicationSettings.put({...s, id: applicationSettings?.id}) }}

                onNavigateToMain={handleNavigateToMain}
                onLogout={handleLogout}
                themeColor={themeColor}
                onThemeColorChange={handleThemeColorChange}
                themeMode={themeMode}
                onThemeModeChange={handleThemeModeChange}
            />
            )
        )
      ) : (
        <LoginPage 
            onLoginSuccess={handleLoginSuccess} 
            onGoToInstall={handleGoToInstall} 
            isInstalled={isInstalled} 
            users={users} 
        />
      )}
    </div>
  );
};

export default App;
