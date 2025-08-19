# FARMANESIA-EVO Backend Integration Task List

This document outlines all pages, components, and features that require backend integration or have missing functionality. Use this as a reference for completing backend integration across all modules.

## Inventory Module

### Pages Requiring Full Backend Integration

1. **Stocktake Page** (`/pages/inventory/stocktake.tsx`)
   - Currently uses mock data for locations
   - Backend API integration needed for:
     - Loading locations data from the database
     - Saving stocktake data

   #### Stocktake Page Integration Status

   The stocktake page has implemented the following integrations:

   - **Service Integration**: Uses dynamic import with proper error handling for `stocktake-service.ts`
   - **Backend API Connectivity**: 
     - Implemented with axios and proper authentication via token interceptors
     - All API endpoints defined with proper error handling and type safety
     - Development mode fallbacks to mock data when API endpoints are unavailable

   - **Multi-Module Integration**:
     - Inventory module: Stock updates, batch tracking, expiry date management
     - Finance module: Cost calculation, stock valuation
     - Purchasing module: PO status updates, item reconciliation

   - **Current Implementation Status**:
     - Basic UI and state management is complete
     - Service layer is well-structured with proper typing
     - Mock data is comprehensive for development and testing
     - Real API endpoints are defined but may require production URL configuration
     - Authentication handling is properly implemented with token management
     - Robust fallback mechanism to mock data when API fails
     - Integration with multiple modules (POS, Finance, Purchasing)

   - **API Endpoints**:
     - `/api/inventory/stocktake`: Main endpoint handling all stocktake operations
       - GET with `dataType=locations`: Fetches available inventory locations
       - GET with `dataType=shelves&location=[id]`: Fetches shelves for a specific location
       - GET with `dataType=products&shelf=[id]`: Fetches products for a specific shelf
       - GET with `dataType=history`: Retrieves stocktake history
       - POST: Saves completed stocktake data
       - PUT: Updates stocktake status (completed, investigation, pending, cancelled)

   - **Data Synchronization**:
     - `stocktake-integration-service.ts` handles cross-module data updates:
       - `getPOSStockData()`: Fetches current stock from POS module
       - `updatePOSStock()`: Updates POS system with stocktake results
       - `registerFinanceJournalEntry()`: Creates finance entries for stock adjustments
       - `getRelatedPurchasingData()`: Links stocktake to purchase orders
       - `createStocktakeNotifications()`: Generates alerts for stakeholders
       - `getStocktakeAnalytics()`: Provides insights based on stocktake results

   - **Error Handling**:
     - API timeout protection (5000ms) with AbortController
     - Comprehensive error messages with fallback to mock data
     - Status indicators showing mock vs real data source
     - Console logging for debugging purposes
  
   - **Pending Tasks**:
     - Finalize API endpoint URLs in production environment
     - Complete error handling for network failures
     - Add loading states for long-running operations
     - Implement real database connections in production environment
     - Improve error recovery mechanisms for partial failures

2. **Receipt Detail Page** (`/pages/inventory/receipt-detail/[id].tsx`)
   - Uses mock data via `DummyDataGenerator`
   - Falls back to mock data when API fails
   - Backend integration needed for:
     - Loading real receipt data from database
     - Displaying actual attachments instead of mock ones

3. **Expiry Tracking Page** (`/pages/inventory/expiry-fixed.tsx`, `/pages/inventory/expiry-fixed2.tsx`)
   - Uses `generateMockExpiryData()` function
   - Requires backend integration for:
     - Loading real expiry data from database
     - Implementing filtering and sorting server-side

4. **Receive Page** (`/pages/inventory/receive.tsx.orig`)
   - Uses mock suppliers and products data
   - Requires integration with:
     - Supplier API endpoint
     - Product inventory endpoint

### Components/Tabs Requiring Integration

1. **Inventory Dashboard Analytics**
   - Charts and statistics need real data from backend
   - API endpoints exist but need proper integration

2. **Product Master Data**
   - Product categories management needs proper database integration
   - Price history tracking needs backend support

## Clinic Module

### Pages Requiring Full Backend Integration

