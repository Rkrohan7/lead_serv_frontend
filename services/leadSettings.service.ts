/**
 * Lead Settings Service
 * Handles all CRUD operations for lead-related admin settings via API
 */

import { apiRequest, API_ENDPOINTS } from './api.config';

// ============================================
// Type Definitions for API Responses
// ============================================

export interface BaseSettingResponse {
    id: number;
    status: number;
    createdOn: string;
    createdBy: number;
    updatedOn: string | null;
    updatedBy: number | null;
}

export interface ChannelSourceResponse extends BaseSettingResponse {
    channelSource: string;
}

export interface SourceNameResponse extends BaseSettingResponse {
    sourseName: string;
    sourseDetails: string;
}

export interface LeadStatusResponse extends BaseSettingResponse {
    leadStatuse: string;
    leadDesc: string;
}

export interface SiteVisitStatusResponse extends BaseSettingResponse {
    siteVisitStatus: string;
    siteVisitStatusDesc: string;
}

export interface TaskPriorityResponse extends BaseSettingResponse {
    taskPriority: string;
    taskPriorityDesc: string;
}

export interface BudgetResponse extends BaseSettingResponse {
    leadBudget: string;
    desc: string;
}

export interface ClientProfileResponse extends BaseSettingResponse {
    leadClientProfile: string;
    desc: string;
}

export interface PreferredLocationResponse extends BaseSettingResponse {
    leadPreferredLocation: string;
    desc: string;
}

export interface CurrentLivingPlaceResponse extends BaseSettingResponse {
    leadCurrentLivingPlace: string;
    desc: string;
}

// ============================================
// Request Types
// ============================================

export interface ChannelSourceRequest {
    channelSource: string;
    status: number;
}

export interface SourceNameRequest {
    sourseName: string;
    sourseDetails: string;
    status: number;
}

export interface LeadStatusRequest {
    leadStatuse: string;
    leadDesc: string;
    status: number;
}

export interface SiteVisitStatusRequest {
    siteVisitStatus: string;
    siteVisitStatusDesc: string;
    status: number;
}

export interface TaskPriorityRequest {
    taskPriority: string;
    taskPriorityDesc: string;
    status: number;
}

export interface BudgetRequest {
    leadBudget: string;
    desc: string;
    status: number;
}

export interface ClientProfileRequest {
    leadClientProfile: string;
    desc: string;
    status: number;
}

export interface PreferredLocationRequest {
    leadPreferredLocation: string;
    desc: string;
    status: number;
}

export interface CurrentLivingPlaceRequest {
    leadCurrentLivingPlace: string;
    desc: string;
    status: number;
}

// ============================================
// Channel Source Service
// ============================================

export const channelSourceService = {
    async getAll(): Promise<ChannelSourceResponse[]> {
        return apiRequest<ChannelSourceResponse[]>(API_ENDPOINTS.LEAD_SETTINGS.CHANNEL_SOURCE.LIST, {
            method: 'GET',
        });
    },

    async getActive(): Promise<ChannelSourceResponse[]> {
        return apiRequest<ChannelSourceResponse[]>(API_ENDPOINTS.LEAD_SETTINGS.CHANNEL_SOURCE.ACTIVE, {
            method: 'GET',
        });
    },

    async getById(id: number): Promise<ChannelSourceResponse> {
        return apiRequest<ChannelSourceResponse>(API_ENDPOINTS.LEAD_SETTINGS.CHANNEL_SOURCE.GET(id), {
            method: 'GET',
        });
    },

    async create(data: ChannelSourceRequest): Promise<ChannelSourceResponse> {
        return apiRequest<ChannelSourceResponse>(API_ENDPOINTS.LEAD_SETTINGS.CHANNEL_SOURCE.CREATE, {
            method: 'POST',
            body: JSON.stringify(data),
        });
    },

    async update(id: number, data: ChannelSourceRequest): Promise<ChannelSourceResponse> {
        return apiRequest<ChannelSourceResponse>(API_ENDPOINTS.LEAD_SETTINGS.CHANNEL_SOURCE.UPDATE(id), {
            method: 'PUT',
            body: JSON.stringify(data),
        });
    },

    async delete(id: number): Promise<void> {
        return apiRequest<void>(API_ENDPOINTS.LEAD_SETTINGS.CHANNEL_SOURCE.DELETE(id), {
            method: 'DELETE',
        });
    },
};

// ============================================
// Source Name Service
// ============================================

