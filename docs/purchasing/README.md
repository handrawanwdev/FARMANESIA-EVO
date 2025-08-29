# Purchasing Module Documentation

## 🛒 Procurement Management System

Comprehensive documentation for the FARMANESIA-EVO Purchasing Management module.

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
The Purchasing module manages the complete procurement lifecycle from purchase requisitions to goods receipt, integrating with Inventory for stock updates, Finance for expense tracking, and Suppliers for vendor management.

### Key Components
- **Purchase Orders**: Complete PO lifecycle management
- **Supplier Management**: Vendor information and relationships
- **Goods Receipt**: Receiving and quality control processes
- **Three-way Matching**: PO, Receipt, and Invoice reconciliation
- **Procurement Analytics**: Purchase performance and cost analysis

### Technology Stack
```
Frontend:
├── Next.js 13+ (React Framework)
├── TypeScript (Type Safety)
├── Tailwind CSS (Red-Orange Theme)
├── Shadcn/UI (Component Library)
├── React Charts (Purchase Analytics)
└── React Icons (Icon System)

Backend:
├── Next.js API Routes
├── Sequelize ORM
├── PostgreSQL Database
├── NextAuth.js (Authentication)
├── Winston Logger
└── Redis Cache

Integration:
├── Inventory Integration (Stock Updates)
├── Finance Integration (Expense Tracking)
├── Supplier Integration (Vendor Management)
└── Approval Integration (Workflow Management)
```

## Product Requirements Document

### Product Vision
Create a comprehensive procurement management system that streamlines the entire purchase-to-pay process, ensures cost control through approval workflows, and provides complete visibility into procurement operations.

### Core Features

#### 1. Purchase Order Management
- **PO Creation**: Comprehensive purchase order creation and management
- **Approval Workflows**: Multi-level approval processes based on amount thresholds
- **PO Tracking**: Real-time status tracking and updates
- **Amendment Handling**: PO modifications and change management
- **Cancellation Process**: PO cancellation with proper documentation

#### 2. Supplier Management
- **Vendor Database**: Complete supplier information management
- **Performance Tracking**: Supplier performance metrics and ratings
- **Contract Management**: Supplier contracts and terms
- **Payment Terms**: Flexible payment term configurations
- **Communication Hub**: Supplier communication and document sharing

#### 3. Goods Receipt
- **Receipt Processing**: Digital goods receipt with quality checks
- **Partial Receipts**: Support for partial deliveries
- **Quality Control**: Built-in quality inspection workflows
- **Discrepancy Handling**: Variance management and resolution
- **Integration**: Automatic inventory updates upon receipt

#### 4. Three-way Matching
- **Automated Matching**: PO vs Receipt vs Invoice comparison
- **Variance Detection**: Automatic identification of discrepancies
- **Exception Handling**: Workflow for resolving matching issues
- **Approval Process**: Multi-level approval for variances
- **Audit Trail**: Complete matching history and documentation

#### 5. Procurement Analytics
- **Spend Analysis**: Comprehensive procurement spend analytics
- **Supplier Performance**: Vendor performance dashboards
- **Cost Trends**: Purchase cost analysis and trends
- **Compliance Metrics**: Procurement compliance monitoring
- **Forecasting**: Purchase demand forecasting and planning

### User Stories

#### Procurement Manager User Stories
```
As a procurement manager, I want to:
- Monitor all purchase orders and their status
- Analyze supplier performance and costs
- Ensure compliance with procurement policies
- Manage supplier relationships and contracts
- Generate procurement reports and analytics
- Optimize purchasing processes and costs
```

#### Purchasing Officer User Stories
```
As a purchasing officer, I want to:
- Create and manage purchase orders efficiently
- Track deliveries and receipt status
- Process goods receipts and quality checks
- Communicate with suppliers effectively
- Handle purchase order amendments and cancellations
- Ensure proper documentation and approvals
```

#### Warehouse Staff User Stories
```
As warehouse staff, I want to:
- Receive goods against purchase orders
- Record receipt quantities and quality status
- Report discrepancies and damages
- Update inventory levels automatically
- Generate receipt documentation
- Coordinate with purchasing team on issues
```

## Business Requirements Document