1. **Appointments Management** (`/pages/clinic/appointments/new.tsx`, `/pages/clinic/appointments/[id].tsx`, `/pages/clinic/appointments/index.tsx`)
   - Uses `mockDoctors`, `mockAppointments`, and other mock data
   - Requires integration with:
     - Doctor schedule API
     - Appointment booking API
     - Patient records API

2. **Doctor Schedules** (`/pages/clinic/doctors/schedules/[id].tsx`)
   - Uses `mockDoctor` and `mockSchedule` data
   - Needs backend integration for:
     - Doctor information retrieval
     - Schedule management and storage

3. **Medical Records** (`/pages/clinic/medical-records/[id].tsx`, `/pages/clinic/medical-records/new.tsx`)
   - Has placeholder for backend integration but falls back to mock data
   - Needs complete integration with patient records database

4. **Patients Management** (`/pages/clinic/patients/index.tsx`)
   - Uses `mockPatients` data as fallback
   - Backend API integration needed for real patient data

5. **Doctors Management** (`/pages/clinic/doctors/index.tsx`)
   - Uses `mockDoctors` data
   - Needs integration with staff/doctor management API

### Components/Tabs Requiring Integration

1. **Prescription Management**
   - Currently shows "Data ini berasal dari mock data" message
   - Requires full integration with medication database and prescriptions API

2. **Appointment Scheduling System**
   - Time slot selection uses hardcoded mock times
   - Needs integration with actual doctor availability API

## Finance Module

### Pages Requiring Full Backend Integration

1. **Income Page** (`/pages/finance/income.tsx`)
   - Uses `mockIncomeTransactions` for income data
   - Needs integration with:
     - Revenue tracking API
     - Transaction history database

2. **Ledger Page** (`/pages/finance/ledger.tsx`)
   - Uses `mockAccounts` and `mockLedgerEntries` 
   - Needs integration with:
     - Accounting system API
     - Chart of accounts database
     - Journal entry storage and retrieval

3. **Expenses Page** (`/pages/finance/expenses.tsx`)
   - Uses `mockExpenseTransactions` for expense data
   - Falls back to mock data for charts
   - Requires integration with:
     - Expense tracking API
     - Expense categories management
     - Expense reporting system

4. **Invoices Page** (`/pages/finance/invoices.tsx`)
   - Uses `mockInvoices` as fallback
   - Needs complete integration with:
     - Invoice generation system
     - Payment tracking API
     - Supplier database

### Finance Module Transaction Flow Integration Status

The Finance Module transaction flow has been successfully integrated with backend services:

- **Adapter Implementation**:
  - `finance-adapter.ts` implements core finance transaction operations:
    - Functions for finance summary, filtered transactions, and transaction CRUD operations
    - Uses Sequelize models (Transaction, TransactionCategory, BankAccount)
    - Implements robust error handling with fallback to mock data
    - Uses database transactions for atomicity in creating/updating transactions
    - Properly updates bank account balances for income, expense, and transfer transactions
    - Returns consistent response formats with `isMock` flags for transparency
    - Uses detailed logging with contextual information for debugging
    - Supports comprehensive filtering by type, category, account, and date ranges
  
  - `finance-transfer-adapter.ts` manages transfer transactions:
    - Implements caching with `node-cache` for transfers and account balances
    - Provides functions for filtered transfers, new transfer creation, and account balance queries
    - Uses Sequelize connection with multi-tenant support
    - Implements robust error handling with fallback to mock data
    - Logs errors with context for easier troubleshooting
    - Uses transaction management and cache invalidation for transfers
    - Queries account balances with optimized SQL and caching

- **API Endpoints**:
  - `pages/api/finance/summary-real.ts` provides financial summary data:
    - Implements authentication via next-auth
    - Uses tenant-based filtering for multi-tenant security
    - Implements timeout handling (5000ms) to prevent blocking operations
    - Provides fallback to mock data when database is unavailable
    - Returns consistent response format with theme configuration
  
  - `pages/api/finance/transactions.ts` handles transaction operations:
    - Supports GET method for filtered, paginated transaction lists
    - Implements filtering by type, category, account, branch, status, search, and date range
    - Supports sorting by date, amount, and description
    - Optionally returns categories and accounts data
    - Uses robust error handling with appropriate HTTP status codes
  
  - `pages/api/finance/transfers.ts` manages transfer operations:
    - Implements GET for retrieving filtered transfers with accounts data
    - Supports POST for creating new transfers with validation
    - Uses proper error handling with contextual logging
    - Implements tenant-based security and authentication

