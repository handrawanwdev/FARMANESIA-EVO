# POS Module Documentation

## 📊 Point of Sale System

Comprehensive documentation for the FARMANESIA-EVO Point of Sale (POS) module.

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
The POS module is the core transaction processing system that integrates with Inventory, Finance, and Tax modules for real-time business operations.

### Key Components
- **Frontend**: React-based cashier interface with real-time cart management
- **Backend**: Next.js API routes with Sequelize ORM
- **Integration**: Automatic finance journal entries and inventory updates
- **Payment Processing**: Multi-method payment support (Cash, Card, QRIS, E-Wallet)

### Technology Stack
```
Frontend:
├── Next.js 13+ (React Framework)
├── TypeScript (Type Safety)
├── Tailwind CSS (Styling)
├── Shadcn/UI (Component Library)
└── React Icons (Icon System)

Backend:
├── Next.js API Routes
├── Sequelize ORM
├── PostgreSQL Database
├── NextAuth.js (Authentication)
└── Winston Logger

Integration:
├── pos-finance-integration.ts (Auto Journal Entries)
├── Real-time Inventory Updates
├── Tax Calculation (PPN 11%)
└── Receipt Generation
```

## Product Requirements Document

### Product Vision
Create a modern, efficient POS system that streamlines pharmacy sales operations while maintaining compliance with Indonesian tax regulations and accounting standards.

### Core Features

#### 1. Transaction Management
- **Multi-product Cart**: Add/remove products with real-time calculations
- **Discount Application**: Percentage and fixed amount discounts
- **Tax Calculation**: Automatic PPN 11% calculation
- **Payment Processing**: Support for multiple payment methods
- **Receipt Generation**: Digital and printable receipts

#### 2. Product Management
- **Product Search**: Real-time search with autocomplete
- **Barcode Scanning**: Quick product identification
- **Stock Validation**: Real-time stock availability checks
- **Price Management**: Dynamic pricing with discount rules

#### 3. Payment Methods
- **Cash Payments**: Change calculation and cash drawer integration
- **Card Payments**: Credit/debit card processing
- **QRIS**: Indonesian QR code payment standard
- **E-Wallet**: Digital wallet integration (GoPay, OVO, DANA)

#### 4. Integration Features
- **Inventory Sync**: Real-time stock updates
- **Finance Integration**: Automatic journal entry creation
- **Tax Compliance**: PPN calculation and reporting
- **Multi-branch Support**: Branch-specific transactions

### User Stories

#### Cashier User Stories
```
As a cashier, I want to:
- Quickly add products to cart by scanning barcodes
- Apply discounts to individual items or entire transactions
- Process payments using multiple methods
- Generate receipts for customers
- View real-time stock availability
- Handle returns and exchanges
```

#### Manager User Stories
```
As a store manager, I want to:
- Monitor daily sales performance
- Track payment method usage
- Review transaction history
- Manage cashier permissions
- Generate sales reports
- Monitor inventory levels
```

## Business Requirements Document

### Business Objectives
1. **Operational Efficiency**: Reduce transaction processing time by 40%
2. **Accuracy**: Eliminate manual calculation errors
3. **Compliance**: Ensure Indonesian tax law compliance
4. **Integration**: Seamless data flow between modules
5. **User Experience**: Intuitive interface for all skill levels

### Functional Requirements

#### Core Transaction Processing
- Process sales transactions with multiple items
- Calculate taxes, discounts, and totals automatically
- Support various payment methods
- Generate compliant receipts
- Handle partial payments and change calculation

#### Inventory Integration
- Real-time stock level checking
- Automatic inventory deduction upon sale
- Low stock alerts during transactions
- Product information display (price, availability)

#### Financial Integration
- Automatic journal entry creation
- Revenue recognition by payment method
- Tax liability recording
- Daily sales reconciliation

#### Reporting & Analytics
- Daily sales summaries
- Payment method breakdowns
- Top-selling products
- Cashier performance metrics

### Non-Functional Requirements

#### Performance
- Transaction processing: < 3 seconds
- Product search: < 1 second response time
- Receipt generation: < 2 seconds
- System uptime: 99.9% availability

