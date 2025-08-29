# Inventory Module Documentation

## 📦 Inventory Management System

Comprehensive documentation for the FARMANESIA-EVO Inventory Management module.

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
The Inventory module manages all product stock operations, integrating with POS for real-time stock updates, Finance for cost tracking, and Purchasing for procurement workflows.

### Key Components
- **Product Management**: Complete product lifecycle management
- **Stock Operations**: Real-time stock tracking and adjustments
- **Expiry Management**: Automated expiry date monitoring and alerts
- **Stocktake**: Physical inventory counting and reconciliation
- **Analytics**: Comprehensive inventory reporting and insights

### Technology Stack
```
Frontend:
├── Next.js 13+ (React Framework)
├── TypeScript (Type Safety)
├── Tailwind CSS (Styling)
├── Shadcn/UI (Component Library)
├── React Charts (Data Visualization)
└── React Icons (Icon System)

Backend:
├── Next.js API Routes
├── Sequelize ORM
├── PostgreSQL Database
├── NextAuth.js (Authentication)
├── Winston Logger
└── Redis Cache

Integration:
├── POS Integration (Real-time Stock Updates)
├── Finance Integration (Cost Tracking)
├── Purchasing Integration (PO Management)
└── Supplier Integration (Automated Ordering)
```

## Product Requirements Document

### Product Vision
Create a comprehensive inventory management system that provides real-time stock visibility, automated reorder points, expiry management, and seamless integration with all business operations.

### Core Features

#### 1. Product Management
- **Product Catalog**: Complete product information management
- **Category Management**: Hierarchical product categorization
- **Supplier Management**: Supplier information and relationships
- **Pricing Management**: Cost and selling price tracking
- **Barcode Management**: Barcode generation and scanning support

#### 2. Stock Operations
- **Real-time Tracking**: Live stock level monitoring
- **Stock Movements**: Complete audit trail of all stock changes
- **Adjustments**: Manual stock adjustments with approval workflow
- **Transfers**: Inter-branch stock transfers
- **Reservations**: Stock reservation for pending orders

#### 3. Stocktake Management
- **Physical Counting**: Digital stocktake forms and processes
- **Variance Analysis**: Automatic variance detection and reporting
- **Approval Workflow**: Multi-level approval for stock adjustments
- **Historical Tracking**: Complete stocktake history and trends

#### 4. Expiry Management
- **Expiry Tracking**: Automated expiry date monitoring
- **Alert System**: Proactive expiry notifications
- **FEFO Management**: First Expired, First Out inventory rotation
- **Disposal Tracking**: Expired product disposal management

#### 5. Analytics & Reporting
- **Stock Analytics**: Comprehensive stock analysis and insights
- **Movement Reports**: Detailed stock movement reporting
- **Valuation Reports**: Inventory valuation and cost analysis
- **Performance Metrics**: Key inventory performance indicators

### User Stories

#### Inventory Manager User Stories
```
As an inventory manager, I want to:
- Monitor real-time stock levels across all locations
- Set up automated reorder points and alerts
- Track product expiry dates and receive notifications
- Conduct efficient stocktake operations
- Generate comprehensive inventory reports
- Manage supplier relationships and purchase orders
```

#### Pharmacist User Stories
```
As a pharmacist, I want to:
- Quickly check product availability and stock levels
- Receive alerts for expired or near-expired products
- Track batch numbers and expiry dates
- Process stock adjustments when needed
- View product movement history
```

#### Store Manager User Stories
```
As a store manager, I want to:
- Monitor inventory performance metrics
- Review stocktake results and variances
- Approve stock adjustments and transfers
- Track inventory costs and valuation
- Generate reports for management review
```

## Business Requirements Document

### Business Objectives
1. **Stock Accuracy**: Maintain 99%+ inventory accuracy
2. **Cost Control**: Reduce inventory holding costs by 15%
3. **Expiry Reduction**: Minimize expired product losses by 80%
4. **Efficiency**: Reduce stocktake time by 50%
5. **Integration**: Seamless data flow with all modules

### Functional Requirements

#### Core Inventory Operations
- Real-time stock level tracking and updates
- Automated stock movement recording
- Multi-location inventory management
- Batch and expiry date tracking
- Stock reservation and allocation

