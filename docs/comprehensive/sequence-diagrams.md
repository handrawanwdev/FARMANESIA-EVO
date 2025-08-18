# FARMANESIA-EVO Sequence Diagrams

This document provides detailed sequence diagrams for key business processes in the FARMANESIA-EVO system, showing the interaction between different system components.

## Authentication Process

### User Login Flow

```mermaid
sequenceDiagram
    actor User
    participant FE as Frontend (Next.js)
    participant AG as API Gateway
    participant Auth as Auth Service
    participant DB as PostgreSQL
    participant Redis as Redis Cache

    User->>FE: Enter credentials and submit login
    FE->>AG: POST /api/auth/login
    AG->>Auth: Forward login request
    Auth->>DB: Query user by username
    DB-->>Auth: Return user data
    Auth->>Auth: Verify password hash
    
    alt Invalid Credentials
        Auth-->>AG: Return 401 Unauthorized
        AG-->>FE: Return 401 Unauthorized
        FE-->>User: Display error message
    else Valid Credentials
        Auth->>Auth: Generate JWT token
        Auth->>Redis: Store session info
        Redis-->>Auth: Confirm storage
        Auth-->>AG: Return token + user info
        AG-->>FE: Return authentication data
        FE->>FE: Store token in secure storage
        FE-->>User: Redirect to dashboard
    end
```

### Authentication Token Verification

```mermaid
sequenceDiagram
    actor User
    participant FE as Frontend (Next.js)
    participant AG as API Gateway
    participant Auth as Auth Service
    participant Service as Target Service

    User->>FE: Request protected resource
    FE->>AG: Request with Authorization header
    AG->>Auth: Verify token validity
    
    alt Invalid/Expired Token
        Auth-->>AG: Token invalid (401)
        AG-->>FE: Return 401 Unauthorized
        FE-->>User: Redirect to login
    else Valid Token
        Auth-->>AG: Token valid + user context
        AG->>Service: Forward request with context
        Service-->>AG: Return service response
        AG-->>FE: Return response data
        FE-->>User: Display requested resource
    end
```

## Inventory Management

### Product Creation Flow

```mermaid
sequenceDiagram
    actor Admin
    participant FE as Frontend
    participant AG as API Gateway
    participant Inv as Inventory Service
    participant DB as PostgreSQL
    participant Event as Event Bus
    participant Cache as Redis Cache

    Admin->>FE: Fill product form and submit
    FE->>AG: POST /api/inventory/products
    AG->>Inv: Forward product creation request
    
    Inv->>DB: Begin transaction
    Inv->>DB: Insert product record
    Inv->>DB: Create initial inventory record
    Inv->>DB: Commit transaction
    
    alt Database Error
        DB-->>Inv: Return error
        Inv-->>AG: Return 500 error
        AG-->>FE: Return error response
        FE-->>Admin: Display error message
    else Success
        DB-->>Inv: Return created product
        Inv->>Event: Publish product.created event
        Inv->>Cache: Invalidate product cache
        Inv-->>AG: Return created product
        AG-->>FE: Return success response
        FE-->>Admin: Display success message
    end

    Note over Event: Other services listen for product.created events
```

### Stock Adjustment Process

```mermaid
sequenceDiagram
    actor Staff
    participant FE as Frontend
    participant AG as API Gateway
    participant Inv as Inventory Service
    participant DB as PostgreSQL
    participant Event as Event Bus

    Staff->>FE: Fill stock adjustment form
    FE->>AG: POST /api/inventory/movements
    AG->>Inv: Forward movement request
    
    Inv->>DB: Begin transaction
    Inv->>DB: Get current stock
    
    alt Insufficient Stock (if reduction)
        DB-->>Inv: Current stock data
        Inv-->>AG: Return 400 error
        AG-->>FE: Return error response
        FE-->>Staff: Display insufficient stock error
    else Sufficient Stock
        DB-->>Inv: Current stock data
        Inv->>DB: Update inventory record
        Inv->>DB: Create stock movement record
        Inv->>DB: Commit transaction
        DB-->>Inv: Return success
        Inv->>Event: Publish inventory.updated event
        Inv-->>AG: Return success response
        AG-->>FE: Return success data
        FE-->>Staff: Display success message
    end
```