#### Security
- User authentication and authorization
- Secure payment processing
- Audit trail for all transactions
- Data encryption in transit and at rest

#### Usability
- Intuitive touch-friendly interface
- Keyboard shortcuts for power users
- Multi-language support (Indonesian/English)
- Accessibility compliance

## Entity Relationship Diagram

```mermaid
erDiagram
    TRANSACTIONS {
        string id PK
        string tenantId FK
        string cashierId FK
        datetime transactionDate
        decimal subtotal
        decimal taxAmount
        decimal discountAmount
        decimal totalAmount
        string paymentMethod
        string status
        text notes
        datetime createdAt
        datetime updatedAt
    }
    
    TRANSACTION_ITEMS {
        string id PK
        string transactionId FK
        string productId FK
        integer quantity
        decimal unitPrice
        decimal discountAmount
        decimal totalPrice
        datetime createdAt
    }
    
    PRODUCTS {
        string id PK
        string tenantId FK
        string name
        string sku
        string category
        decimal price
        integer stock
        boolean isActive
        datetime createdAt
        datetime updatedAt
    }
    
    USERS {
        string id PK
        string tenantId FK
        string name
        string email
        string role
        boolean isActive
        datetime createdAt
    }
    
    PAYMENT_METHODS {
        string id PK
        string name
        string type
        boolean isActive
        string accountCode
    }
    
    FINANCE_ENTRIES {
        string id PK
        string transactionId FK
        string accountCode
        decimal debitAmount
        decimal creditAmount
        string description
        datetime entryDate
    }

    TRANSACTIONS ||--o{ TRANSACTION_ITEMS : contains
    PRODUCTS ||--o{ TRANSACTION_ITEMS : includes
    USERS ||--o{ TRANSACTIONS : processes
    TRANSACTIONS ||--o{ FINANCE_ENTRIES : generates
    PAYMENT_METHODS ||--o{ TRANSACTIONS : uses
```

## System Flow Diagrams

### Transaction Processing Flow

```mermaid
flowchart TD
    A[Start Transaction] --> B[Scan/Search Product]
    B --> C{Product Found?}
    C -->|No| D[Show Error Message]
    D --> B
    C -->|Yes| E{Stock Available?}
    E -->|No| F[Show Stock Alert]
    F --> B
    E -->|Yes| G[Add to Cart]
    G --> H{More Products?}
    H -->|Yes| B
    H -->|No| I[Calculate Totals]
    I --> J[Apply Discounts]
    J --> K[Calculate Tax]
    K --> L[Select Payment Method]
    L --> M[Process Payment]
    M --> N{Payment Success?}
    N -->|No| O[Show Payment Error]
    O --> L
    N -->|Yes| P[Update Inventory]
    P --> Q[Create Finance Entry]
    Q --> R[Generate Receipt]
    R --> S[End Transaction]
```

### Payment Processing Flow

```mermaid
flowchart TD
    A[Select Payment Method] --> B{Payment Type}
    B -->|Cash| C[Calculate Change]
    C --> D[Process Cash Payment]
    B -->|Card| E[Process Card Payment]
    B -->|QRIS| F[Generate QR Code]
    F --> G[Wait for Payment]
    B -->|E-Wallet| H[Process E-Wallet]
    
    D --> I[Payment Complete]
    E --> J{Card Approved?}
    J -->|Yes| I
    J -->|No| K[Payment Failed]
    G --> L{Payment Received?}
    L -->|Yes| I
    L -->|No| M[Payment Timeout]
    H --> N{Wallet Approved?}
    N -->|Yes| I
    N -->|No| K
    
    I --> O[Update Transaction]
    K --> P[Retry Payment]
    M --> P
    P --> A
```

### Integration Flow

```mermaid
sequenceDiagram
    participant C as Cashier
    participant P as POS System
    participant I as Inventory
    participant F as Finance
    participant T as Tax Module
    
    C->>P: Start Transaction
    C->>P: Add Product to Cart
    P->>I: Check Stock Availability
    I-->>P: Stock Status
    P->>P: Add to Cart
    C->>P: Process Payment
    P->>T: Calculate Tax
    T-->>P: Tax Amount
    P->>P: Complete Transaction
    P->>I: Update Stock Levels
    P->>F: Create Journal Entry
    F-->>P: Entry Created
    P->>P: Generate Receipt
    P-->>C: Transaction Complete
```