#### Stocktake Operations
- Digital stocktake forms and workflows
- Barcode scanning for efficient counting
- Variance detection and analysis
- Approval workflows for adjustments
- Historical stocktake reporting

#### Expiry Management
- Automated expiry date monitoring
- Configurable alert thresholds
- FEFO inventory rotation support
- Expired product disposal tracking
- Regulatory compliance reporting

#### Integration Requirements
- Real-time POS integration for sales updates
- Finance integration for cost tracking
- Purchasing integration for procurement
- Supplier integration for automated ordering

### Non-Functional Requirements

#### Performance
- Stock level queries: < 500ms response time
- Stocktake processing: < 2 seconds per item
- Report generation: < 10 seconds for standard reports
- System availability: 99.9% uptime

#### Scalability
- Support for 100,000+ products
- Handle 10,000+ daily transactions
- Multi-branch operations (up to 50 locations)
- Concurrent user support (100+ users)

#### Security
- Role-based access control
- Audit trail for all operations
- Data encryption and backup
- Compliance with pharmaceutical regulations

## Entity Relationship Diagram

```mermaid
erDiagram
    PRODUCTS {
        string id PK
        string tenantId FK
        string name
        string sku
        string barcode
        string categoryId FK
        string supplierId FK
        decimal costPrice
        decimal sellingPrice
        integer minStock
        integer maxStock
        string unit
        boolean requiresBatch
        boolean requiresExpiry
        boolean isActive
        datetime createdAt
        datetime updatedAt
    }
    
    PRODUCT_CATEGORIES {
        string id PK
        string tenantId FK
        string name
        string description
        string parentId FK
        boolean isActive
        datetime createdAt
    }
    
    SUPPLIERS {
        string id PK
        string tenantId FK
        string name
        string contactPerson
        string email
        string phone
        text address
        boolean isActive
        datetime createdAt
    }
    
    STOCK_LEVELS {
        string id PK
        string tenantId FK
        string productId FK
        string locationId FK
        integer currentStock
        integer reservedStock
        integer availableStock
        decimal avgCost
        datetime lastUpdated
    }
    
    STOCK_MOVEMENTS {
        string id PK
        string tenantId FK
        string productId FK
        string locationId FK
        string movementType
        integer quantity
        decimal unitCost
        string referenceType
        string referenceId
        string batchNumber
        date expiryDate
        text notes
        string createdBy FK
        datetime createdAt
    }
    
    STOCKTAKES {
        string id PK
        string tenantId FK
        string locationId FK
        string name
        string status
        date scheduledDate
        date completedDate
        string createdBy FK
        string approvedBy FK
        datetime createdAt
        datetime updatedAt
    }
    
    STOCKTAKE_ITEMS {
        string id PK
        string stocktakeId FK
        string productId FK
        integer systemStock
        integer countedStock
        integer variance
        decimal unitCost
        decimal varianceValue
        string batchNumber
        date expiryDate
        text notes
        string countedBy FK
        datetime countedAt
    }
    
    PRODUCT_BATCHES {
        string id PK
        string tenantId FK
        string productId FK
        string batchNumber
        date expiryDate
        integer quantity
        decimal costPrice
        string supplierId FK
        date receivedDate
        string status
        datetime createdAt
    }

    PRODUCTS ||--o{ STOCK_LEVELS : has
    PRODUCTS ||--o{ STOCK_MOVEMENTS : tracks
    PRODUCTS ||--o{ STOCKTAKE_ITEMS : includes
    PRODUCTS ||--o{ PRODUCT_BATCHES : contains
    PRODUCT_CATEGORIES ||--o{ PRODUCTS : categorizes
    SUPPLIERS ||--o{ PRODUCTS : supplies
    STOCKTAKES ||--o{ STOCKTAKE_ITEMS : contains
    STOCK_LEVELS ||--o{ STOCK_MOVEMENTS : updates
```

## System Flow Diagrams

### Stock Movement Flow

```mermaid
flowchart TD
    A[Stock Movement Trigger] --> B{Movement Type}
    B -->|Sale| C[POS Transaction]
    B -->|Purchase| D[Goods Receipt]
    B -->|Adjustment| E[Manual Adjustment]
    B -->|Transfer| F[Stock Transfer]
    
    C --> G[Reduce Stock]
    D --> H[Increase Stock]
    E --> I{Increase/Decrease}
    F --> J[Transfer Between Locations]
    
    I -->|Increase| H
    I -->|Decrease| G
    
    G --> K[Update Stock Level]
    H --> K
    J --> L[Update Both Locations]
    
    K --> M[Record Movement]
    L --> M
    M --> N[Update Analytics]
    N --> O[Trigger Alerts]
    O --> P[End Process]
```

