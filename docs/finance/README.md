# Finance Module Documentation

## 💰 Financial Management System

Comprehensive documentation for the FARMANESIA-EVO Finance Management module.

## 📋 Table of Contents

1. [System Architecture](#system-architecture)
2. [Product Requirements Document (PRD)](#product-requirements-document)
3. [Business Requirements Document (BRD)](#business-requirements-document)
4. [Entity Relationship Diagram (ERD)](#entity-relationship-diagram)
5. [System Flow Diagrams](#system-flow-diagrams)
6. [API Documentation](#api-documentation)
7. [Database Structure](#database-structure)
8. [User Guide](#user-guide)
9. [Technical Implementation](#technical-implementation)

## System Architecture

### Overview
The Finance module provides comprehensive financial management capabilities including double-entry bookkeeping, automated journal entries, invoice management, and real-time financial reporting with full compliance to Indonesian accounting standards (SAK).

### Key Components
- **Dashboard**: Real-time financial metrics and KPI visualization
- **Transaction Management**: Income, expense, and transfer operations
- **Invoice Management**: Supplier and customer invoice processing
- **Ledger System**: Double-entry bookkeeping with automated entries
- **Financial Reporting**: Comprehensive financial statements and analytics

### Technology Stack
```
Frontend:
├── Next.js 13+ (React Framework)
├── TypeScript (Type Safety)
├── Tailwind CSS (Red-Orange Theme)
├── Shadcn/UI (Component Library)
├── ApexCharts/Recharts (Data Visualization)
└── React Icons (Icon System)

Backend:
├── Next.js API Routes
├── Sequelize ORM (Primary)
├── Prisma ORM (Complex Operations)
├── PostgreSQL Database
├── NextAuth.js (Authentication)
├── Winston Logger
└── Redis Cache

Integration:
├── POS Integration (Automatic Revenue Recognition)
├── Inventory Integration (Cost Tracking)
├── Purchasing Integration (Expense Management)
└── Tax Module Integration (PPN Calculation)
```

## Product Requirements Document

### Product Vision
Create a comprehensive financial management system that ensures compliance with Indonesian accounting standards (SAK), provides real-time financial insights, and seamlessly integrates with all business operations for complete financial visibility and control.

### Core Features

#### 1. Financial Dashboard
- **Real-time Metrics**: Live financial KPIs and performance indicators
- **Visual Analytics**: Interactive charts and graphs for financial data
- **Quick Actions**: Fast access to common financial operations
- **Alert System**: Automated alerts for important financial events
- **Multi-period Comparison**: Compare financial performance across periods

#### 2. Transaction Management
- **Income Tracking**: Complete revenue recognition and tracking
- **Expense Management**: Comprehensive expense categorization and approval
- **Inter-account Transfers**: Secure transfers between accounts
- **Bulk Operations**: Import/export capabilities for large datasets
- **Automated Entries**: Integration-driven automatic transaction creation

#### 3. Double-Entry Bookkeeping
- **Chart of Accounts**: Indonesian SAK-compliant account structure
- **Journal Entries**: Manual and automated journal entry creation
- **Balance Validation**: Automatic debit/credit balance checking
- **Audit Trail**: Complete transaction history and modifications
- **Period Closing**: Month-end and year-end closing procedures

#### 4. Invoice Management
- **Supplier Invoices**: Complete AP workflow with three-way matching
- **Customer Invoices**: AR management with payment tracking
- **Payment Processing**: Multi-method payment support
- **Credit Management**: Customer credit limits and aging
- **Tax Integration**: Automatic PPN calculation and reporting

#### 5. Financial Reporting
- **Standard Reports**: Income statement, balance sheet, cash flow
- **Tax Reports**: PPN and other Indonesian tax compliance reports
- **Custom Reports**: Flexible reporting with filters and grouping
- **Export Capabilities**: PDF, Excel, and other format exports
- **Scheduled Reports**: Automated report generation and distribution

### User Stories

#### Finance Manager User Stories
```
As a finance manager, I want to:
- Monitor real-time financial performance and KPIs
- Generate comprehensive financial reports for management
- Ensure compliance with Indonesian accounting standards
- Manage cash flow and budget planning
- Oversee invoice processing and payment workflows
- Review and approve financial transactions
```

#### Accountant User Stories
```
As an accountant, I want to:
- Create and manage journal entries efficiently
- Process supplier and customer invoices
- Reconcile bank accounts and statements
- Generate tax reports and compliance documents
- Track and categorize all financial transactions
- Maintain accurate chart of accounts
```

#### Business Owner User Stories
```
As a business owner, I want to:
- View high-level financial dashboards and insights
- Monitor profitability and business performance
- Access financial reports anytime, anywhere
- Ensure proper financial controls and approvals
- Track cash flow and working capital
- Make informed business decisions based on financial data
```

## Business Requirements Document

### Business Objectives
1. **Compliance**: 100% compliance with Indonesian accounting standards (SAK)
2. **Accuracy**: Maintain 99.9% financial data accuracy
3. **Efficiency**: Reduce financial processing time by 60%
4. **Visibility**: Real-time financial visibility across all operations
5. **Integration**: Seamless data flow with all business modules

### Functional Requirements

#### Core Financial Operations
- Double-entry bookkeeping with automatic balance validation
- Multi-currency support with real-time exchange rates
- Comprehensive transaction categorization and tagging
- Automated journal entry creation from integrated modules
- Period-based financial reporting and analysis

#### Invoice Processing
- Complete accounts payable and receivable workflows
- Three-way matching (PO, Receipt, Invoice)
- Payment terms management and tracking
- Credit limit enforcement and monitoring
- Automated payment reminders and collections

#### Financial Reporting
- Indonesian SAK-compliant financial statements
- Real-time dashboard with key financial metrics
- Custom report builder with advanced filtering
- Automated report scheduling and distribution
- Export capabilities to multiple formats

#### Integration Requirements
- Real-time POS integration for revenue recognition
- Inventory integration for cost of goods sold
- Purchasing integration for expense management
- Tax module integration for compliance reporting

### Non-Functional Requirements

#### Performance
- Dashboard loading: < 2 seconds
- Report generation: < 10 seconds for standard reports
- Transaction processing: < 1 second per transaction
- System availability: 99.9% uptime

#### Security
- Role-based access control with granular permissions
- Multi-factor authentication for sensitive operations
- Data encryption at rest and in transit
- Comprehensive audit logging

#### Scalability
- Support for 1M+ transactions per month
- Multi-tenant architecture with data isolation
- Horizontal scaling capabilities
- Performance optimization for large datasets

## Entity Relationship Diagram

```mermaid
erDiagram
    FINANCE_TRANSACTIONS {
        string id PK
        string tenantId FK
        string type
        decimal amount
        string description
        string categoryId FK
        string accountId FK
        string referenceType
        string referenceId
        date transactionDate
        string status
        string createdBy FK
        datetime createdAt
        datetime updatedAt
    }
    
    FINANCE_CATEGORIES {
        string id PK
        string tenantId FK
        string name
        string type
        string parentId FK
        string accountCode
        boolean isActive
        datetime createdAt
    }
    
    BANK_ACCOUNTS {
        string id PK
        string tenantId FK
        string accountName
        string accountNumber
        string bankName
        string bankCode
        decimal balance
        string currency
        boolean isActive
        datetime createdAt
    }
    
    FINANCE_LEDGER_ENTRIES {
        string id PK
        string tenantId FK
        string transactionId FK
        string accountCode
        string accountName
        decimal debitAmount
        decimal creditAmount
        string description
        date entryDate
        string referenceNumber
        string status
        datetime createdAt
    }
    
    INVOICES {
        string id PK
        string tenantId FK
        string invoiceNumber
        string type
        string supplierId FK
        string customerId FK
        decimal subtotal
        decimal taxAmount
        decimal totalAmount
        date invoiceDate
        date dueDate
        string status
        string paymentStatus
        datetime createdAt
    }
    
    INVOICE_ITEMS {
        string id PK
        string invoiceId FK
        string productId FK
        string description
        integer quantity
        decimal unitPrice
        decimal totalPrice
        decimal taxRate
        decimal taxAmount
    }
    
    PAYMENTS {
        string id PK
        string tenantId FK
        string invoiceId FK
        string paymentMethod
        decimal amount
        date paymentDate
        string referenceNumber
        string status
        text notes
        datetime createdAt
    }
    
    CHART_OF_ACCOUNTS {
        string id PK
        string tenantId FK
        string accountCode
        string accountName
        string accountType
        string parentCode
        boolean isActive
        datetime createdAt
    }

    FINANCE_TRANSACTIONS ||--o{ FINANCE_LEDGER_ENTRIES : generates
    FINANCE_CATEGORIES ||--o{ FINANCE_TRANSACTIONS : categorizes
    BANK_ACCOUNTS ||--o{ FINANCE_TRANSACTIONS : processes
    INVOICES ||--o{ INVOICE_ITEMS : contains
    INVOICES ||--o{ PAYMENTS : receives
    CHART_OF_ACCOUNTS ||--o{ FINANCE_LEDGER_ENTRIES : structures
```

## System Flow Diagrams

### Transaction Processing Flow

```mermaid
flowchart TD
    A[Start Transaction] --> B{Transaction Type}
    B -->|Income| C[Income Transaction]
    B -->|Expense| D[Expense Transaction]
    B -->|Transfer| E[Transfer Transaction]
    
    C --> F[Select Category]
    D --> F
    E --> G[Select Source & Target Accounts]
    
    F --> H[Enter Amount & Details]
    G --> H
    H --> I[Validate Transaction]
    I --> J{Validation Pass?}
    J -->|No| K[Show Validation Errors]
    K --> H
    J -->|Yes| L[Create Journal Entries]
    L --> M[Update Account Balances]
    M --> N[Record Transaction]
    N --> O[Update Financial Reports]
    O --> P[Send Notifications]
    P --> Q[Transaction Complete]
```

### Invoice Processing Flow

```mermaid
flowchart TD
    A[Receive Invoice] --> B{Invoice Type}
    B -->|Supplier| C[AP Invoice]
    B -->|Customer| D[AR Invoice]
    
    C --> E[Three-way Matching]
    E --> F{Match PO & Receipt?}
    F -->|No| G[Flag for Review]
    F -->|Yes| H[Approve Invoice]
    
    D --> I[Generate Invoice]
    I --> J[Send to Customer]
    
    H --> K[Schedule Payment]
    J --> L[Track Payment Status]
    
    K --> M[Process Payment]
    L --> N{Payment Received?}
    N -->|No| O[Send Reminder]
    N -->|Yes| M
    
    M --> P[Create Journal Entry]
    P --> Q[Update Balances]
    Q --> R[Complete Process]
    
    G --> S[Manual Review]
    S --> T{Approved?}
    T -->|Yes| H
    T -->|No| U[Reject Invoice]
    O --> V[Escalate if Overdue]
```

### Financial Reporting Flow

```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant A as API
    participant D as Database
    participant R as Report Engine
    
    U->>F: Request Financial Report
    F->>A: GET /api/finance/reports
    A->>D: Query Financial Data
    D-->>A: Return Transaction Data
    A->>R: Process Report Logic
    R->>R: Apply Filters & Grouping
    R->>R: Calculate Totals & Ratios
    R-->>A: Return Processed Data
    A-->>F: Return Report Data
    F->>F: Render Charts & Tables
    F-->>U: Display Report
    
    U->>F: Export Report
    F->>A: POST /api/finance/reports/export
    A->>R: Generate Export File
    R-->>A: Return File Buffer
    A-->>F: Return Download Link
    F-->>U: Initiate Download
```

### Integration Flow with POS

```mermaid
sequenceDiagram
    participant P as POS System
    participant I as Integration Service
    participant F as Finance Module
    participant L as Ledger
    
    P->>I: Transaction Completed
    I->>I: Extract Financial Data
    I->>F: Create Revenue Entry
    F->>L: Generate Journal Entry
    
    Note over L: Debit: Cash/Card Account
    Note over L: Credit: Sales Revenue
    Note over L: Credit: Tax Payable (PPN)
    
    L-->>F: Entry Created
    F-->>I: Transaction Recorded
    I-->>P: Integration Complete
    
    F->>F: Update Dashboard Metrics
    F->>F: Trigger Report Refresh
```

## API Documentation

### Core Endpoints

#### Financial Dashboard

**GET /api/finance/summary-real-sequelize**
```typescript
// Get financial dashboard data
Query Parameters: {
  period?: string; // 'month' | 'quarter' | 'year'
  branch?: string;
}

Response: {
  success: boolean;
  data: {
    totalIncome: number;
    totalExpenses: number;
    netProfit: number;
    recentTransactions: Transaction[];
    incomeVsExpenseMonthly: {
      months: string[];
      income: number[];
      expense: number[];
    };
    invoiceDebtData: InvoiceDebt[];
    partialPayments: Payment[];
    unpaidInvoices: Invoice[];
    isLive: boolean;
  };
  theme: ThemeConfig;
}
```

#### Transaction Management

**POST /api/finance/transactions**
```typescript
// Create new financial transaction
Request: {
  type: 'income' | 'expense' | 'transfer';
  amount: number;
  description: string;
  categoryId: string;
  accountId: string;
  transactionDate: string;
  referenceType?: string;
  referenceId?: string;
  notes?: string;
}

Response: {
  success: boolean;
  data: {
    id: string;
    transactionNumber: string;
    journalEntries: JournalEntry[];
  };
}
```

**GET /api/finance/transactions**
```typescript
// Get transaction history
Query Parameters: {
  page?: number;
  limit?: number;
  type?: string;
  categoryId?: string;
  startDate?: string;
  endDate?: string;
  search?: string;
}

Response: {
  success: boolean;
  data: Transaction[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}
```

#### Ledger Operations

**GET /api/finance/ledger**
```typescript
// Get ledger entries
Query Parameters: {
  page?: number;
  limit?: number;
  accountCode?: string;
  startDate?: string;
  endDate?: string;
  search?: string;
}

Response: {
  success: boolean;
  data: LedgerEntry[];
  meta: PaginationMeta;
}
```

**POST /api/finance/ledger**
```typescript
// Create manual journal entry
Request: {
  description: string;
  referenceNumber: string;
  entryDate: string;
  entries: Array<{
    accountCode: string;
    debitAmount?: number;
    creditAmount?: number;
    description: string;
  }>;
}

Response: {
  success: boolean;
  data: {
    id: string;
    entries: LedgerEntry[];
    totalDebit: number;
    totalCredit: number;
    isBalanced: boolean;
  };
}
```

#### Invoice Management

**POST /api/finance/invoices**
```typescript
// Create new invoice
Request: {
  type: 'supplier' | 'customer';
  supplierId?: string;
  customerId?: string;
  invoiceDate: string;
  dueDate: string;
  items: Array<{
    productId?: string;
    description: string;
    quantity: number;
    unitPrice: number;
    taxRate: number;
  }>;
  notes?: string;
}

Response: {
  success: boolean;
  data: {
    id: string;
    invoiceNumber: string;
    subtotal: number;
    taxAmount: number;
    totalAmount: number;
  };
}
```

**PUT /api/finance/invoices/[id]/payment**
```typescript
// Process invoice payment
Request: {
  amount: number;
  paymentMethod: string;
  paymentDate: string;
  referenceNumber?: string;
  notes?: string;
}

Response: {
  success: boolean;
  data: {
    paymentId: string;
    remainingBalance: number;
    paymentStatus: string;
  };
}
```

#### Financial Reports

**GET /api/finance/reports/income-statement**
```typescript
// Generate income statement
Query Parameters: {
  startDate: string;
  endDate: string;
  format?: 'json' | 'pdf' | 'excel';
}

Response: {
  success: boolean;
  data: {
    period: string;
    revenue: RevenueData;
    expenses: ExpenseData;
    netIncome: number;
    grossProfit: number;
    operatingIncome: number;
  };
}
```

**GET /api/finance/reports/balance-sheet**
```typescript
// Generate balance sheet
Query Parameters: {
  asOfDate: string;
  format?: 'json' | 'pdf' | 'excel';
}

Response: {
  success: boolean;
  data: {
    assets: AssetData;
    liabilities: LiabilityData;
    equity: EquityData;
    totalAssets: number;
    totalLiabilitiesAndEquity: number;
    isBalanced: boolean;
  };
}
```

## Database Structure

### Core Tables

#### finance_transactions
```sql
CREATE TABLE finance_transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    transaction_number VARCHAR(50) UNIQUE NOT NULL,
    type VARCHAR(20) NOT NULL CHECK (type IN ('income', 'expense', 'transfer')),
    amount DECIMAL(15,2) NOT NULL,
    description TEXT NOT NULL,
    category_id UUID,
    account_id UUID NOT NULL,
    reference_type VARCHAR(50),
    reference_id UUID,
    transaction_date DATE NOT NULL,
    status VARCHAR(20) DEFAULT 'completed',
    notes TEXT,
    created_by UUID NOT NULL,
    approved_by UUID,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (tenant_id) REFERENCES tenants(id),
    FOREIGN KEY (category_id) REFERENCES finance_categories(id),
    FOREIGN KEY (account_id) REFERENCES bank_accounts(id),
    FOREIGN KEY (created_by) REFERENCES users(id),
    FOREIGN KEY (approved_by) REFERENCES users(id)
);

-- Indexes
CREATE INDEX idx_finance_transactions_tenant_date ON finance_transactions(tenant_id, transaction_date);
CREATE INDEX idx_finance_transactions_type ON finance_transactions(type);
CREATE INDEX idx_finance_transactions_category ON finance_transactions(category_id);
CREATE INDEX idx_finance_transactions_reference ON finance_transactions(reference_type, reference_id);
```

#### finance_ledger_entries
```sql
CREATE TABLE finance_ledger_entries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    transaction_id UUID,
    account_code VARCHAR(10) NOT NULL,
    account_name VARCHAR(255) NOT NULL,
    debit_amount DECIMAL(15,2) DEFAULT 0,
    credit_amount DECIMAL(15,2) DEFAULT 0,
    description TEXT NOT NULL,
    entry_date DATE NOT NULL,
    reference_number VARCHAR(50),
    status VARCHAR(20) DEFAULT 'posted',
    created_by UUID NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (tenant_id) REFERENCES tenants(id),
    FOREIGN KEY (transaction_id) REFERENCES finance_transactions(id),
    FOREIGN KEY (created_by) REFERENCES users(id),
    
    CONSTRAINT chk_debit_or_credit CHECK (
        (debit_amount > 0 AND credit_amount = 0) OR 
        (credit_amount > 0 AND debit_amount = 0)
    )
);

-- Indexes
CREATE INDEX idx_ledger_entries_tenant_date ON finance_ledger_entries(tenant_id, entry_date);
CREATE INDEX idx_ledger_entries_account ON finance_ledger_entries(account_code);
CREATE INDEX idx_ledger_entries_transaction ON finance_ledger_entries(transaction_id);
```

#### invoices
```sql
CREATE TABLE invoices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    invoice_number VARCHAR(50) UNIQUE NOT NULL,
    type VARCHAR(20) NOT NULL CHECK (type IN ('supplier', 'customer')),
    supplier_id UUID,
    customer_id UUID,
    subtotal DECIMAL(15,2) NOT NULL,
    tax_rate DECIMAL(5,4) DEFAULT 0.11, -- PPN 11%
    tax_amount DECIMAL(15,2) NOT NULL,
    total_amount DECIMAL(15,2) NOT NULL,
    invoice_date DATE NOT NULL,
    due_date DATE NOT NULL,
    status VARCHAR(20) DEFAULT 'draft',
    payment_status VARCHAR(20) DEFAULT 'unpaid',
    paid_amount DECIMAL(15,2) DEFAULT 0,
    remaining_balance DECIMAL(15,2) GENERATED ALWAYS AS (total_amount - paid_amount) STORED,
    notes TEXT,
    created_by UUID NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (tenant_id) REFERENCES tenants(id),
    FOREIGN KEY (supplier_id) REFERENCES suppliers(id),
    FOREIGN KEY (customer_id) REFERENCES customers(id),
    FOREIGN KEY (created_by) REFERENCES users(id)
);

-- Indexes
CREATE INDEX idx_invoices_tenant_date ON invoices(tenant_id, invoice_date);
CREATE INDEX idx_invoices_type_status ON invoices(type, status);
CREATE INDEX idx_invoices_payment_status ON invoices(payment_status);
CREATE INDEX idx_invoices_due_date ON invoices(due_date) WHERE payment_status != 'paid';
```

### Key Queries

#### Financial Summary
```sql
SELECT 
    DATE_TRUNC('month', transaction_date) as month,
    SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) as total_income,
    SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) as total_expenses,
    SUM(CASE WHEN type = 'income' THEN amount ELSE -amount END) as net_profit
FROM finance_transactions 
WHERE tenant_id = ? 
    AND transaction_date >= ?
    AND transaction_date <= ?
    AND status = 'completed'
GROUP BY DATE_TRUNC('month', transaction_date)
ORDER BY month DESC;
```

#### Trial Balance
```sql
SELECT 
    account_code,
    account_name,
    SUM(debit_amount) as total_debit,
    SUM(credit_amount) as total_credit,
    SUM(debit_amount) - SUM(credit_amount) as balance
FROM finance_ledger_entries 
WHERE tenant_id = ?
    AND entry_date >= ?
    AND entry_date <= ?
    AND status = 'posted'
GROUP BY account_code, account_name
HAVING SUM(debit_amount) != 0 OR SUM(credit_amount) != 0
ORDER BY account_code;
```

#### Aging Report
```sql
SELECT 
    i.invoice_number,
    i.total_amount,
    i.paid_amount,
    i.remaining_balance,
    i.due_date,
    CURRENT_DATE - i.due_date as days_overdue,
    CASE 
        WHEN CURRENT_DATE - i.due_date <= 0 THEN 'current'
        WHEN CURRENT_DATE - i.due_date <= 30 THEN '1-30_days'
        WHEN CURRENT_DATE - i.due_date <= 60 THEN '31-60_days'
        WHEN CURRENT_DATE - i.due_date <= 90 THEN '61-90_days'
        ELSE 'over_90_days'
    END as aging_bucket
FROM invoices i
WHERE i.tenant_id = ?
    AND i.payment_status != 'paid'
    AND i.type = 'customer'
ORDER BY i.due_date ASC;
```
## User Guide

### Getting Started

#### 1. Accessing Finance Module
1. Navigate to `/finance` in your browser
2. Login with appropriate financial permissions
3. The finance dashboard will display key metrics

#### 2. Dashboard Overview

**Key Metrics Display**
- Total Income (current period)
- Total Expenses (current period)
- Net Profit/Loss calculation
- Monthly income vs expense trends
- Recent transaction activity

**Quick Actions**
- Create new income transaction
- Record expense transaction
- Transfer between accounts
- Generate financial reports

#### 3. Transaction Management

**Recording Income**
1. Click "Add Income" button
2. Select income category
3. Choose bank account
4. Enter amount and description
5. Set transaction date
6. Save transaction

**Recording Expenses**
1. Click "Add Expense" button
2. Select expense category
3. Choose payment account
4. Enter amount and description
5. Add supporting documents (optional)
6. Submit for approval (if required)

**Account Transfers**
1. Select "Transfer" option
2. Choose source account
3. Select destination account
4. Enter transfer amount
5. Add transfer notes
6. Confirm transfer

#### 4. Invoice Management

**Creating Supplier Invoices**
1. Go to Invoices > Supplier
2. Click "New Invoice"
3. Select supplier
4. Add invoice items
5. Set due date and terms
6. Save and process

**Managing Customer Invoices**
1. Go to Invoices > Customer
2. Create new customer invoice
3. Add products/services
4. Calculate taxes automatically
5. Send to customer
6. Track payment status

**Processing Payments**
1. Open invoice details
2. Click "Record Payment"
3. Enter payment amount
4. Select payment method
5. Add reference number
6. Confirm payment

#### 5. Ledger Operations

**Viewing Ledger Entries**
1. Navigate to Ledger section
2. Use filters to find entries
3. Search by account, date, or description
4. Review journal entry details

**Creating Manual Entries**
1. Click "New Journal Entry"
2. Enter description and reference
3. Add debit and credit entries
4. Ensure debits equal credits
5. Save journal entry

#### 6. Financial Reporting

**Generating Standard Reports**
1. Go to Reports section
2. Select report type
3. Set date range
4. Apply filters if needed
5. Generate report
6. Export to PDF/Excel

**Available Reports**
- Income Statement (Profit & Loss)
- Balance Sheet
- Cash Flow Statement
- Trial Balance
- Aging Reports
- Tax Reports

### Advanced Features

#### Multi-Currency Support
- Handle transactions in different currencies
- Automatic exchange rate conversion
- Currency-specific reporting

#### Approval Workflows
- Set approval limits by user role
- Multi-level approval processes
- Email notifications for approvals

#### Integration Features
- Automatic POS transaction recording
- Inventory cost tracking
- Purchase order expense matching

### Troubleshooting

#### Common Issues

**Transaction Not Balancing**
- Verify all journal entries
- Check debit/credit amounts
- Review account codes
- Contact system administrator

**Report Generation Errors**
- Check date range validity
- Verify data permissions
- Clear browser cache
- Try different export format

**Invoice Payment Issues**
- Verify payment amount
- Check account balances
- Review payment method setup
- Contact finance manager

## Technical Implementation

### Frontend Architecture

#### Component Structure
```
/modules/finance/
├── components/
│   ├── Dashboard.tsx            # Main finance dashboard
│   ├── TransactionForm.tsx      # Transaction creation form
│   ├── InvoiceManager.tsx       # Invoice management
│   ├── LedgerView.tsx          # Ledger entries display
│   ├── ReportGenerator.tsx      # Financial reports
│   └── PaymentModal.tsx        # Payment processing
├── hooks/
│   ├── useFinance.ts           # Finance data management
│   ├── useInvoices.ts          # Invoice operations
│   └── useReports.ts           # Report generation
├── services/
│   ├── finance-api.ts          # API communication
│   ├── report-service.ts       # Report generation
│   └── integration-service.ts  # Module integrations
└── types/
    └── finance-types.ts        # TypeScript definitions
```

#### State Management
```typescript
// Finance state management
interface FinanceState {
  transactions: Transaction[];
  invoices: Invoice[];
  ledgerEntries: LedgerEntry[];
  accounts: BankAccount[];
  categories: Category[];
  loading: boolean;
  error: string | null;
}

// Custom hook for finance operations
const useFinance = () => {
  const [state, setState] = useState<FinanceState>(initialState);
  
  const createTransaction = async (transaction: TransactionInput) => {
    // Transaction creation logic
  };
  
  const processPayment = async (invoiceId: string, payment: PaymentInput) => {
    // Payment processing logic
  };
  
  return { state, createTransaction, processPayment };
};
```

### Backend Implementation

#### Sequelize Adapters
```typescript
// finance-adapter.ts
export class FinanceAdapter {
  static async createTransaction(transactionData: TransactionInput) {
    const transaction = await sequelize.transaction();
    
    try {
      // Create main transaction record
      const financeTransaction = await FinanceTransaction.create({
        ...transactionData,
        transactionNumber: await this.generateTransactionNumber()
      }, { transaction });
      
      // Create corresponding journal entries
      const journalEntries = await this.createJournalEntries(
        financeTransaction,
        transaction
      );
      
      // Update account balances
      await this.updateAccountBalances(
        transactionData.accountId,
        transactionData.amount,
        transactionData.type,
        transaction
      );
      
      await transaction.commit();
      return { financeTransaction, journalEntries };
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }
  
  static async getFinanceSummary(tenantId: string, period?: string) {
    const whereClause = this.buildPeriodFilter(period);
    
    const summary = await FinanceTransaction.findAll({
      where: { tenant_id: tenantId, ...whereClause },
      attributes: [
        'type',
        [sequelize.fn('SUM', sequelize.col('amount')), 'total']
      ],
      group: ['type']
    });
    
    return this.processSummaryData(summary);
  }
}
```

#### Integration Services
```typescript
// pos-finance-integration.ts
export class PosFinanceIntegration {
  static async recordPosTransaction(posTransaction: PosTransaction) {
    try {
      // Create income transaction
      const incomeTransaction = await FinanceAdapter.createTransaction({
        type: 'income',
        amount: posTransaction.totalAmount,
        description: `POS Sale - ${posTransaction.id}`,
        categoryId: await this.getSalesCategory(),
        accountId: await this.getAccountByPaymentMethod(posTransaction.paymentMethod),
        referenceType: 'pos_transaction',
        referenceId: posTransaction.id,
        transactionDate: posTransaction.transactionDate
      });
      
      // Create additional entries for tax if applicable
      if (posTransaction.taxAmount > 0) {
        await this.createTaxEntry(posTransaction, incomeTransaction.id);
      }
      
      return incomeTransaction;
    } catch (error) {
      logger.error('POS-Finance integration failed:', error);
      throw error;
    }
  }
}
```

### Performance Optimizations

#### Caching Strategy
- Financial summary cached for 5 minutes
- Account balances cached for 2 minutes
- Report data cached for 15 minutes
- Chart of accounts cached for 1 hour

#### Database Optimizations
- Indexed queries for date-based filtering
- Materialized views for complex reports
- Connection pooling for high concurrency
- Query optimization for large datasets

### Security Measures

#### Access Control
- Role-based permissions for financial operations
- Approval workflows for large transactions
- Audit logging for all financial activities
- Data encryption for sensitive information

#### Compliance Features
- Indonesian SAK accounting standards compliance
- PPN tax calculation and reporting
- Audit trail maintenance
- Data retention policies

---

**Last Updated**: August 2025  
**Version**: 2.0.0  
**Module Status**: ✅ Production Ready
