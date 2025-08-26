# Inventory Module Architecture

## Overview
The Inventory Module in FARMANESIA-EVO provides a comprehensive solution for inventory management, including product tracking, low stock alerts, expiry management, and integration with the purchasing system. This document outlines the architecture, components, data flow, and integration points of the inventory module.

## UI/UX Design Principles

### Color Scheme & Styling
- **Primary Colors**: Red-orange gradient (`from-red-600 to-orange-500`)
- **Container Style**: Card containers with `border-red-100`, white backgrounds and `shadow-sm`
- **Navigation**: Horizontal tabs with active item highlighted using red-orange gradient
- **Status Indicators**: 
  - Critical: `bg-red-100 text-red-800`
  - Warning: `bg-orange-100 text-orange-800`
  - Low: `bg-yellow-100 text-yellow-700`

### Navigation Structure
The inventory module maintains a consistent horizontal navigation with the following structure:
- Beranda (Dashboard)
- Produk (Products)
- Stock Opname (Stock Taking)
- Kadaluarsa (Expiry)
- Laporan (Reports)
- Penerimaan Barang (Goods Receipt)
- Penyesuaian (Adjustments)
- Grafik Stok (Stock Charts)

## Core Components

### Frontend Components
1. **InventoryPageLayout**: Common layout wrapper for all inventory pages
   - Maintains consistent styling and navigation
   - Handles page title and description

2. **InventoryStatCard**: Reusable component for displaying inventory statistics
   - Configurable icon, title, value
   - Consistent red-orange styling

3. **LowStockWidget**: Widget for displaying products below reorder point
   - Can be used in dashboard or dedicated pages
   - Configurable display limit and view options
   - Direct integration with purchase order creation

4. **CreatePurchaseOrderButton**: Integration component between inventory and purchasing
   - Groups products by supplier
   - Stores selected products in localStorage
   - Redirects to purchase order creation page

### API Endpoints

1. **`/api/inventory/low-stock`**: Returns products with stock below reorder point
   - Supports pagination, sorting, filtering
   - Implements caching with tenant-specific cache keys
   - Includes fallback to mock data
   - Returns consistent response format with meta information

2. **`/api/inventory/products`**: Manages inventory products
   - Full CRUD operations
   - Search, filter, sort capabilities
   - Multi-tenant support

3. **`/api/inventory/categories`**: Manages product categories
   - Includes color coding for UI representation

## Database Models

### Product Model
- Core entity representing inventory items
- Key fields:
  - `id`: UUID primary key
  - `name`, `description`: Product information
  - `price`, `costPrice`: Financial data
  - `barcode`, `sku`: Product identification
  - `stock`: Current quantity
  - `reorderPoint`: Minimum threshold for reordering
  - `categoryId`: Foreign key to product categories
  - `supplierId`: Foreign key to suppliers
  - `expiry`: Expiration date
  - `tenantId`: Multi-tenant support

### Relationships
- Products belong to Categories
- Products belong to Suppliers
- Products have many InventoryBatches
- Products have many TransactionItems

## Data Flow

### Low Stock Alert to Purchase Order Flow
1. **Detection**: System identifies products below reorder point via `/api/inventory/low-stock`
2. **Display**: LowStockWidget shows these products on dashboard or dedicated page
3. **Selection**: User selects products to reorder via CreatePurchaseOrderButton
4. **Data Transfer**: Selected products grouped by supplier and stored in localStorage
5. **Order Creation**: Purchase order page loads products from localStorage
6. **Completion**: Order is created and sent to supplier

## Integration Points

### Inventory → Purchasing Integration
- **Data Structure**: Common product and supplier models
- **State Transfer**: localStorage used for passing selected products
- **UI/UX Consistency**: Same red-orange styling maintained
- **API Coherence**: Consistent response formats and error handling

## Implementation Patterns

### Data Mock First
All components initialize with mock data before API calls to ensure UI rendering even if API calls fail:
```typescript
const [products, setProducts] = useState<LowStockProduct[]>(mockLowStockProducts);
// Later replaced with API data
```

### Error Resilience
Components gracefully handle API failures:
```typescript
try {
  // API call
} catch (err) {
  // Keep using mock data as fallback
  setError('Gagal memuat data. Menampilkan data cadangan.');
}
```

### Caching Strategy
API endpoints implement caching to improve performance:
```typescript
const cacheKey = `${LOW_STOCK_CACHE_KEY}:${tenantId}:${page}:${limit}:${search}`;
const cachedData = await cacheManager.getCachedData(LOW_STOCK_CACHE_KEY, { cacheKey }, async () => null);
```

## Error Handling

### Frontend Error Handling
- **API Failures**: Fallback to mock data with user notification
- **Empty States**: Proper handling of no-data scenarios
- **Loading States**: Skeleton loading indicators during data fetching
- **Component Errors**: Error boundaries to prevent cascade failures

### API Error Handling
- **Authentication Errors**: 401 responses for unauthenticated requests
- **Authorization Errors**: 403 responses for unauthorized actions
- **Validation Errors**: 400 responses with detailed error messages
- **Database Errors**: 500 responses with fallback to mock data
- **Timeout Protection**: Prevents long-running queries from blocking response

## Performance Considerations

### Optimizations
- **Pagination**: Limits data transfer for large product catalogs
- **Caching**: Reduces database load for frequently accessed data
- **Indexing**: Database indexes on frequently queried fields
- **Lazy Loading**: Components load data only when needed

## Future Improvements

1. **Real-time Updates**: Implement WebSockets for real-time stock level updates
2. **Optimized State Management**: Replace localStorage with more robust state management
3. **Data Prefetching**: Improve perceived performance with strategic data prefetching
4. **Offline Support**: Enhance offline capabilities for inventory operations