### Stocktake Process Flow

```mermaid
flowchart TD
    A[Create Stocktake] --> B[Select Products]
    B --> C[Generate Count Sheets]
    C --> D[Physical Counting]
    D --> E[Enter Count Data]
    E --> F[Calculate Variances]
    F --> G{Variances Found?}
    G -->|No| H[Complete Stocktake]
    G -->|Yes| I[Review Variances]
    I --> J{Approve Variances?}
    J -->|No| K[Recount Items]
    K --> E
    J -->|Yes| L[Create Adjustments]
    L --> M[Update Stock Levels]
    M --> N[Generate Reports]
    N --> H
    H --> O[Archive Stocktake]
```

### Expiry Management Flow

```mermaid
flowchart TD
    A[Daily Expiry Check] --> B[Scan All Batches]
    B --> C{Expiry Within Threshold?}
    C -->|No| D[Continue Scan]
    C -->|Yes| E[Generate Alert]
    E --> F[Notify Relevant Users]
    F --> G[Create Action Item]
    G --> H{Action Taken?}
    H -->|Dispose| I[Record Disposal]
    H -->|Transfer| J[Transfer to Outlet]
    H -->|Discount| K[Apply Discount]
    I --> L[Update Stock]
    J --> L
    K --> L
    L --> M[Update Records]
    D --> N{More Batches?}
    N -->|Yes| B
    N -->|No| O[End Process]
    M --> O
```

## API Documentation

### Core Endpoints

#### Product Management

**GET /api/inventory/products**
```typescript
// Get products with filtering and pagination
Query Parameters: {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  supplier?: string;
  lowStock?: boolean;
  expired?: boolean;
}

Response: {
  success: boolean;
  data: Product[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}
```

**POST /api/inventory/products**
```typescript
// Create new product
Request: {
  name: string;
  sku: string;
  barcode?: string;
  categoryId: string;
  supplierId: string;
  costPrice: number;
  sellingPrice: number;
  minStock: number;
  maxStock: number;
  unit: string;
  requiresBatch: boolean;
  requiresExpiry: boolean;
}

Response: {
  success: boolean;
  data: Product;
}
```

**PUT /api/inventory/products/[id]**
```typescript
// Update product
Request: Partial<Product>

Response: {
  success: boolean;
  data: Product;
}
```

#### Stock Management

**GET /api/inventory/stock-levels**
```typescript
// Get current stock levels
Query Parameters: {
  productId?: string;
  locationId?: string;
  lowStock?: boolean;
}

Response: {
  success: boolean;
  data: Array<{
    productId: string;
    productName: string;
    currentStock: number;
    reservedStock: number;
    availableStock: number;
    minStock: number;
    maxStock: number;
    status: 'normal' | 'low' | 'out';
  }>;
}
```

**POST /api/inventory/movements**
```typescript
// Record stock movement
Request: {
  productId: string;
  locationId: string;
  movementType: 'in' | 'out' | 'adjustment' | 'transfer';
  quantity: number;
  unitCost?: number;
  referenceType?: string;
  referenceId?: string;
  batchNumber?: string;
  expiryDate?: string;
  notes?: string;
}

Response: {
  success: boolean;
  data: {
    movementId: string;
    newStockLevel: number;
  };
}
```

#### Stocktake Operations

**POST /api/inventory/stocktake**
```typescript
// Create new stocktake
Request: {
  name: string;
  locationId: string;
  scheduledDate: string;
  productIds?: string[];
}

Response: {
  success: boolean;
  data: {
    id: string;
    name: string;
    status: string;
    itemCount: number;
  };
}
```

**PUT /api/inventory/stocktake/[id]/count**
```typescript
// Submit count for stocktake item
Request: {
  itemId: string;
  countedStock: number;
  batchNumber?: string;
  expiryDate?: string;
  notes?: string;
}

Response: {
  success: boolean;
  data: {
    variance: number;
    varianceValue: number;
  };
}
```

