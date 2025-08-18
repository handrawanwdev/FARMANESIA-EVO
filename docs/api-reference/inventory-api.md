# Inventory API

## Overview

The Inventory API handles product management, stock control, and expiry tracking in the FARMANESIA-EVO pharmacy management system.

**API Base Path**: `/api/inventory`

## Inventory Data Flow

```mermaid
flowchart LR
    A[Client] --> B[API Gateway]
    B --> C[Inventory Service]
    C --> D[(Inventory DB)]
    C --> E[Stock Service]
    E --> F[(Stock History)]
    C --> G[Product Service]
    G --> H[(Product Catalog)]
    G --> I[Expiry Service]
    I --> J[(Expiry Tracking)]
```

## Related Documentation

- [Inventory Entity Relationships](../comprehensive/entity-relationship-diagram.md#inventory-entities)
- [Stock Control Process](../comprehensive/sequence-diagrams.md#stock-control-flow)
- [Inventory Architecture](../comprehensive/architecture-documentation.md#inventory-module)

## Endpoints

## Product Management

### List Products

Retrieves a paginated list of products with optional filtering.

**Endpoint**: `GET /api/inventory/products`

**Security**: JWT Authentication (requires `inventory.read` permission)

#### Query Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `page` | integer | No | Page number (default: 1) |
| `limit` | integer | No | Items per page (default: 20, max: 100) |
| `search` | string | No | Search term for product name or code |
| `category` | string | No | Filter by category ID |
| `supplierId` | string | No | Filter by supplier ID |
| `lowStock` | boolean | No | Filter to only show products below reorder point |
| `sortBy` | string | No | Field to sort by (default: updatedAt) |
| `sortOrder` | string | No | Sort order (asc or desc, default: desc) |
| `isToling` | boolean | No | Filter by toling products |
| `shelfPositionId` | string | No | Filter by shelf position |

#### Response

```json
{
  "message": "Products retrieved successfully",
  "data": [
    {
      "id": "uuid",
      "name": "Product name",
      "description": "Product description",
      "sku": "SKU123",
      "category": "Category ID",
      "categoryColor": "#FF0000",
      "price": 10000,
      "stock": 100,
      "unit": "tablet",
      "location": "Shelf A-1",
      "expiry": "2025-12-31",
      "supplier": "Supplier ID",
      "reorderPoint": 20,
      "isToling": false,
      "composition": "Active ingredient 100mg",
      "createdAt": "2025-01-01T00:00:00Z",
      "updatedAt": "2025-01-01T00:00:00Z"
    }
  ],
  "meta": {
    "total": 100,
    "page": 1,
    "limit": 20,
    "totalPages": 5,
    "isMock": false
  }
}
```

### Get Product by ID

Retrieves a specific product by its ID.

**Endpoint**: `GET /api/inventory/products/[id]`

**Security**: JWT Authentication (requires `inventory.read` permission)

#### Response

```json
{
  "message": "Product retrieved successfully",
  "data": {
    "id": "uuid",
    "name": "Product name",
    "description": "Product description",
    "sku": "SKU123",
    "category": "Category ID",
    "price": 10000,
    "stock": 100
  }
}
```

### Create Product

Creates a new product in the inventory.

**Endpoint**: `POST /api/inventory/products`

**Security**: JWT Authentication (requires `inventory.write` permission)

#### Request Body

```json
{
  "name": "Product name", // required
  "description": "Product description",
  "sku": "SKU123",
  "category": "Category ID",
  "price": 10000,
  "stock": 100,
  "unit": "tablet",
  "location": "Shelf A-1",
  "expiry": "2025-12-31",
  "supplier": "Supplier ID",
  "reorderPoint": 20,
  "image": "image_url",
  "isToling": false,
  "composition": "Active ingredient 100mg"
}
```

#### Response

```json
{
  "message": "Product created successfully",
  "data": {
    "id": "uuid",
    "name": "Product name",
    "description": "Product description",
    "createdAt": "2025-01-01T00:00:00Z"
  }
}
```

### Update Product

Updates an existing product.

**Endpoint**: `PUT /api/inventory/products/[id]`

**Security**: JWT Authentication (requires `inventory.write` permission)

#### Request Body

Same as Create Product with any fields to update.

#### Response

```json
{
  "message": "Product updated successfully",
  "data": {
    "id": "uuid",
    "name": "Updated product name",
    "description": "Updated description",
    "updatedAt": "2025-01-01T00:00:00Z"
  }
}
```

### Delete Product

Deletes a product from the inventory.

**Endpoint**: `DELETE /api/inventory/products?id=uuid`

**Security**: JWT Authentication (requires `inventory.delete` permission)

#### Response

```json
{
  "message": "Product deleted successfully",
  "data": {
    "id": "uuid"
  }
}
```

### List Toling Products

Retrieves a list of toling (compounded) products.

**Endpoint**: `GET /api/inventory/products/toling`

**Security**: JWT Authentication (requires `inventory.read` permission)

#### Query Parameters

Same as List Products with `isToling=true` preset.

## Category Management

### List Categories

Retrieves a paginated list of product categories with optional filtering.

**Endpoint**: `GET /api/inventory/categories`

**Security**: JWT Authentication (requires `inventory.read` permission)

#### Query Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `page` | integer | No | Page number (default: 1) |
| `limit` | integer | No | Items per page (default: 10, max: 100) |
| `search` | string | No | Search term for category name or description |
| `isActive` | boolean | No | Filter by active status |

#### Response

```json
{
  "data": [
    {
      "id": "uuid",
      "name": "Category name",
      "description": "Category description",
      "color": "#FF5500",
      "isActive": true,
      "productCount": 25,
      "createdAt": "2025-01-01T00:00:00Z",
      "updatedAt": "2025-01-01T00:00:00Z"
    }
  ],
  "total": 10,
  "page": 1,
  "limit": 10,
  "totalPages": 1
}
```

### Create Category

Creates a new product category.

**Endpoint**: `POST /api/inventory/categories`

**Security**: JWT Authentication (requires `inventory.write` permission)

#### Request Body

```json
{
  "name": "Category name", // required
  "description": "Category description",
  "color": "#FF5500",
  "isActive": true
}
```

#### Response

```json
{
  "id": "uuid",
  "name": "Category name",
  "description": "Category description",
  "color": "#FF5500",
  "isActive": true,
  "productCount": 0,
  "createdAt": "2025-01-01T00:00:00Z",
  "updatedAt": "2025-01-01T00:00:00Z"
}
```

### Get Category by ID

Retrieves a specific category by its ID.

**Endpoint**: `GET /api/inventory/categories/[id]`

**Security**: JWT Authentication (requires `inventory.read` permission)

#### Response

```json
{
  "id": "uuid",
  "name": "Category name",
  "description": "Category description",
  "color": "#FF5500",
  "isActive": true,
  "productCount": 25
}
```

### Update Category Status

Updates the active status of a category.

**Endpoint**: `PATCH /api/inventory/categories/[id]/status`

**Security**: JWT Authentication (requires `inventory.write` permission)

#### Request Body

```json
{
  "isActive": true
}
```

#### Response

```json
{
  "id": "uuid",
  "name": "Category name",
  "isActive": true,
  "updatedAt": "2025-01-01T00:00:00Z"
}
```

## Expiry Management

### List Expiring Products

Retrieves a list of products that are expiring or have expired.

**Endpoint**: `GET /api/inventory/expiry`

**Security**: JWT Authentication (requires `inventory.read` permission)

#### Query Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `status` | string | No | Filter by expiry status (expired, critical, warning, good) |
| `category` | string | No | Filter by product category |

#### Response

```json
{
  "success": true,
  "data": [
    {
      "id": "exp-1",
      "productId": "prod-1",
      "productName": "Product name",
      "sku": "SKU-12345",
      "batchNumber": "BATCH-A1",
      "expiryDate": "2025-12-31T00:00:00Z",
      "daysRemaining": 45,
      "currentStock": 20,
      "value": 200000,
      "status": "warning",
      "category": "Antibiotik",
      "location": "Rak A",
      "supplier": "PT. Farma Utama",
      "costPrice": 10000
    }
  ],
  "message": "Data produk kadaluarsa",
  "isFromMock": false
}
```

### Get Order History for Expiring Product

Retrieves the order history for a specific expiring product.

**Endpoint**: `GET /api/inventory/expiry?dataType=orderHistory&productId=[id]`

**Security**: JWT Authentication (requires `inventory.read` permission)

#### Response

```json
{
  "success": true,
  "data": [
    {
      "id": "order-prod-1-1",
      "orderDate": "2025-06-15T00:00:00Z",
      "orderNumber": "PO-2023001-1",
      "quantity": 30,
      "staff": {
        "id": "staff-3",
        "name": "Staff 3",
        "avatar": "/img/avatars/avatar3.png",
        "position": "Apoteker"
      }
    }
  ],
  "message": "Riwayat pemesanan produk",
  "isFromMock": true
}
```

### Process Expiry Action

Takes action on expiring or expired products.

**Endpoint**: `POST /api/inventory/expiry`

**Security**: JWT Authentication (requires `inventory.write` permission)

#### Request Body

```json
{
  "action": "discard", // One of: discard, defecta, salesPromotion
  "items": [
    "exp-1", "exp-2", "exp-3"
  ]
}
```

#### Response

```json
{
  "success": true,
  "message": "Produk berhasil dibuang dari inventori" // Message depends on action type
}
```

## Stock Management

### Search Stock Items

Searches for stock items with various filters and returns paginated results.

**Endpoint**: `GET /api/inventory/stock/search`

**Security**: JWT Authentication (requires `inventory.read` permission)

#### Query Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `term` | string | No | Search term for product name, SKU, or batch number |
| `category` | string | No | Filter by product category |
| `lowStock` | boolean | No | Filter items with low stock levels |
| `outOfStock` | boolean | No | Filter items that are out of stock |
| `nearExpiry` | boolean | No | Filter items that are near expiry date |
| `location` | string | No | Filter by storage location |
| `page` | integer | No | Page number (default: 1) |
| `limit` | integer | No | Items per page (default: 20, max: 100) |
| `sortBy` | string | No | Field to sort by (default: 'name') |
| `sortOrder` | string | No | Sort direction ('asc' or 'desc', default: 'asc') |

#### Response

```json
{
  "success": true,
  "message": "Stock data retrieved successfully",
  "data": [
    {
      "id": "stock-1",
      "productId": "prod-1",
      "productName": "Product Name",
      "sku": "SKU-12345",
      "category": "Antibiotik",
      "batchNumber": "BATCH-001",
      "expiryDate": "2025-06-30T00:00:00Z",
      "quantity": 100,
      "location": "Rak A-23",
      "lastUpdated": "2025-01-15T08:30:00Z",
      "lowStockAlert": 20,
      "costPrice": 10000,
      "sellingPrice": 15000
    }
  ],
  "meta": {
    "total": 150,
    "page": 1,
    "limit": 20,
    "totalPages": 8,
    "isMock": false
  }
}
```

### Get Stock Item by ID

Retrieves detailed information about a specific stock item.

**Endpoint**: `GET /api/inventory/stock/[id]`

**Security**: JWT Authentication (requires `inventory.read` permission)

#### Response

```json
{
  "success": true,
  "message": "Stock item details retrieved successfully",
  "data": {
    "id": "stock-1",
    "productId": "prod-1",
    "productName": "Product Name",
    "sku": "SKU-12345",
    "category": "Antibiotik",
    "batchNumber": "BATCH-001",
    "expiryDate": "2025-06-30T00:00:00Z",
    "quantity": 100,
    "location": "Rak A-23",
    "lastUpdated": "2025-01-15T08:30:00Z",
    "lowStockAlert": 20,
    "costPrice": 10000,
    "sellingPrice": 15000,
    "supplier": "Supplier A",
    "notes": "Special storage requirements"
  },
  "meta": {
    "isMock": false
  }
}
```

## Stock Movements

### List Stock Movements

Retrieves a paginated list of stock movements with optional filtering.

**Endpoint**: `GET /api/inventory/movements`

**Security**: JWT Authentication (requires `inventory.read` permission)

#### Query Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `type` | string | No | Movement type ('in' or 'out') |
| `productId` | string | No | Filter by product ID |
| `startDate` | string | No | Start date for filtering (YYYY-MM-DD) |
| `endDate` | string | No | End date for filtering (YYYY-MM-DD) |
| `search` | string | No | Search term for product name or reference |
| `page` | integer | No | Page number (default: 1) |
| `limit` | integer | No | Items per page (default: 20) |

#### Response

```json
{
  "success": true,
  "message": "Inventory movements retrieved successfully",
  "data": [
    {
      "id": "mov-1",
      "type": "in",
      "productId": "prod-1",
      "productName": "Product Name",
      "quantity": 50,
      "reference": "PO-2025-001",
      "date": "2025-01-10T09:00:00Z",
      "notes": "Regular stock replenishment",
      "userId": "user-1",
      "userName": "John Doe"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "totalItems": 120,
    "totalPages": 6
  },
  "stats": {
    "totalIn": 500,
    "totalOut": 300
  },
  "meta": {
    "isMock": false
  }
}
```

### Create Stock Movement

Creates a new stock movement record.

**Endpoint**: `POST /api/inventory/movements`

**Security**: JWT Authentication (requires `inventory.write` permission)

#### Request Body

```json
{
  "type": "in", // required, either 'in' or 'out'
  "productId": "prod-1", // required
  "quantity": 50, // required
  "reference": "PO-2025-001", // optional, reference number (PO, invoice, etc.)
  "date": "2025-01-10T09:00:00Z", // optional, defaults to current time
  "notes": "Regular stock replenishment", // optional
  "locationId": "loc-1" // optional
}
```

#### Response

```json
{
  "success": true,
  "message": "Pergerakan inventory berhasil dibuat",
  "data": {
    "id": "mov-1",
    "type": "in",
    "productId": "prod-1",
    "productName": "Product Name",
    "quantity": 50,
    "reference": "PO-2025-001",
    "date": "2025-01-10T09:00:00Z",
    "notes": "Regular stock replenishment",
    "userId": "user-1",
    "userName": "John Doe",
    "createdAt": "2025-01-10T09:00:00Z"
  },
  "meta": {
    "isMock": false
  }
}
```
| `direction` | string | No | Sort direction (asc, desc) |

#### Response

```json
{
  "success": true,
  "data": {
    "products": [
      {
        "id": "prod-123",
        "name": "Paracetamol 500mg",
        "sku": "PARA-500",
        "barcode": "8995123456789",
        "category": {
          "id": "cat-1",
          "name": "Analgesics"
        },
        "price": 15000,
        "cost": 10000,
        "stock": {
          "current": 240,
          "minimum": 50,
          "unit": "Tablet"
        },
        "expiry": {
          "nearest": "2025-12-31",
          "status": "good"
        },
        "location": "Shelf A-12",
        "prescription": true,
        "status": "active",
        "manufacturer": "PharmaCo",
        "updatedAt": "2025-05-20T14:25:30Z"
      }
    ]
  },
  "meta": {
    "timestamp": "2025-08-18T12:30:45Z",
    "pagination": {
      "page": 1,
      "pageSize": 20,
      "totalItems": 1243,
      "totalPages": 63
    }
  },
  "errors": null
}
```

### Get Product

Retrieves detailed information about a specific product.

**Endpoint**: `GET /api/inventory/products/{productId}`

**Security**: JWT Authentication (requires `inventory.read` permission)

#### Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `productId` | string | Yes | Product ID |

#### Response

```json
{
  "success": true,
  "data": {
    "product": {
      "id": "prod-123",
      "name": "Paracetamol 500mg",
      "sku": "PARA-500",
      "barcode": "8995123456789",
      "description": "Pain reliever and fever reducer",
      "category": {
        "id": "cat-1",
        "name": "Analgesics"
      },
      "price": 15000,
      "cost": 10000,
      "margins": {
        "percent": 33.33,
        "amount": 5000
      },
      "stock": {
        "current": 240,
        "minimum": 50,
        "maximum": 500,
        "unit": "Tablet",
        "packSize": 10
      },
      "expiry": {
        "batches": [
          {
            "id": "batch-1",
            "number": "LOT-2023-001",
            "quantity": 100,
            "expiryDate": "2025-12-31",
            "receivedDate": "2025-01-15"
          },
          {
            "id": "batch-2",
            "number": "LOT-2023-002",
            "quantity": 140,
            "expiryDate": "2026-03-31",
            "receivedDate": "2025-03-05"
          }
        ],
        "status": "good"
      },
      "location": "Shelf A-12",
      "prescription": true,
      "status": "active",
      "manufacturer": "PharmaCo",
      "supplier": {
        "id": "sup-1",
        "name": "MediSupplier"
      },
      "dosage": {
        "form": "tablet",
        "strength": "500mg",
        "route": "oral"
      },
      "taxes": {
        "vat": 10,
        "additional": 0
      },
      "createdAt": "2024-12-01T08:25:30Z",
      "updatedAt": "2025-05-20T14:25:30Z"
    }
  },
  "meta": {
    "timestamp": "2025-08-18T12:35:45Z"
  },
  "errors": null
}
```

#### Error Responses

**Product Not Found (404)**

```json
{
  "success": false,
  "data": null,
  "meta": {
    "timestamp": "2025-08-18T12:35:45Z"
  },
  "errors": [
    {
      "code": "RESOURCE_NOT_FOUND",
      "message": "Product with ID prod-123 not found"
    }
  ]
}
```

### Create Product

Creates a new product in the inventory.

**Endpoint**: `POST /api/inventory/products`

**Security**: JWT Authentication (requires `inventory.write` permission)

#### Request Body

```json
{
  "name": "Ibuprofen 400mg",
  "sku": "IBU-400",
  "barcode": "8995123456790",
  "description": "Non-steroidal anti-inflammatory drug",
  "categoryId": "cat-1",
  "price": 18000,
  "cost": 12000,
  "stock": {
    "initial": 100,
    "minimum": 30,
    "maximum": 300,
    "unit": "Tablet",
    "packSize": 10
  },
  "batch": {
    "number": "LOT-2023-003",
    "expiryDate": "2026-06-30",
    "receivedDate": "2025-05-10"
  },
  "location": "Shelf B-05",
  "prescription": true,
  "manufacturer": "PharmaCo",
  "supplierId": "sup-1",
  "dosage": {
    "form": "tablet",
    "strength": "400mg",
    "route": "oral"
  },
  "taxes": {
    "vat": 10,
    "additional": 0
  }
}
```

#### Response

```json
{
  "success": true,
  "data": {
    "product": {
      "id": "prod-124",
      "name": "Ibuprofen 400mg",
      "sku": "IBU-400",
      "barcode": "8995123456790",
      "category": {
        "id": "cat-1",
        "name": "Analgesics"
      },
      "price": 18000,
      "cost": 12000,
      "stock": {
        "current": 100,
        "minimum": 30,
        "unit": "Tablet"
      },
      "expiry": {
        "nearest": "2026-06-30",
        "status": "good"
      },
      "createdAt": "2025-08-18T12:40:45Z"
    }
  },
  "meta": {
    "timestamp": "2025-08-18T12:40:45Z"
  },
  "errors": null
}
```

#### Error Responses

**Validation Error (400)**

```json
{
  "success": false,
  "data": null,
  "meta": {
    "timestamp": "2025-08-18T12:40:45Z"
  },
  "errors": [
    {
      "code": "VALIDATION_ERROR",
      "message": "Validation failed",
      "field": "price",
      "details": "Price must be a positive number"
    }
  ]
}
```

### Update Product

Updates an existing product in the inventory.

**Endpoint**: `PUT /api/inventory/products/{productId}`

**Security**: JWT Authentication (requires `inventory.write` permission)

#### Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `productId` | string | Yes | Product ID |

#### Request Body

```json
{
  "name": "Ibuprofen 400mg Coated",
  "price": 19000,
  "description": "Updated description for coated tablets",
  "location": "Shelf B-06"
}
```

#### Response

```json
{
  "success": true,
  "data": {
    "product": {
      "id": "prod-124",
      "name": "Ibuprofen 400mg Coated",
      "sku": "IBU-400",
      "price": 19000,
      "description": "Updated description for coated tablets",
      "location": "Shelf B-06",
      "updatedAt": "2025-08-18T12:45:45Z"
    }
  },
  "meta": {
    "timestamp": "2025-08-18T12:45:45Z"
  },
  "errors": null
}
```

### Delete Product

Marks a product as inactive or deletes it if it has no transaction history.

**Endpoint**: `DELETE /api/inventory/products/{productId}`

**Security**: JWT Authentication (requires `inventory.delete` permission)

#### Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `productId` | string | Yes | Product ID |

#### Response

```json
{
  "success": true,
  "data": {
    "message": "Product has been marked as inactive"
  },
  "meta": {
    "timestamp": "2025-08-18T12:50:45Z"
  },
  "errors": null
}
```

### List Categories

Retrieves a list of product categories.

**Endpoint**: `GET /api/inventory/categories`

**Security**: JWT Authentication (requires `inventory.read` permission)

#### Response

```json
{
  "success": true,
  "data": {
    "categories": [
      {
        "id": "cat-1",
        "name": "Analgesics",
        "description": "Pain relievers",
        "productCount": 45
      },
      {
        "id": "cat-2",
        "name": "Antibiotics",
        "description": "Infection treatments",
        "productCount": 78
      }
    ]
  },
  "meta": {
    "timestamp": "2025-08-18T12:55:45Z"
  },
  "errors": null
}
```

### Adjust Stock

Adjusts stock levels for a product.

**Endpoint**: `POST /api/inventory/stock/adjust`

**Security**: JWT Authentication (requires `inventory.write` permission)

#### Request Body

```json
{
  "productId": "prod-123",
  "adjustment": 50,
  "reason": "RECOUNT",
  "notes": "Physical stock count verification",
  "batchNumber": "LOT-2023-001"
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `productId` | string | Yes | Product ID |
| `adjustment` | integer | Yes | Quantity to adjust (positive for addition, negative for reduction) |
| `reason` | string | Yes | Reason code (RECOUNT, DAMAGED, RETURNED, OTHER) |
| `notes` | string | No | Additional notes |
| `batchNumber` | string | No | Batch number if adjustment is for a specific batch |

#### Response

```json
{
  "success": true,
  "data": {
    "adjustment": {
      "id": "adj-123",
      "productId": "prod-123",
      "previousStock": 240,
      "adjustment": 50,
      "newStock": 290,
      "reason": "RECOUNT",
      "performedBy": "user-123",
      "timestamp": "2025-08-18T13:00:45Z"
    }
  },
  "meta": {
    "timestamp": "2025-08-18T13:00:45Z"
  },
  "errors": null
}
```

### Get Stock History

Retrieves stock adjustment history for a product.

**Endpoint**: `GET /api/inventory/stock/history/{productId}`

**Security**: JWT Authentication (requires `inventory.read` permission)

#### Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `productId` | string | Yes | Product ID |

#### Query Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `from` | string | No | Start date for filtering (YYYY-MM-DD) |
| `to` | string | No | End date for filtering (YYYY-MM-DD) |
| `reason` | string | No | Filter by reason code |

#### Response

```json
{
  "success": true,
  "data": {
    "history": [
      {
        "id": "adj-123",
        "adjustment": 50,
        "newStock": 290,
        "reason": "RECOUNT",
        "notes": "Physical stock count verification",
        "performedBy": {
          "id": "user-123",
          "name": "John Doe"
        },
        "timestamp": "2025-08-18T13:00:45Z"
      },
      {
        "id": "adj-122",
        "adjustment": -10,
        "newStock": 240,
        "reason": "DAMAGED",
        "notes": "Water damage",
        "performedBy": {
          "id": "user-123",
          "name": "John Doe"
        },
        "timestamp": "2025-08-17T10:15:30Z"
      }
    ]
  },
  "meta": {
    "timestamp": "2025-08-18T13:05:45Z",
    "pagination": {
      "page": 1,
      "pageSize": 20,
      "totalItems": 2,
      "totalPages": 1
    }
  },
  "errors": null
}
```

### List Expired Products

Retrieves products that are expired or nearing expiration.

**Endpoint**: `GET /api/inventory/expiry`

**Security**: JWT Authentication (requires `inventory.read` permission)

#### Query Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `status` | string | No | Filter by expiry status (expired, nearExpiry, good) |
| `days` | integer | No | Days threshold for near expiry products (default: 60) |
| `categoryId` | string | No | Filter by category ID |

#### Response

```json
{
  "success": true,
  "data": {
    "expiryProducts": [
      {
        "id": "prod-125",
        "name": "Amoxicillin 500mg",
        "sku": "AMOX-500",
        "stock": 150,
        "batches": [
          {
            "id": "batch-3",
            "number": "LOT-2022-001",
            "quantity": 50,
            "expiryDate": "2025-07-15",
            "daysToExpiry": 30,
            "status": "nearExpiry"
          },
          {
            "id": "batch-4",
            "number": "LOT-2022-002",
            "quantity": 100,
            "expiryDate": "2025-09-30",
            "daysToExpiry": 107,
            "status": "good"
          }
        ],
        "category": "Antibiotics"
      }
    ],
    "summary": {
      "expired": 3,
      "nearExpiry": 12,
      "good": 1228,
      "total": 1243
    }
  },
  "meta": {
    "timestamp": "2025-08-18T13:10:45Z",
    "pagination": {
      "page": 1,
      "pageSize": 20,
      "totalItems": 15,
      "totalPages": 1
    }
  },
  "errors": null
}
```

### Get Low Stock Products

Retrieves products that are below their minimum stock levels.

**Endpoint**: `GET /api/inventory/stock/low`

**Security**: JWT Authentication (requires `inventory.read` permission)

#### Query Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `categoryId` | string | No | Filter by category ID |
| `supplierId` | string | No | Filter by supplier ID |

#### Response

```json
{
  "success": true,
  "data": {
    "lowStockProducts": [
      {
        "id": "prod-126",
        "name": "Omeprazole 20mg",
        "sku": "OMEP-20",
        "stock": {
          "current": 25,
          "minimum": 30,
          "deficit": 5
        },
        "supplier": {
          "id": "sup-2",
          "name": "PharmaSupply"
        },
        "category": "Gastrointestinals"
      }
    ],
    "summary": {
      "criticallyLow": 5,
      "moderatelyLow": 8,
      "total": 13
    }
  },
  "meta": {
    "timestamp": "2025-08-18T13:15:45Z",
    "pagination": {
      "page": 1,
      "pageSize": 20,
      "totalItems": 13,
      "totalPages": 1
    }
  },
  "errors": null
}
```

### Search Products by Barcode

Searches for a product using its barcode.

**Endpoint**: `GET /api/inventory/products/barcode/{barcode}`

**Security**: JWT Authentication (requires `inventory.read` permission)

#### Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `barcode` | string | Yes | Product barcode |

#### Response

```json
{
  "success": true,
  "data": {
    "product": {
      "id": "prod-123",
      "name": "Paracetamol 500mg",
      "sku": "PARA-500",
      "barcode": "8995123456789",
      "price": 15000,
      "stock": {
        "current": 290,
        "unit": "Tablet"
      },
      "prescription": true
    }
  },
  "meta": {
    "timestamp": "2025-08-18T13:20:45Z"
  },
  "errors": null
}
```

### Generate Stock Report

Generates an inventory stock report.

**Endpoint**: `GET /api/inventory/reports/stock`

**Security**: JWT Authentication (requires `inventory.read` permission)

#### Query Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `format` | string | No | Report format (json, csv, pdf) |
| `categoryId` | string | No | Filter by category ID |
| `stockStatus` | string | No | Filter by stock status (all, low, normal, high) |

#### Response

For JSON format:

```json
{
  "success": true,
  "data": {
    "report": {
      "generatedAt": "2025-08-18T13:25:45Z",
      "summary": {
        "totalProducts": 1243,
        "totalValue": 156780000,
        "lowStockItems": 13,
        "expiringItems": 15
      },
      "categories": [
        {
          "name": "Analgesics",
          "productCount": 45,
          "totalValue": 15670000
        },
        {
          "name": "Antibiotics",
          "productCount": 78,
          "totalValue": 28450000
        }
      ],
      "products": [
        {
          "name": "Paracetamol 500mg",
          "sku": "PARA-500",
          "category": "Analgesics",
          "stock": 290,
          "value": 4350000,
          "status": "normal"
        }
      ]
    }
  },
  "meta": {
    "timestamp": "2025-08-18T13:25:45Z"
  },
  "errors": null
}
```

For CSV or PDF format:

```json
{
  "success": true,
  "data": {
    "reportUrl": "https://api.farmanesia.com/downloads/reports/inventory-stock-20250818132545.pdf"
  },
  "meta": {
    "timestamp": "2025-08-18T13:25:45Z",
    "expiresAt": "2025-08-25T13:25:45Z"
  },
  "errors": null
}
```

## Error Codes

| Code | Description |
|------|-------------|
| `VALIDATION_ERROR` | Invalid input parameters |
| `RESOURCE_NOT_FOUND` | Requested product or resource not found |
| `INSUFFICIENT_STOCK` | Stock adjustment would result in negative stock |
| `AUTHORIZATION_ERROR` | User lacks required permissions |
| `BARCODE_DUPLICATE` | Barcode already exists in the system |
| `DATABASE_ERROR` | Error accessing the inventory database |

## Implementation Notes

### Stock Adjustment Process

1. Client sends stock adjustment request
2. API validates the adjustment to ensure stock won't go negative
3. API records the adjustment in the stock history
4. API updates the product's stock level
5. If adjustment is for a specific batch, batch quantity is updated
6. Event is emitted for inventory change notification

### Product Categorization

- Products can belong to multiple categories (primary and secondary)
- Categories can have hierarchical relationships
- Standard categories are provided but custom categories can be defined

### Expiry Management

- Products are tracked by batch/lot number
- Each batch has its own expiry date
- Batches are automatically categorized:
  - Expired: Past expiry date
  - Near Expiry: Within the configurable threshold (default: 60 days)
  - Good: Beyond the threshold

### Batch Management

- First Expiry First Out (FEFO) is the default stock consumption rule
- Each batch tracks its received date, expiry date, and current quantity
- Stock adjustments can be applied to specific batches

## Swagger / OpenAPI Specification

```yaml
openapi: 3.0.0
info:
  title: FARMANESIA-EVO Inventory API
  description: API endpoints for inventory management
  version: 1.0.0
servers:
  - url: https://api.farmanesia.com/v1
    description: Production server
  - url: https://api-staging.farmanesia.com/v1
    description: Staging server
  - url: http://localhost:7071/api
    description: Development server

paths:
  /inventory/products:
    get:
      summary: List products
      description: Retrieves a paginated list of products with optional filtering
      tags:
        - Products
      parameters:
        - in: query
          name: page
          schema:
            type: integer
          description: Page number
        - in: query
          name: pageSize
          schema:
            type: integer
          description: Items per page
        - in: query
          name: search
          schema:
            type: string
          description: Search term
        - in: query
          name: category
          schema:
            type: string
          description: Category ID
        - in: query
          name: status
          schema:
            type: string
            enum: [active, inactive, outOfStock]
          description: Product status
      responses:
        '200':
          description: List of products
          content:
            application/json:
              schema:
                type: object
                properties:
                  success:
                    type: boolean
                  data:
                    type: object
                    properties:
                      products:
                        type: array
                        items:
                          $ref: '#/components/schemas/ProductSummary'
                  meta:
                    $ref: '#/components/schemas/PaginationMeta'
                  errors:
                    type: null
    post:
      summary: Create product
      description: Creates a new product in the inventory
      tags:
        - Products
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/ProductCreate'
      responses:
        '200':
          description: Product created
          content:
            application/json:
              schema:
                type: object
                properties:
                  success:
                    type: boolean
                    example: true
                  data:
                    type: object
                    properties:
                      product:
                        $ref: '#/components/schemas/ProductSummary'
                  meta:
                    $ref: '#/components/schemas/Meta'
                  errors:
                    type: null

components:
  schemas:
    ProductSummary:
      type: object
      properties:
        id:
          type: string
        name:
          type: string
        sku:
          type: string
        barcode:
          type: string
        category:
          type: object
          properties:
            id:
              type: string
            name:
              type: string
        price:
          type: number
        cost:
          type: number
        stock:
          type: object
          properties:
            current:
              type: integer
            minimum:
              type: integer
            unit:
              type: string
        expiry:
          type: object
          properties:
            nearest:
              type: string
              format: date
            status:
              type: string
              enum: [expired, nearExpiry, good]
        status:
          type: string
          enum: [active, inactive, outOfStock]
        updatedAt:
          type: string
          format: date-time

    ProductCreate:
      type: object
      required:
        - name
        - sku
        - categoryId
        - price
        - cost
      properties:
        name:
          type: string
        sku:
          type: string
        barcode:
          type: string
        description:
          type: string
        categoryId:
          type: string
        price:
          type: number
        cost:
          type: number
        stock:
          type: object
          properties:
            initial:
              type: integer
            minimum:
              type: integer
            maximum:
              type: integer
            unit:
              type: string
            packSize:
              type: integer
        batch:
          type: object
          properties:
            number:
              type: string
            expiryDate:
              type: string
              format: date
            receivedDate:
              type: string
              format: date
        prescription:
          type: boolean

    Meta:
      type: object
      properties:
        timestamp:
          type: string
          format: date-time

    PaginationMeta:
      type: object
      properties:
        timestamp:
          type: string
          format: date-time
        pagination:
          type: object
          properties:
            page:
              type: integer
            pageSize:
              type: integer
            totalItems:
              type: integer
            totalPages:
              type: integer

  securitySchemes:
    BearerAuth:
      type: http
      scheme: bearer
      bearerFormat: JWT
```
