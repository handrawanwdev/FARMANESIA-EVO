# Tax Module Documentation

## 🧾 Tax Management System

Comprehensive documentation for the FARMANESIA-EVO Tax Management module.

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
The Tax module manages Indonesian tax compliance including PPN (Pajak Pertambahan Nilai) calculation, tax reporting, and integration with all business transactions for automated tax processing and compliance reporting.

### Key Components
- **PPN Management**: 11% VAT calculation and tracking
- **Tax Reporting**: Automated tax report generation
- **Compliance Monitoring**: Real-time tax compliance status
- **Integration Engine**: Automatic tax calculation from transactions
- **Audit Trail**: Complete tax transaction history

### Technology Stack
```
Frontend:
├── Next.js 13+ (React Framework)
├── TypeScript (Type Safety)
├── Tailwind CSS (Red-Orange Theme)
├── Shadcn/UI (Component Library)
├── React Charts (Tax Analytics)
└── React Icons (Icon System)

Backend:
├── Next.js API Routes
├── Sequelize ORM
├── PostgreSQL Database
├── NextAuth.js (Authentication)
├── Winston Logger
└── Redis Cache

Integration:
├── Finance Integration (Tax Journal Entries)
├── POS Integration (Sales Tax Calculation)
├── Invoice Integration (Tax Line Items)
└── Reporting Integration (Tax Reports)
```

## Product Requirements Document

### Product Vision
Create a comprehensive tax management system that ensures 100% compliance with Indonesian tax regulations, automates tax calculations across all business operations, and provides real-time tax reporting and analytics.

### Core Features

#### 1. PPN (VAT) Management
- **Automatic Calculation**: 11% PPN calculation on all applicable transactions
- **Tax Categories**: Product-specific tax classifications
- **Exemption Handling**: Tax-exempt products and transactions
- **Rate Management**: Support for different tax rates and changes
- **Rounding Rules**: Proper tax rounding according to regulations

#### 2. Tax Reporting
- **SPT Masa PPN**: Monthly VAT return preparation
- **Tax Summary Reports**: Comprehensive tax analytics
- **Compliance Reports**: Regulatory compliance status
- **Export Capabilities**: PDF and Excel export for submissions
- **Historical Reports**: Tax data across multiple periods

#### 3. Transaction Integration
- **POS Integration**: Real-time tax calculation on sales
- **Invoice Integration**: Automatic tax line items
- **Purchase Integration**: Input tax tracking
- **Finance Integration**: Tax journal entries
- **Audit Integration**: Tax-related audit trails

#### 4. Compliance Monitoring
- **Real-time Status**: Current compliance status dashboard
- **Alert System**: Notifications for tax deadlines and issues
- **Validation Rules**: Automatic compliance checking
- **Error Detection**: Tax calculation error identification
- **Correction Workflows**: Tax adjustment and correction processes

#### 5. Tax Analytics
- **Tax Performance**: Tax collection and payment analytics
- **Trend Analysis**: Tax trends over time
- **Category Analysis**: Tax by product categories
- **Compliance Metrics**: Key compliance indicators
- **Forecasting**: Tax liability projections

### User Stories

#### Tax Manager User Stories
```
As a tax manager, I want to:
- Monitor real-time tax compliance status
- Generate monthly PPN reports automatically
- Track tax liabilities and payments
- Ensure all transactions are properly taxed
- Submit tax returns electronically
- Analyze tax performance and trends
```

#### Accountant User Stories
```
As an accountant, I want to:
- Review tax calculations on all transactions
- Generate tax reports for different periods
- Reconcile tax accounts and balances
- Handle tax adjustments and corrections
- Maintain tax documentation and records
- Ensure proper tax journal entries
```

#### Business Owner User Stories
```
As a business owner, I want to:
- Understand tax impact on business operations
- Ensure full tax compliance at all times
- Monitor tax costs and optimize tax efficiency
- Access tax reports for decision making
- Receive alerts for tax deadlines and issues
- Maintain good standing with tax authorities
```

## Business Requirements Document

### Business Objectives
1. **Compliance**: 100% compliance with Indonesian tax regulations
2. **Automation**: Fully automated tax calculation and reporting
3. **Accuracy**: Zero tax calculation errors
4. **Efficiency**: Reduce tax processing time by 80%
5. **Visibility**: Real-time tax status and analytics

### Functional Requirements

#### Core Tax Operations
- Automatic PPN calculation on all applicable transactions
- Real-time tax rate management and updates
- Product-specific tax classification and handling
- Tax exemption management for qualified transactions
- Multi-rate tax support for different product categories

