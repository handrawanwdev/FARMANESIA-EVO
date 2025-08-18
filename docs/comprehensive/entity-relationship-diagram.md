# FARMANESIA-EVO Entity Relationship Diagram (ERD)

This document details the comprehensive Entity Relationship Diagram for the FARMANESIA-EVO multi-tenant pharmacy management system, showing the relationships between all entities in the database.

## System-Wide ERD

```mermaid
erDiagram
    Tenant ||--o{ User : "has many"
    Tenant ||--o{ Product : "has many"
    Tenant ||--o{ Customer : "has many"
    Tenant ||--o{ Transaction : "has many"
    Tenant ||--o{ Supplier : "has many"
    Tenant ||--o{ Purchase : "has many"
    Tenant ||--o{ StockMovement : "has many"
    Tenant ||--o{ Inventory : "has many"
    Tenant ||--o{ Branch : "has many"
    Tenant ||--o{ Settings : "has many"
    Tenant ||--o{ Category : "has many"

    User ||--o{ Transaction : "processes as cashier"
    User ||--o{ StockMovement : "creates"
    User ||--o{ Purchase : "approves"

    Product ||--o{ TransactionItem : "included in"
    Product ||--o{ PurchaseItem : "included in"
    Product ||--o{ StockMovement : "tracked in"
    Product ||--o{ Inventory : "tracked in"

    Customer ||--o{ Transaction : "makes"
    
    Transaction ||--o{ TransactionItem : "contains"
    
    Supplier ||--o{ Purchase : "provides"
    
    Purchase ||--o{ PurchaseItem : "contains"

    Tenant {
        UUID id PK
        string name
        string slug
        string logo
        text address
        string phone
        string email
        boolean active
        timestamp createdAt
        timestamp updatedAt
    }

    User {
        UUID id PK
        string username
        string password
        string name
        string role
        UUID tenantId FK
        timestamp createdAt
        timestamp updatedAt
    }

    Product {
        UUID id PK
        string name
        text description
        decimal price
        decimal costPrice
        string barcode
        string category
        int stock
        UUID tenantId FK
        timestamp createdAt
        timestamp updatedAt
    }

    Category {
        UUID id PK
        string name
        text description
        UUID tenantId FK
        timestamp createdAt
        timestamp updatedAt
    }

    Customer {
        UUID id PK
        string name
        string phone
        string email
        text address
        UUID tenantId FK
        timestamp createdAt
        timestamp updatedAt
    }

    Transaction {
        UUID id PK
        UUID customerId FK
        UUID cashierId FK
        decimal total
        string paymentMethod
        string receiptNumber
        string status
        UUID tenantId FK
        timestamp createdAt
    }

    TransactionItem {
        UUID id PK
        UUID transactionId FK
        UUID productId FK
        int quantity
        decimal price
        decimal discount
    }

    Supplier {
        UUID id PK
        string name
        string contact
        string email
        text address
        string phone
        UUID tenantId FK
        timestamp createdAt
        timestamp updatedAt
    }

    Purchase {
        UUID id PK
        UUID supplierId FK
        string status
        decimal total
        UUID approvedById FK
        string purchaseNumber
        UUID tenantId FK
        timestamp createdAt
        timestamp updatedAt
    }

    PurchaseItem {
        UUID id PK
        UUID purchaseId FK
        UUID productId FK
        int quantity
        decimal price
    }

    StockMovement {
        UUID id PK
        UUID productId FK
        int quantity
        string type
        string reference
        UUID createdById FK
        UUID tenantId FK
        timestamp createdAt
        text note
    }

    Inventory {
        UUID id PK
        UUID productId FK
        string batch
        date expiryDate
        string location
        int stock
        int minStock
        UUID tenantId FK
        timestamp updatedAt
    }

    Branch {
        UUID id PK
        string name
        text address
        string phone
        boolean isActive
        UUID tenantId FK
        timestamp createdAt
        timestamp updatedAt
    }

    Settings {
        UUID id PK
        string key
        text value
        text description
        UUID tenantId FK
        timestamp updatedAt
    }
```

## Module-Specific ERDs

### Inventory Module ERD

