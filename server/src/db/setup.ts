import 'dotenv/config';
import pool from './connection';
import { INITIAL_LEADS, INITIAL_USERS, INITIAL_PROJECTS, INITIAL_SOURCES, INITIAL_PAYMENT_PLANS, INITIAL_TEMPLATES } from '../constants';

const setupDatabase = async () => {
    let connection;
    try {
        connection = await pool.getConnection();
        console.log('Connected to DB for setup...');

        await connection.query('SET FOREIGN_KEY_CHECKS = 0');
        await connection.query('DROP TABLE IF EXISTS leads, users, projects, sources, payment_plans, templates');
        await connection.query('SET FOREIGN_KEY_CHECKS = 1');
        console.log('Dropped existing tables.');

        // Create Users Table
        await connection.query(`
            CREATE TABLE users (
                id VARCHAR(255) PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                username VARCHAR(255) NOT NULL UNIQUE,
                password VARCHAR(255),
                email VARCHAR(255) NOT NULL UNIQUE,
                phone VARCHAR(255),
                role ENUM('Admin', 'Sales', 'User') NOT NULL,
                isActive BOOLEAN NOT NULL DEFAULT TRUE,
                assignedProjectIds JSON,
                reportsTo VARCHAR(255),
                FOREIGN KEY (reportsTo) REFERENCES users(id) ON DELETE SET NULL
            )
        `);
        console.log('Created `users` table.');

        // Create Projects Table
        await connection.query(`
            CREATE TABLE projects (
                id VARCHAR(255) PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                companyName VARCHAR(255),
                location VARCHAR(255),
                reraNumber VARCHAR(255) UNIQUE,
                projectType ENUM('Residential', 'Commercial', 'Mixed-Use'),
                projectStatus ENUM('Pre-launch', 'Under Construction', 'Ready to Move'),
                description TEXT,
                totalFloors INT,
                wings JSON,
                inventory JSON,
                parkingInventory JSON,
                paymentPlanIds JSON,
                floorPlanUrl TEXT
            )
        `);
        console.log('Created `projects` table.');

        // Create Leads Table
        await connection.query(`
            CREATE TABLE leads (
                id VARCHAR(255) PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                avatarInitials VARCHAR(10),
                lastMessage TEXT,
                time VARCHAR(255),
                chatStatus ENUM('online', 'offline'),
                leadStatus ENUM('New', 'Contacted', 'Qualified', 'Unqualified', 'Converted'),
                \`read\` BOOLEAN,
                messages JSON,
                email VARCHAR(255) NOT NULL,
                phone VARCHAR(255),
                initialInterest JSON,
                siteVisits JSON,
                tasks JSON,
                channelSource VARCHAR(255),
                leadSource VARCHAR(255),
                preferredLocation VARCHAR(255),
                budget VARCHAR(255),
                clientProfile VARCHAR(255),
                livingPlace VARCHAR(255),
                propertyImages JSON,
                ownerId VARCHAR(255),
                leadProject VARCHAR(255),
                leadDate DATE,
                bookingStatus ENUM('Pending', 'Booked'),
                agreementStatus ENUM('Drafted', 'Sent for Signature', 'Registered'),
                possessionStatus ENUM('Pending', 'Scheduled', 'Handed Over'),
                tokenAmount INT,
                bookingDetails JSON,
                FOREIGN KEY (ownerId) REFERENCES users(id) ON DELETE SET NULL
            )
        `);
        console.log('Created `leads` table.');

        // Create Other Tables
        await connection.query(`
            CREATE TABLE sources (
                id VARCHAR(255) PRIMARY KEY,
                channelSource VARCHAR(255) NOT NULL,
                name VARCHAR(255) NOT NULL,
                description TEXT
            )
        `);
        console.log('Created `sources` table.');

        await connection.query(`
            CREATE TABLE payment_plans (
                id VARCHAR(255) PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                milestones JSON
            )
        `);
        console.log('Created `payment_plans` table.');
        
        await connection.query(`
            CREATE TABLE templates (
                id VARCHAR(255) PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                type ENUM('WhatsApp', 'Email'),
                content TEXT
            )
        `);
        console.log('Created `templates` table.');

        // Seed Data
        console.log('Seeding data...');

        const userValues = INITIAL_USERS.map(user => [
            user.id, user.name, user.username, user.password, user.email, user.phone,
            user.role, user.isActive, JSON.stringify(user.assignedProjectIds), user.reportsTo
        ]);
        await connection.query(
            'INSERT INTO users (id, name, username, password, email, phone, role, isActive, assignedProjectIds, reportsTo) VALUES ?',
            [userValues]
        );
        console.log('Seeded `users`.');

        const projectValues = INITIAL_PROJECTS.map(p => [
            p.id, p.name, p.companyName, p.location, p.reraNumber, p.projectType, p.projectStatus,
            p.description, p.totalFloors, JSON.stringify(p.wings), JSON.stringify(p.inventory),
            JSON.stringify(p.parkingInventory), JSON.stringify(p.paymentPlanIds), p.floorPlanUrl
        ]);
        await connection.query(
            'INSERT INTO projects (id, name, companyName, location, reraNumber, projectType, projectStatus, description, totalFloors, wings, inventory, parkingInventory, paymentPlanIds, floorPlanUrl) VALUES ?',
            [projectValues]
        );
        console.log('Seeded `projects`.');

        const leadValues = INITIAL_LEADS.map(l => [
            l.id, l.name, l.avatarInitials, l.lastMessage, l.time, l.chatStatus, l.leadStatus,
            l.read, JSON.stringify(l.messages), l.email, l.phone, JSON.stringify(l.initialInterest),
            JSON.stringify(l.siteVisits), JSON.stringify(l.tasks), l.channelSource, l.leadSource,
            l.preferredLocation, l.budget, l.clientProfile, l.livingPlace, JSON.stringify(l.propertyImages),
            l.ownerId, l.leadProject, l.leadDate, l.bookingStatus, l.agreementStatus, l.possessionStatus,
            l.tokenAmount, JSON.stringify(l.bookingDetails)
        ]);
        await connection.query(
            'INSERT INTO leads (id, name, avatarInitials, lastMessage, time, chatStatus, leadStatus, `read`, messages, email, phone, initialInterest, siteVisits, tasks, channelSource, leadSource, preferredLocation, budget, clientProfile, livingPlace, propertyImages, ownerId, leadProject, leadDate, bookingStatus, agreementStatus, possessionStatus, tokenAmount, bookingDetails) VALUES ?',
            [leadValues]
        );
        console.log('Seeded `leads`.');

        const sourceValues = INITIAL_SOURCES.map(s => [s.id, s.channelSource, s.name, s.description]);
        await connection.query('INSERT INTO sources (id, channelSource, name, description) VALUES ?', [sourceValues]);
        console.log('Seeded `sources`.');

        const planValues = INITIAL_PAYMENT_PLANS.map(p => [p.id, p.name, JSON.stringify(p.milestones)]);
        await connection.query('INSERT INTO payment_plans (id, name, milestones) VALUES ?', [planValues]);
        console.log('Seeded `payment_plans`.');

        const templateValues = INITIAL_TEMPLATES.map(t => [t.id, t.name, t.type, t.content]);
        await connection.query('INSERT INTO templates (id, name, type, content) VALUES ?', [templateValues]);
        console.log('Seeded `templates`.');


        console.log('Database setup complete!');
    } catch (error) {
        console.error('Error during database setup:', error);
    } finally {
        if (connection) {
            connection.release();
        }
        await pool.end();
        console.log('Connection pool closed.');
    }
};

setupDatabase();