### Business Objectives
1. **Cost Control**: Reduce procurement costs by 15% through better supplier management
2. **Process Efficiency**: Streamline purchase-to-pay cycle by 40%
3. **Compliance**: Ensure 100% compliance with procurement policies
4. **Supplier Performance**: Improve supplier performance through better tracking
5. **Inventory Optimization**: Maintain optimal inventory levels through better planning

### Functional Requirements

#### Core Procurement Operations
- Complete purchase order lifecycle management
- Multi-level approval workflows with configurable thresholds
- Comprehensive supplier information and performance tracking
- Integrated goods receipt and quality control processes
- Automated three-way matching with exception handling

#### Integration Requirements
- Real-time inventory updates upon goods receipt
- Automatic expense recognition in finance module
- Supplier invoice matching and processing
- Tax calculation and compliance integration

#### Reporting and Analytics
- Real-time procurement dashboards and KPIs
- Supplier performance scorecards and ratings
- Spend analysis and cost optimization reports
- Compliance monitoring and audit reports

### Non-Functional Requirements

#### Performance
- PO creation: < 2 seconds
- Goods receipt processing: < 3 seconds per item
- Three-way matching: < 5 seconds per transaction
- Report generation: < 10 seconds for standard reports

#### Scalability
- Support for 10,000+ purchase orders per month
- Handle 1,000+ suppliers in the system
- Process 50,000+ receipt transactions per month
- Multi-location procurement support

#### Security
- Role-based access control for procurement functions
- Approval workflow security and audit trails
- Supplier data protection and confidentiality
- Document security and version control

## Entity Relationship Diagram

```mermaid
erDiagram
    PURCHASE_ORDERS {
        string id PK
        string tenantId FK
        string poNumber
        string supplierId FK
        string requestedBy FK
        string approvedBy FK
        date orderDate
        date expectedDate
        decimal subtotal
        decimal taxAmount
        decimal totalAmount
        string status
        string paymentTerms
        text notes
        datetime createdAt
        datetime updatedAt
    }
    
    PURCHASE_ORDER_ITEMS {
        string id PK
        string purchaseOrderId FK
        string productId FK
        string description
        integer quantityOrdered
        integer quantityReceived
        integer quantityInvoiced
        decimal unitPrice
        decimal totalPrice
        text specifications
        datetime createdAt
    }
    
    SUPPLIERS {
        string id PK
        string tenantId FK
        string name
        string code
        string contactPerson
        string email
        string phone
        text address
        string paymentTerms
        decimal creditLimit
        string taxId
        boolean isActive
        datetime createdAt
        datetime updatedAt
    }
    
    GOODS_RECEIPTS {
        string id PK
        string tenantId FK
        string receiptNumber
        string purchaseOrderId FK
        string receivedBy FK
        date receiptDate
        string status
        text notes
        boolean qualityPassed
        datetime createdAt
        datetime updatedAt
    }
    
    GOODS_RECEIPT_ITEMS {
        string id PK
        string goodsReceiptId FK
        string purchaseOrderItemId FK
        string productId FK
        integer quantityReceived
        integer quantityAccepted
        integer quantityRejected
        string batchNumber
        date expiryDate
        text qualityNotes
        datetime createdAt
    }
    
    SUPPLIER_PERFORMANCE {
        string id PK
        string tenantId FK
        string supplierId FK
        string period
        decimal onTimeDeliveryRate
        decimal qualityScore
        decimal priceCompetitiveness
        decimal overallRating
        integer totalOrders
        integer onTimeDeliveries
        text notes
        datetime calculatedAt
    }
    
    THREE_WAY_MATCHING {
        string id PK
        string tenantId FK
        string purchaseOrderId FK
        string goodsReceiptId FK
        string invoiceId FK
        string status
        decimal poAmount
        decimal receiptAmount
        decimal invoiceAmount
        decimal variance
        boolean isMatched
        text discrepancyNotes
        string resolvedBy FK
        datetime matchedAt
        datetime resolvedAt
    }

    PURCHASE_ORDERS ||--o{ PURCHASE_ORDER_ITEMS : contains
    SUPPLIERS ||--o{ PURCHASE_ORDERS : supplies
    PURCHASE_ORDERS ||--o{ GOODS_RECEIPTS : receives
    GOODS_RECEIPTS ||--o{ GOODS_RECEIPT_ITEMS : contains
    PURCHASE_ORDER_ITEMS ||--o{ GOODS_RECEIPT_ITEMS : matches
    SUPPLIERS ||--o{ SUPPLIER_PERFORMANCE : tracks
    PURCHASE_ORDERS ||--o{ THREE_WAY_MATCHING : validates
    GOODS_RECEIPTS ||--o{ THREE_WAY_MATCHING : validates
```