#### Reporting and Compliance
- Monthly SPT Masa PPN report generation
- Real-time compliance status monitoring
- Automated tax deadline notifications
- Electronic filing preparation and support
- Historical tax data analysis and reporting

#### Integration Requirements
- Real-time POS integration for sales tax calculation
- Finance module integration for tax journal entries
- Invoice module integration for tax line items
- Purchase module integration for input tax tracking

### Non-Functional Requirements

#### Performance
- Tax calculation: < 100ms per transaction
- Report generation: < 5 seconds for monthly reports
- Compliance check: < 1 second per validation
- System availability: 99.9% uptime

#### Accuracy
- Tax calculation accuracy: 100%
- Rounding compliance: Indonesian tax rounding rules
- Rate updates: Real-time tax rate synchronization
- Audit trail: Complete tax transaction history

#### Security
- Tax data encryption and protection
- Role-based access to tax information
- Audit logging for all tax operations
- Compliance with data protection regulations

## Entity Relationship Diagram

```mermaid
erDiagram
    TAX_RATES {
        string id PK
        string tenantId FK
        string taxType
        decimal rate
        date effectiveDate
        date endDate
        string description
        boolean isActive
        datetime createdAt
        datetime updatedAt
    }
    
    TAX_CATEGORIES {
        string id PK
        string tenantId FK
        string name
        string code
        string taxRateId FK
        boolean isExempt
        string description
        boolean isActive
        datetime createdAt
    }
    
    TAX_TRANSACTIONS {
        string id PK
        string tenantId FK
        string transactionType
        string referenceId
        string referenceType
        decimal baseAmount
        decimal taxRate
        decimal taxAmount
        decimal totalAmount
        string taxCategoryId FK
        date transactionDate
        string status
        text notes
        string createdBy FK
        datetime createdAt
    }
    
    TAX_REPORTS {
        string id PK
        string tenantId FK
        string reportType
        string period
        date startDate
        date endDate
        decimal totalSales
        decimal totalTax
        decimal inputTax
        decimal outputTax
        decimal taxPayable
        string status
        text reportData
        string generatedBy FK
        datetime generatedAt
    }
    
    TAX_ADJUSTMENTS {
        string id PK
        string tenantId FK
        string taxTransactionId FK
        string adjustmentType
        decimal originalAmount
        decimal adjustedAmount
        decimal adjustmentAmount
        string reason
        string approvedBy FK
        datetime adjustmentDate
        datetime createdAt
    }
    
    PRODUCT_TAX_MAPPING {
        string id PK
        string tenantId FK
        string productId FK
        string taxCategoryId FK
        boolean isActive
        datetime createdAt
        datetime updatedAt
    }

    TAX_RATES ||--o{ TAX_CATEGORIES : defines
    TAX_CATEGORIES ||--o{ TAX_TRANSACTIONS : categorizes
    TAX_CATEGORIES ||--o{ PRODUCT_TAX_MAPPING : maps
    TAX_TRANSACTIONS ||--o{ TAX_ADJUSTMENTS : adjusts
    TAX_REPORTS ||--o{ TAX_TRANSACTIONS : includes
```

## System Flow Diagrams

### Tax Calculation Flow

```mermaid
flowchart TD
    A[Transaction Initiated] --> B[Get Product Info]
    B --> C[Determine Tax Category]
    C --> D{Tax Exempt?}
    D -->|Yes| E[No Tax Applied]
    D -->|No| F[Get Tax Rate]
    F --> G[Calculate Base Amount]
    G --> H[Apply Tax Rate]
    H --> I[Apply Rounding Rules]
    I --> J[Create Tax Transaction]
    J --> K[Update Tax Totals]
    K --> L[Create Journal Entry]
    L --> M[Update Compliance Status]
    M --> N[Transaction Complete]
    E --> N
```

### Tax Reporting Flow

```mermaid
flowchart TD
    A[Generate Tax Report] --> B[Select Report Period]
    B --> C[Gather Tax Transactions]
    C --> D[Calculate Tax Totals]
    D --> E[Group by Categories]
    E --> F[Apply Reporting Rules]
    F --> G[Generate Report Data]
    G --> H[Create Report Record]
    H --> I[Format for Export]
    I --> J{Export Format}
    J -->|PDF| K[Generate PDF]
    J -->|Excel| L[Generate Excel]
    J -->|Electronic| M[Generate XML/JSON]
    K --> N[Report Complete]
    L --> N
    M --> N
```

