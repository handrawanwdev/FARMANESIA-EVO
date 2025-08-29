# Finance Module - Sequence Diagrams

## Overview
Dokumen ini menjelaskan sequence diagrams untuk operasi-operasi utama dalam modul Finance FARMANESIA-EVO.

## 1. Transaction Creation Flow

### Income Transaction Creation
```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant A as API
    participant V as Validator
    participant D as Database
    participant L as Ledger
    participant B as BankAccount

    U->>F: Fill income form
    U->>F: Submit transaction
    F->>A: POST /api/finance/revenue
    A->>V: Validate session
    V-->>A: Session valid
    A->>V: Validate input data
    V-->>A: Data valid
    A->>D: Begin transaction
    D-->>A: Transaction started
    A->>D: Create transaction record
    D-->>A: Transaction created
    A->>L: Create ledger entries
    L->>D: Insert debit entry (Cash/Bank)
    L->>D: Insert credit entry (Revenue)
    D-->>L: Entries created
    A->>B: Update account balance
    B->>D: Update balance
    D-->>B: Balance updated
    A->>D: Commit transaction
    D-->>A: Transaction committed
    A-->>F: Success response
    F-->>U: Show success message
    F->>F: Update UI with new data
```

### Expense Transaction Creation
```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant A as API
    participant V as Validator
    participant D as Database
    participant L as Ledger
    participant B as BankAccount

    U->>F: Fill expense form
    U->>F: Submit transaction
    F->>A: POST /api/finance/expenses
    A->>V: Validate session & permissions
    V-->>A: Authorized (ADMIN/MANAGER/FINANCE)
    A->>V: Validate expense data
    V-->>A: Data valid
    A->>B: Check account balance
    B-->>A: Sufficient balance
    A->>D: Begin transaction
    A->>D: Create expense record
    A->>L: Create ledger entries
    L->>D: Insert debit entry (Expense)
    L->>D: Insert credit entry (Cash/Bank)
    A->>B: Decrease account balance
    A->>D: Commit transaction
    A-->>F: Success response
    F-->>U: Show confirmation
```

## 2. Transfer Between Accounts Flow

```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant A as API
    participant V as Validator
    participant D as Database
    participant SA as SourceAccount
    participant DA as DestAccount
    participant L as Ledger

    U->>F: Select source & destination accounts
    U->>F: Enter transfer amount
    U->>F: Submit transfer
    F->>A: POST /api/finance/transfers
    A->>V: Validate session
    A->>V: Validate transfer data
    V-->>A: Data valid
    A->>SA: Check source balance
    SA-->>A: Balance sufficient
    A->>D: Begin transaction
    A->>D: Create transfer record
    A->>SA: Decrease source balance
    A->>DA: Increase destination balance
    A->>L: Create ledger entries
    L->>D: Insert debit entry (Destination)
    L->>D: Insert credit entry (Source)
    A->>D: Commit transaction
    A-->>F: Transfer successful
    F-->>U: Show success notification
    F->>F: Refresh account balances
```

## 3. Invoice Management Flow

### Invoice Creation and Payment Processing
```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant A as API
    participant D as Database
    participant I as Invoice
    participant P as Payment
    participant Inv as Inventory

    U->>F: Create new invoice
    F->>A: POST /api/finance/invoices
    A->>D: Create invoice record
    A->>D: Create invoice items
    D-->>A: Invoice created
    A-->>F: Invoice ID returned
    F-->>U: Invoice created successfully

    Note over U,Inv: Payment Processing
    U->>F: Record payment
    F->>A: POST /api/finance/invoices/payment
    A->>I: Update payment status
    A->>P: Create payment history
    A->>D: Update remaining amount
    
    alt Full Payment
        A->>I: Mark as 'paid'
        A->>Inv: Update inventory status
    else Partial Payment
        A->>I: Mark as 'partial'
    end
    
    A-->>F: Payment recorded
    F-->>U: Payment confirmation
```

## 4. Financial Reporting Flow

### Dashboard Summary Generation
```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant A as API
    participant C as Cache
    participant D as Database
    participant Calc as Calculator

    U->>F: Access finance dashboard
    F->>A: GET /api/finance/summary-real
    A->>C: Check cache
    
    alt Cache Hit
        C-->>A: Return cached data
    else Cache Miss
        A->>D: Query current month income
        A->>D: Query current month expenses
        A->>D: Query account balances
        A->>D: Query recent transactions
        D-->>A: Raw data returned
        A->>Calc: Calculate summaries
        Calc-->>A: Processed data
        A->>C: Store in cache
    end
    
    A-->>F: Dashboard data
    F->>F: Render charts & summaries
    F-->>U: Display dashboard
```

### Report Generation Flow
```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant A as API
    participant R as ReportEngine
    participant D as Database
    participant E as ExportService

    U->>F: Select report type & filters
    U->>F: Generate report
    F->>A: GET /api/finance/reports
    A->>D: Query filtered data
    D-->>A: Transaction data
    A->>R: Process report data
    
    alt Income Statement
        R->>R: Calculate revenue & expenses
        R->>R: Generate profit/loss
    else Balance Sheet
        R->>R: Calculate assets & liabilities
        R->>R: Generate equity
    else Cash Flow
        R->>R: Calculate operating activities
        R->>R: Calculate investing activities
        R->>R: Calculate financing activities
    end
    
    R-->>A: Formatted report data
    A-->>F: Report generated
    F-->>U: Display report
    
    opt Export Request
        U->>F: Export to PDF/Excel
        F->>E: Generate export file
        E-->>F: File ready
        F-->>U: Download file
    end
```

