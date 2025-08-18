# Customer API

## Overview

The Customer API provides endpoints for managing customer data, patient records, prescription history, and customer loyalty in FARMANESIA-EVO.

**API Base Path**: `/api/customers`

## Customer Data Flow

```mermaid
flowchart TD
    A[Client] --> B[API Gateway]
    B --> C[Customer Service]
    C --> D[(Customer DB)]
    C --> E[Patient Records]
    E --> F[(Medical Records)]
    C --> G[Prescription Service]
    G --> H[(Prescription Records)]
    C --> I[Loyalty Service]
    I --> J[(Loyalty Points)]
    C --> K[Notification Service]
    K --> L[SMS Gateway]
    K --> M[Email Service]
```

## Related Documentation

- [Customer Entity Relationships](../comprehensive/entity-relationship-diagram.md#customer-entities)
- [Customer Journey](../comprehensive/customer-journey.md)
- [Patient Flow](../comprehensive/sequence-diagrams.md#patient-registration-flow)

## Endpoints

### List Customers

Retrieves a paginated list of customers.

**Endpoint**: `GET /api/customers`

**Security**: JWT Authentication (requires `customers.read` permission)

#### Query Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `page` | integer | No | Page number (default: 1) |
| `pageSize` | integer | No | Items per page (default: 20, max: 100) |
| `search` | string | No | Search term for name, phone, or email |
| `sort` | string | No | Field to sort by (name, created, lastVisit) |
| `sortOrder` | string | No | Sort order (asc, desc) |

#### Response

```json
{
  "success": true,
  "data": {
    "customers": [
      {
        "id": "cust-123",
        "name": "John Doe",
        "phone": "+6281234567890",
        "email": "john.doe@example.com",
        "address": "123 Main Street, Jakarta",
        "dateOfBirth": "1985-05-15",
        "gender": "MALE",
        "registeredDate": "2024-11-10T09:15:30Z",
        "lastVisit": "2025-08-15T14:22:45Z",
        "totalTransactions": 15,
        "totalSpend": 2450000,
        "loyaltyPoints": 780,
        "medicalRecordId": "med-456",
        "hasActivePrescriptions": true
      }
    ]
  },
  "meta": {
    "timestamp": "2025-08-18T08:30:45Z",
    "pagination": {
      "page": 1,
      "pageSize": 20,
      "totalItems": 1,
      "totalPages": 1
    }
  },
  "errors": null
}
```

### Get Customer

Retrieves a single customer by ID.

**Endpoint**: `GET /api/customers/{customerId}`

**Security**: JWT Authentication (requires `customers.read` permission)

#### Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `customerId` | string | Yes | Customer ID |

#### Response

```json
{
  "success": true,
  "data": {
    "customer": {
      "id": "cust-123",
      "name": "John Doe",
      "phone": "+6281234567890",
      "email": "john.doe@example.com",
      "address": "123 Main Street, Jakarta",
      "dateOfBirth": "1985-05-15",
      "gender": "MALE",
      "bloodType": "A+",
      "allergies": ["Penicillin", "Peanuts"],
      "chronicConditions": ["Hypertension"],
      "registeredDate": "2024-11-10T09:15:30Z",
      "lastVisit": "2025-08-15T14:22:45Z",
      "totalTransactions": 15,
      "totalSpend": 2450000,
      "loyaltyPoints": 780,
      "medicalRecordId": "med-456",
      "hasActivePrescriptions": true,
      "insuranceInfo": {
        "provider": "BPJS",
        "policyNumber": "12345678",
        "expiryDate": "2026-05-31"
      }
    }
  },
  "meta": {
    "timestamp": "2025-08-18T08:35:45Z"
  },
  "errors": null
}
```

### Create Customer

Creates a new customer record.

**Endpoint**: `POST /api/customers`

**Security**: JWT Authentication (requires `customers.write` permission)

#### Request Body

```json
{
  "name": "Jane Smith",
  "phone": "+6281234567891",
  "email": "jane.smith@example.com",
  "address": "456 Oak Street, Jakarta",
  "dateOfBirth": "1990-08-20",
  "gender": "FEMALE",
  "bloodType": "B+",
  "allergies": ["Sulfa", "Shellfish"],
  "insuranceInfo": {
    "provider": "Prudential",
    "policyNumber": "PRU87654321",
    "expiryDate": "2026-12-31"
  }
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `name` | string | Yes | Customer's full name |
| `phone` | string | Yes | Phone number |
| `email` | string | No | Email address |
| `address` | string | No | Physical address |
| `dateOfBirth` | string | No | Date of birth (YYYY-MM-DD) |
| `gender` | string | No | Gender (MALE, FEMALE, OTHER) |
| `bloodType` | string | No | Blood type |
| `allergies` | array | No | List of allergies |
| `insuranceInfo` | object | No | Insurance details |

#### Response

```json
{
  "success": true,
  "data": {
    "customer": {
      "id": "cust-124",
      "name": "Jane Smith",
      "phone": "+6281234567891",
      "email": "jane.smith@example.com",
      "address": "456 Oak Street, Jakarta",
      "dateOfBirth": "1990-08-20",
      "gender": "FEMALE",
      "bloodType": "B+",
      "allergies": ["Sulfa", "Shellfish"],
      "chronicConditions": [],
      "registeredDate": "2025-08-18T08:40:45Z",
      "lastVisit": null,
      "totalTransactions": 0,
      "totalSpend": 0,
      "loyaltyPoints": 0,
      "medicalRecordId": "med-457",
      "hasActivePrescriptions": false,
      "insuranceInfo": {
        "provider": "Prudential",
        "policyNumber": "PRU87654321",
        "expiryDate": "2026-12-31"
      }
    }
  },
  "meta": {
    "timestamp": "2025-08-18T08:40:45Z"
  },
  "errors": null
}
```

### Update Customer

Updates an existing customer record.

**Endpoint**: `PUT /api/customers/{customerId}`

**Security**: JWT Authentication (requires `customers.write` permission)

#### Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `customerId` | string | Yes | Customer ID |

#### Request Body

```json
{
  "phone": "+6281234567892",
  "address": "789 Pine Street, Jakarta",
  "allergies": ["Sulfa", "Shellfish", "Latex"],
  "insuranceInfo": {
    "provider": "Prudential",
    "policyNumber": "PRU87654321",
    "expiryDate": "2027-12-31"
  }
}
```

#### Response

```json
{
  "success": true,
  "data": {
    "customer": {
      "id": "cust-124",
      "name": "Jane Smith",
      "phone": "+6281234567892",
      "email": "jane.smith@example.com",
      "address": "789 Pine Street, Jakarta",
      "dateOfBirth": "1990-08-20",
      "gender": "FEMALE",
      "bloodType": "B+",
      "allergies": ["Sulfa", "Shellfish", "Latex"],
      "chronicConditions": [],
      "registeredDate": "2025-08-18T08:40:45Z",
      "lastVisit": null,
      "totalTransactions": 0,
      "totalSpend": 0,
      "loyaltyPoints": 0,
      "medicalRecordId": "med-457",
      "hasActivePrescriptions": false,
      "insuranceInfo": {
        "provider": "Prudential",
        "policyNumber": "PRU87654321",
        "expiryDate": "2027-12-31"
      }
    }
  },
  "meta": {
    "timestamp": "2025-08-18T08:45:45Z"
  },
  "errors": null
}
```

### Get Customer Medical Record

Retrieves a customer's medical record.

**Endpoint**: `GET /api/customers/{customerId}/medical-record`

**Security**: JWT Authentication (requires `medical.read` permission)

#### Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `customerId` | string | Yes | Customer ID |

#### Response

```json
{
  "success": true,
  "data": {
    "medicalRecord": {
      "id": "med-456",
      "customerId": "cust-123",
      "bloodType": "A+",
      "allergies": ["Penicillin", "Peanuts"],
      "chronicConditions": ["Hypertension"],
      "medications": [
        {
          "name": "Amlodipine",
          "dosage": "10mg",
          "frequency": "Once daily",
          "startDate": "2025-01-15",
          "endDate": null
        }
      ],
      "visits": [
        {
          "date": "2025-08-15T14:22:45Z",
          "type": "CONSULTATION",
          "doctorName": "Dr. Robert Chen",
          "diagnosis": "Hypertension, stable",
          "notes": "Blood pressure 135/85, continue current medication"
        },
        {
          "date": "2025-07-12T10:15:30Z",
          "type": "CONSULTATION",
          "doctorName": "Dr. Robert Chen",
          "diagnosis": "Hypertension, stable",
          "notes": "Blood pressure 140/90, continue current medication"
        }
      ]
    }
  },
  "meta": {
    "timestamp": "2025-08-18T08:50:45Z"
  },
  "errors": null
}
```

### Add Medical Record Entry

Adds an entry to a customer's medical record.

**Endpoint**: `POST /api/customers/{customerId}/medical-record/entries`

**Security**: JWT Authentication (requires `medical.write` permission)

#### Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `customerId` | string | Yes | Customer ID |

#### Request Body

```json
{
  "type": "CONSULTATION",
  "doctorName": "Dr. Robert Chen",
  "diagnosis": "Upper respiratory infection",
  "notes": "Patient presents with cough, sore throat, and mild fever.",
  "vitalSigns": {
    "temperature": 37.8,
    "bloodPressure": "120/80",
    "pulse": 88,
    "respiratoryRate": 18
  },
  "prescriptions": [
    {
      "medicationName": "Paracetamol",
      "dosage": "500mg",
      "frequency": "Every 6 hours as needed",
      "quantity": 10,
      "instructions": "Take with food"
    },
    {
      "medicationName": "Amoxicillin",
      "dosage": "500mg",
      "frequency": "Every 8 hours",
      "quantity": 21,
      "instructions": "Complete the full course"
    }
  ]
}
```

#### Response

```json
{
  "success": true,
  "data": {
    "entry": {
      "id": "entry-789",
      "medicalRecordId": "med-456",
      "date": "2025-08-18T08:55:45Z",
      "type": "CONSULTATION",
      "doctorName": "Dr. Robert Chen",
      "diagnosis": "Upper respiratory infection",
      "notes": "Patient presents with cough, sore throat, and mild fever.",
      "vitalSigns": {
        "temperature": 37.8,
        "bloodPressure": "120/80",
        "pulse": 88,
        "respiratoryRate": 18
      },
      "prescriptions": [
        {
          "id": "rx-123",
          "medicationName": "Paracetamol",
          "dosage": "500mg",
          "frequency": "Every 6 hours as needed",
          "quantity": 10,
          "instructions": "Take with food",
          "status": "ACTIVE",
          "issuedAt": "2025-08-18T08:55:45Z"
        },
        {
          "id": "rx-124",
          "medicationName": "Amoxicillin",
          "dosage": "500mg",
          "frequency": "Every 8 hours",
          "quantity": 21,
          "instructions": "Complete the full course",
          "status": "ACTIVE",
          "issuedAt": "2025-08-18T08:55:45Z"
        }
      ]
    }
  },
  "meta": {
    "timestamp": "2025-08-18T08:55:45Z"
  },
  "errors": null
}
```

### Get Customer Prescriptions

Retrieves a customer's prescription history.

**Endpoint**: `GET /api/customers/{customerId}/prescriptions`

**Security**: JWT Authentication (requires `prescriptions.read` permission)

#### Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `customerId` | string | Yes | Customer ID |

#### Query Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `status` | string | No | Filter by status (ACTIVE, COMPLETED, CANCELLED) |
| `from` | string | No | Start date (YYYY-MM-DD) |
| `to` | string | No | End date (YYYY-MM-DD) |

#### Response

```json
{
  "success": true,
  "data": {
    "prescriptions": [
      {
        "id": "rx-123",
        "medicalRecordEntryId": "entry-789",
        "medicationName": "Paracetamol",
        "dosage": "500mg",
        "frequency": "Every 6 hours as needed",
        "quantity": 10,
        "instructions": "Take with food",
        "status": "ACTIVE",
        "issuedAt": "2025-08-18T08:55:45Z",
        "doctorName": "Dr. Robert Chen",
        "diagnosis": "Upper respiratory infection"
      },
      {
        "id": "rx-124",
        "medicalRecordEntryId": "entry-789",
        "medicationName": "Amoxicillin",
        "dosage": "500mg",
        "frequency": "Every 8 hours",
        "quantity": 21,
        "instructions": "Complete the full course",
        "status": "ACTIVE",
        "issuedAt": "2025-08-18T08:55:45Z",
        "doctorName": "Dr. Robert Chen",
        "diagnosis": "Upper respiratory infection"
      }
    ]
  },
  "meta": {
    "timestamp": "2025-08-18T09:00:45Z"
  },
  "errors": null
}
```

### Get Customer Loyalty

Retrieves a customer's loyalty program information.

**Endpoint**: `GET /api/customers/{customerId}/loyalty`

**Security**: JWT Authentication (requires `customers.read` permission)

#### Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `customerId` | string | Yes | Customer ID |

#### Response

```json
{
  "success": true,
  "data": {
    "loyalty": {
      "customerId": "cust-123",
      "points": 780,
      "tier": "SILVER",
      "pointsToNextTier": 220,
      "memberSince": "2024-11-10",
      "transactions": [
        {
          "date": "2025-08-15T14:22:45Z",
          "transactionId": "tx-456",
          "points": 45,
          "type": "EARN",
          "description": "Purchase"
        },
        {
          "date": "2025-07-28T16:10:30Z",
          "transactionId": "tx-455",
          "points": 38,
          "type": "EARN",
          "description": "Purchase"
        },
        {
          "date": "2025-07-05T09:45:15Z",
          "transactionId": null,
          "points": 100,
          "type": "REDEEM",
          "description": "Discount coupon"
        }
      ],
      "availableRewards": [
        {
          "id": "reward-123",
          "name": "10% Discount",
          "description": "10% off on your next purchase",
          "pointsCost": 200,
          "validityDays": 30
        },
        {
          "id": "reward-124",
          "name": "Free Delivery",
          "description": "Free delivery on your next order",
          "pointsCost": 150,
          "validityDays": 30
        }
      ]
    }
  },
  "meta": {
    "timestamp": "2025-08-18T09:05:45Z"
  },
  "errors": null
}
```

### Redeem Loyalty Points

Redeems customer loyalty points for a reward.

**Endpoint**: `POST /api/customers/{customerId}/loyalty/redeem`

**Security**: JWT Authentication (requires `customers.write` permission)

#### Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `customerId` | string | Yes | Customer ID |

#### Request Body

```json
{
  "rewardId": "reward-123",
  "notes": "Customer requested discount for upcoming purchase"
}
```

#### Response

```json
{
  "success": true,
  "data": {
    "redemption": {
      "id": "redemption-456",
      "customerId": "cust-123",
      "rewardId": "reward-123",
      "rewardName": "10% Discount",
      "pointsRedeemed": 200,
      "code": "DISC-12345",
      "issuedAt": "2025-08-18T09:10:45Z",
      "expiresAt": "2025-09-17T09:10:45Z",
      "status": "ACTIVE",
      "remainingPoints": 580
    }
  },
  "meta": {
    "timestamp": "2025-08-18T09:10:45Z"
  },
  "errors": null
}
```

### Send Customer Notification

Sends a notification to a customer.

**Endpoint**: `POST /api/customers/{customerId}/notifications`

**Security**: JWT Authentication (requires `notifications.write` permission)

#### Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `customerId` | string | Yes | Customer ID |

#### Request Body

```json
{
  "type": "SMS",
  "template": "PRESCRIPTION_READY",
  "variables": {
    "medicationName": "Amoxicillin",
    "readyTime": "4:00 PM today"
  },
  "scheduledAt": null
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `type` | string | Yes | Notification type (SMS, EMAIL, PUSH) |
| `template` | string | Yes | Template identifier |
| `variables` | object | No | Template variables |
| `scheduledAt` | string | No | Scheduled delivery time (ISO format) |

#### Response

```json
{
  "success": true,
  "data": {
    "notification": {
      "id": "notif-789",
      "customerId": "cust-123",
      "type": "SMS",
      "template": "PRESCRIPTION_READY",
      "status": "SENT",
      "sentAt": "2025-08-18T09:15:45Z"
    }
  },
  "meta": {
    "timestamp": "2025-08-18T09:15:45Z"
  },
  "errors": null
}
```

## Error Codes

| Code | Description |
|------|-------------|
| `CUSTOMER_NOT_FOUND` | Customer ID not found |
| `DUPLICATE_CUSTOMER` | Customer with same phone/email already exists |
| `MEDICAL_RECORD_ACCESS_DENIED` | User lacks permission to access medical records |
| `PRESCRIPTION_EXPIRED` | Prescription has expired |
| `INSUFFICIENT_POINTS` | Insufficient loyalty points for redemption |
| `NOTIFICATION_FAILED` | Failed to send notification |

## Implementation Notes

### Customer Data Privacy

1. All customer data is encrypted at rest
2. Sensitive medical information requires elevated permissions
3. Data access is fully audited with timestamp and user information
4. Customers can request data export or deletion

### Loyalty Program Tiers

The loyalty program has the following tiers:

| Tier | Points Required | Benefits |
|------|----------------|----------|
| BRONZE | 0 | Basic rewards, standard pricing |
| SILVER | 500 | 5% discount, exclusive promotions |
| GOLD | 1000 | 10% discount, free delivery, priority service |
| PLATINUM | 2500 | 15% discount, personal account manager, priority prescriptions |

Points are earned at a rate of 1 point per 1,000 IDR spent.

### Prescription Security

1. Prescription endpoints implement additional security checks
2. Only authorized medical staff can create prescriptions
3. Audit trail for all prescription activities
4. Digital signature support for prescription validation

## Swagger / OpenAPI Specification

```yaml
openapi: 3.0.0
info:
  title: FARMANESIA-EVO Customer API
  description: API endpoints for customer management
  version: 1.0.0
servers:
  - url: https://api.farmanesia.com/v1
    description: Production server
  - url: https://api-staging.farmanesia.com/v1
    description: Staging server
  - url: http://localhost:7071/api
    description: Development server

paths:
  /customers:
    get:
      summary: List customers
      description: Retrieves a paginated list of customers
      tags:
        - Customers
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
          description: Search term for name, phone, or email
      responses:
        '200':
          description: List of customers
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/CustomerListResponse'
    post:
      summary: Create customer
      description: Creates a new customer record
      tags:
        - Customers
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/CustomerCreate'
      responses:
        '200':
          description: Customer created
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/CustomerResponse'

components:
  schemas:
    CustomerCreate:
      type: object
      required:
        - name
        - phone
      properties:
        name:
          type: string
        phone:
          type: string
        email:
          type: string
          format: email
        address:
          type: string
        dateOfBirth:
          type: string
          format: date
        gender:
          type: string
          enum: [MALE, FEMALE, OTHER]
        bloodType:
          type: string
        allergies:
          type: array
          items:
            type: string
        insuranceInfo:
          type: object
          properties:
            provider:
              type: string
            policyNumber:
              type: string
            expiryDate:
              type: string
              format: date

    CustomerResponse:
      type: object
      properties:
        success:
          type: boolean
          example: true
        data:
          type: object
          properties:
            customer:
              $ref: '#/components/schemas/Customer'
        meta:
          $ref: '#/components/schemas/Meta'
        errors:
          type: null

    CustomerListResponse:
      type: object
      properties:
        success:
          type: boolean
          example: true
        data:
          type: object
          properties:
            customers:
              type: array
              items:
                $ref: '#/components/schemas/Customer'
        meta:
          $ref: '#/components/schemas/PaginationMeta'
        errors:
          type: null

    Customer:
      type: object
      properties:
        id:
          type: string
        name:
          type: string
        phone:
          type: string
        email:
          type: string
        address:
          type: string
        dateOfBirth:
          type: string
          format: date
        gender:
          type: string
        bloodType:
          type: string
        allergies:
          type: array
          items:
            type: string
        chronicConditions:
          type: array
          items:
            type: string
        registeredDate:
          type: string
          format: date-time
        lastVisit:
          type: string
          format: date-time
        totalTransactions:
          type: integer
        totalSpend:
          type: number
        loyaltyPoints:
          type: integer
        medicalRecordId:
          type: string
        hasActivePrescriptions:
          type: boolean
        insuranceInfo:
          type: object
          properties:
            provider:
              type: string
            policyNumber:
              type: string
            expiryDate:
              type: string
              format: date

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