### Compliance Monitoring Flow

```mermaid
sequenceDiagram
    participant S as System
    participant T as Tax Engine
    participant C as Compliance Monitor
    participant N as Notification Service
    participant U as User
    
    S->>T: Transaction Created
    T->>T: Calculate Tax
    T->>C: Update Compliance Status
    C->>C: Check Compliance Rules
    C->>C: Validate Tax Calculations
    
    alt Compliance Issue Found
        C->>N: Send Alert
        N->>U: Notify User
        U->>S: Review Issue
        S->>T: Apply Correction
        T->>C: Update Status
    else Compliance OK
        C->>S: Status Updated
    end
    
    Note over C: Daily Compliance Check
    C->>C: Review All Transactions
    C->>N: Send Summary Report
    N->>U: Daily Compliance Report
```

## API Documentation

### Core Endpoints

#### Tax Calculation

**POST /api/tax/calculate**
```typescript
// Calculate tax for transaction
Request: {
  transactionType: 'sale' | 'purchase' | 'service';
  items: Array<{
    productId?: string;
    amount: number;
    taxCategoryId?: string;
  }>;
  customerType?: 'individual' | 'business';
  transactionDate: string;
}

Response: {
  success: boolean;
  data: {
    baseAmount: number;
    taxAmount: number;
    totalAmount: number;
    taxBreakdown: Array<{
      categoryId: string;
      categoryName: string;
      baseAmount: number;
      taxRate: number;
      taxAmount: number;
    }>;
  };
}
```

#### Tax Rates Management

**GET /api/tax/rates**
```typescript
// Get current tax rates
Query Parameters: {
  taxType?: string;
  effectiveDate?: string;
  includeInactive?: boolean;
}

Response: {
  success: boolean;
  data: Array<{
    id: string;
    taxType: string;
    rate: number;
    effectiveDate: string;
    endDate?: string;
    description: string;
    isActive: boolean;
  }>;
}
```

**POST /api/tax/rates**
```typescript
// Create new tax rate
Request: {
  taxType: string;
  rate: number;
  effectiveDate: string;
  endDate?: string;
  description: string;
}

Response: {
  success: boolean;
  data: {
    id: string;
    taxType: string;
    rate: number;
    effectiveDate: string;
  };
}
```

#### Tax Reports

**GET /api/tax/reports/ppn**
```typescript
// Generate PPN report
Query Parameters: {
  period: string; // 'YYYY-MM'
  format?: 'json' | 'pdf' | 'excel';
}

Response: {
  success: boolean;
  data: {
    period: string;
    totalSales: number;
    totalPurchases: number;
    outputTax: number;
    inputTax: number;
    taxPayable: number;
    transactions: TaxTransaction[];
    summary: {
      taxableTransactions: number;
      exemptTransactions: number;
      totalTransactions: number;
    };
  };
}
```

**GET /api/tax/reports/compliance**
```typescript
// Get compliance status report
Query Parameters: {
  startDate: string;
  endDate: string;
}

Response: {
  success: boolean;
  data: {
    complianceScore: number;
    issues: Array<{
      type: string;
      description: string;
      severity: 'low' | 'medium' | 'high';
      transactionId?: string;
      recommendedAction: string;
    }>;
    summary: {
      totalTransactions: number;
      compliantTransactions: number;
      issuesFound: number;
      lastUpdated: string;
    };
  };
}
```

#### Tax Transactions

**GET /api/tax/transactions**
```typescript
// Get tax transaction history
Query Parameters: {
  page?: number;
  limit?: number;
  startDate?: string;
  endDate?: string;
  transactionType?: string;
  status?: string;
}

Response: {
  success: boolean;
  data: TaxTransaction[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}
```

**POST /api/tax/transactions/adjust**
```typescript
// Create tax adjustment
Request: {
  taxTransactionId: string;
  adjustmentType: 'correction' | 'reversal' | 'additional';
  adjustedAmount: number;
  reason: string;
  notes?: string;
}

Response: {
  success: boolean;
  data: {
    adjustmentId: string;
    originalAmount: number;
    adjustedAmount: number;
    adjustmentAmount: number;
    status: string;
  };
}
```

## Database Structure

### Core Tables