```mermaid
erDiagram
    Product ||--o{ Inventory : "tracked in"
    Product ||--o{ StockMovement : "tracked in"
    Category ||--o{ Product : "categorizes"
    User ||--o{ StockMovement : "creates"
    Tenant ||--o{ Product : "owns"
    Tenant ||--o{ Inventory : "owns"
    Tenant ||--o{ StockMovement : "owns"
    Tenant ||--o{ Category : "owns"

    Product {
        UUID id PK
        string name
        text description
        decimal price
        decimal costPrice
        string barcode
        string category
        int stock
        UUID tenantId FK
        timestamp createdAt
        timestamp updatedAt
    }

    Inventory {
        UUID id PK
        UUID productId FK
        string batch
        date expiryDate
        string location
        int stock
        int minStock
        UUID tenantId FK
        timestamp updatedAt
    }

    StockMovement {
        UUID id PK
        UUID productId FK
        int quantity
        string type
        string reference
        UUID createdById FK
        UUID tenantId FK
        timestamp createdAt
        text note
    }

    Category {
        UUID id PK
        string name
        text description
        UUID tenantId FK
        timestamp createdAt
        timestamp updatedAt
    }
```

### POS (Point of Sale) Module ERD

```mermaid
erDiagram
    Transaction ||--o{ TransactionItem : "contains"
    Product ||--o{ TransactionItem : "included in"
    Customer ||--o{ Transaction : "makes"
    User ||--o{ Transaction : "processes as cashier"
    Tenant ||--o{ Transaction : "owns"
    Tenant ||--o{ Customer : "has"
    
    Transaction {
        UUID id PK
        UUID customerId FK
        UUID cashierId FK
        decimal total
        string paymentMethod
        string receiptNumber
        string status
        UUID tenantId FK
        timestamp createdAt
    }

    TransactionItem {
        UUID id PK
        UUID transactionId FK
        UUID productId FK
        int quantity
        decimal price
        decimal discount
    }

    Customer {
        UUID id PK
        string name
        string phone
        string email
        text address
        UUID tenantId FK
        timestamp createdAt
        timestamp updatedAt
    }
```

### Purchasing Module ERD

```mermaid
erDiagram
    Purchase ||--o{ PurchaseItem : "contains"
    Product ||--o{ PurchaseItem : "included in"
    Supplier ||--o{ Purchase : "provides"
    User ||--o{ Purchase : "approves"
    Tenant ||--o{ Purchase : "owns"
    Tenant ||--o{ Supplier : "has"

    Purchase {
        UUID id PK
        UUID supplierId FK
        string status
        decimal total
        UUID approvedById FK
        string purchaseNumber
        UUID tenantId FK
        timestamp createdAt
        timestamp updatedAt
    }

    PurchaseItem {
        UUID id PK
        UUID purchaseId FK
        UUID productId FK
        int quantity
        decimal price
    }

    Supplier {
        UUID id PK
        string name
        string contact
        string email
        text address
        string phone
        UUID tenantId FK
        timestamp createdAt
        timestamp updatedAt
    }
```

### User Management ERD

```mermaid
erDiagram
    Tenant ||--o{ User : "has many"
    Tenant ||--o{ Branch : "has many"
    
    Tenant {
        UUID id PK
        string name
        string slug
        string logo
        text address
        string phone
        string email
        boolean active
        timestamp createdAt
        timestamp updatedAt
    }

    User {
        UUID id PK
        string username
        string password
        string name
        string role
        UUID tenantId FK
        timestamp createdAt
        timestamp updatedAt
    }

    Branch {
        UUID id PK
        string name
        text address
        string phone
        boolean isActive
        UUID tenantId FK
        timestamp createdAt
        timestamp updatedAt
    }
```

## Extended Entities (Finance & Billing)

The following entities are part of the Finance and Billing modules, which use separate MySQL databases:

```mermaid
erDiagram
    Tenant ||--o{ Invoice : "has many"
    Tenant ||--o{ Expense : "has many"
    Tenant ||--o{ Revenue : "has many"
    Tenant ||--o{ BankAccount : "has many"
    Tenant ||--o{ PaymentMethod : "has many"
    
    Transaction ||--o{ Invoice : "generates"
    
    Invoice {
        UUID id PK
        UUID transactionId FK
        decimal amount
        string status
        date dueDate
        UUID tenantId FK
        timestamp createdAt
        timestamp paidAt
    }

    Expense {
        UUID id PK
        string category
        decimal amount
        date date
        text description
        UUID tenantId FK
        UUID createdById FK
        timestamp createdAt
    }

    Revenue {
        UUID id PK
        string source
        decimal amount
        date date
        text description
        UUID tenantId FK
        UUID recordedById FK
        timestamp createdAt
    }

    BankAccount {
        UUID id PK
        string name
        string accountNumber
        string bankName
        decimal balance
        UUID tenantId FK
        timestamp updatedAt
    }

    PaymentMethod {
        UUID id PK
        string name
        boolean isActive
        string type
        UUID tenantId FK
        timestamp createdAt
    }
```

## Multi-Tenant Architecture

The database architecture supports multi-tenancy through the `tenantId` foreign key that is present in nearly all entities. This ensures data isolation between different pharmacy tenants while using a shared database infrastructure.