## API Documentation

### Core Endpoints

#### Transaction Management

**POST /api/pos/transactions**
```typescript
// Create new transaction
Request: {
  items: Array<{
    productId: string;
    quantity: number;
    unitPrice: number;
    discountAmount?: number;
  }>;
  paymentMethod: string;
  discountAmount?: number;
  notes?: string;
}

Response: {
  success: boolean;
  data: {
    id: string;
    transactionDate: string;
    subtotal: number;
    taxAmount: number;
    discountAmount: number;
    totalAmount: number;
    paymentMethod: string;
    items: TransactionItem[];
  };
}
```

**GET /api/pos/transactions**
```typescript
// Get transaction history
Query Parameters: {
  page?: number;
  limit?: number;
  startDate?: string;
  endDate?: string;
  paymentMethod?: string;
  cashierId?: string;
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

**GET /api/pos/transactions/[id]**
```typescript
// Get transaction details
Response: {
  success: boolean;
  data: {
    id: string;
    transactionDate: string;
    cashier: User;
    items: TransactionItem[];
    subtotal: number;
    taxAmount: number;
    discountAmount: number;
    totalAmount: number;
    paymentMethod: string;
    status: string;
  };
}
```

#### Product Search

**GET /api/pos/products/search**
```typescript
// Search products for POS
Query Parameters: {
  q: string;        // Search query
  limit?: number;   // Results limit
  category?: string; // Filter by category
}

Response: {
  success: boolean;
  data: Array<{
    id: string;
    name: string;
    sku: string;
    price: number;
    stock: number;
    category: string;
    isActive: boolean;
  }>;
}
```

#### Payment Methods

**GET /api/pos/payment-methods**
```typescript
// Get available payment methods
Response: {
  success: boolean;
  data: Array<{
    id: string;
    name: string;
    type: 'cash' | 'card' | 'qris' | 'ewallet';
    isActive: boolean;
    accountCode: string;
  }>;
}
```

### Error Handling

All API endpoints follow consistent error response format:

```typescript
Error Response: {
  success: false;
  error: {
    code: string;
    message: string;
    details?: any;
  };
  timestamp: string;
}
```

Common Error Codes:
- `PRODUCT_NOT_FOUND`: Product doesn't exist
- `INSUFFICIENT_STOCK`: Not enough stock available
- `PAYMENT_FAILED`: Payment processing failed
- `INVALID_DISCOUNT`: Discount amount invalid
- `UNAUTHORIZED`: Authentication required

## Database Structure

### Core Tables

#### transactions
```sql
CREATE TABLE transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    cashier_id UUID NOT NULL,
    transaction_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    subtotal DECIMAL(15,2) NOT NULL,
    tax_amount DECIMAL(15,2) DEFAULT 0,
    discount_amount DECIMAL(15,2) DEFAULT 0,
    total_amount DECIMAL(15,2) NOT NULL,
    payment_method VARCHAR(50) NOT NULL,
    status VARCHAR(20) DEFAULT 'completed',
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (tenant_id) REFERENCES tenants(id),
    FOREIGN KEY (cashier_id) REFERENCES users(id)
);

-- Indexes for performance
CREATE INDEX idx_transactions_tenant_date ON transactions(tenant_id, transaction_date);
CREATE INDEX idx_transactions_cashier ON transactions(cashier_id);
CREATE INDEX idx_transactions_payment_method ON transactions(payment_method);
```

#### transaction_items
```sql
CREATE TABLE transaction_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    transaction_id UUID NOT NULL,
    product_id UUID NOT NULL,
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    unit_price DECIMAL(15,2) NOT NULL,
    discount_amount DECIMAL(15,2) DEFAULT 0,
    total_price DECIMAL(15,2) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (transaction_id) REFERENCES transactions(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id)
);