## 5. Ledger Entry Creation Flow

### Double-Entry Bookkeeping
```mermaid
sequenceDiagram
    participant T as Transaction
    participant L as LedgerService
    participant V as Validator
    participant D as Database
    participant A as Accounts

    T->>L: Create ledger entries
    L->>V: Validate transaction type
    V-->>L: Type validated
    
    alt Income Transaction
        L->>A: Get cash/bank account code
        L->>A: Get revenue account code
        L->>D: Insert debit entry (Asset)
        L->>D: Insert credit entry (Revenue)
    else Expense Transaction
        L->>A: Get expense account code
        L->>A: Get cash/bank account code
        L->>D: Insert debit entry (Expense)
        L->>D: Insert credit entry (Asset)
    else Transfer Transaction
        L->>A: Get source account code
        L->>A: Get destination account code
        L->>D: Insert debit entry (Destination)
        L->>D: Insert credit entry (Source)
    end
    
    L->>V: Validate balanced entries
    V-->>L: Entries balanced
    L-->>T: Ledger entries created
```

## 6. Error Handling & Fallback Flow

### API Error Handling with Fallback
```mermaid
sequenceDiagram
    participant F as Frontend
    participant A as API
    participant D as Database
    participant M as MockData
    participant U as User

    F->>A: Request financial data
    A->>D: Query database
    
    alt Database Available
        D-->>A: Return data
        A-->>F: Success response
    else Database Timeout
        D-->>A: Timeout error
        A->>M: Get fallback data
        M-->>A: Mock data
        A-->>F: Response with isFromMock=true
    else Database Error
        D-->>A: Connection error
        A->>M: Get fallback data
        M-->>A: Mock data
        A-->>F: Response with isFromMock=true
    end
    
    F->>F: Process response
    
    alt Real Data
        F->>F: Display with live indicator
    else Mock Data
        F->>F: Display with mock indicator
        F-->>U: Show "using offline data" message
    end
    
    F-->>U: Render UI
```

## 7. Authentication & Authorization Flow

### Role-Based Access Control
```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant A as Auth
    participant S as Session
    participant API as FinanceAPI
    participant D as Database

    U->>F: Access finance module
    F->>A: Check authentication
    A->>S: Validate session
    S-->>A: Session valid
    A->>A: Check user role
    
    alt Admin/Manager/Finance Role
        A-->>F: Access granted
        F->>API: Request finance data
        API->>S: Extract tenant ID
        API->>D: Query tenant-specific data
        D-->>API: Return data
        API-->>F: Finance data
        F-->>U: Display finance module
    else Cashier Role
        A-->>F: Limited access
        F-->>U: Redirect to POS module
    else Unauthorized
        A-->>F: Access denied
        F-->>U: Redirect to login
    end
```

## 8. Real-time Data Synchronization

### Multi-User Transaction Handling
```mermaid
sequenceDiagram
    participant U1 as User1
    participant U2 as User2
    participant F1 as Frontend1
    participant F2 as Frontend2
    participant A as API
    participant D as Database
    participant WS as WebSocket

    U1->>F1: Create transaction
    F1->>A: POST transaction
    A->>D: Insert transaction
    D-->>A: Transaction created
    A->>WS: Broadcast update
    WS-->>F2: New transaction event
    F2->>F2: Update UI
    F2-->>U2: Show new transaction
    A-->>F1: Success response
    F1-->>U1: Transaction confirmed
```

## 9. Batch Processing Flow

### Monthly Report Generation
```mermaid
sequenceDiagram
    participant S as Scheduler
    participant B as BatchProcessor
    participant D as Database
    participant R as ReportGenerator
    participant E as EmailService
    participant F as FileStorage

    S->>B: Trigger monthly report
    B->>D: Query month transactions
    D-->>B: Transaction data
    B->>R: Generate reports
    R->>R: Create income statement
    R->>R: Create balance sheet
    R->>R: Create cash flow
    R-->>B: Reports generated
    B->>F: Store report files
    F-->>B: Files stored
    B->>E: Send email notifications
    E-->>B: Emails sent
    B-->>S: Batch completed
```

## 10. Integration with Other Modules

### POS to Finance Integration
```mermaid
sequenceDiagram
    participant POS as POS Module
    participant F as Finance API
    participant D as Database
    participant L as Ledger
    participant I as Inventory

    POS->>F: POST sale transaction
    Note over POS,F: Transaction data includes:<br/>- Customer info<br/>- Items sold<br/>- Payment method<br/>- Total amount
    
    F->>D: Create income transaction
    F->>L: Create ledger entries
    L->>D: Debit: Cash/Bank Account
    L->>D: Credit: Sales Revenue
    F->>I: Update inventory levels
    I->>D: Decrease stock quantities
    F-->>POS: Transaction recorded
    POS->>POS: Print receipt
```

## Performance Considerations

### Caching Strategy
- **Dashboard data**: 5 minutes cache
- **Report data**: 1 hour cache for complex reports
- **Account balances**: Real-time with cache invalidation
- **Transaction lists**: Paginated with 30-second cache

### Database Optimization
- **Connection pooling**: Maximum 20 connections
- **Query optimization**: Use indexes for date ranges
- **Batch operations**: Group multiple inserts
- **Read replicas**: For reporting queries