## System Flow Diagrams

### Purchase Order Flow

```mermaid
flowchart TD
    A[Purchase Requisition] --> B[Create Purchase Order]
    B --> C[Select Supplier]
    C --> D[Add Items & Specifications]
    D --> E[Calculate Totals]
    E --> F{Approval Required?}
    F -->|Yes| G[Submit for Approval]
    F -->|No| H[Send to Supplier]
    G --> I{Approved?}
    I -->|No| J[Return for Revision]
    I -->|Yes| H
    J --> D
    H --> K[Track PO Status]
    K --> L[Await Delivery]
    L --> M[Goods Receipt Process]
```

### Goods Receipt Flow

```mermaid
flowchart TD
    A[Goods Delivered] --> B[Scan/Enter PO Number]
    B --> C[Verify Items Against PO]
    C --> D[Physical Inspection]
    D --> E{Quality Check Pass?}
    E -->|No| F[Record Rejection]
    E -->|Yes| G[Record Acceptance]
    F --> H[Notify Supplier]
    G --> I[Update Inventory]
    H --> J[Create Return Process]
    I --> K[Generate Receipt Document]
    K --> L[Update PO Status]
    L --> M[Trigger Invoice Matching]
```

### Three-way Matching Flow

```mermaid
sequenceDiagram
    participant S as System
    participant P as Purchase Order
    participant R as Goods Receipt
    participant I as Invoice
    participant F as Finance
    
    S->>P: Get PO Details
    S->>R: Get Receipt Details
    S->>I: Get Invoice Details
    
    S->>S: Compare Quantities
    S->>S: Compare Prices
    S->>S: Compare Terms
    
    alt Perfect Match
        S->>F: Approve Payment
        S->>S: Mark as Matched
    else Variance Within Tolerance
        S->>F: Approve with Notes
        S->>S: Mark as Matched
    else Variance Exceeds Tolerance
        S->>S: Flag for Review
        S->>S: Notify Approver
        S->>S: Hold Payment
    end
```

## API Documentation

### Core Endpoints

#### Purchase Order Management

**POST /api/purchasing/orders**
```typescript
// Create new purchase order
Request: {
  supplierId: string;
  orderDate: string;
  expectedDate: string;
  paymentTerms: string;
  items: Array<{
    productId: string;
    description: string;
    quantity: number;
    unitPrice: number;
    specifications?: string;
  }>;
  notes?: string;
}

Response: {
  success: boolean;
  data: {
    id: string;
    poNumber: string;
    subtotal: number;
    taxAmount: number;
    totalAmount: number;
    status: string;
  };
}
```

**GET /api/purchasing/orders**
```typescript
// Get purchase orders
Query Parameters: {
  page?: number;
  limit?: number;
  status?: string;
  supplierId?: string;
  startDate?: string;
  endDate?: string;
  search?: string;
}

Response: {
  success: boolean;
  data: PurchaseOrder[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}
```

**PUT /api/purchasing/orders/[id]/approve**
```typescript
// Approve purchase order
Request: {
  approved: boolean;
  notes?: string;
}

Response: {
  success: boolean;
  data: {
    status: string;
    approvedBy: string;
    approvedAt: string;
  };
}
```

#### Goods Receipt

**POST /api/purchasing/receipts**
```typescript
// Create goods receipt
Request: {
  purchaseOrderId: string;
  receiptDate: string;
  items: Array<{
    purchaseOrderItemId: string;
    quantityReceived: number;
    quantityAccepted: number;
    quantityRejected: number;
    batchNumber?: string;
    expiryDate?: string;
    qualityNotes?: string;
  }>;
  notes?: string;
}

Response: {
  success: boolean;
  data: {
    id: string;
    receiptNumber: string;
    status: string;
    qualityPassed: boolean;
  };
}
```

