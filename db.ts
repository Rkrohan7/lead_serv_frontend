
import Dexie, { Table } from 'dexie';
import { Lead, User, Project, Source, Template, PaymentPlan, Budget, ClientProfile, UnitType, LocationSetting, LivingPlace, LeadStatusType, SiteVisitStatusType, TaskPriorityType, BookingStatusType, AgreementStatusType, PossessionStatusType, InventoryStatusType, ProjectTypeType, ProjectStatusType, UserRoleSetting, UserDesignation, CompanyProfile, FinancialSettings, ApplicationSettings } from './types';
import { INITIAL_LEADS, INITIAL_USERS, INITIAL_PROJECTS, INITIAL_SOURCES, INITIAL_TEMPLATES, INITIAL_PAYMENT_PLANS, INITIAL_BUDGETS, INITIAL_CLIENT_PROFILES, INITIAL_UNIT_TYPES, INITIAL_LOCATION_SETTINGS, INITIAL_LIVING_PLACES, INITIAL_LEAD_STATUS_TYPES, INITIAL_SITE_VISIT_STATUS_TYPES, INITIAL_TASK_PRIORITY_TYPES, INITIAL_BOOKING_STATUS_TYPES, INITIAL_AGREEMENT_STATUS_TYPES, INITIAL_POSSESSION_STATUS_TYPES, INITIAL_INVENTORY_STATUS_TYPES, INITIAL_PROJECT_TYPE_TYPES, INITIAL_PROJECT_STATUS_TYPES, INITIAL_USER_ROLE_SETTINGS, INITIAL_USER_DESIGNATIONS, INITIAL_COMPANY_PROFILE, INITIAL_FINANCIAL_SETTINGS, INITIAL_APPLICATION_SETTINGS } from './constants';

export class LeadSarvDB extends Dexie {
    leads!: Table<Lead>;
    users!: Table<User>;
    projects!: Table<Project>;
    sources!: Table<Source>;
    templates!: Table<Template>;
    paymentPlans!: Table<PaymentPlan>;
    budgets!: Table<Budget>;
    clientProfiles!: Table<ClientProfile>;
    unitTypes!: Table<UnitType>;
    locationSettings!: Table<LocationSetting>;
    livingPlaces!: Table<LivingPlace>;
    leadStatusTypes!: Table<LeadStatusType>;
    siteVisitStatusTypes!: Table<SiteVisitStatusType>;
    taskPriorityTypes!: Table<TaskPriorityType>;
    bookingStatusTypes!: Table<BookingStatusType>;
    agreementStatusTypes!: Table<AgreementStatusType>;
    possessionStatusTypes!: Table<PossessionStatusType>;
    inventoryStatusTypes!: Table<InventoryStatusType>;
    projectTypeTypes!: Table<ProjectTypeType>;
    projectStatusTypes!: Table<ProjectStatusType>;
    userRoleSettings!: Table<UserRoleSetting>;
    userDesignations!: Table<UserDesignation>;
    companyProfile!: Table<CompanyProfile, string>; // key is string, not number
    financialSettings!: Table<FinancialSettings, number>; // Assuming a single entry with a known key like 1
    applicationSettings!: Table<ApplicationSettings, number>;

