# Inventory API

API ini menyediakan endpoint untuk mengelola inventaris, termasuk penerimaan barang (goods receipt) dan integrasi dengan Purchase Order.

## Endpoints

### Get All Goods Receipts

```http
GET /api/inventory/receipts
```

Mendapatkan daftar penerimaan barang dengan filter dan pagination.

**Query Parameters:**
- `page` (number, default: 1) - Halaman yang akan ditampilkan
- `limit` (number, default: 20) - Jumlah item per halaman
- `status` (string) - Filter berdasarkan status penerimaan
- `supplierId` (string) - Filter berdasarkan supplier
- `fromDate` (string) - Filter berdasarkan tanggal penerimaan (dari)
- `toDate` (string) - Filter berdasarkan tanggal penerimaan (sampai)
- `searchQuery` (string) - Pencarian berdasarkan nomor receipt atau supplier
- `sortBy` (string, default: created_at) - Kolom untuk pengurutan
- `sortOrder` (string, default: desc) - Arah pengurutan (asc/desc)
- `branchId` (string) - Filter berdasarkan cabang

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "gr-001",
      "receiptNumber": "GR-2025-001",
      "supplierId": "sup-001",
      "supplierName": "PT Kimia Farma",
      "purchaseOrderId": "po-001",
      "invoiceNumber": "INV-2025-001",
      "date": "2025-04-22T00:00:00.000Z",
      "status": "complete",
      "financeStatus": "pending",
      "subtotal": 1800000,
      "tax": 0,
      "discount": 0,
      "total": 1800000
    },
    // ...more receipts
  ],
  "pagination": {
    "total": 50,
    "page": 1,
    "limit": 20,
    "totalPages": 3
  }
}
```

### Get Goods Receipt By ID

```http
GET /api/inventory/receipts/:id
```

Mendapatkan detail penerimaan barang berdasarkan ID, termasuk item-itemnya.

**Path Parameters:**
- `id` (string, required) - ID penerimaan barang

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "gr-001",
    "receiptNumber": "GR-2025-001",
    "supplierId": "sup-001",
    "supplierName": "PT Kimia Farma",
    "purchaseOrderId": "po-001",
    "invoiceNumber": "INV-2025-001",
    "date": "2025-04-22T00:00:00.000Z",
    "status": "complete",
    "financeStatus": "pending",
    "subtotal": 1800000,
    "tax": 0,
    "discount": 0,
    "total": 1800000,
    "notes": "Pengiriman lengkap",
    "createdBy": "user-001",
    "createdAt": "2025-04-22T10:00:00.000Z",
    "updatedAt": "2025-04-22T10:00:00.000Z",
    "items": [
      {
        "id": "gri-001",
        "productId": "prod-001",
        "productName": "Paracetamol 500mg",
        "productSku": "PCT-500",
        "batchNumber": "BTH-001-APR25",
        "expiryDate": "2026-04-15T00:00:00.000Z",
        "quantity": 100,
        "unit": "tab",
        "unitPrice": 8000,
        "subtotal": 800000,
        "tax": 0,
        "discount": 0,
        "total": 800000,
        "poItemId": "poi-001"
      },
      // ...more items
    ],
    "auditLogs": [
      // audit log entries
    ]
  }
}
```

### Create Goods Receipt

```http
POST /api/inventory/receipts
```

Membuat penerimaan barang baru.