**GET /api/purchasing/receipts/[id]**
```typescript
// Get receipt details
Response: {
  success: boolean;
  data: {
    id: string;
    receiptNumber: string;
    purchaseOrder: PurchaseOrder;
    items: GoodsReceiptItem[];
    receiptDate: string;
    status: string;
    qualityPassed: boolean;
    notes: string;
  };
}
```

#### Supplier Management

**POST /api/purchasing/suppliers**
```typescript
// Create new supplier
Request: {
  name: string;
  code: string;
  contactPerson: string;
  email: string;
  phone: string;
  address: string;
  paymentTerms: string;
  creditLimit?: number;
  taxId?: string;
}

Response: {
  success: boolean;
  data: {
    id: string;
    name: string;
    code: string;
    isActive: boolean;
  };
}
```

**GET /api/purchasing/suppliers/performance**
```typescript
// Get supplier performance metrics
Query Parameters: {
  supplierId?: string;
  period?: string;
}

Response: {
  success: boolean;
  data: Array<{
    supplierId: string;
    supplierName: string;
    period: string;
    onTimeDeliveryRate: number;
    qualityScore: number;
    priceCompetitiveness: number;
    overallRating: number;
    totalOrders: number;
  }>;
}
```

#### Three-way Matching

**POST /api/purchasing/matching/process**
```typescript
// Process three-way matching
Request: {
  purchaseOrderId: string;
  goodsReceiptId: string;
  invoiceId: string;
  tolerancePercentage?: number;
}

Response: {
  success: boolean;
  data: {
    id: string;
    status: 'matched' | 'variance' | 'mismatch';
    poAmount: number;
    receiptAmount: number;
    invoiceAmount: number;
    variance: number;
    isMatched: boolean;
    discrepancyNotes?: string;
  };
}
```

**GET /api/purchasing/matching/pending**
```typescript
// Get pending matching items
Response: {
  success: boolean;
  data: Array<{
    id: string;
    purchaseOrderNumber: string;
    supplierName: string;
    totalAmount: number;
    daysOverdue: number;
    status: string;
  }>;
}
```

## Database Structure

### Core Tables

#### purchase_orders
```sql
CREATE TABLE purchase_orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    po_number VARCHAR(50) UNIQUE NOT NULL,
    supplier_id UUID NOT NULL,
    requested_by UUID NOT NULL,
    approved_by UUID,
    order_date DATE NOT NULL,
    expected_date DATE,
    subtotal DECIMAL(15,2) NOT NULL,
    tax_amount DECIMAL(15,2) DEFAULT 0,
    total_amount DECIMAL(15,2) NOT NULL,
    status VARCHAR(20) DEFAULT 'draft',
    payment_terms VARCHAR(100),
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (tenant_id) REFERENCES tenants(id),
    FOREIGN KEY (supplier_id) REFERENCES suppliers(id),
    FOREIGN KEY (requested_by) REFERENCES users(id),
    FOREIGN KEY (approved_by) REFERENCES users(id)
);

-- Indexes
CREATE INDEX idx_purchase_orders_tenant_date ON purchase_orders(tenant_id, order_date);
CREATE INDEX idx_purchase_orders_supplier ON purchase_orders(supplier_id);
CREATE INDEX idx_purchase_orders_status ON purchase_orders(status);
CREATE INDEX idx_purchase_orders_po_number ON purchase_orders(po_number);
```

#### goods_receipts
```sql
CREATE TABLE goods_receipts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    receipt_number VARCHAR(50) UNIQUE NOT NULL,
    purchase_order_id UUID NOT NULL,
    received_by UUID NOT NULL,
    receipt_date DATE NOT NULL,
    status VARCHAR(20) DEFAULT 'received',
    notes TEXT,
    quality_passed BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (tenant_id) REFERENCES tenants(id),
    FOREIGN KEY (purchase_order_id) REFERENCES purchase_orders(id),
    FOREIGN KEY (received_by) REFERENCES users(id)
);

-- Indexes
CREATE INDEX idx_goods_receipts_tenant_date ON goods_receipts(tenant_id, receipt_date);
CREATE INDEX idx_goods_receipts_po ON goods_receipts(purchase_order_id);
CREATE INDEX idx_goods_receipts_status ON goods_receipts(status);
```

