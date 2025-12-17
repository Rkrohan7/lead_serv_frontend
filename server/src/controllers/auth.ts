import { Request, Response } from 'express';
import { getUsers } from '../db';
import type { User } from '../types';

/**
 * Login endpoint
 */
export const login = async (req: Request, res: Response): Promise<void> => {
    try {
        const { username, password } = req.body;

        // Validate request
        if (!username || !password) {
            res.status(400).json({
                success: false,
                message: 'Username and password are required',
            });
            return;
        }

        // Get all users from database
        const users = await getUsers();

        // Find user by username
        const user = users.find((u: User) => u.username === username);

        if (!user) {
            res.status(401).json({
                success: false,
                message: 'Invalid username or password',
            });
            return;
        }

        // Check password (in production, you should use bcrypt to hash passwords)
        if (user.password !== password) {
            res.status(401).json({
                success: false,
                message: 'Invalid username or password',
            });
            return;
        }

        // Check if user is active
        if (!user.isActive) {
            res.status(403).json({
                success: false,
                message: 'This account is inactive. Please contact an administrator.',
            });
            return;
        }

        // Generate a simple token (in production, use JWT)
        const token = Buffer.from(`${user.id}:${Date.now()}`).toString('base64');

        // Return user data (excluding password)
        res.status(200).json({
            success: true,
            token,
            userId: user.id,
            id: user.id,
            username: user.username,
            name: user.name,
            email: user.email,
            phone: user.phone,
            role: user.role,
            isActive: user.isActive,
            assignedProjectIds: user.assignedProjectIds || [],
            message: 'Login successful',
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({
            success: false,
            message: 'An error occurred during login',
            error: error instanceof Error ? error.message : 'Unknown error',
        });
    }
};

/**
 * Logout endpoint
 */
export const logout = async (req: Request, res: Response): Promise<void> => {
    try {
        // In a production app, you would invalidate the token here
        res.status(200).json({
            success: true,
            message: 'Logout successful',
        });
    } catch (error) {
        console.error('Logout error:', error);
        res.status(500).json({
            success: false,
            message: 'An error occurred during logout',
        });
    }
};

/**
 * Refresh token endpoint
 */
export const refreshToken = async (req: Request, res: Response): Promise<void> => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader) {
            res.status(401).json({
                success: false,
                message: 'No authorization token provided',
            });
            return;
        }

        // In production, verify the old token and generate a new one
        const newToken = Buffer.from(`refresh:${Date.now()}`).toString('base64');

        res.status(200).json({
            success: true,
            token: newToken,
            message: 'Token refreshed successfully',
        });
    } catch (error) {
        console.error('Token refresh error:', error);
        res.status(500).json({
            success: false,
            message: 'An error occurred while refreshing token',
        });
    }
};
