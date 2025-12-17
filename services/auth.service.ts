/**
 * Authentication Service
 * Handles all authentication-related API calls
 */

import { apiRequest, API_ENDPOINTS, setAuthToken, removeAuthToken } from './api.config';
import type { UserRole } from '../types';

/**
 * Login Request Interface
 */
export interface LoginRequest {
    username: string;
    password: string;
}

/**
 * Login Response Interface (matches Java backend)
 */
export interface LoginResponse {
    success: boolean;
    message: string;
    data?: {
        token: string;
        tokenType: string;
        expiresIn: number;
        user: {
            id: number;
            fullName: string;
            username: string;
            email: string;
            mobileNumber: string;
            role: {
                id: number;
                roleName: UserRole | string;
                roleDescription: string;
                status: number;
            };
            status: number;
        };
    };
    timestamp: string;
}

/**
 * User data returned from login
 */
export interface AuthUser {
    id: string;
    name: string;
    username: string;
    email: string;
    phone: string;
    role: UserRole;
    isActive: boolean;
    assignedProjectIds: string[];
}

/**
 * Validate and convert role to UserRole type
 */
function validateRole(role: string | UserRole | undefined): UserRole {
    const validRoles: UserRole[] = ['Admin', 'Sales', 'User'];
    if (role && validRoles.includes(role as UserRole)) {
        return role as UserRole;
    }
    // Map common role names to our UserRole type
    if (role === 'ADMIN') return 'Admin';
    if (role === 'SALES') return 'Sales';
    return 'User'; // Default fallback
}

/**
 * Auth Service
 */
export const authService = {
    /**
     * Login user
     * @param credentials - Username and password
     * @returns User data and token
     */
    async login(credentials: LoginRequest): Promise<{ user: AuthUser; token?: string }> {
        const response = await apiRequest<LoginResponse>(
            API_ENDPOINTS.AUTH.LOGIN,
            {
                method: 'POST',
                body: JSON.stringify(credentials),
            }
        );

        // Extract data from nested structure
        const userData = response.data?.user;
        const token = response.data?.token;

        if (!userData) {
            throw new Error('Invalid response from server');
        }

        // Store token if provided
        if (token) {
            setAuthToken(token);
        }

        // Map response to AuthUser
        const user: AuthUser = {
            id: String(userData.id),
            name: userData.fullName || userData.username,
            username: userData.username,
            email: userData.email || '',
            phone: userData.mobileNumber || '',
            role: validateRole(userData.role?.roleName),
            isActive: userData.status === 1,
            assignedProjectIds: [],
        };

        return {
            user,
            token,
        };
    },

    /**
     * Logout user
     */
    async logout(): Promise<void> {
        try {
            await apiRequest(API_ENDPOINTS.AUTH.LOGOUT, {
                method: 'POST',
            });
        } catch (error) {
            console.error('Logout error:', error);
        } finally {
            // Always remove token even if API call fails
            removeAuthToken();
        }
    },

    /**
     * Refresh authentication token
     */
    async refreshToken(): Promise<string> {
        const response = await apiRequest<{ token: string }>(
            API_ENDPOINTS.AUTH.REFRESH,
            {
                method: 'POST',
            }
        );

        if (response.token) {
            setAuthToken(response.token);
        }

        return response.token;
    },
};