**POST /api/inventory/stocktake/[id]/complete**
```typescript
// Complete stocktake and apply adjustments
Response: {
  success: boolean;
  data: {
    adjustmentsCreated: number;
    totalVarianceValue: number;
  };
}
```

#### Analytics & Reports

**GET /api/inventory/analytics/dashboard**
```typescript
// Get inventory dashboard data
Response: {
  success: boolean;
  data: {
    totalProducts: number;
    totalValue: number;
    lowStockItems: number;
    expiredItems: number;
    expiringItems: number;
    topMovingProducts: Product[];
    stockByCategory: CategoryStock[];
    monthlyMovements: MovementData[];
  };
}
```

**GET /api/inventory/analytics/abc-analysis**
```typescript
// Get ABC analysis data
Query Parameters: {
  period?: string; // 'month' | 'quarter' | 'year'
}

Response: {
  success: boolean;
  data: {
    classA: Product[]; // 80% of value
    classB: Product[]; // 15% of value
    classC: Product[]; // 5% of value
    analysis: {
      totalValue: number;
      classAValue: number;
      classBValue: number;
      classCValue: number;
    };
  };
}
```

## Database Structure

### Core Tables

#### products
```sql
CREATE TABLE products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    name VARCHAR(255) NOT NULL,
    sku VARCHAR(100) UNIQUE NOT NULL,
    barcode VARCHAR(100),
    category_id UUID,
    supplier_id UUID,
    cost_price DECIMAL(15,2) NOT NULL,
    selling_price DECIMAL(15,2) NOT NULL,
    min_stock INTEGER DEFAULT 0,
    max_stock INTEGER DEFAULT 0,
    unit VARCHAR(50) NOT NULL,
    requires_batch BOOLEAN DEFAULT false,
    requires_expiry BOOLEAN DEFAULT false,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (tenant_id) REFERENCES tenants(id),
    FOREIGN KEY (category_id) REFERENCES product_categories(id),
    FOREIGN KEY (supplier_id) REFERENCES suppliers(id)
);

-- Indexes
CREATE INDEX idx_products_tenant_active ON products(tenant_id, is_active);
CREATE INDEX idx_products_sku ON products(sku);
CREATE INDEX idx_products_barcode ON products(barcode);
CREATE INDEX idx_products_category ON products(category_id);
CREATE UNIQUE INDEX idx_products_tenant_sku ON products(tenant_id, sku);
```

#### stock_levels
```sql
CREATE TABLE stock_levels (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    product_id UUID NOT NULL,
    location_id UUID NOT NULL,
    current_stock INTEGER NOT NULL DEFAULT 0,
    reserved_stock INTEGER NOT NULL DEFAULT 0,
    available_stock INTEGER GENERATED ALWAYS AS (current_stock - reserved_stock) STORED,
    avg_cost DECIMAL(15,4) DEFAULT 0,
    last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (tenant_id) REFERENCES tenants(id),
    FOREIGN KEY (product_id) REFERENCES products(id),
    FOREIGN KEY (location_id) REFERENCES locations(id),
    
    UNIQUE(product_id, location_id)
);

-- Indexes
CREATE INDEX idx_stock_levels_tenant ON stock_levels(tenant_id);
CREATE INDEX idx_stock_levels_product ON stock_levels(product_id);
CREATE INDEX idx_stock_levels_location ON stock_levels(location_id);
CREATE INDEX idx_stock_levels_low_stock ON stock_levels(tenant_id) 
    WHERE available_stock <= (SELECT min_stock FROM products WHERE products.id = product_id);
```

#### stock_movements
```sql
CREATE TABLE stock_movements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    product_id UUID NOT NULL,
    location_id UUID NOT NULL,
    movement_type VARCHAR(20) NOT NULL CHECK (movement_type IN ('in', 'out', 'adjustment', 'transfer')),
    quantity INTEGER NOT NULL,
    unit_cost DECIMAL(15,4),
    reference_type VARCHAR(50),
    reference_id UUID,
    batch_number VARCHAR(100),
    expiry_date DATE,
    notes TEXT,
    created_by UUID NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (tenant_id) REFERENCES tenants(id),
    FOREIGN KEY (product_id) REFERENCES products(id),
    FOREIGN KEY (location_id) REFERENCES locations(id),
    FOREIGN KEY (created_by) REFERENCES users(id)
);

-- Indexes
CREATE INDEX idx_stock_movements_tenant_date ON stock_movements(tenant_id, created_at);
CREATE INDEX idx_stock_movements_product ON stock_movements(product_id);
CREATE INDEX idx_stock_movements_reference ON stock_movements(reference_type, reference_id);
CREATE INDEX idx_stock_movements_batch ON stock_movements(batch_number);
```