## Point of Sale (POS) Operations

### Sales Transaction Process

```mermaid
sequenceDiagram
    actor Cashier
    participant FE as POS Module
    participant AG as API Gateway
    participant POS as POS Service
    participant Inv as Inventory Service
    participant Cust as Customer Service
    participant DB as PostgreSQL
    participant Bill as Billing Service
    participant Event as Event Bus

    Cashier->>FE: Scan/add products to cart
    Cashier->>FE: Add customer (optional)
    Cashier->>FE: Select payment method
    Cashier->>FE: Finalize transaction
    
    FE->>AG: POST /api/pos/transactions
    AG->>POS: Forward transaction request
    
    alt Has Customer ID
        POS->>Cust: Verify customer
        Cust-->>POS: Customer data
    end
    
    POS->>DB: Begin transaction
    POS->>DB: Create transaction record
    POS->>DB: Create transaction items
    
    loop For Each Product
        POS->>Inv: Update inventory (reduce stock)
        Inv->>Inv: Create stock movement
        Inv-->>POS: Stock update result
    end
    
    POS->>DB: Commit transaction
    DB-->>POS: Transaction committed
    
    POS->>Event: Publish transaction.created event
    Event->>Bill: Receive transaction event
    Bill->>Bill: Generate invoice
    
    POS-->>AG: Return transaction data
    AG-->>FE: Return success with receipt data
    FE->>FE: Generate/print receipt
    FE-->>Cashier: Display transaction complete
```

### Payment Processing Flow

```mermaid
sequenceDiagram
    actor Cashier
    participant FE as POS Module
    participant AG as API Gateway
    participant POS as POS Service
    participant Bill as Billing Service
    participant Fin as Finance Service
    participant DB as Database
    participant Event as Event Bus

    Cashier->>FE: Select invoice to pay
    FE->>AG: GET /api/pos/invoices/:id
    AG->>POS: Forward request
    POS-->>AG: Return invoice data
    AG-->>FE: Return invoice details
    
    Cashier->>FE: Enter payment details
    Cashier->>FE: Submit payment
    
    FE->>AG: PUT /api/pos/invoices/:id/payment
    AG->>POS: Forward payment request
    
    POS->>Bill: Process invoice payment
    Bill->>DB: Update invoice status
    Bill->>Event: Publish invoice.paid event
    Event->>Fin: Receive payment event
    Fin->>Fin: Record revenue
    
    Bill-->>POS: Payment processed
    POS-->>AG: Return payment confirmation
    AG-->>FE: Return success response
    FE-->>Cashier: Display payment confirmation
```

## Purchasing Process

### Purchase Order Creation

```mermaid
sequenceDiagram
    actor Manager
    participant FE as Frontend
    participant AG as API Gateway
    participant Pur as Purchasing Service
    participant Sup as Supplier Service
    participant App as Approval Service
    participant Not as Notification Service
    participant DB as Database

    Manager->>FE: Create purchase order form
    Manager->>FE: Add items to order
    Manager->>FE: Select supplier
    Manager->>FE: Submit purchase order
    
    FE->>AG: POST /api/purchasing/purchases
    AG->>Pur: Forward purchase creation
    
    Pur->>Sup: Validate supplier
    Sup-->>Pur: Supplier validated
    
    Pur->>DB: Create purchase record
    Pur->>DB: Create purchase items
    DB-->>Pur: Return created purchase
    
    Pur->>App: Create approval request
    App->>App: Initialize approval workflow
    App-->>Pur: Return approval ID
    
    Pur->>Not: Send notifications to approvers
    
    Pur-->>AG: Return purchase order data
    AG-->>FE: Return success response
    FE-->>Manager: Display success message
```

