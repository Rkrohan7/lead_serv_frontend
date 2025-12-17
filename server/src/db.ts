import pool from './db/connection';
import { Lead, User, Project, Source, PaymentPlan, Template } from './types';
import { RowDataPacket } from 'mysql2';

// Helper to handle JSON parsing from DB
function parseJsonFields<T>(item: any): T {
    const jsonFields: (keyof T)[] = [
        'messages', 'initialInterest', 'siteVisits', 'tasks', 'propertyImages', 'bookingDetails', // Lead fields
        'assignedProjectIds', // User fields
        'wings', 'inventory', 'parkingInventory', 'paymentPlanIds', // Project fields
        'milestones' // PaymentPlan fields
    ] as (keyof T)[];

    const newItem = { ...item };
    for (const field of jsonFields) {
        if (newItem[field] && typeof newItem[field] === 'string') {
            try {
                newItem[field] = JSON.parse(newItem[field]);
            } catch (e) {
                console.error(`Error parsing JSON for field ${String(field)}:`, e);
                newItem[field] = null; 
            }
        }
    }
    return newItem as T;
}

// --- LEADS ---
export const getLeads = async (): Promise<Lead[]> => {
    const [rows] = await pool.query('SELECT * FROM leads');
    return (rows as RowDataPacket[]).map(row => parseJsonFields<Lead>(row));
};

export const getLeadById = async (id: string): Promise<Lead | undefined> => {
    const [rows] = await pool.query('SELECT * FROM leads WHERE id = ?', [id]);
    const leads = rows as RowDataPacket[];
    if (leads.length === 0) return undefined;
    return parseJsonFields<Lead>(leads[0]);
};


// --- USERS ---
export const getUsers = async (): Promise<User[]> => {
    const [rows] = await pool.query('SELECT * FROM users');
    return (rows as RowDataPacket[]).map(row => parseJsonFields<User>(row));
};

export const getUserById = async (id: string): Promise<User | undefined> => {
    const [rows] = await pool.query('SELECT * FROM users WHERE id = ?', [id]);
    const users = rows as RowDataPacket[];
    if (users.length === 0) return undefined;
    return parseJsonFields<User>(users[0]);
};

// --- PROJECTS ---
export const getProjects = async (): Promise<Project[]> => {
    const [rows] = await pool.query('SELECT * FROM projects');
     return (rows as RowDataPacket[]).map(row => parseJsonFields<Project>(row));
};

export const getProjectById = async (id: string): Promise<Project | undefined> => {
    const [rows] = await pool.query('SELECT * FROM projects WHERE id = ?', [id]);
    const projects = rows as RowDataPacket[];
    if (projects.length === 0) return undefined;
    return parseJsonFields<Project>(projects[0]);
};

// --- SOURCES ---
export const getSources = async (): Promise<Source[]> => {
    const [rows] = await pool.query('SELECT * FROM sources');
    return rows as Source[];
};

// --- PAYMENT PLANS ---
export const getPaymentPlans = async (): Promise<PaymentPlan[]> => {
    const [rows] = await pool.query('SELECT * FROM payment_plans');
    return (rows as RowDataPacket[]).map(row => parseJsonFields<PaymentPlan>(row));
};

// --- TEMPLATES ---
export const getTemplates = async (): Promise<Template[]> => {
    const [rows] = await pool.query('SELECT * FROM templates');
    return rows as Template[];
};