#### three_way_matching
```sql
CREATE TABLE three_way_matching (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    purchase_order_id UUID NOT NULL,
    goods_receipt_id UUID,
    invoice_id UUID,
    status VARCHAR(20) DEFAULT 'pending',
    po_amount DECIMAL(15,2) NOT NULL,
    receipt_amount DECIMAL(15,2),
    invoice_amount DECIMAL(15,2),
    variance DECIMAL(15,2) DEFAULT 0,
    is_matched BOOLEAN DEFAULT false,
    discrepancy_notes TEXT,
    resolved_by UUID,
    matched_at TIMESTAMP,
    resolved_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (tenant_id) REFERENCES tenants(id),
    FOREIGN KEY (purchase_order_id) REFERENCES purchase_orders(id),
    FOREIGN KEY (goods_receipt_id) REFERENCES goods_receipts(id),
    FOREIGN KEY (resolved_by) REFERENCES users(id)
);

-- Indexes
CREATE INDEX idx_three_way_matching_tenant ON three_way_matching(tenant_id);
CREATE INDEX idx_three_way_matching_po ON three_way_matching(purchase_order_id);
CREATE INDEX idx_three_way_matching_status ON three_way_matching(status);
```

### Key Queries

#### Purchase Order Summary
```sql
SELECT 
    DATE_TRUNC('month', order_date) as month,
    COUNT(*) as total_orders,
    SUM(total_amount) as total_value,
    AVG(total_amount) as average_order_value,
    COUNT(CASE WHEN status = 'completed' THEN 1 END) as completed_orders
FROM purchase_orders 
WHERE tenant_id = ? 
    AND order_date >= ?
    AND order_date <= ?
GROUP BY DATE_TRUNC('month', order_date)
ORDER BY month DESC;
```

#### Supplier Performance
```sql
SELECT 
    s.name as supplier_name,
    COUNT(po.id) as total_orders,
    SUM(po.total_amount) as total_spend,
    AVG(EXTRACT(DAYS FROM gr.receipt_date - po.expected_date)) as avg_delivery_delay,
    COUNT(CASE WHEN gr.receipt_date <= po.expected_date THEN 1 END) * 100.0 / COUNT(po.id) as on_time_rate,
    AVG(CASE WHEN gr.quality_passed THEN 100 ELSE 0 END) as quality_score
FROM suppliers s
LEFT JOIN purchase_orders po ON s.id = po.supplier_id
LEFT JOIN goods_receipts gr ON po.id = gr.purchase_order_id
WHERE s.tenant_id = ?
    AND po.order_date >= ?
    AND po.order_date <= ?
GROUP BY s.id, s.name
ORDER BY total_spend DESC;
```

#### Pending Matching Items
```sql
SELECT 
    po.po_number,
    s.name as supplier_name,
    po.total_amount,
    CURRENT_DATE - po.order_date as days_since_order,
    twm.status as matching_status,
    twm.variance
FROM purchase_orders po
JOIN suppliers s ON po.supplier_id = s.id
LEFT JOIN three_way_matching twm ON po.id = twm.purchase_order_id
WHERE po.tenant_id = ?
    AND po.status IN ('approved', 'partially_received')
    AND (twm.is_matched = false OR twm.is_matched IS NULL)
ORDER BY po.order_date ASC;
```

## User Guide

### Getting Started

#### 1. Accessing Purchasing Module
1. Navigate to `/purchasing` in your browser
2. Login with appropriate purchasing permissions
3. The purchasing dashboard will display key metrics

#### 2. Creating Purchase Orders

**Step 1: Basic Information**
1. Click "Create Purchase Order"
2. Select supplier from dropdown
3. Set order date and expected delivery date
4. Choose payment terms

**Step 2: Adding Items**
1. Click "Add Item"
2. Select product or enter description
3. Specify quantity and unit price
4. Add any special specifications
5. Repeat for all items

**Step 3: Review and Submit**
1. Review order totals
2. Add any notes or special instructions
3. Submit for approval if required
4. Send to supplier once approved

#### 3. Processing Goods Receipts

**Step 1: Receive Delivery**
1. Go to Goods Receipt section
2. Scan or enter PO number
3. Verify delivery against PO

**Step 2: Quality Inspection**
1. Physically inspect all items
2. Check quantities received
3. Verify product specifications
4. Note any damages or discrepancies

**Step 3: Record Receipt**
1. Enter actual quantities received
2. Record any rejections with reasons
3. Add batch numbers and expiry dates
4. Complete quality check status
5. Generate receipt document

