/**
 * User Service
 * Handles all user-related API calls
 * 
 * This is an example service showing how to add more API endpoints
 */

import { apiRequest, API_ENDPOINTS } from './api.config';
import type { User } from '../types';

/**
 * User Service
 */
export const userService = {
    /**
     * Get all users
     */
    async getUsers(): Promise<User[]> {
        return apiRequest<User[]>(API_ENDPOINTS.USERS.LIST);
    },

    /**
     * Get a single user by ID
     */
    async getUserById(id: string): Promise<User> {
        return apiRequest<User>(API_ENDPOINTS.USERS.GET(id));
    },

    /**
     * Create a new user
     */
    async createUser(userData: Partial<User>): Promise<User> {
        return apiRequest<User>(API_ENDPOINTS.USERS.CREATE, {
            method: 'POST',
            body: JSON.stringify(userData),
        });
    },

    /**
     * Update an existing user
     */
    async updateUser(id: string, userData: Partial<User>): Promise<User> {
        return apiRequest<User>(API_ENDPOINTS.USERS.UPDATE(id), {
            method: 'PUT',
            body: JSON.stringify(userData),
        });
    },

    /**
     * Delete a user
     */
    async deleteUser(id: string): Promise<void> {
        return apiRequest<void>(API_ENDPOINTS.USERS.DELETE(id), {
            method: 'DELETE',
        });
    },
};
