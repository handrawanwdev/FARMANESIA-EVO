# Farmanesia Platform B2B ERP

This project is a frontend implementation for the Farmanesia B2B ERP Platform, built using Next.js with TypeScript and Tailwind CSS.

## System Architecture

This project implements the Farmanesia system architecture which consists of several layers:

1. **Farmanesia Parent System**
   - Admin Dashboard (Partner Management & Global Reporting)
   - Monitoring Center (Activity Tracking & Cross-Partner Analytics)
   - System Admin (Tenant Configuration & Access Management)

2. **Multi-tenant Management Layer**
   - Tenant Router
   - Role Manager
   - API Gateway
   - Data Aggregator

3. **Partner ERP System Modules**
   - **Core Modules**
     - POS System
     - Pharmacy
     - Inventory
     - Finance
     - Procurement
     - CRM
     - Reports
     - Compliance
     - Admin
   - **Multi-branch Management**
     - Branch Admin
     - Stock Transfer
     - Permissions
     - Cross Access
     - Unified Sales
     - Staff Management
     - Branch Reports
     - Role Matrix

4. **Data Layer**
   - Tenant Databases
   - Consolidated Data Warehouse
   - System Configuration Store

5. **Integration Layer**
   - Healthcare Insurance (BPJS)
   - Food and Drug Regulatory (BPOM)
   - Payment Gateway
   - External Systems

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Folder Structure

This project uses the following folder structure:

- `/pages` - Application pages
- `/modules` - Business modules according to system architecture
- `/components` - Reusable UI components
- `/hooks` - Custom React hooks
- `/lib` - Utilities and helper functions
- `/public` - Static assets like images and icons
- `/styles` - Global CSS files and Tailwind configuration

## Technologies Used

- Next.js
- TypeScript
- Tailwind CSS
- React
- ShadcnUI