export const sourceNameService = {
    async getAll(): Promise<SourceNameResponse[]> {
        return apiRequest<SourceNameResponse[]>(API_ENDPOINTS.LEAD_SETTINGS.SOURCE_NAME.LIST, {
            method: 'GET',
        });
    },

    async getActive(): Promise<SourceNameResponse[]> {
        return apiRequest<SourceNameResponse[]>(API_ENDPOINTS.LEAD_SETTINGS.SOURCE_NAME.ACTIVE, {
            method: 'GET',
        });
    },

    async getById(id: number): Promise<SourceNameResponse> {
        return apiRequest<SourceNameResponse>(API_ENDPOINTS.LEAD_SETTINGS.SOURCE_NAME.GET(id), {
            method: 'GET',
        });
    },

    async create(data: SourceNameRequest): Promise<SourceNameResponse> {
        return apiRequest<SourceNameResponse>(API_ENDPOINTS.LEAD_SETTINGS.SOURCE_NAME.CREATE, {
            method: 'POST',
            body: JSON.stringify(data),
        });
    },

    async update(id: number, data: SourceNameRequest): Promise<SourceNameResponse> {
        return apiRequest<SourceNameResponse>(API_ENDPOINTS.LEAD_SETTINGS.SOURCE_NAME.UPDATE(id), {
            method: 'PUT',
            body: JSON.stringify(data),
        });
    },

    async delete(id: number): Promise<void> {
        return apiRequest<void>(API_ENDPOINTS.LEAD_SETTINGS.SOURCE_NAME.DELETE(id), {
            method: 'DELETE',
        });
    },
};

// ============================================
// Lead Status Service
// ============================================

export const leadStatusService = {
    async getAll(): Promise<LeadStatusResponse[]> {
        return apiRequest<LeadStatusResponse[]>(API_ENDPOINTS.LEAD_SETTINGS.LEAD_STATUS.LIST, {
            method: 'GET',
        });
    },

    async getActive(): Promise<LeadStatusResponse[]> {
        return apiRequest<LeadStatusResponse[]>(API_ENDPOINTS.LEAD_SETTINGS.LEAD_STATUS.ACTIVE, {
            method: 'GET',
        });
    },

    async getById(id: number): Promise<LeadStatusResponse> {
        return apiRequest<LeadStatusResponse>(API_ENDPOINTS.LEAD_SETTINGS.LEAD_STATUS.GET(id), {
            method: 'GET',
        });
    },

    async create(data: LeadStatusRequest): Promise<LeadStatusResponse> {
        return apiRequest<LeadStatusResponse>(API_ENDPOINTS.LEAD_SETTINGS.LEAD_STATUS.CREATE, {
            method: 'POST',
            body: JSON.stringify(data),
        });
    },

    async update(id: number, data: LeadStatusRequest): Promise<LeadStatusResponse> {
        return apiRequest<LeadStatusResponse>(API_ENDPOINTS.LEAD_SETTINGS.LEAD_STATUS.UPDATE(id), {
            method: 'PUT',
            body: JSON.stringify(data),
        });
    },

    async delete(id: number): Promise<void> {
        return apiRequest<void>(API_ENDPOINTS.LEAD_SETTINGS.LEAD_STATUS.DELETE(id), {
            method: 'DELETE',
        });
    },
};

// ============================================
// Site Visit Status Service
// ============================================

export const siteVisitStatusService = {
    async getAll(): Promise<SiteVisitStatusResponse[]> {
        return apiRequest<SiteVisitStatusResponse[]>(API_ENDPOINTS.LEAD_SETTINGS.SITE_VISIT_STATUS.LIST, {
            method: 'GET',
        });
    },

    async getActive(): Promise<SiteVisitStatusResponse[]> {
        return apiRequest<SiteVisitStatusResponse[]>(API_ENDPOINTS.LEAD_SETTINGS.SITE_VISIT_STATUS.ACTIVE, {
            method: 'GET',
        });
    },

    async getById(id: number): Promise<SiteVisitStatusResponse> {
        return apiRequest<SiteVisitStatusResponse>(API_ENDPOINTS.LEAD_SETTINGS.SITE_VISIT_STATUS.GET(id), {
            method: 'GET',
        });
    },

    async create(data: SiteVisitStatusRequest): Promise<SiteVisitStatusResponse> {
        return apiRequest<SiteVisitStatusResponse>(API_ENDPOINTS.LEAD_SETTINGS.SITE_VISIT_STATUS.CREATE, {
            method: 'POST',
            body: JSON.stringify(data),
        });
    },

    async update(id: number, data: SiteVisitStatusRequest): Promise<SiteVisitStatusResponse> {
        return apiRequest<SiteVisitStatusResponse>(API_ENDPOINTS.LEAD_SETTINGS.SITE_VISIT_STATUS.UPDATE(id), {
            method: 'PUT',
            body: JSON.stringify(data),
        });
    },

    async delete(id: number): Promise<void> {
        return apiRequest<void>(API_ENDPOINTS.LEAD_SETTINGS.SITE_VISIT_STATUS.DELETE(id), {
            method: 'DELETE',
        });
    },
};

