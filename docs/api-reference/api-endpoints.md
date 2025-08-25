# FARMANESIA-EVO API Reference

## Overview

This document provides a comprehensive reference of all API endpoints available in the FARMANESIA-EVO system. Each endpoint is documented with its request method, URL, authentication requirements, parameters, and response format.

## Authentication

Most API endpoints require authentication using JWT tokens. For details on authentication mechanisms, see [Authentication Patterns](./authentication-patterns.md).

## API Endpoints by Module

### Clinic Module

#### Patient Management

| Endpoint | Method | Description | Authentication |
|----------|--------|-------------|---------------|
| `/api/clinic/patients` | GET | List all patients with pagination and filtering | Required (Optional in Dev) |
| `/api/clinic/patients` | POST | Create new patient record | Required |
| `/api/clinic/patients/search` | GET | Search patients by name, ID, or medical record number | Required (Optional in Dev) |
| `/api/clinic/patients/verify-bpjs` | GET | Verify patient BPJS insurance details | Required |
| `/api/clinic/patients/verify-nik` | GET | Verify patient national ID | Required |

#### Medical Records

| Endpoint | Method | Description | Authentication |
|----------|--------|-------------|---------------|
| `/api/clinic/medical-records` | GET | List medical records with pagination | Required |
| `/api/clinic/medical-records` | POST | Create new medical record | Required |
| `/api/clinic/medical-records/[id]` | GET | Get specific medical record | Required |
| `/api/clinic/medical-records/[id]` | PUT | Update medical record | Required |
| `/api/clinic/medical-records/[id]` | DELETE | Delete medical record | Required |

#### Appointments

| Endpoint | Method | Description | Authentication |
|----------|--------|-------------|---------------|
| `/api/clinic/appointments` | GET | List appointments with filtering | Required |
| `/api/clinic/appointments` | POST | Create new appointment | Required |
| `/api/clinic/appointments/[id]` | GET | Get appointment details | Required |
| `/api/clinic/appointments/[id]` | PUT | Update appointment | Required |
| `/api/clinic/appointments/status` | PUT | Update appointment status | Required |

#### Prescriptions

| Endpoint | Method | Description | Authentication |
|----------|--------|-------------|---------------|
| `/api/clinic/prescriptions` | GET | List prescriptions | Required |
| `/api/clinic/prescriptions` | POST | Create new prescription | Required |
| `/api/clinic/prescriptions/[id]` | GET | Get prescription details | Required |
| `/api/clinic/prescriptions/[id]` | PUT | Update prescription | Required |

#### Clinic Integration

| Endpoint | Method | Description | Authentication |
|----------|--------|-------------|---------------|
| `/api/clinic/integration/inventory` | GET | Get inventory data for clinic | Required (Optional in Dev) |
| `/api/clinic/integration/billing` | GET | Get billing data for clinic | Required |
| `/api/clinic/integration/reports` | GET | Generate clinic reports | Required |

#### Other Clinic Endpoints

| Endpoint | Method | Description | Authentication |
|----------|--------|-------------|---------------|
| `/api/clinic/dashboard` | GET | Get clinic dashboard statistics | Required |
| `/api/clinic/icd/diagnoses` | GET | List ICD diagnoses codes | Required |
| `/api/clinic/icd/procedures` | GET | List ICD procedure codes | Required |

### Inventory Module

#### Products

| Endpoint | Method | Description | Authentication |
|----------|--------|-------------|---------------|
| `/api/inventory/products` | GET | List products with pagination and filtering | Required |
| `/api/inventory/products` | POST | Create new product | Required |
| `/api/inventory/products/[id]` | GET | Get product details | Required |
| `/api/inventory/products/[id]` | PUT | Update product | Required |
| `/api/inventory/products/[id]` | DELETE | Delete product | Required |
| `/api/inventory/products/toling` | GET | Get toling products | Required |

#### Stock Management

| Endpoint | Method | Description | Authentication |
|----------|--------|-------------|---------------|
| `/api/inventory/stock/search` | GET | Search stock items with filters | Required |
| `/api/inventory/stock/[id]` | GET | Get stock item details | Required |
| `/api/inventory/stock/[id]` | PUT | Update stock quantity | Required |

#### Inventory Movements