#### tax_rates
```sql
CREATE TABLE tax_rates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    tax_type VARCHAR(50) NOT NULL,
    rate DECIMAL(5,4) NOT NULL, -- e.g., 0.11 for 11%
    effective_date DATE NOT NULL,
    end_date DATE,
    description TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (tenant_id) REFERENCES tenants(id),
    
    CONSTRAINT chk_valid_rate CHECK (rate >= 0 AND rate <= 1),
    CONSTRAINT chk_valid_dates CHECK (end_date IS NULL OR end_date > effective_date)
);

-- Indexes
CREATE INDEX idx_tax_rates_tenant_type ON tax_rates(tenant_id, tax_type);
CREATE INDEX idx_tax_rates_effective_date ON tax_rates(effective_date);
CREATE INDEX idx_tax_rates_active ON tax_rates(is_active) WHERE is_active = true;
```

#### tax_transactions
```sql
CREATE TABLE tax_transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    transaction_type VARCHAR(20) NOT NULL CHECK (transaction_type IN ('sale', 'purchase', 'service', 'adjustment')),
    reference_id UUID NOT NULL,
    reference_type VARCHAR(50) NOT NULL,
    base_amount DECIMAL(15,2) NOT NULL,
    tax_rate DECIMAL(5,4) NOT NULL,
    tax_amount DECIMAL(15,2) NOT NULL,
    total_amount DECIMAL(15,2) GENERATED ALWAYS AS (base_amount + tax_amount) STORED,
    tax_category_id UUID,
    transaction_date DATE NOT NULL,
    status VARCHAR(20) DEFAULT 'active',
    notes TEXT,
    created_by UUID NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (tenant_id) REFERENCES tenants(id),
    FOREIGN KEY (tax_category_id) REFERENCES tax_categories(id),
    FOREIGN KEY (created_by) REFERENCES users(id)
);

-- Indexes
CREATE INDEX idx_tax_transactions_tenant_date ON tax_transactions(tenant_id, transaction_date);
CREATE INDEX idx_tax_transactions_reference ON tax_transactions(reference_type, reference_id);
CREATE INDEX idx_tax_transactions_type ON tax_transactions(transaction_type);
CREATE INDEX idx_tax_transactions_category ON tax_transactions(tax_category_id);
```

#### tax_reports
```sql
CREATE TABLE tax_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    report_type VARCHAR(50) NOT NULL,
    period VARCHAR(20) NOT NULL, -- e.g., '2025-08' for August 2025
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    total_sales DECIMAL(15,2) DEFAULT 0,
    total_purchases DECIMAL(15,2) DEFAULT 0,
    total_tax DECIMAL(15,2) DEFAULT 0,
    input_tax DECIMAL(15,2) DEFAULT 0,
    output_tax DECIMAL(15,2) DEFAULT 0,
    tax_payable DECIMAL(15,2) GENERATED ALWAYS AS (output_tax - input_tax) STORED,
    status VARCHAR(20) DEFAULT 'draft',
    report_data JSONB,
    generated_by UUID NOT NULL,
    generated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (tenant_id) REFERENCES tenants(id),
    FOREIGN KEY (generated_by) REFERENCES users(id),
    
    UNIQUE(tenant_id, report_type, period)
);

-- Indexes
CREATE INDEX idx_tax_reports_tenant_period ON tax_reports(tenant_id, period);
CREATE INDEX idx_tax_reports_type ON tax_reports(report_type);
CREATE INDEX idx_tax_reports_status ON tax_reports(status);
```

### Key Queries

#### Monthly Tax Summary
```sql
SELECT 
    DATE_TRUNC('month', transaction_date) as month,
    transaction_type,
    SUM(base_amount) as total_base,
    SUM(tax_amount) as total_tax,
    COUNT(*) as transaction_count
FROM tax_transactions 
WHERE tenant_id = ? 
    AND transaction_date >= ?
    AND transaction_date <= ?
    AND status = 'active'
GROUP BY DATE_TRUNC('month', transaction_date), transaction_type
ORDER BY month DESC, transaction_type;
```

#### Tax Compliance Check
```sql
SELECT 
    tt.id,
    tt.reference_type,
    tt.reference_id,
    tt.base_amount,
    tt.tax_rate,
    tt.tax_amount,
    CASE 
        WHEN ABS(tt.tax_amount - (tt.base_amount * tt.tax_rate)) > 0.01 THEN 'calculation_error'
        WHEN tt.tax_rate != tr.rate THEN 'rate_mismatch'
        ELSE 'compliant'
    END as compliance_status
FROM tax_transactions tt
LEFT JOIN tax_categories tc ON tt.tax_category_id = tc.id
LEFT JOIN tax_rates tr ON tc.tax_rate_id = tr.id
WHERE tt.tenant_id = ?
    AND tt.transaction_date >= ?
    AND tt.transaction_date <= ?
HAVING compliance_status != 'compliant';
```