### Purchase Order Approval

```mermaid
sequenceDiagram
    actor Approver
    participant FE as Frontend
    participant AG as API Gateway
    participant App as Approval Service
    participant Pur as Purchasing Service
    participant Not as Notification Service
    participant DB as Database
    participant Event as Event Bus

    Approver->>FE: View pending approvals
    FE->>AG: GET /api/approvals?status=pending
    AG->>App: Forward request
    App-->>AG: Return pending approvals
    AG-->>FE: Return approvals list
    FE-->>Approver: Display approvals list
    
    Approver->>FE: Select purchase order
    FE->>AG: GET /api/approvals/:id
    AG->>App: Forward request
    App-->>AG: Return approval details
    AG-->>FE: Return approval data
    FE-->>Approver: Display approval details
    
    Approver->>FE: Approve/Reject with comments
    FE->>AG: PUT /api/approvals/:id/status
    AG->>App: Forward status update
    
    App->>DB: Update approval status
    
    alt Approved
        App->>Pur: Update purchase status
        Pur->>DB: Update purchase order
        Pur->>Event: Publish purchase.approved event
    else Rejected
        App->>Pur: Update purchase status
        Pur->>DB: Update purchase as rejected
        Pur->>Event: Publish purchase.rejected event
    end
    
    App->>Not: Send notification to requestor
    
    App-->>AG: Return status update result
    AG-->>FE: Return success response
    FE-->>Approver: Display confirmation
```

### Goods Receipt Processing

```mermaid
sequenceDiagram
    actor WarehouseStaff
    participant FE as Frontend
    participant AG as API Gateway
    participant Pur as Purchasing Service
    participant Inv as Inventory Service
    participant DB as Database
    participant Event as Event Bus

    WarehouseStaff->>FE: Select purchase order
    FE->>AG: GET /api/purchasing/purchases/:id
    AG->>Pur: Forward request
    Pur-->>AG: Return purchase details
    AG-->>FE: Return purchase data
    FE-->>WarehouseStaff: Display purchase items
    
    WarehouseStaff->>FE: Enter received quantities
    WarehouseStaff->>FE: Submit goods receipt
    
    FE->>AG: POST /api/purchasing/goods-receipts
    AG->>Pur: Forward goods receipt
    
    Pur->>DB: Begin transaction
    Pur->>DB: Create goods receipt record
    
    loop For Each Received Item
        Pur->>Inv: Create stock movement (in)
        Inv->>DB: Update inventory levels
        Inv-->>Pur: Inventory updated
    end
    
    Pur->>DB: Update purchase status
    Pur->>DB: Commit transaction
    
    Pur->>Event: Publish goods-receipt.created event
    
    Pur-->>AG: Return receipt confirmation
    AG-->>FE: Return success response
    FE-->>WarehouseStaff: Display confirmation
```

## Financial Operations

### Expense Recording Process

```mermaid
sequenceDiagram
    actor FinanceStaff
    participant FE as Frontend
    participant AG as API Gateway
    participant Fin as Finance Service
    participant App as Approval Service
    participant DB as MySQL Database
    participant Event as Event Bus

    FinanceStaff->>FE: Fill expense form
    FinanceStaff->>FE: Upload receipt (optional)
    FinanceStaff->>FE: Submit expense
    
    FE->>AG: POST /api/finance/expenses
    AG->>Fin: Forward expense creation
    
    alt Requires Approval
        Fin->>App: Create approval request
        App->>DB: Store approval request
        App-->>Fin: Return approval ID
        Fin->>DB: Create expense with pending status
    else No Approval Required
        Fin->>DB: Create expense with approved status
    end
    
    Fin->>Event: Publish expense.created event
    
    Fin-->>AG: Return expense data
    AG-->>FE: Return success response
    FE-->>FinanceStaff: Display confirmation
```

