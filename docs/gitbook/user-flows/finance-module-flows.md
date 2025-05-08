# Finance Module - User Flows

## Overview

The Finance Module in FARMANESIA-EVO provides comprehensive tools for managing all financial aspects of a pharmacy operation. This document outlines the key user flows within the Finance Module.

## 1. Dashboard Overview Flow

### Purpose
Provides a quick visual summary of financial health and recent transactions.

### User Flow
1. User logs into the system
2. Navigates to Finance → Dashboard
3. Views key financial metrics:
   - Income vs Expense monthly comparison
   - Recent transactions
   - Cash flow summary
   - Outstanding payments
   - Financial health indicators
4. Can filter dashboard by date range, branch, or transaction type
5. Can export reports in various formats (PDF, CSV)

### Data Flow
1. Frontend requests data from `/api/finance/summary-real` endpoint
2. Backend retrieves data from database using Sequelize
3. If database retrieval fails, system falls back to mock data
4. Dashboard displays data with real-time updates
5. Analytics calculations performed on the server side

## 2. Expense Management Flow

### Purpose
Allows tracking and management of all pharmacy expenses.

### User Flow
1. User navigates to Finance → Expenses
2. Views list of expenses with filtering options
3. Can add new expense:
   - Selects expense category
   - Enters amount and description
   - Selects payment method
   - Uploads receipt (optional)
   - Adds notes and tags (optional)
   - Submits expense
4. Can edit existing expenses (if permissions allow)
5. Can delete expenses (with appropriate authorization)
6. Can generate expense reports filtered by date, category, or branch

### Data Flow
1. Frontend communicates with `/api/finance/expenses` endpoints
2. New expenses are stored in the database with proper validation
3. Expense data is linked to corresponding ledger entries
4. Receipt uploads are stored in secure blob storage
5. All changes are logged for audit purposes

## 3. Revenue Tracking Flow

### Purpose
Tracks all sources of income for the pharmacy.

### User Flow
1. User navigates to Finance → Income
2. Views income entries with filtering and sorting options
3. Can add new income entry:
   - Selects income source category
   - Enters amount and description
   - Selects payment method
   - Links to related transaction (if applicable)
   - Submits entry
4. Can edit or delete entries with proper authorization
5. Can view income analytics and trends
6. Can generate income reports by source, date, or branch

### Data Flow
1. Frontend communicates with `/api/finance/income` endpoints
2. Income data is recorded in the database with proper relationships
3. Corresponding ledger entries are automatically created
4. Analytics data is calculated in real-time based on stored entries

## 4. Financial Ledger Flow

### Purpose
Provides a complete accounting ledger for all financial transactions.

### User Flow
1. User navigates to Finance → Ledger
2. Views comprehensive ledger with all financial entries
3. Can filter by:
   - Date range
   - Transaction type (income/expense)
   - Category
   - Payment method
   - Amount range
4. Can search across all fields
5. Can export filtered ledger as CSV or PDF
6. Can reconcile entries with external accounting systems
7. Can add manual entries with proper authorization

### Data Flow
1. Frontend requests data from `/api/finance/ledger` endpoint
2. Backend retrieves ledger entries with all relationships
3. Pagination is handled server-side for performance
4. Search and filtering are optimized with database queries
5. Exported reports are generated on the server

## 5. Payment Methods Management Flow

### Purpose
Allows configuration and management of accepted payment methods.

### User Flow
1. User navigates to Finance → Settings → Payment Methods
2. Views list of configured payment methods
3. Can add new payment method:
   - Specifies name and type
   - Sets processing fee (if applicable)
   - Configures integration settings (if appropriate)
   - Activates/deactivates method
4. Can edit existing payment methods
5. Can disable methods without deleting historical data
6. Can set default payment methods

### Data Flow
1. Frontend communicates with `/api/finance/payment-methods` endpoints
2. Payment method configurations are stored in the database
3. Changes are immediately available throughout the system
4. Integration settings are securely stored with encryption when necessary

## 6. Currency Management Flow

### Purpose
Manages currencies and exchange rates used in the system.

### User Flow
1. User navigates to Finance → Settings → Currencies
2. Views list of configured currencies
3. Can add new currency:
   - Enters currency code, name, and symbol
   - Sets exchange rate relative to base currency
   - Sets as default (optional)
4. Can update exchange rates manually or configure automatic updates
5. Can deactivate currencies that are no longer used
6. Can view currency history and rate changes

### Data Flow
1. Frontend communicates with `/api/finance/currency` endpoints
2. Currency configurations are stored in the database
3. Exchange rate updates are logged with timestamps
4. All financial calculations reference current exchange rates
5. Historical transactions maintain the exchange rate used at the time

## 7. Financial Reporting Flow

### Purpose
Generates comprehensive financial reports for analysis and compliance.

### User Flow
1. User navigates to Finance → Reports
2. Selects report type:
   - Profit & Loss
   - Balance Sheet
   - Cash Flow
   - Tax Summary
   - Expense by Category
   - Custom Report
3. Configures report parameters (date range, categories, etc.)
4. Generates and views report
5. Can export in multiple formats (PDF, Excel, CSV)
6. Can schedule regular report generation and distribution
7. Can save report templates for future use

### Data Flow
1. Frontend sends report generation request to `/api/finance/reports` endpoint
2. Backend processes data with business logic calculations
3. Report rendering happens server-side for complex reports
4. Exported files are generated with appropriate formatting
5. Scheduled reports are stored and distributed via configured channels
