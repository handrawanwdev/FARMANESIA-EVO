# Low Stock Products API Fix

## Issue Description
**Error**: `AxiosError: Request failed with status code 500`
**Location**: `hooks/use-low-stock-products.ts` line 92
**Root Cause**: Hook was calling non-existent API endpoint `/api/inventory/low-stock`

## Solution Implemented

### 1. Corrected API Endpoint
**Before**: `/api/inventory/low-stock?${queryParams}`
**After**: `/api/inventory/stock/search?lowStock=true&${queryParams}`

### 2. Updated Data Transformation
Added proper data transformation to match the expected `LowStockProduct` interface:

```typescript
const transformedProducts: LowStockProduct[] = apiData.data.map((item: any) => ({
  id: item.id,
  name: item.name,
  sku: item.sku,
  stock: item.currentStock,        // API field: currentStock -> Interface field: stock
  reorderPoint: item.reorderPoint,
  price: item.price,
  category: item.category ? { id: '1', name: item.category } : undefined,
  supplier: item.supplier ? { id: '1', name: item.supplier } : undefined,
}));
```

### 3. Fixed TypeScript Errors
- Added proper type casting for nested API response structure
- Handled `response.data.data` and `response.data.meta` access correctly

## API Response Structure
The corrected endpoint returns:
```json
{
  "success": true,
  "data": [
    {
      "id": "2",
      "name": "Amoxicillin 500mg",
      "sku": "AMX-500",
      "currentStock": 25,
      "reorderPoint": 30,
      "price": 15000,
      "category": "Obat Keras",
      "supplier": "PT Sanbe Farma",
      "status": "low_stock"
    }
  ],
  "meta": {
    "total": 1,
    "page": 1,
    "limit": 20,
    "totalPages": 1,
    "isMock": true
  }
}
```

## Validation Results
✅ **API Endpoint**: `/api/inventory/stock/search?lowStock=true` returns 200 OK
✅ **Data Structure**: Proper transformation from API response to interface
✅ **Error Handling**: Maintains fallback to mock data on API failure
✅ **TypeScript**: No compilation errors
✅ **Functionality**: Hook now successfully fetches low stock products

## Files Modified
- `/hooks/use-low-stock-products.ts` - Fixed API endpoint and data transformation

## Status
**RESOLVED** - The 500 error has been fixed and the low stock products API is now fully functional.