### Financial Reporting Process

```mermaid
sequenceDiagram
    actor Manager
    participant FE as Frontend
    participant AG as API Gateway
    participant Fin as Finance Service
    participant DB as MySQL Database
    participant Cache as Redis Cache

    Manager->>FE: Select report type and date range
    FE->>AG: GET /api/finance/reports?type=profit-loss&start=2023-01-01&end=2023-01-31
    AG->>Fin: Forward report request
    
    Fin->>Cache: Check for cached report
    
    alt Cache Hit
        Cache-->>Fin: Return cached report
    else Cache Miss
        Fin->>DB: Query revenue data
        DB-->>Fin: Return revenue records
        Fin->>DB: Query expense data
        DB-->>Fin: Return expense records
        Fin->>Fin: Process and aggregate data
        Fin->>Cache: Store report in cache (TTL: 1 hour)
    end
    
    Fin-->>AG: Return report data
    AG-->>FE: Return report
    FE->>FE: Generate visual charts
    FE-->>Manager: Display financial report
```

## Customer Management

### Patient Registration Process (Pharmacy-Clinic)

```mermaid
sequenceDiagram
    actor ReceptionStaff
    participant FE as Frontend
    participant AG as API Gateway
    participant Cust as Customer Service
    participant DB as PostgreSQL
    participant Event as Event Bus

    ReceptionStaff->>FE: Fill patient registration form
    ReceptionStaff->>FE: Submit patient data
    
    FE->>AG: POST /api/customers
    AG->>Cust: Forward customer creation
    
    Cust->>DB: Check for existing patient
    DB-->>Cust: Return search results
    
    alt Patient Already Exists
        Cust-->>AG: Return 409 Conflict
        AG-->>FE: Return error
        FE-->>ReceptionStaff: Show duplicate warning
    else New Patient
        Cust->>DB: Create customer record
        DB-->>Cust: Return created customer
        Cust->>Event: Publish customer.created event
        Cust-->>AG: Return customer data
        AG-->>FE: Return success response
        FE-->>ReceptionStaff: Display success message
    end
```

### Medical Record Entry Process

```mermaid
sequenceDiagram
    actor Doctor
    participant FE as Frontend
    participant AG as API Gateway
    participant Cust as Customer Service
    participant Med as Medical Record Service
    participant DB as PostgreSQL
    participant Event as Event Bus

    Doctor->>FE: Select patient
    FE->>AG: GET /api/customers/:id
    AG->>Cust: Forward request
    Cust-->>AG: Return patient data
    AG-->>FE: Return patient details
    FE-->>Doctor: Display patient information
    
    Doctor->>FE: Fill medical record form
    Doctor->>FE: Submit medical record
    
    FE->>AG: POST /api/customers/:id/medical-records
    AG->>Med: Forward medical record creation
    
    Med->>DB: Create medical record
    DB-->>Med: Return created record
    
    Med->>Event: Publish medicalRecord.created event
    
    Med-->>AG: Return record data
    AG-->>FE: Return success response
    FE-->>Doctor: Display confirmation
```

## Notification Flows

### System Notification Process

```mermaid
sequenceDiagram
    participant Src as Source Service
    participant Event as Event Bus
    participant Not as Notification Service
    participant DB as Redis
    participant Email as Email Service
    participant SMS as SMS Gateway
    participant Push as Push Notification Service
    participant FE as Frontend Client

    Src->>Event: Publish domain event
    Event->>Not: Event received
    
    Not->>Not: Determine notification type
    
    alt Email Notification
        Not->>Email: Send email
        Email-->>Not: Delivery status
    else SMS Notification
        Not->>SMS: Send SMS
        SMS-->>Not: Delivery status
    else Push Notification
        Not->>Push: Send push notification
        Push-->>Not: Delivery status
    end
    
    Not->>DB: Store notification
    Not->>FE: Send real-time notification (WebSocket)
    
    FE->>FE: Display notification to user
```