#### 4. Supplier Management

**Adding New Suppliers**
1. Navigate to Suppliers section
2. Click "Add Supplier"
3. Enter complete supplier information
4. Set payment terms and credit limits
5. Save supplier profile

**Managing Supplier Performance**
1. Review supplier scorecards
2. Monitor delivery performance
3. Track quality metrics
4. Update supplier ratings
5. Generate performance reports

### Advanced Features

#### Approval Workflows
- Configure approval thresholds by amount
- Set up multi-level approval chains
- Automatic routing based on purchase value
- Email notifications for approvals

#### Three-way Matching
- Automatic matching of PO, receipt, and invoice
- Configurable variance tolerances
- Exception handling for mismatches
- Approval workflows for variances

#### Integration Features
- Automatic inventory updates upon receipt
- Finance integration for expense recognition
- Tax calculation and compliance
- Supplier portal integration

### Troubleshooting

#### Common Issues

**Purchase Order Not Approved**
- Check approval workflow configuration
- Verify user has approval authority
- Review purchase amount thresholds
- Contact system administrator

**Goods Receipt Issues**
- Verify PO number is correct
- Check item specifications match
- Ensure proper quality inspection
- Review receipt quantities

**Three-way Matching Problems**
- Verify all documents are complete
- Check for data entry errors
- Review variance tolerances
- Contact finance team for resolution

## Technical Implementation

### Frontend Architecture

#### Component Structure
```
/modules/purchasing/
├── components/
│   ├── PurchasingDashboard.tsx   # Main dashboard
│   ├── PurchaseOrderForm.tsx     # PO creation form
│   ├── GoodsReceiptForm.tsx      # Receipt processing
│   ├── SupplierManager.tsx       # Supplier management
│   ├── ThreeWayMatching.tsx      # Matching interface
│   └── PurchaseAnalytics.tsx     # Analytics dashboard
├── hooks/
│   ├── usePurchasing.ts          # Purchase data management
│   ├── useSuppliers.ts           # Supplier operations
│   └── useMatching.ts            # Matching operations
├── services/
│   ├── purchasing-api.ts         # API communication
│   ├── matching-service.ts       # Matching logic
│   └── supplier-service.ts       # Supplier operations
└── types/
    └── purchasing-types.ts       # TypeScript definitions
```

### Backend Implementation

#### Sequelize Adapters
```typescript
// purchasing-adapter.ts
export class PurchasingAdapter {
  static async createPurchaseOrder(orderData: PurchaseOrderInput) {
    const transaction = await sequelize.transaction();
    
    try {
      // Generate PO number
      const poNumber = await this.generatePONumber();
      
      // Create purchase order
      const purchaseOrder = await PurchaseOrder.create({
        ...orderData,
        poNumber,
        status: 'draft'
      }, { transaction });
      
      // Create PO items
      const items = await PurchaseOrderItem.bulkCreate(
        orderData.items.map(item => ({
          ...item,
          purchaseOrderId: purchaseOrder.id
        })),
        { transaction }
      );
      
      await transaction.commit();
      return { purchaseOrder, items };
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }
  
  static async processGoodsReceipt(receiptData: GoodsReceiptInput) {
    const transaction = await sequelize.transaction();
    
    try {
      // Create goods receipt
      const receipt = await GoodsReceipt.create(receiptData, { transaction });
      
      // Update inventory levels
      for (const item of receiptData.items) {
        await InventoryAdapter.updateStock(
          item.productId,
          item.quantityAccepted,
          'in',
          'goods_receipt',
          receipt.id
        );
      }
      
      // Update PO status
      await this.updatePOReceiptStatus(receiptData.purchaseOrderId, transaction);
      
      await transaction.commit();
      return receipt;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }
}
```

### Performance Optimizations

#### Caching Strategy
- Purchase orders cached for 10 minutes
- Supplier data cached for 1 hour
- Performance metrics cached for 30 minutes
- Matching results cached for 5 minutes

#### Database Optimizations
- Indexed queries for purchase order searches
- Optimized supplier performance calculations
- Efficient three-way matching algorithms
- Bulk operations for large datasets

---

**Last Updated**: August 2025  
**Version**: 2.0.0  
**Module Status**: ✅ Production Ready