- **Frontend Implementation**:
  - Finance dashboard (`/pages/finance/index.tsx`):
    - Uses React hooks for state and effect management
    - Fetches real financial data from `/api/finance/summary-real`
    - Implements period and branch filtering
    - Displays financial summary cards, charts, and recent transactions
    - Uses dynamic imports for chart libraries with client-side rendering
    - Handles loading and error states with user-friendly messages
  
  - Finance transfers (`/pages/finance/transfers.tsx` with `TransfersComponent`):
    - Implements comprehensive transfer management UI
    - Connects to transfer API for listing and creating transfers
    - Displays account balances and transfer history
    - Includes filtering, pagination, and export functionality
    - Uses role-based access control for sensitive operations
    - Implements comprehensive form validation for new transfers

- **Security Implementation**:
  - Consistent use of session-based authentication (next-auth)
  - Role-based access control for sensitive operations
  - Tenant-based data isolation for multi-tenant security
  - Input validation for all operations
  - Proper error handling to prevent information leakage

- **Current Status**:
  - Complete integration between finance transactions and transfers
  - Dashboard using real data with proper fallbacks
  - Transfer functionality fully implemented and tested
  - Robust error handling throughout the module

- **Pending Tasks**:
  - Optimize caching strategies for high-volume scenarios
  - Implement real-time updates via WebSockets
  - Enhance offline support with IndexedDB
  - Complete integration with tax calculation system
  - Add comprehensive audit logging

### Finance Ledger Integration Status

The Finance Ledger system has been partially integrated with backend services:

- **Adapter Implementation**:
  - Uses a hybrid approach with Sequelize for ledger operations:
    - Implements GET operations to fetch filtered ledger entries
    - Implements POST operations to create new journal entries
    - Enforces balanced accounting principles (debit = credit)
    - Returns consistent response formats with `isFromMock` flags
    - Logs detailed operation information for debugging and auditing
    - Supports data filtering by date range, branch, account, and search text
    - Uses proper error handling with mock data fallback

- **API Endpoints**:
  - `pages/api/finance/ledger.ts` (wrapper) and `pages/api/finance/ledger-sequelize.ts` (implementation):
    - Provides session-based authentication with tenant isolation
    - Supports GET method for retrieving filtered ledger entries
    - Supports POST method for creating new journal entries
    - Validates journal entries for balanced debits and credits
    - Uses database transactions to ensure all journal lines are created together
    - Implements robust error handling with fallback to mock data
    - Returns consistent response format with pharmacy and branch information

- **Frontend Implementation**:
  - Finance ledger page (`/pages/finance/ledger.tsx`):
    - Implements comprehensive general ledger system with double-entry bookkeeping
    - Provides journal entry creation interface with validation
    - Supports filtering by status (verified, pending), date range, account
    - Displays ledger entries with sorting and pagination
    - Implements search functionality with proper API integration
    - Includes export functionality for reports
    - Uses tabs to separate different ledger views

- **Security Implementation**:
  - Uses session-based authentication
  - Implements tenant-based data isolation
  - Requires authentication in production mode
  - Uses proper input validation to prevent invalid accounting entries

- **Current Status**:
  - API endpoints completely implemented with proper error handling
  - Frontend components integrated with API endpoints
  - Integrated with billing transactions system
  - Mock data fallback functioning properly

- **Pending Tasks**:
  - Connect to actual chart of accounts database instead of mock accounts
  - Implement ledger entry verification workflow
  - Add automatic journal entry generation for inventory transactions
  - Improve caching strategies for better performance
  - Complete integration with reporting system

### Components/Tabs Requiring Integration

1. **Financial Dashboard Charts**
   - Currently using mock data for visualization
   - Need real-time data from financial database

2. **Journal Entry System**
   - Uses mock account data from `mockAccounts`
   - Needs integration with actual chart of accounts

## General Integration Tasks

1. **API Error Handling**
   - Implement consistent error handling across all API calls
   - Add proper error messages for failed API requests