| Endpoint | Method | Description | Authentication |
|----------|--------|-------------|---------------|
| `/api/inventory/movements` | GET | List stock movements with filtering | Required |
| `/api/inventory/movements` | POST | Create new stock movement | Required |
| `/api/inventory/movements/[id]` | GET | Get movement details | Required |

#### Categories

| Endpoint | Method | Description | Authentication |
|----------|--------|-------------|---------------|
| `/api/inventory/categories` | GET | List all categories with pagination | Required |
| `/api/inventory/categories` | POST | Create new category | Required |

### Finance Module

#### Transactions

| Endpoint | Method | Description | Authentication |
|----------|--------|-------------|---------------|
| `/api/finance/transactions` | GET | List all financial transactions | Required |

#### Expenses

| Endpoint | Method | Description | Authentication |
|----------|--------|-------------|---------------|
| `/api/finance/expenses` | GET | List expenses with filtering | Required |
| `/api/finance/expenses` | POST | Create new expense | Required (ADMIN, MANAGER, FINANCE roles) |
| `/api/finance/expenses` | PUT | Update expense | Required |
| `/api/finance/expenses` | DELETE | Delete expense | Required |

#### Ledger

| Endpoint | Method | Description | Authentication |
|----------|--------|-------------|---------------|
| `/api/finance/ledger` | GET | Get ledger entries with filtering | Required |
| `/api/finance/ledger` | POST | Create new ledger entry | Required |

#### Reports

| Endpoint | Method | Description | Authentication |
|----------|--------|-------------|---------------|
| `/api/finance/reports/daily-income` | GET | Get daily income reports | Required |
| `/api/finance/reports/monthly-income` | GET | Get monthly income reports | Required |
| `/api/finance/reports/profit-loss` | GET | Get profit and loss reports | Required |

#### Export

| Endpoint | Method | Description | Authentication |
|----------|--------|-------------|---------------|
| `/api/finance/export/daily-income` | GET | Export daily income to Excel/PDF | Required |
| `/api/finance/export/monthly-income` | GET | Export monthly income to Excel/PDF | Required |
| `/api/finance/export/expenses` | GET | Export expenses to Excel/PDF | Required |
| `/api/finance/export/profit-loss` | GET | Export profit-loss statement to Excel/PDF | Required |

#### Currency and Payment Methods

| Endpoint | Method | Description | Authentication |
|----------|--------|-------------|---------------|
| `/api/finance/currency` | GET | List available currencies | Required |
| `/api/finance/currency/[id]` | GET | Get currency details | Required |
| `/api/finance/currency/convert` | POST | Convert between currencies | Required |
| `/api/finance/payment-methods` | GET | List payment methods | Required |
| `/api/finance/payment-methods/[id]` | GET | Get payment method details | Required |
| `/api/finance/payment-methods/toggle` | PUT | Toggle payment method active status | Required |

### Authentication and User Management

| Endpoint | Method | Description | Authentication |
|----------|--------|-------------|---------------|
| `/api/auth/[...nextauth]` | - | NextAuth.js authentication routes | Varies |
| `/api/auth/refresh-token` | POST | Refresh JWT authentication token | Required (Valid expired token) |

## Common Response Formats

### Success Response

```json
{
  "success": true,
  "data": [/* Result data */],
  "total": 100,
  "page": 1,
  "limit": 10,
  "totalPages": 10,
  "meta": {
    "isMock": false
  }
}
```

### Error Response

```json
{
  "success": false,
  "error": "Error type",
  "message": "Detailed error message"
}
```

## Authentication Errors

| Status Code | Error | Description |
|-------------|-------|-------------|
| 401 | Unauthorized | Missing or invalid authentication token |
| 403 | Forbidden | Valid authentication but insufficient permissions |

## Implementation Notes

1. All endpoints should use the standardized authentication middleware from `middleware/auth-middleware.ts`
2. API responses should follow the common response format pattern
3. Error handling should be consistent across all endpoints
4. Proper logging should be implemented for all API calls
5. Timeouts should be set to prevent hanging requests

## Migrated Endpoints

The following endpoints have been migrated from Prisma to Sequelize:

1. All inventory stock management endpoints
2. All inventory movement endpoints
3. All finance ledger endpoints
4. Clinic integration endpoints
5. Patient search endpoints

For endpoints still using Prisma, see the migration roadmap in the project documentation.