    constructor() {
        super('LeadSarvDB');
        // FIX: Cast `this` to `Dexie` to resolve incorrect type errors where TypeScript fails to see inherited methods.
        (this as Dexie).version(3).stores({
            leads: 'id, name, leadStatus, leadProject, ownerId, leadDate',
            users: 'id, username, role',
            projects: 'id, name, projectStatus',
            sources: 'id, channelSource, name',
            templates: 'id, name, type',
            paymentPlans: 'id, name',
            budgets: 'id, name',
            clientProfiles: 'id, name',
            unitTypes: 'id, name',
            locationSettings: 'id, name',
            livingPlaces: 'id, name',
            leadStatusTypes: 'id, name',
            siteVisitStatusTypes: 'id, name',
            taskPriorityTypes: 'id, name',
            bookingStatusTypes: 'id, name',
            agreementStatusTypes: 'id, name',
            possessionStatusTypes: 'id, name',
            inventoryStatusTypes: 'id, name',
            projectTypeTypes: 'id, name',
            projectStatusTypes: 'id, name',
            userRoleSettings: 'id, name',
            userDesignations: 'id, name',
            companyProfile: 'name', // Using 'name' as primary key for a single-entry table
            financialSettings: '++id', // Autoincrementing, but we will only have one entry.
            applicationSettings: '++id',
        }).upgrade(async tx => {
             // Seed new critical tables if they are empty during upgrade
             const companyProfileCount = await tx.table('companyProfile').count();
             if (companyProfileCount === 0) {
                 await tx.table('companyProfile').add(INITIAL_COMPANY_PROFILE);
             }
             
             const financialSettingsCount = await tx.table('financialSettings').count();
             if (financialSettingsCount === 0) {
                 await tx.table('financialSettings').add(INITIAL_FINANCIAL_SETTINGS);
             }

             const applicationSettingsCount = await tx.table('applicationSettings').count();
             if (applicationSettingsCount === 0) {
                 await tx.table('applicationSettings').add(INITIAL_APPLICATION_SETTINGS);
             }

             const userRoleSettingsCount = await tx.table('userRoleSettings').count();
             if (userRoleSettingsCount === 0) {
                 await tx.table('userRoleSettings').bulkAdd(INITIAL_USER_ROLE_SETTINGS);
             }

             const userDesignationsCount = await tx.table('userDesignations').count();
             if (userDesignationsCount === 0) {
                 await tx.table('userDesignations').bulkAdd(INITIAL_USER_DESIGNATIONS);
             }

             // Seed other settings tables if needed, assuming they might be empty
             const leadStatusTypesCount = await tx.table('leadStatusTypes').count();
             if(leadStatusTypesCount === 0) await tx.table('leadStatusTypes').bulkAdd(INITIAL_LEAD_STATUS_TYPES);

             const siteVisitStatusTypesCount = await tx.table('siteVisitStatusTypes').count();
             if(siteVisitStatusTypesCount === 0) await tx.table('siteVisitStatusTypes').bulkAdd(INITIAL_SITE_VISIT_STATUS_TYPES);
             
             const taskPriorityTypesCount = await tx.table('taskPriorityTypes').count();
             if(taskPriorityTypesCount === 0) await tx.table('taskPriorityTypes').bulkAdd(INITIAL_TASK_PRIORITY_TYPES);

             const bookingStatusTypesCount = await tx.table('bookingStatusTypes').count();
             if(bookingStatusTypesCount === 0) await tx.table('bookingStatusTypes').bulkAdd(INITIAL_BOOKING_STATUS_TYPES);

             const agreementStatusTypesCount = await tx.table('agreementStatusTypes').count();
             if(agreementStatusTypesCount === 0) await tx.table('agreementStatusTypes').bulkAdd(INITIAL_AGREEMENT_STATUS_TYPES);

             const possessionStatusTypesCount = await tx.table('possessionStatusTypes').count();
             if(possessionStatusTypesCount === 0) await tx.table('possessionStatusTypes').bulkAdd(INITIAL_POSSESSION_STATUS_TYPES);

             const inventoryStatusTypesCount = await tx.table('inventoryStatusTypes').count();
             if(inventoryStatusTypesCount === 0) await tx.table('inventoryStatusTypes').bulkAdd(INITIAL_INVENTORY_STATUS_TYPES);

             const projectTypeTypesCount = await tx.table('projectTypeTypes').count();
             if(projectTypeTypesCount === 0) await tx.table('projectTypeTypes').bulkAdd(INITIAL_PROJECT_TYPE_TYPES);

             const projectStatusTypesCount = await tx.table('projectStatusTypes').count();
             if(projectStatusTypesCount === 0) await tx.table('projectStatusTypes').bulkAdd(INITIAL_PROJECT_STATUS_TYPES);
             
             const budgetsCount = await tx.table('budgets').count();
             if(budgetsCount === 0) await tx.table('budgets').bulkAdd(INITIAL_BUDGETS);

             const clientProfilesCount = await tx.table('clientProfiles').count();
             if(clientProfilesCount === 0) await tx.table('clientProfiles').bulkAdd(INITIAL_CLIENT_PROFILES);

             const unitTypesCount = await tx.table('unitTypes').count();
             if(unitTypesCount === 0) await tx.table('unitTypes').bulkAdd(INITIAL_UNIT_TYPES);

             const locationSettingsCount = await tx.table('locationSettings').count();
             if(locationSettingsCount === 0) await tx.table('locationSettings').bulkAdd(INITIAL_LOCATION_SETTINGS);

             const livingPlacesCount = await tx.table('livingPlaces').count();
             if(livingPlacesCount === 0) await tx.table('livingPlaces').bulkAdd(INITIAL_LIVING_PLACES);
        });
    }
}

