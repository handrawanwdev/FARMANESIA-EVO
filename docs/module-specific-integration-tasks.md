# Module-Specific Backend Integration Tasks

This document provides detailed task lists for each module that requires backend integration in FARMANESIA-EVO.

## Inventory Module Tasks

### Stocktake Page (`/pages/inventory/stocktake.tsx`)

- [ ] Replace `locations` object with data from API endpoint `/api/inventory/locations`
- [ ] Fix object vs. array usage in locations display components
- [ ] Implement proper saving of stocktake data to database
- [ ] Add proper validation for stocktake items
- [ ] Fix batch number and expiry date handling

### Receipt Detail Page (`/pages/inventory/receipt-detail/[id].tsx`)

- [ ] Connect to actual receipt API endpoint
- [ ] Replace `DummyDataGenerator` usage with real data
- [ ] Implement proper attachment handling (upload/download)
- [ ] Add validation for receipt acknowledgment
- [ ] Implement print functionality with real data

### Expiry Tracking (`/pages/inventory/expiry-fixed.tsx`)

- [ ] Connect to `/api/inventory/expiry` endpoint
- [ ] Replace `generateMockExpiryData()` with API data
- [ ] Implement proper filtering based on expiry dates
- [ ] Add notification system for soon-to-expire products
- [ ] Implement export functionality for expiry reports

### Receive Page (`/pages/inventory/receive.tsx`)

- [ ] Replace `mockSuppliers` with data from `/api/suppliers`
- [ ] Connect product search to actual inventory API
- [ ] Implement proper purchase order integration
- [ ] Add barcode scanning functionality
- [ ] Implement receipt generation with real data

## Clinic Module Tasks

### Appointments Management

- [ ] Replace all instances of `mockAppointments` with API data
- [ ] Connect appointment creation form to backend
- [ ] Implement appointment status updates
- [ ] Connect doctor availability checking to real-time data
- [ ] Add calendar integration

### Doctor Schedules

- [ ] Replace `mockDoctor` and `mockSchedule` with API data
- [ ] Implement schedule saving functionality
- [ ] Add conflict detection for overlapping appointments
- [ ] Implement doctor availability display
- [ ] Add recurring schedule setting feature

### Medical Records

- [ ] Connect to patient records database
- [ ] Implement secure storage for sensitive medical data
- [ ] Add history tracking for patient records
- [ ] Implement search functionality across medical records
- [ ] Add file attachment support for medical documents

### Patients Management

- [ ] Replace `mockPatients` with actual patient database
- [ ] Implement patient search functionality
- [ ] Add patient creation/editing features
- [ ] Implement patient history views
- [ ] Add patient document management

## Finance Module Tasks

### Income Page

- [ ] Replace `mockIncomeTransactions` with actual revenue data
- [ ] Implement date range filtering
- [ ] Connect transaction categorization to backend
- [ ] Add receipt attachment functionality
- [ ] Implement reporting features

### Ledger Page

- [ ] Replace `mockAccounts` with chart of accounts from database
- [ ] Implement proper journal entry creation/editing
- [ ] Connect account balances to actual financial data
- [ ] Add trial balance generation
- [ ] Implement period closing functionality

### Expenses Page

- [ ] Replace `mockExpenseTransactions` with real expense data
- [ ] Implement expense approval workflow
- [ ] Add receipt attachment and management
- [ ] Connect expense categories to backend
- [ ] Implement expense reporting features

### Invoices Page

- [ ] Replace `mockInvoices` with actual invoice database
- [ ] Implement invoice generation with real data
- [ ] Connect payment tracking functionality
- [ ] Add invoice PDF generation
- [ ] Implement invoice reminder system

## Implementation Checklist

For each page requiring backend integration:

1. First identify API endpoints (existing or needed)
2. Create/update TypeScript interfaces for data models
3. Implement API service functions
4. Replace mock data with API calls
5. Add loading states and error handling
6. Implement proper form submission logic
7. Add validation for user inputs
8. Test with various data scenarios
9. Add fallback logic for offline mode
10. Document the implementation

## API Endpoints to Implement or Complete

1. `/api/inventory/locations` - Get warehouse/shelf locations
2. `/api/clinic/appointments/availability` - Check doctor availability
3. `/api/finance/journal-entries` - Create and manage ledger entries
4. `/api/inventory/stocktake/items` - Record physical inventory counts
5. `/api/clinic/patient-records` - Secure patient data management
6. `/api/finance/expense-approval` - Expense approval workflow
7. `/api/inventory/expiry/notifications` - Alerts for expiring products
8. `/api/clinic/doctor-schedule` - Manage doctor availability
9. `/api/finance/invoice-generation` - Create invoices from data
10. `/api/inventory/receipt-attachments` - Manage receipt documentation
