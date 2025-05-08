# FARMANESIA-EVO Platform Overview

## Introduction

FARMANESIA-EVO is a comprehensive pharmacy management system designed to streamline pharmaceutical operations across Indonesia. The platform provides end-to-end management of pharmacy business processes, from inventory management to financial operations, customer management, and administrative tasks.

## System Architecture

FARMANESIA-EVO follows a modern web application architecture:

- **Frontend**: Next.js-based web application with React components
- **Backend**: Serverless API endpoints (Next.js API routes)
- **Database**: PostgreSQL with Sequelize ORM (migrated from Prisma)
- **Authentication**: NextAuth.js for secure authentication

## Core Modules

The FARMANESIA-EVO platform consists of the following core modules:

### 1. Finance Module
Comprehensive financial management system that includes:
- Expense tracking
- Revenue management
- Financial ledger
- Payment methods management
- Currency management
- Financial reporting

### 2. Inventory Module
Complete inventory management solution for:
- Stock management
- Product cataloging
- Stock alerts
- Inventory valuation
- Expiry date tracking
- Barcode scanning

### 3. Purchasing Module
Streamlines the procurement process with:
- Purchase orders
- Supplier management
- Order tracking
- Receiving management
- Cost analysis
- Automated reordering

### 4. Customer Management
Manages all customer-related operations:
- Patient records
- Prescription history
- Customer loyalty programs
- Customer communication
- Medication history
- Allergies and contraindications tracking

### 5. Billing Module
Handles all billing and invoicing:
- POS (Point of Sale)
- Invoice generation
- Payment processing
- Discount management
- Tax calculations
- Receipt generation

### 6. Scheduling Module
Manages appointments and scheduling:
- Pharmacist consultations
- Medication reminders
- Staff scheduling
- Service booking

### 7. Admin & Settings
Administrative functions for system management:
- User management
- Role-based access control
- System configuration
- Branch management
- Audit logs
- Data backups

## Ongoing Migration

The system is currently undergoing a database ORM migration from Prisma to Sequelize. This migration is being implemented module-by-module, with careful attention to maintaining backward compatibility and ensuring seamless user experience.

Key aspects of the migration:
- Adapter pattern to maintain API compatibility
- Mock data fallbacks for resilience
- Comprehensive error handling
- Detailed logging for monitoring and debugging

## Technology Stack

- **Frontend**: React.js, Next.js, TailwindCSS, ApexCharts
- **Backend**: Node.js, Next.js API routes
- **Database**: PostgreSQL
- **ORM**: Sequelize (migrated from Prisma)
- **Authentication**: NextAuth.js
- **Testing**: Jest, React Testing Library
- **Deployment**: Netlify, Vercel

## Integration Capabilities

FARMANESIA-EVO supports integration with various external systems:
- Payment gateways
- Insurance providers
- National healthcare systems
- Government drug databases
- Supplier inventory systems
- Financial accounting software