### Expiry Alert Process

```mermaid
sequenceDiagram
    participant Scheduler as Scheduled Job
    participant Inv as Inventory Service
    participant DB as PostgreSQL
    participant Not as Notification Service
    participant Email as Email Service
    participant FE as Frontend Client

    Scheduler->>Inv: Trigger daily expiry check
    Inv->>DB: Query near-expiry products
    DB-->>Inv: Return expiring products
    
    alt Products Expiring
        Inv->>Not: Send expiry alert
        Not->>Email: Send email to managers
        Email-->>Not: Email sent
        Not->>FE: Send real-time alert
        FE->>FE: Display expiry warning
    end
```

## Integration Scenarios

### External API Integration Flow

```mermaid
sequenceDiagram
    participant Client as Client Application
    participant AG as API Gateway
    participant Int as Integration Service
    participant Ext as External API
    participant Cache as Redis Cache
    participant DB as Database

    Client->>AG: Request data requiring external info
    AG->>Int: Forward integration request
    
    Int->>Cache: Check for cached data
    
    alt Cache Hit
        Cache-->>Int: Return cached data
    else Cache Miss
        Int->>Int: Prepare API request
        Int->>Ext: Make external API call
        
        alt API Success
            Ext-->>Int: Return API response
            Int->>Int: Transform/normalize data
            Int->>Cache: Store in cache (with TTL)
            Int->>DB: Log successful integration
        else API Failure
            Ext-->>Int: Return error
            Int->>DB: Log integration error
            Int->>Int: Use fallback data
        end
    end
    
    Int-->>AG: Return integrated data
    AG-->>Client: Return response
```

## Error Handling Scenarios

### API Failure Recovery Process

```mermaid
sequenceDiagram
    participant Client as Client Application
    participant FE as Frontend
    participant AG as API Gateway
    participant Svc as Microservice
    participant DB as Database
    participant Fallback as Fallback Service
    participant Mock as Mock Data
    
    Client->>FE: Request resource
    FE->>AG: API request
    AG->>Svc: Forward to service
    
    alt Service Available
        Svc->>DB: Query data
        DB-->>Svc: Return data
        Svc-->>AG: Return response
    else Service Timeout/Error
        Svc--xAG: Request timeout
        AG->>AG: Apply retry policy
        AG->>Svc: Retry request
        
        alt Retry Success
            Svc->>DB: Query data
            DB-->>Svc: Return data
            Svc-->>AG: Return response
        else Retry Failed
            AG->>Fallback: Request fallback
            Fallback->>Mock: Get mock data
            Mock-->>Fallback: Return mock data
            Fallback-->>AG: Return fallback data with status
        end
    end
    
    AG-->>FE: Return final response
    FE->>FE: Handle response appropriately
    FE->>FE: Show fallback UI if needed
    FE-->>Client: Display data/error state
```

### Database Failover Process

```mermaid
sequenceDiagram
    participant Svc as Microservice
    participant Primary as Primary DB
    participant Replica as DB Replica
    participant Monitor as DB Monitor
    participant Alert as Alert System
    
    Svc->>Primary: Attempt to query data
    Primary--xSvc: Connection failed
    
    Svc->>Monitor: Report DB connection failure
    Monitor->>Monitor: Check primary DB status
    Monitor->>Monitor: Trigger failover protocol
    
    Monitor->>Replica: Promote replica to primary
    Replica-->>Monitor: Promotion complete
    
    Monitor->>Svc: Update connection information
    Monitor->>Alert: Send alert to admins
    
    Svc->>Replica: Retry query on new primary
    Replica-->>Svc: Return data
    
    Note over Monitor,Alert: Automated recovery complete
```

These sequence diagrams illustrate the key business processes in the FARMANESIA-EVO system, showing how components interact to complete various user flows and system operations.