### Key Queries

#### Current Stock Levels
```sql
SELECT 
    p.name,
    p.sku,
    sl.current_stock,
    sl.reserved_stock,
    sl.available_stock,
    p.min_stock,
    p.max_stock,
    CASE 
        WHEN sl.available_stock <= 0 THEN 'out'
        WHEN sl.available_stock <= p.min_stock THEN 'low'
        ELSE 'normal'
    END as stock_status
FROM products p
LEFT JOIN stock_levels sl ON p.id = sl.product_id
WHERE p.tenant_id = ? 
    AND p.is_active = true
    AND sl.location_id = ?
ORDER BY p.name;
```

#### Stock Movement History
```sql
SELECT 
    sm.created_at,
    p.name as product_name,
    sm.movement_type,
    sm.quantity,
    sm.unit_cost,
    sm.reference_type,
    sm.batch_number,
    sm.expiry_date,
    u.name as created_by_name
FROM stock_movements sm
JOIN products p ON sm.product_id = p.id
JOIN users u ON sm.created_by = u.id
WHERE sm.tenant_id = ?
    AND sm.created_at >= ?
    AND sm.created_at <= ?
ORDER BY sm.created_at DESC
LIMIT ? OFFSET ?;
```

#### Expiring Products
```sql
SELECT 
    p.name,
    p.sku,
    pb.batch_number,
    pb.expiry_date,
    pb.quantity,
    EXTRACT(DAYS FROM pb.expiry_date - CURRENT_DATE) as days_to_expiry
FROM product_batches pb
JOIN products p ON pb.product_id = p.id
WHERE pb.tenant_id = ?
    AND pb.expiry_date <= CURRENT_DATE + INTERVAL '30 days'
    AND pb.quantity > 0
    AND pb.status = 'active'
ORDER BY pb.expiry_date ASC;
```

## User Guide

### Getting Started

#### 1. Accessing Inventory Module
1. Navigate to `/inventory` in your browser
2. Login with appropriate credentials
3. The inventory dashboard will display key metrics

#### 2. Product Management

**Adding New Products**
1. Go to Products tab
2. Click "Add Product" button
3. Fill in required information:
   - Product name and SKU
   - Category and supplier
   - Cost and selling prices
   - Stock thresholds
   - Batch/expiry requirements
4. Save the product

**Managing Product Categories**
1. Access Categories section
2. Create hierarchical category structure
3. Assign products to appropriate categories
4. Use categories for reporting and analysis

#### 3. Stock Operations

**Checking Stock Levels**
1. Use the main inventory dashboard
2. View real-time stock levels
3. Filter by location, category, or status
4. Identify low stock and out-of-stock items

**Recording Stock Adjustments**
1. Go to Adjustments section
2. Select products to adjust
3. Enter adjustment quantities and reasons
4. Submit for approval (if required)
5. Adjustments update stock levels automatically

#### 4. Stocktake Process

**Creating a Stocktake**
1. Navigate to Stocktake section
2. Click "New Stocktake"
3. Select location and products
4. Set scheduled date
5. Generate count sheets

**Conducting Physical Count**
1. Print or use digital count sheets
2. Physically count all items
3. Record actual quantities
4. Note any discrepancies

**Processing Results**
1. Enter counted quantities in system
2. Review variance report
3. Investigate significant variances
4. Approve adjustments
5. Update stock levels

#### 5. Expiry Management

**Monitoring Expiry Dates**
1. Check Expiry tab regularly
2. Review expiring items list
3. Set up automated alerts
4. Plan disposal or discount strategies

**Managing Expired Products**
1. Identify expired items
2. Remove from active stock
3. Record disposal or return
4. Update inventory records

### Advanced Features

#### ABC Analysis
- Classify products by value contribution
- Focus management attention on high-value items
- Optimize ordering and stocking strategies

#### Batch Tracking
- Track products by batch numbers
- Monitor expiry dates by batch
- Enable product recalls if needed
- Ensure FEFO rotation