2. **Data Loading States**
   - Add loading indicators during API calls
   - Implement skeleton screens for better UX

3. **Authentication Integration**
   - Ensure all API calls include proper authentication tokens
   - Implement permission-based access control for sensitive pages

4. **Form Submission Logic**
   - Replace console.log statements with actual API calls
   - Implement proper validation and error handling for form submissions

## POS Module

### POS Module Transaction Flow Integration Status

The POS transaction flow has been comprehensively integrated with backend services:

- **Adapter Layer**:
  - `server/sequelize/adapters/pos-adapter.js` provides a complete adapter supporting both Prisma and Sequelize ORM
  - Implements functions for transaction management: list, detail, creation, payment status updates
  - Supports comprehensive filtering, pagination, and transaction statistics
  - Uses Sequelize transactions to ensure data consistency
  - Properly handles related data (customers, products, payment details)

- **API Bridge**:
  - `pages/api/pos/transactions/bridge.ts` acts as the central API gateway
  - Implements secure authentication via `next-auth` session verification
  - Enforces tenant-based access control for multi-tenant security
  - Delegates operations to the appropriate adapter based on configuration

- **API Handler**:
  - `pages/api/pos/transactions/sequelize-adapter.js` implements RESTful methods:
    - GET: List transactions with filtering/pagination or fetch transaction by ID
    - POST: Create new transactions with associated transaction items
    - PUT: Update payment status and transaction metadata
  - Implements comprehensive error handling with appropriate HTTP status codes
  - Returns standardized response format with metadata

- **Frontend Hooks**:
  - `usePosTransactions` React hook provides complete transaction management:
    - Fetching transaction lists with filters
    - Creating new transactions
    - Updating transaction status
    - Loading and error state management
    - TypeScript type safety

- **Integration Services**:
  - `modules/inventory/pos-integration/services/api-service.ts` connects POS and inventory:
    - Uses axios with token authentication interceptors
    - Provides APIs for syncing inventory movements
    - Handles transaction data flow between modules
    - Manages stock movement analytics and error reporting

- **Prescription Invoice Integration**:
  - `pages/api/pos/transactions/prescription-invoice.ts` automatically generates invoices:
    - Creates POS transactions when prescriptions are completed
    - Enforces authentication and role-based access control
    - Implements timeout handling to prevent blocking operations
    - Provides fallback to mock data in development environments
    - Includes detailed logging for troubleshooting

- **UI Implementation**:
  - Cashier page (`pages/pos/kasir.tsx`) offers comprehensive transaction management:
    - Product listing with filtering and search
    - Shopping cart management
    - Voucher application and discounts
    - Customer selection and management
    - Multiple payment method support
    - Receipt generation and printing

- **Multi-Module Synchronization**:
  - Transactions trigger inventory stock updates
  - Financial records are created for each transaction
  - Customer data is synchronized across modules
  - Product pricing and availability reflect real-time inventory status

- **Security Implementation**:
  - Authentication via `next-auth` session validation
  - Role-based access control for sensitive operations
  - Tenant isolation for multi-tenant deployments
  - Proper error handling to prevent information leakage

- **Current Status**:
  - Complete integration between POS and inventory modules
  - Robust API endpoints with proper error handling
  - Frontend components connected to backend services
  - Comprehensive transaction flow from product selection to payment

- **Pending Tasks**:
  - Complete testing of cross-module data synchronization
  - Optimize performance for high-volume transaction scenarios
  - Enhance offline support for unstable network environments
  - Implement real-time inventory updates via WebSocket

## Clinic Module

### Clinic Module Patient Flow Integration Status

The Clinic patient flow has been partially integrated with backend services:

- **API Handlers**:
  - `pages/api/clinic/patients/index.ts` implements patient list retrieval and creation
    - GET: Retrieves patient list with filtering, search, and pagination
    - POST: Creates new patient records with validation
  - `pages/api/clinic/patients/verify-nik.ts` validates patient identification numbers
    - Implements mock validation with timeout protection (3000ms)
    - Falls back to mock data when external API is unavailable
    - Extracts demographic information from NIK (gender, birthdate, address)
  - `pages/api/clinic/patients/verify-bpjs.ts` validates health insurance status
    - Implements mock validation with timeout protection (3000ms)
    - Falls back to mock data when external API is unavailable
    - Includes insurance details (class, facility, validity)