// ============================================
// Task Priority Service
// ============================================

export const taskPriorityService = {
    async getAll(): Promise<TaskPriorityResponse[]> {
        return apiRequest<TaskPriorityResponse[]>(API_ENDPOINTS.LEAD_SETTINGS.TASK_PRIORITY.LIST, {
            method: 'GET',
        });
    },

    async getActive(): Promise<TaskPriorityResponse[]> {
        return apiRequest<TaskPriorityResponse[]>(API_ENDPOINTS.LEAD_SETTINGS.TASK_PRIORITY.ACTIVE, {
            method: 'GET',
        });
    },

    async getById(id: number): Promise<TaskPriorityResponse> {
        return apiRequest<TaskPriorityResponse>(API_ENDPOINTS.LEAD_SETTINGS.TASK_PRIORITY.GET(id), {
            method: 'GET',
        });
    },

    async create(data: TaskPriorityRequest): Promise<TaskPriorityResponse> {
        return apiRequest<TaskPriorityResponse>(API_ENDPOINTS.LEAD_SETTINGS.TASK_PRIORITY.CREATE, {
            method: 'POST',
            body: JSON.stringify(data),
        });
    },

    async update(id: number, data: TaskPriorityRequest): Promise<TaskPriorityResponse> {
        return apiRequest<TaskPriorityResponse>(API_ENDPOINTS.LEAD_SETTINGS.TASK_PRIORITY.UPDATE(id), {
            method: 'PUT',
            body: JSON.stringify(data),
        });
    },

    async delete(id: number): Promise<void> {
        return apiRequest<void>(API_ENDPOINTS.LEAD_SETTINGS.TASK_PRIORITY.DELETE(id), {
            method: 'DELETE',
        });
    },
};

// ============================================
// Budget Service
// ============================================

export const budgetService = {
    async getAll(): Promise<BudgetResponse[]> {
        return apiRequest<BudgetResponse[]>(API_ENDPOINTS.LEAD_SETTINGS.BUDGET.LIST, {
            method: 'GET',
        });
    },

    async getActive(): Promise<BudgetResponse[]> {
        return apiRequest<BudgetResponse[]>(API_ENDPOINTS.LEAD_SETTINGS.BUDGET.ACTIVE, {
            method: 'GET',
        });
    },

    async getById(id: number): Promise<BudgetResponse> {
        return apiRequest<BudgetResponse>(API_ENDPOINTS.LEAD_SETTINGS.BUDGET.GET(id), {
            method: 'GET',
        });
    },

    async create(data: BudgetRequest): Promise<BudgetResponse> {
        return apiRequest<BudgetResponse>(API_ENDPOINTS.LEAD_SETTINGS.BUDGET.CREATE, {
            method: 'POST',
            body: JSON.stringify(data),
        });
    },

    async update(id: number, data: BudgetRequest): Promise<BudgetResponse> {
        return apiRequest<BudgetResponse>(API_ENDPOINTS.LEAD_SETTINGS.BUDGET.UPDATE(id), {
            method: 'PUT',
            body: JSON.stringify(data),
        });
    },

    async delete(id: number): Promise<void> {
        return apiRequest<void>(API_ENDPOINTS.LEAD_SETTINGS.BUDGET.DELETE(id), {
            method: 'DELETE',
        });
    },
};

// ============================================
// Client Profile Service
// ============================================

export const clientProfileService = {
    async getAll(): Promise<ClientProfileResponse[]> {
        return apiRequest<ClientProfileResponse[]>(API_ENDPOINTS.LEAD_SETTINGS.CLIENT_PROFILE.LIST, {
            method: 'GET',
        });
    },

    async getActive(): Promise<ClientProfileResponse[]> {
        return apiRequest<ClientProfileResponse[]>(API_ENDPOINTS.LEAD_SETTINGS.CLIENT_PROFILE.ACTIVE, {
            method: 'GET',
        });
    },

    async getById(id: number): Promise<ClientProfileResponse> {
        return apiRequest<ClientProfileResponse>(API_ENDPOINTS.LEAD_SETTINGS.CLIENT_PROFILE.GET(id), {
            method: 'GET',
        });
    },

    async create(data: ClientProfileRequest): Promise<ClientProfileResponse> {
        return apiRequest<ClientProfileResponse>(API_ENDPOINTS.LEAD_SETTINGS.CLIENT_PROFILE.CREATE, {
            method: 'POST',
            body: JSON.stringify(data),
        });
    },

    async update(id: number, data: ClientProfileRequest): Promise<ClientProfileResponse> {
        return apiRequest<ClientProfileResponse>(API_ENDPOINTS.LEAD_SETTINGS.CLIENT_PROFILE.UPDATE(id), {
            method: 'PUT',
            body: JSON.stringify(data),
        });
    },

    async delete(id: number): Promise<void> {
        return apiRequest<void>(API_ENDPOINTS.LEAD_SETTINGS.CLIENT_PROFILE.DELETE(id), {
            method: 'DELETE',
        });
    },
};