#### Multi-Location Management
- Manage inventory across multiple locations
- Transfer stock between locations
- Location-specific reporting
- Centralized visibility

### Troubleshooting

#### Common Issues

**Stock Discrepancies**
- Verify all movements are recorded
- Check for timing differences
- Review recent transactions
- Conduct spot counts

**System Performance**
- Check internet connection
- Clear browser cache
- Contact system administrator
- Review system logs

**Data Accuracy**
- Verify product information
- Check unit of measure consistency
- Review calculation formulas
- Validate input data

## Technical Implementation

### Frontend Architecture

#### Component Structure
```
/modules/inventory/
├── components/
│   ├── ProductGrid.tsx          # Product listing and search
│   ├── StockLevelCard.tsx       # Stock level display
│   ├── StocktakeForm.tsx        # Stocktake creation and management
│   ├── ExpiryAlert.tsx          # Expiry notifications
│   ├── MovementHistory.tsx      # Stock movement tracking
│   └── AnalyticsDashboard.tsx   # Inventory analytics
├── hooks/
│   ├── useInventory.ts          # Inventory data management
│   ├── useStocktake.ts          # Stocktake operations
│   └── useExpiry.ts             # Expiry management
├── services/
│   ├── inventory-api.ts         # API communication
│   └── stock-calculator.ts      # Stock calculations
└── types/
    └── inventory-types.ts       # TypeScript definitions
```

#### State Management
```typescript
// Inventory state management
interface InventoryState {
  products: Product[];
  stockLevels: StockLevel[];
  movements: StockMovement[];
  stocktakes: Stocktake[];
  loading: boolean;
  error: string | null;
}

// Custom hook for inventory operations
const useInventory = () => {
  const [state, setState] = useState<InventoryState>(initialState);
  
  const updateStock = async (productId: string, quantity: number) => {
    // Stock update logic
  };
  
  const createMovement = async (movement: StockMovement) => {
    // Movement creation logic
  };
  
  return { state, updateStock, createMovement };
};
```

### Backend Implementation

#### Sequelize Adapters
```typescript
// inventory-product-adapter.ts
export class InventoryProductAdapter {
  static async getProducts(filters: ProductFilters) {
    const whereClause = this.buildWhereClause(filters);
    
    return await Product.findAndCountAll({
      where: whereClause,
      include: [
        { model: ProductCategory, as: 'category' },
        { model: Supplier, as: 'supplier' },
        { model: StockLevel, as: 'stockLevels' }
      ],
      order: [['name', 'ASC']],
      limit: filters.limit,
      offset: filters.offset
    });
  }
  
  static async updateStock(productId: string, quantity: number, movementType: string) {
    const transaction = await sequelize.transaction();
    
    try {
      // Update stock level
      await StockLevel.increment('current_stock', {
        by: movementType === 'in' ? quantity : -quantity,
        where: { product_id: productId },
        transaction
      });
      
      // Record movement
      await StockMovement.create({
        product_id: productId,
        movement_type: movementType,
        quantity: quantity,
        created_by: userId
      }, { transaction });
      
      await transaction.commit();
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }
}
```

### Performance Optimizations

#### Caching Strategy
- Product data cached for 10 minutes
- Stock levels cached for 2 minutes
- Movement history paginated
- Analytics data cached for 1 hour

#### Database Optimizations
- Indexed queries for fast searches
- Materialized views for complex analytics
- Partitioned tables for large datasets
- Connection pooling for concurrency

### Integration Points

#### POS Integration
```typescript
// Real-time stock updates from POS
export const updateStockFromPOS = async (transactionItems: TransactionItem[]) => {
  for (const item of transactionItems) {
    await InventoryAdapter.updateStock(
      item.productId,
      item.quantity,
      'out',
      'pos_sale',
      item.transactionId
    );
  }
};
```

#### Finance Integration
```typescript
// Cost tracking integration
export const updateInventoryValuation = async (movements: StockMovement[]) => {
  for (const movement of movements) {
    await FinanceAdapter.createInventoryEntry({
      accountCode: '1300', // Inventory Asset
      amount: movement.quantity * movement.unitCost,
      reference: movement.id
    });
  }
};
```

---

**Last Updated**: August 2025  
**Version**: 2.0.0  
**Module Status**: ✅ Production Ready