#### PPN Report Data
```sql
SELECT 
    'output_tax' as tax_type,
    SUM(CASE WHEN transaction_type IN ('sale', 'service') THEN tax_amount ELSE 0 END) as amount
FROM tax_transactions 
WHERE tenant_id = ?
    AND transaction_date >= ?
    AND transaction_date <= ?
    AND status = 'active'

UNION ALL

SELECT 
    'input_tax' as tax_type,
    SUM(CASE WHEN transaction_type = 'purchase' THEN tax_amount ELSE 0 END) as amount
FROM tax_transactions 
WHERE tenant_id = ?
    AND transaction_date >= ?
    AND transaction_date <= ?
    AND status = 'active';
```

## User Guide

### Getting Started

#### 1. Accessing Tax Module
1. Navigate to `/finance/tax` in your browser
2. Login with appropriate tax management permissions
3. The tax dashboard will display current tax status

#### 2. Tax Dashboard Overview

**Key Metrics Display**
- Current month tax liability
- PPN collected vs. paid
- Compliance status indicator
- Recent tax transactions
- Upcoming tax deadlines

**Quick Actions**
- Generate monthly PPN report
- Review tax calculations
- Check compliance status
- Adjust tax settings

#### 3. Tax Rate Management

**Viewing Current Rates**
1. Go to Tax Settings > Rates
2. Review active tax rates
3. Check effective dates
4. Monitor rate changes

**Adding New Tax Rates**
1. Click "Add Tax Rate"
2. Select tax type (PPN, PPh, etc.)
3. Enter rate percentage
4. Set effective date
5. Add description
6. Save rate configuration

#### 4. Tax Reporting

**Generating Monthly PPN Report**
1. Navigate to Reports > PPN
2. Select reporting period
3. Review transaction data
4. Generate report
5. Export for submission

**Compliance Reports**
1. Go to Reports > Compliance
2. Set date range
3. Review compliance status
4. Address any issues found
5. Generate compliance certificate

#### 5. Tax Transaction Management

**Reviewing Tax Calculations**
1. Access Tax Transactions
2. Filter by date or type
3. Review calculation details
4. Verify tax amounts
5. Check for errors

**Making Tax Adjustments**
1. Find transaction to adjust
2. Click "Adjust Tax"
3. Enter adjustment details
4. Provide reason for adjustment
5. Submit for approval

### Advanced Features

#### Automated Tax Calculation
- Real-time tax calculation on all transactions
- Product-specific tax categorization
- Automatic rate updates
- Exception handling for tax-exempt items

#### Integration Features
- POS system tax calculation
- Invoice tax line items
- Purchase tax tracking
- Finance journal entries

#### Compliance Monitoring
- Real-time compliance checking
- Automated error detection
- Deadline notifications
- Audit trail maintenance

### Troubleshooting

#### Common Issues

**Incorrect Tax Calculations**
- Verify product tax categories
- Check current tax rates
- Review calculation rules
- Update tax settings if needed

**Missing Tax Transactions**
- Check integration settings
- Verify transaction processing
- Review error logs
- Contact system administrator

**Report Generation Errors**
- Verify date ranges
- Check data completeness
- Clear browser cache
- Try different export format

## Technical Implementation

### Frontend Architecture

#### Component Structure
```
/modules/tax/
├── components/
│   ├── TaxDashboard.tsx         # Main tax dashboard
│   ├── TaxCalculator.tsx        # Tax calculation component
│   ├── TaxReports.tsx           # Tax reporting interface
│   ├── ComplianceMonitor.tsx    # Compliance status display
│   ├── TaxRateManager.tsx       # Tax rate management
│   └── TaxAdjustments.tsx       # Tax adjustment interface
├── hooks/
│   ├── useTax.ts               # Tax data management
│   ├── useTaxReports.ts        # Tax reporting hooks
│   └── useCompliance.ts        # Compliance monitoring
├── services/
│   ├── tax-api.ts              # API communication
│   ├── tax-calculator.ts       # Tax calculation logic
│   └── compliance-service.ts   # Compliance checking
└── types/
    └── tax-types.ts            # TypeScript definitions
```