-- Indexes
CREATE INDEX idx_transaction_items_transaction ON transaction_items(transaction_id);
CREATE INDEX idx_transaction_items_product ON transaction_items(product_id);
```

#### payment_methods
```sql
CREATE TABLE payment_methods (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    type VARCHAR(20) NOT NULL CHECK (type IN ('cash', 'card', 'qris', 'ewallet')),
    is_active BOOLEAN DEFAULT true,
    account_code VARCHAR(10) NOT NULL, -- For finance integration
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Default payment methods
INSERT INTO payment_methods (name, type, account_code) VALUES
('Cash', 'cash', '1110'),
('Credit Card', 'card', '1120'),
('QRIS', 'qris', '1130'),
('GoPay', 'ewallet', '1140'),
('OVO', 'ewallet', '1141'),
('DANA', 'ewallet', '1142');
```

### Key Queries

#### Daily Sales Summary
```sql
SELECT 
    DATE(transaction_date) as sales_date,
    COUNT(*) as transaction_count,
    SUM(subtotal) as gross_sales,
    SUM(discount_amount) as total_discounts,
    SUM(tax_amount) as total_tax,
    SUM(total_amount) as net_sales,
    payment_method
FROM transactions 
WHERE tenant_id = ? 
    AND transaction_date >= CURRENT_DATE 
    AND transaction_date < CURRENT_DATE + INTERVAL '1 day'
    AND status = 'completed'
GROUP BY DATE(transaction_date), payment_method
ORDER BY sales_date DESC;
```

#### Top Selling Products
```sql
SELECT 
    p.name,
    p.sku,
    SUM(ti.quantity) as total_quantity,
    SUM(ti.total_price) as total_revenue,
    COUNT(DISTINCT ti.transaction_id) as transaction_count
FROM transaction_items ti
JOIN products p ON ti.product_id = p.id
JOIN transactions t ON ti.transaction_id = t.id
WHERE t.tenant_id = ?
    AND t.transaction_date >= ?
    AND t.transaction_date <= ?
    AND t.status = 'completed'
GROUP BY p.id, p.name, p.sku
ORDER BY total_quantity DESC
LIMIT 10;
```

#### Cashier Performance
```sql
SELECT 
    u.name as cashier_name,
    COUNT(t.id) as transaction_count,
    SUM(t.total_amount) as total_sales,
    AVG(t.total_amount) as average_transaction,
    DATE(t.transaction_date) as sales_date
FROM transactions t
JOIN users u ON t.cashier_id = u.id
WHERE t.tenant_id = ?
    AND t.transaction_date >= ?
    AND t.transaction_date <= ?
    AND t.status = 'completed'
GROUP BY u.id, u.name, DATE(t.transaction_date)
ORDER BY total_sales DESC;
```

## User Guide

### Getting Started

#### 1. Accessing the POS System
1. Navigate to `/pos` in your browser
2. Login with your cashier credentials
3. The POS interface will load with an empty cart

#### 2. Processing a Sale

**Step 1: Add Products**
- Use the search bar to find products
- Scan barcodes using a barcode scanner
- Click on products from the category grid
- Products will be added to the cart on the right

**Step 2: Modify Cart Items**
- Adjust quantities using +/- buttons
- Remove items by clicking the trash icon
- Apply item-level discounts if needed

**Step 3: Apply Discounts**
- Use the discount section below the cart
- Choose percentage or fixed amount
- Discount will be applied to the total

**Step 4: Process Payment**
- Click "Process Payment" button
- Select payment method (Cash, Card, QRIS, E-Wallet)
- Enter payment amount for cash transactions
- Complete payment process

**Step 5: Complete Transaction**
- Receipt will be generated automatically
- Option to print receipt
- Cart will be cleared for next transaction

### Advanced Features

#### Keyboard Shortcuts
- `F1`: Focus search bar
- `F2`: Process payment
- `F3`: Apply discount
- `Esc`: Clear current action
- `Enter`: Confirm current action

#### Barcode Scanning
1. Ensure barcode scanner is connected
2. Scan product barcode
3. Product will be automatically added to cart
4. Quantity can be adjusted after scanning

#### Multi-Payment Support
- Split payments across multiple methods
- Partial cash + card payments
- Automatic change calculation
- Payment method tracking for reporting

### Troubleshooting

#### Common Issues

**Product Not Found**
- Verify barcode is correct
- Check if product is active
- Ensure product exists in inventory

**Insufficient Stock**
- Check current stock levels
- Verify stock hasn't been reserved
- Contact inventory manager if needed

**Payment Processing Failed**
- Check internet connection
- Verify payment method is active
- Retry with different payment method

**Receipt Not Printing**
- Check printer connection
- Verify printer has paper
- Check printer driver installation

## Technical Implementation

### Frontend Architecture

#### Component Structure
```
/modules/pos/
├── components/
│   ├── ProductGrid.tsx          # Product selection grid
│   ├── ProductSearch.tsx        # Search functionality
│   ├── ShoppingCart.tsx         # Cart management
│   ├── PaymentModal.tsx         # Payment processing
│   ├── ReceiptModal.tsx         # Receipt generation
│   └── TransactionHistory.tsx   # Transaction list
├── hooks/
│   ├── useCart.ts              # Cart state management
│   ├── useProducts.ts          # Product data fetching
│   └── usePayment.ts           # Payment processing
├── services/
│   ├── pos-api.ts              # API communication
│   └── receipt-service.ts      # Receipt generation
└── types/
    └── pos-types.ts            # TypeScript definitions
```

#### State Management
```typescript
// Cart state using React hooks
interface CartItem {
  id: string;
  product: Product;
  quantity: number;
  unitPrice: number;
  discountAmount: number;
  totalPrice: number;
}

interface CartState {
  items: CartItem[];
  subtotal: number;
  discountAmount: number;
  taxAmount: number;
  totalAmount: number;
}

// Custom hook for cart management
const useCart = () => {
  const [cart, setCart] = useState<CartState>(initialCart);
  
  const addItem = (product: Product, quantity: number) => {
    // Add item logic
  };
  
  const removeItem = (itemId: string) => {
    // Remove item logic
  };
  
  const updateQuantity = (itemId: string, quantity: number) => {
    // Update quantity logic
  };
  
  return { cart, addItem, removeItem, updateQuantity };
};
```

### Backend Implementation

#### API Route Structure
```typescript
// /pages/api/pos/transactions.ts
import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { posTransactionAdapter } from '@/server/sequelize/adapters/pos-transaction-adapter';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  const session = await getServerSession(req, res, authOptions);
  
  if (!session) {
    return res.status(401).json({ success: false, error: 'Unauthorized' });
  }

  switch (req.method) {
    case 'POST':
      return createTransaction(req, res, session);
    case 'GET':
      return getTransactions(req, res, session);
    default:
      return res.status(405).json({ success: false, error: 'Method not allowed' });
  }
}
```

#### Integration Services
```typescript
// pos-finance-integration.ts
export class PosFinanceIntegration {
  static async createJournalEntry(transaction: Transaction) {
    const entries = [
      // Debit: Cash/Bank Account
      {
        accountCode: this.getAccountCode(transaction.paymentMethod),
        debitAmount: transaction.totalAmount,
        creditAmount: 0,
        description: `Sales - ${transaction.id}`
      },
      // Credit: Sales Revenue
      {
        accountCode: '4110', // Sales Revenue
        debitAmount: 0,
        creditAmount: transaction.subtotal,
        description: `Sales Revenue - ${transaction.id}`
      },
      // Credit: Tax Payable (if applicable)
      {
        accountCode: '2210', // Tax Payable
        debitAmount: 0,
        creditAmount: transaction.taxAmount,
        description: `PPN - ${transaction.id}`
      }
    ];

    return await financeAdapter.createJournalEntries(entries);
  }
}
```

### Performance Optimizations

#### Caching Strategy
- Product data cached for 5 minutes
- Payment methods cached for 1 hour
- Transaction history paginated
- Real-time stock updates via WebSocket

#### Database Optimizations
- Indexed queries for fast product search
- Connection pooling for high concurrency
- Read replicas for reporting queries
- Batch operations for bulk updates

### Security Measures

#### Authentication & Authorization
- Session-based authentication
- Role-based access control
- Cashier-level permissions
- Audit logging for all transactions

#### Data Protection
- Input validation and sanitization
- SQL injection prevention
- XSS protection
- Secure payment processing

---

**Last Updated**: August 2025  
**Version**: 2.0.0  
**Module Status**: ✅ Production Ready
