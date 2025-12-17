/**
 * API Configuration
 * Contains base URL, endpoints, and common request utilities
 */

// Base API URL - can be configured via environment variable
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8282';

/**
 * API Endpoints
 */
export const API_ENDPOINTS = {
    AUTH: {
        LOGIN: '/api/auth/login',
        LOGOUT: '/api/auth/logout',
        REFRESH: '/api/auth/refresh',
    },
    // Add more endpoints as needed
    USERS: {
        LIST: '/api/users',
        GET: (id: string) => `/api/users/${id}`,
        CREATE: '/api/users',
        UPDATE: (id: string) => `/api/users/${id}`,
        DELETE: (id: string) => `/api/users/${id}`,
    },
    // Lead Settings Admin API Endpoints
    LEAD_SETTINGS: {
        CHANNEL_SOURCE: {
            LIST: '/api/admin/lead/channel-source',
            ACTIVE: '/api/admin/lead/channel-source/active',
            GET: (id: number) => `/api/admin/lead/channel-source/${id}`,
            CREATE: '/api/admin/lead/channel-source',
            UPDATE: (id: number) => `/api/admin/lead/channel-source/${id}`,
            DELETE: (id: number) => `/api/admin/lead/channel-source/${id}`,
        },
        SOURCE_NAME: {
            LIST: '/api/admin/lead/source-name',
            ACTIVE: '/api/admin/lead/source-name/active',
            GET: (id: number) => `/api/admin/lead/source-name/${id}`,
            CREATE: '/api/admin/lead/source-name',
            UPDATE: (id: number) => `/api/admin/lead/source-name/${id}`,
            DELETE: (id: number) => `/api/admin/lead/source-name/${id}`,
        },
        LEAD_STATUS: {
            LIST: '/api/admin/lead/status',
            ACTIVE: '/api/admin/lead/status/active',
            GET: (id: number) => `/api/admin/lead/status/${id}`,
            CREATE: '/api/admin/lead/status',
            UPDATE: (id: number) => `/api/admin/lead/status/${id}`,
            DELETE: (id: number) => `/api/admin/lead/status/${id}`,
        },
        SITE_VISIT_STATUS: {
            LIST: '/api/admin/lead/site-visit-status',
            ACTIVE: '/api/admin/lead/site-visit-status/active',
            GET: (id: number) => `/api/admin/lead/site-visit-status/${id}`,
            CREATE: '/api/admin/lead/site-visit-status',
            UPDATE: (id: number) => `/api/admin/lead/site-visit-status/${id}`,
            DELETE: (id: number) => `/api/admin/lead/site-visit-status/${id}`,
        },
        TASK_PRIORITY: {
            LIST: '/api/admin/lead/task-priority',
            ACTIVE: '/api/admin/lead/task-priority/active',
            GET: (id: number) => `/api/admin/lead/task-priority/${id}`,
            CREATE: '/api/admin/lead/task-priority',
            UPDATE: (id: number) => `/api/admin/lead/task-priority/${id}`,
            DELETE: (id: number) => `/api/admin/lead/task-priority/${id}`,
        },
        BUDGET: {
            LIST: '/api/admin/lead/budget',
            ACTIVE: '/api/admin/lead/budget/active',
            GET: (id: number) => `/api/admin/lead/budget/${id}`,
            CREATE: '/api/admin/lead/budget',
            UPDATE: (id: number) => `/api/admin/lead/budget/${id}`,
            DELETE: (id: number) => `/api/admin/lead/budget/${id}`,
        },
        CLIENT_PROFILE: {
            LIST: '/api/admin/lead/client-profile',
            ACTIVE: '/api/admin/lead/client-profile/active',
            GET: (id: number) => `/api/admin/lead/client-profile/${id}`,
            CREATE: '/api/admin/lead/client-profile',
            UPDATE: (id: number) => `/api/admin/lead/client-profile/${id}`,
            DELETE: (id: number) => `/api/admin/lead/client-profile/${id}`,
        },
        PREFERRED_LOCATION: {
            LIST: '/api/admin/lead/preferred-location',
            ACTIVE: '/api/admin/lead/preferred-location/active',
            GET: (id: number) => `/api/admin/lead/preferred-location/${id}`,
            CREATE: '/api/admin/lead/preferred-location',
            UPDATE: (id: number) => `/api/admin/lead/preferred-location/${id}`,
            DELETE: (id: number) => `/api/admin/lead/preferred-location/${id}`,
        },
        CURRENT_LIVING_PLACE: {
            LIST: '/api/admin/lead/current-living-place',
            ACTIVE: '/api/admin/lead/current-living-place/active',
            GET: (id: number) => `/api/admin/lead/current-living-place/${id}`,
            CREATE: '/api/admin/lead/current-living-place',
            UPDATE: (id: number) => `/api/admin/lead/current-living-place/${id}`,
            DELETE: (id: number) => `/api/admin/lead/current-living-place/${id}`,
        },
    },
};

/**
 * Get the auth token from localStorage
 */
export const getAuthToken = (): string | null => {
    return localStorage.getItem('authToken');
};

/**
 * Set the auth token in localStorage
 */
export const setAuthToken = (token: string): void => {
    localStorage.setItem('authToken', token);
};

/**
 * Remove the auth token from localStorage
 */
export const removeAuthToken = (): void => {
    localStorage.removeItem('authToken');
};

/**
 * Get default headers for API requests
 */
export const getDefaultHeaders = (includeAuth: boolean = true): HeadersInit => {
    const headers: HeadersInit = {
        'Content-Type': 'application/json',
    };

    if (includeAuth) {
        const token = getAuthToken();
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }
    }

    return headers;
};

/**
 * API Response type
 */
export interface ApiResponse<T = any> {
    success: boolean;
    data?: T;
    message?: string;
    error?: string;
}

/**
 * API Error class
 */
export class ApiError extends Error {
    constructor(
        public statusCode: number,
        public message: string,
        public data?: any
    ) {
        super(message);
        this.name = 'ApiError';
    }
}

/**
 * Make an API request
 */
export async function apiRequest<T = any>(
    endpoint: string,
    options: RequestInit = {}
): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;

    const config: RequestInit = {
        ...options,
        headers: {
            ...getDefaultHeaders(options.headers?.['Authorization'] !== undefined),
            ...options.headers,
        },
    };

    try {
        const response = await fetch(url, config);
        const data = await response.json();

        if (!response.ok) {
            throw new ApiError(
                response.status,
                data.message || data.error || 'An error occurred',
                data
            );
        }

        return data;
    } catch (error) {
        if (error instanceof ApiError) {
            throw error;
        }

        // Network or other errors
        throw new ApiError(
            0,
            error instanceof Error ? error.message : 'Network error occurred'
        );
    }
}