// ============================================
// Preferred Location Service
// ============================================

export const preferredLocationService = {
    async getAll(): Promise<PreferredLocationResponse[]> {
        return apiRequest<PreferredLocationResponse[]>(API_ENDPOINTS.LEAD_SETTINGS.PREFERRED_LOCATION.LIST, {
            method: 'GET',
        });
    },

    async getActive(): Promise<PreferredLocationResponse[]> {
        return apiRequest<PreferredLocationResponse[]>(API_ENDPOINTS.LEAD_SETTINGS.PREFERRED_LOCATION.ACTIVE, {
            method: 'GET',
        });
    },

    async getById(id: number): Promise<PreferredLocationResponse> {
        return apiRequest<PreferredLocationResponse>(API_ENDPOINTS.LEAD_SETTINGS.PREFERRED_LOCATION.GET(id), {
            method: 'GET',
        });
    },

    async create(data: PreferredLocationRequest): Promise<PreferredLocationResponse> {
        return apiRequest<PreferredLocationResponse>(API_ENDPOINTS.LEAD_SETTINGS.PREFERRED_LOCATION.CREATE, {
            method: 'POST',
            body: JSON.stringify(data),
        });
    },

    async update(id: number, data: PreferredLocationRequest): Promise<PreferredLocationResponse> {
        return apiRequest<PreferredLocationResponse>(API_ENDPOINTS.LEAD_SETTINGS.PREFERRED_LOCATION.UPDATE(id), {
            method: 'PUT',
            body: JSON.stringify(data),
        });
    },

    async delete(id: number): Promise<void> {
        return apiRequest<void>(API_ENDPOINTS.LEAD_SETTINGS.PREFERRED_LOCATION.DELETE(id), {
            method: 'DELETE',
        });
    },
};

// ============================================
// Current Living Place Service
// ============================================

export const currentLivingPlaceService = {
    async getAll(): Promise<CurrentLivingPlaceResponse[]> {
        return apiRequest<CurrentLivingPlaceResponse[]>(API_ENDPOINTS.LEAD_SETTINGS.CURRENT_LIVING_PLACE.LIST, {
            method: 'GET',
        });
    },

    async getActive(): Promise<CurrentLivingPlaceResponse[]> {
        return apiRequest<CurrentLivingPlaceResponse[]>(API_ENDPOINTS.LEAD_SETTINGS.CURRENT_LIVING_PLACE.ACTIVE, {
            method: 'GET',
        });
    },

    async getById(id: number): Promise<CurrentLivingPlaceResponse> {
        return apiRequest<CurrentLivingPlaceResponse>(API_ENDPOINTS.LEAD_SETTINGS.CURRENT_LIVING_PLACE.GET(id), {
            method: 'GET',
        });
    },

    async create(data: CurrentLivingPlaceRequest): Promise<CurrentLivingPlaceResponse> {
        return apiRequest<CurrentLivingPlaceResponse>(API_ENDPOINTS.LEAD_SETTINGS.CURRENT_LIVING_PLACE.CREATE, {
            method: 'POST',
            body: JSON.stringify(data),
        });
    },

    async update(id: number, data: CurrentLivingPlaceRequest): Promise<CurrentLivingPlaceResponse> {
        return apiRequest<CurrentLivingPlaceResponse>(API_ENDPOINTS.LEAD_SETTINGS.CURRENT_LIVING_PLACE.UPDATE(id), {
            method: 'PUT',
            body: JSON.stringify(data),
        });
    },

    async delete(id: number): Promise<void> {
        return apiRequest<void>(API_ENDPOINTS.LEAD_SETTINGS.CURRENT_LIVING_PLACE.DELETE(id), {
            method: 'DELETE',
        });
    },
};

// ============================================
// Export All Services
// ============================================

export const leadSettingsService = {
    channelSource: channelSourceService,
    sourceName: sourceNameService,
    leadStatus: leadStatusService,
    siteVisitStatus: siteVisitStatusService,
    taskPriority: taskPriorityService,
    budget: budgetService,
    clientProfile: clientProfileService,
    preferredLocation: preferredLocationService,
    currentLivingPlace: currentLivingPlaceService,
};