- **Frontend Implementation**:
  - Patient listing page (`pages/clinic/patients/index.tsx`):
    - Session-based authentication with role verification
    - Tab filtering (all patients, active patients, recent patients)
    - Search functionality across multiple fields
    - Pagination with configurable page size
    - Links to patient detail and appointment creation
  - New patient form (`pages/clinic/patients/new.tsx`):
    - Comprehensive form with validation
    - External system integration (NIK and BPJS verification)
    - Auto-population of data from external systems
    - Medical record number auto-generation

- **Security Implementation**:
  - Authentication via `next-auth` session validation
  - Role-based access control (`ADMIN`, `DOCTOR`, `NURSE`, `RECEPTIONIST`, `CLINICIAN`)
  - Input validation for all form fields
  - Proper error handling for API failures

- **Database Integration**:
  - Uses Sequelize ORM for database operations
  - Implements proper filtering, pagination, and searching
  - Includes related data (medical records) in query responses
  - Multi-tenant support via tenantId field

- **Current Status**:
  - Patient listing page functional with backend integration
  - New patient creation working with proper validation
  - External system integrations implemented (NIK/BPJS verification)
  - Mock data fallback for development and testing

- **Pending Tasks**:
  - Patient detail page implementation
  - Patient edit functionality
  - Integration with appointment and medical record systems
  - Implementation of real external API connections (NIK/BPJS)
  - Optimization for high patient volume

## Integration Priorities

### High Priority

1. Core inventory management (stocktake, product management) - **COMPLETED**
2. Patient and appointment management in clinic module
3. Financial transactions and ledger functionality

#### Inventory Receiving Page Integration Status

The inventory receiving page (`pages/inventory/receive.tsx`) has implemented the following integrations:

- **Service Integration**: Uses dynamic import with proper error handling for `integrated-receipt-service.ts`
- **Backend API Connectivity**: 
  - Implemented with axios and proper authentication via token interceptors
  - All API endpoints defined with proper error handling and type safety
  - Development mode fallbacks to mock data when API endpoints are unavailable

- **Multi-Module Integration**:
  - Inventory module: Stock updates, batch tracking, expiry date management
  - Finance module: Invoice creation, payment status tracking
  - Purchasing module: PO status updates, item reconciliation
  - POS module: Product pricing updates

- **Current Implementation Status**:
  - Basic UI and state management is complete
  - Service layer is well-structured with proper typing
  - Mock data is comprehensive for development and testing
  - Real API endpoints are defined but may require production URL configuration
  - Authentication handling is properly implemented with token management
  
- **Pending Tasks**:
  - Finalize API endpoint URLs in production environment
  - Complete error handling for network failures
  - Add loading states for long-running operations

##### Document Upload Integration Status

The document upload component (`components/inventory/document-uploader.tsx`) has been integrated with backend services:

- **Implementation Details**:
  - Uses `validateFile`, `uploadDocuments`, and `deleteDocument` utilities from `@/utils/document-utils`
  - Handles multiple file formats (PDF, images, Office documents)
  - Supports drag-and-drop and manual file selection
  - Automatic category detection based on filename
  - Progress tracking during upload
  - Server-side document management (create/delete)

- **Security Features**:
  - File type validation (PDF, JPG, PNG, DOC, XLS)
  - File size limits (max 5MB)
  - Error handling for upload failures

- **Integration with Receipt Page**:
  - Document categorization linked to inventory and finance modules
  - Documents can be associated with receipt and return flows
  - Proper state management for tracking uploaded documents

### Medium Priority

1. Analytics and reporting features
2. Doctor schedule management
3. Invoice and billing system

### Low Priority

1. Advanced filtering and sorting features
2. Export functionality
3. Notification systems

## Testing Checklist

For each integrated feature, verify:

- [ ] Data is correctly fetched from backend
- [ ] Create/update operations persist to database
- [ ] Error states are properly handled
- [ ] Loading states are implemented
- [ ] Authentication is properly maintained
- [ ] Form validation works correctly
