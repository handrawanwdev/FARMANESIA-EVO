# Purchasing API

API ini menyediakan endpoint untuk mengelola Purchase Order (PO) dan integrasi dengan modul inventory.

## Endpoints

### Get All Purchase Orders

```http
GET /api/purchasing/orders
```

Mendapatkan daftar purchase order dengan filter dan pagination.

**Query Parameters:**
- `page` (number, default: 1) - Halaman yang akan ditampilkan
- `limit` (number, default: 20) - Jumlah item per halaman
- `status` (string) - Filter berdasarkan status PO
- `supplierId` (string) - Filter berdasarkan supplier
- `fromDate` (string) - Filter berdasarkan tanggal pembuatan (dari)
- `toDate` (string) - Filter berdasarkan tanggal pembuatan (sampai)
- `searchQuery` (string) - Pencarian berdasarkan nomor PO atau supplier
- `sortBy` (string, default: created_at) - Kolom untuk pengurutan
- `sortOrder` (string, default: desc) - Arah pengurutan (asc/desc)
- `branchId` (string) - Filter berdasarkan cabang

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "po-001",
      "poNumber": "PO-2025-001",
      "supplierId": "sup-001",
      "supplierName": "PT Kimia Farma",
      "orderDate": "2025-04-15T00:00:00.000Z",
      "expectedDeliveryDate": "2025-04-22T00:00:00.000Z",
      "status": "approved",
      "subtotal": 1800000,
      "tax": 0,
      "discount": 0,
      "total": 1800000
    },
    // ...more orders
  ],
  "pagination": {
    "total": 50,
    "page": 1,
    "limit": 20,
    "totalPages": 3
  }
}
```

### Get Purchase Order By ID

```http
GET /api/purchasing/orders/:id
```

Mendapatkan detail purchase order berdasarkan ID, termasuk item-itemnya.

**Path Parameters:**
- `id` (string, required) - ID purchase order

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "po-001",
    "poNumber": "PO-2025-001",
    "supplierId": "sup-001",
    "supplierName": "PT Kimia Farma",
    "orderDate": "2025-04-15T00:00:00.000Z",
    "expectedDeliveryDate": "2025-04-22T00:00:00.000Z",
    "status": "approved",
    "subtotal": 1800000,
    "tax": 0,
    "discount": 0,
    "total": 1800000,
    "notes": "Stok bulan April",
    "createdBy": "user-001",
    "createdAt": "2025-04-15T10:00:00.000Z",
    "updatedAt": "2025-04-15T10:00:00.000Z",
    "items": [
      {
        "id": "poi-001",
        "productId": "prod-001",
        "productName": "Paracetamol 500mg",
        "productSku": "PCT-500",
        "quantity": 100,
        "unit": "tab",
        "unitPrice": 8000,
        "subtotal": 800000,
        "tax": 0,
        "discount": 0,
        "total": 800000
      },
      // ...more items
    ],
    "auditLogs": [
      // audit log entries
    ]
  }
}
```

### Create Purchase Order

```http
POST /api/purchasing/orders
```

Membuat purchase order baru.

**Request Body:**
```json
{
  "poNumber": "PO-2025-003",
  "supplierId": "sup-002",
  "supplierName": "PT Dexa Medica",
  "orderDate": "2025-04-30T00:00:00.000Z",
  "expectedDeliveryDate": "2025-05-07T00:00:00.000Z",
  "status": "draft",
  "items": [
    {
      "productId": "prod-001",
      "productName": "Paracetamol 500mg",
      "productSku": "PCT-500",
      "quantity": 100,
      "unit": "tab",
      "unitPrice": 8000,
      "subtotal": 800000,
      "tax": 0,
      "discount": 0,
      "total": 800000
    }
  ],
  "subtotal": 800000,
  "tax": 0,
  "discount": 0,
  "total": 800000,
  "notes": "Stok bulan Mei",
  "branchId": "branch-001",
  "branchName": "Cabang Utama"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Purchase order created successfully",
  "data": {
    "id": "po-003",
    "poNumber": "PO-2025-003"
  }
}
```

### Update Purchase Order

```http
PUT /api/purchasing/orders/:id
```

Memperbarui purchase order yang ada.

**Path Parameters:**
- `id` (string, required) - ID purchase order

**Request Body:**
```json
{
  "poNumber": "PO-2025-003",
  "supplierId": "sup-002",
  "supplierName": "PT Dexa Medica",
  "orderDate": "2025-04-30T00:00:00.000Z",
  "expectedDeliveryDate": "2025-05-07T00:00:00.000Z",
  "status": "approved",
  "items": [
    {
      "productId": "prod-001",
      "productName": "Paracetamol 500mg",
      "productSku": "PCT-500",
      "quantity": 120,
      "unit": "tab",
      "unitPrice": 8000,
      "subtotal": 960000,
      "tax": 0,
      "discount": 0,
      "total": 960000
    }
  ],
  "subtotal": 960000,
  "tax": 0,
  "discount": 0,
  "total": 960000,
  "notes": "Stok bulan Mei - Updated",
  "branchId": "branch-001",
  "branchName": "Cabang Utama"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Purchase order updated successfully",
  "data": {
    "id": "po-003",
    "poNumber": "PO-2025-003"
  }
}
```

### Delete Purchase Order

```http
DELETE /api/purchasing/orders/:id
```

Menghapus purchase order yang ada.

**Path Parameters:**
- `id` (string, required) - ID purchase order

**Response:**
```json
{
  "success": true,
  "message": "Purchase order deleted successfully"
}
```

## Status PO

Berikut adalah status yang mungkin untuk purchase order:

| Status | Deskripsi |
|--------|-----------|
| draft | PO baru dibuat, belum disetujui |
| pending | PO menunggu persetujuan |
| approved | PO disetujui dan siap untuk dipesan |
| ordered | PO sudah dipesan ke supplier |
| partial | Sebagian item PO sudah diterima |
| received | Semua item PO sudah diterima |
| canceled | PO dibatalkan |