**Request Body:**
```json
{
  "receiptNumber": "GR-2025-002",
  "purchaseOrderId": "po-001",
  "supplierId": "sup-001",
  "supplierName": "PT Kimia Farma",
  "invoiceNumber": "INV-SUPP-001",
  "date": "2025-04-30T00:00:00.000Z",
  "dueDate": "2025-05-30T00:00:00.000Z",
  "status": "complete",
  "items": [
    {
      "productId": "prod-001",
      "productName": "Paracetamol 500mg",
      "productSku": "PCT-500",
      "batchNumber": "BTH-001-APR25",
      "expiryDate": "2026-04-15T00:00:00.000Z",
      "quantity": 100,
      "receivedQuantity": 100,
      "unit": "tab",
      "unitPrice": 8000,
      "taxPercentage": 11,
      "discountPercentage": 0,
      "taxAmount": 88000,
      "discountAmount": 0,
      "subtotal": 800000,
      "total": 888000,
      "poItemId": "poi-001"
    }
  ],
  "subtotal": 800000,
  "tax": 88000,
  "discount": 0,
  "total": 888000,
  "notes": "Penerimaan dari PO Kimia Farma",
  "branchId": "branch-001",
  "branchName": "Cabang Utama"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Goods receipt created successfully",
  "data": {
    "id": "gr-002",
    "receiptNumber": "GR-2025-002"
  },
  "integration": {
    "inventory": true,
    "stockMovement": true,
    "finance": true,
    "purchaseOrder": true,
    "pos": true,
    "invoiceId": "inv-001",
    "invoiceNumber": "INV-2025-002",
    "errors": {}
  }
}
```

### Update Goods Receipt

```http
PUT /api/inventory/receipts/:id
```

Memperbarui penerimaan barang yang ada.

**Path Parameters:**
- `id` (string, required) - ID penerimaan barang

**Request Body:**
```json
{
  "receiptNumber": "GR-2025-002",
  "purchaseOrderId": "po-001",
  "supplierId": "sup-001",
  "supplierName": "PT Kimia Farma",
  "invoiceNumber": "INV-SUPP-001-REV",
  "date": "2025-04-30T00:00:00.000Z",
  "dueDate": "2025-05-30T00:00:00.000Z",
  "status": "complete",
  "items": [
    {
      "id": "gri-001",
      "productId": "prod-001",
      "productName": "Paracetamol 500mg",
      "productSku": "PCT-500",
      "batchNumber": "BTH-001-APR25",
      "expiryDate": "2026-04-15T00:00:00.000Z",
      "quantity": 120,
      "receivedQuantity": 120,
      "unit": "tab",
      "unitPrice": 8000,
      "taxPercentage": 11,
      "discountPercentage": 0,
      "taxAmount": 105600,
      "discountAmount": 0,
      "subtotal": 960000,
      "total": 1065600,
      "poItemId": "poi-001"
    }
  ],
  "subtotal": 960000,
  "tax": 105600,
  "discount": 0,
  "total": 1065600,
  "notes": "Penerimaan dari PO Kimia Farma - Revisi jumlah",
  "branchId": "branch-001",
  "branchName": "Cabang Utama"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Goods receipt updated successfully",
  "data": {
    "id": "gr-002",
    "receiptNumber": "GR-2025-002"
  }
}
```

## Integrasi dengan PO

Modul inventory terintegrasi dengan PO dengan cara berikut:

### Update Purchase Order Status

Saat penerimaan barang dibuat dengan status "complete" dan memiliki referensi `purchaseOrderId`, sistem akan secara otomatis:

1. Memperbarui status PO menjadi "received"
2. Mencatat perubahan ini di audit log PO
3. Memperbarui stok inventaris

### Field Mapping

Berikut adalah mapping antara item PO dan item penerimaan barang:

| PO Item | Receipt Item |
|---------|-------------|
| id | poItemId |
| productId | productId |
| productName | productName |
| productSku | productSku |
| quantity | receivedQuantity (defaultnya sama dengan PO quantity) |
| unit | unit |
| unitPrice | unitPrice |

## Status Penerimaan

Berikut adalah status yang mungkin untuk penerimaan barang:

| Status | Deskripsi |
|--------|-----------|
| draft | Penerimaan baru dibuat, belum selesai |
| partial | Sebagian item sudah diterima |
| complete | Semua item sudah diterima |
| canceled | Penerimaan dibatalkan |