export const db = new LeadSarvDB();

// FIX: Cast `db` to `Dexie` to resolve incorrect type errors where TypeScript fails to see inherited methods.
(db as Dexie).on('populate', async () => {
    // This event only fires once when the database is first created (fresh install).
    const isInstalled = localStorage.getItem('isLeadSarvInstalled') === 'true';

    // FIX: Cast `db` to `Dexie` to resolve incorrect type errors where TypeScript fails to see inherited methods.
    await (db as Dexie).transaction('rw', (db as Dexie).tables, async () => {
        if (!isInstalled) {
            await db.users.bulkAdd(INITIAL_USERS);
        }
        await db.leads.bulkAdd(INITIAL_LEADS);
        await db.projects.bulkAdd(INITIAL_PROJECTS);
        await db.sources.bulkAdd(INITIAL_SOURCES);
        await db.templates.bulkAdd(INITIAL_TEMPLATES);
        await db.paymentPlans.bulkAdd(INITIAL_PAYMENT_PLANS);
        await db.budgets.bulkAdd(INITIAL_BUDGETS);
        await db.clientProfiles.bulkAdd(INITIAL_CLIENT_PROFILES);
        await db.unitTypes.bulkAdd(INITIAL_UNIT_TYPES);
        await db.locationSettings.bulkAdd(INITIAL_LOCATION_SETTINGS);
        await db.livingPlaces.bulkAdd(INITIAL_LIVING_PLACES);
        await db.leadStatusTypes.bulkAdd(INITIAL_LEAD_STATUS_TYPES);
        await db.siteVisitStatusTypes.bulkAdd(INITIAL_SITE_VISIT_STATUS_TYPES);
        await db.taskPriorityTypes.bulkAdd(INITIAL_TASK_PRIORITY_TYPES);
        await db.bookingStatusTypes.bulkAdd(INITIAL_BOOKING_STATUS_TYPES);
        await db.agreementStatusTypes.bulkAdd(INITIAL_AGREEMENT_STATUS_TYPES);
        await db.possessionStatusTypes.bulkAdd(INITIAL_POSSESSION_STATUS_TYPES);
        await db.inventoryStatusTypes.bulkAdd(INITIAL_INVENTORY_STATUS_TYPES);
        await db.projectTypeTypes.bulkAdd(INITIAL_PROJECT_TYPE_TYPES);
        await db.projectStatusTypes.bulkAdd(INITIAL_PROJECT_STATUS_TYPES);
        await db.userRoleSettings.bulkAdd(INITIAL_USER_ROLE_SETTINGS);
        await db.userDesignations.bulkAdd(INITIAL_USER_DESIGNATIONS);
        await db.companyProfile.add(INITIAL_COMPANY_PROFILE);
        await db.financialSettings.add(INITIAL_FINANCIAL_SETTINGS);
        await db.applicationSettings.add(INITIAL_APPLICATION_SETTINGS);
    });
});