#### State Management
```typescript
// Tax state management
interface TaxState {
  rates: TaxRate[];
  transactions: TaxTransaction[];
  reports: TaxReport[];
  complianceStatus: ComplianceStatus;
  loading: boolean;
  error: string | null;
}

// Custom hook for tax operations
const useTax = () => {
  const [state, setState] = useState<TaxState>(initialState);
  
  const calculateTax = async (transaction: TransactionInput) => {
    // Tax calculation logic
  };
  
  const generateReport = async (period: string, type: string) => {
    // Report generation logic
  };
  
  return { state, calculateTax, generateReport };
};
```

### Backend Implementation

#### Tax Calculation Engine
```typescript
// tax-calculator.ts
export class TaxCalculator {
  static async calculateTransactionTax(transaction: TransactionInput) {
    const taxBreakdown = [];
    let totalTax = 0;
    
    for (const item of transaction.items) {
      const taxCategory = await this.getTaxCategory(item.productId);
      const taxRate = await this.getCurrentTaxRate(taxCategory.taxRateId);
      
      if (!taxCategory.isExempt) {
        const itemTax = this.calculateItemTax(
          item.amount,
          taxRate.rate,
          transaction.transactionDate
        );
        
        taxBreakdown.push({
          categoryId: taxCategory.id,
          categoryName: taxCategory.name,
          baseAmount: item.amount,
          taxRate: taxRate.rate,
          taxAmount: itemTax
        });
        
        totalTax += itemTax;
      }
    }
    
    return {
      baseAmount: transaction.items.reduce((sum, item) => sum + item.amount, 0),
      taxAmount: totalTax,
      totalAmount: transaction.items.reduce((sum, item) => sum + item.amount, 0) + totalTax,
      taxBreakdown
    };
  }
  
  static calculateItemTax(baseAmount: number, taxRate: number, transactionDate: Date): number {
    const taxAmount = baseAmount * taxRate;
    return this.applyRoundingRules(taxAmount);
  }
  
  static applyRoundingRules(amount: number): number {
    // Indonesian tax rounding rules
    return Math.round(amount);
  }
}
```

#### Integration Services
```typescript
// tax-integration.ts
export class TaxIntegrationService {
  static async processPosTransaction(posTransaction: PosTransaction) {
    try {
      // Calculate tax for POS transaction
      const taxCalculation = await TaxCalculator.calculateTransactionTax({
        transactionType: 'sale',
        items: posTransaction.items.map(item => ({
          productId: item.productId,
          amount: item.totalPrice
        })),
        transactionDate: posTransaction.transactionDate
      });
      
      // Create tax transaction record
      const taxTransaction = await TaxTransaction.create({
        tenant_id: posTransaction.tenantId,
        transaction_type: 'sale',
        reference_id: posTransaction.id,
        reference_type: 'pos_transaction',
        base_amount: taxCalculation.baseAmount,
        tax_rate: 0.11, // 11% PPN
        tax_amount: taxCalculation.taxAmount,
        transaction_date: posTransaction.transactionDate,
        created_by: posTransaction.cashierId
      });
      
      // Create finance journal entry for tax
      await this.createTaxJournalEntry(taxTransaction);
      
      return taxTransaction;
    } catch (error) {
      logger.error('Tax integration failed:', error);
      throw error;
    }
  }
  
  static async createTaxJournalEntry(taxTransaction: TaxTransaction) {
    // Create journal entry for tax liability
    await FinanceLedgerEntry.create({
      tenant_id: taxTransaction.tenant_id,
      transaction_id: taxTransaction.id,
      account_code: '2210', // Tax Payable
      account_name: 'PPN Keluaran',
      debit_amount: 0,
      credit_amount: taxTransaction.tax_amount,
      description: `Tax on ${taxTransaction.reference_type} ${taxTransaction.reference_id}`,
      entry_date: taxTransaction.transaction_date,
      created_by: taxTransaction.created_by
    });
  }
}
```

### Performance Optimizations

#### Caching Strategy
- Tax rates cached for 1 hour
- Tax calculations cached for 5 minutes
- Compliance status cached for 15 minutes
- Report data cached for 30 minutes

#### Database Optimizations
- Indexed queries for tax calculations
- Materialized views for tax reports
- Optimized tax transaction queries
- Efficient compliance checking

### Security and Compliance

#### Data Protection
- Tax data encryption
- Secure API endpoints
- Role-based access control
- Audit trail maintenance

#### Regulatory Compliance
- Indonesian tax law compliance
- Automated compliance checking
- Regular compliance reporting
- Tax authority integration ready

---

**Last Updated**: August 2025  
**Version**: 2.0.0  
**Module Status**: ✅ Production Ready
