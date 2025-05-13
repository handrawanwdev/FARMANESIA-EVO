# Billing and Subscription Module

## Overview

The Billing and Subscription Module manages partner subscriptions, invoices, and free trials for the FARMANESIA-EVO platform. This module is crucial for partner lifecycle management, revenue tracking, and subscription plan administration.

## Key Features

- Invoice management (creation, tracking, payment processing)
- Free trial management (registration, monitoring, conversion)
- Subscription package configuration and pricing
- Payment method integration
- Automated billing workflows and notifications
- Revenue analytics and reporting

## Architecture

### Frontend Components

The Billing Module frontend is built with Next.js and TypeScript, following a component-based architecture:

```
/pages/partner-admin/billing/
├── components/              # Reusable UI components
│   ├── BillingStats.tsx     # Displays billing statistics
│   ├── BillingTabs.tsx      # Tab navigation for billing views
│   ├── FreeTrialsTable.tsx  # Displays free trial pharmacies
│   ├── InvoicesTable.tsx    # Displays invoice data
│   ├── Pagination.tsx       # Pagination control for tables
│   ├── SearchAndFilter.tsx  # Search and filtering controls
│   └── StatusBadge.tsx      # Visual badge for status display
├── types.ts                 # Type definitions for billing data
├── data.ts                  # Mock data and fallback data handlers
└── index.tsx                # Main billing page
```

### Backend Components

The backend is implemented using Express.js with Sequelize ORM for database operations:

```
/pages/api/billing/
├── free-trials/            # Free trial management endpoints
├── invoices/               # Invoice management endpoints
├── payment-methods.ts      # Payment method configurations
├── plans.ts                # Subscription plan management
└── billing-sequelize.ts    # Core billing logic using Sequelize
```

### Database Schema

The billing module uses the following database models:

#### Invoice

Tracks billing information for partners:

```javascript
Invoice {
  id                   // UUID primary key
  invoiceNumber        // Unique invoice identifier (e.g., INV-20250501-1001)
  partnerId            // Foreign key to Partners table
  subscriptionPackageId // Foreign key to SubscriptionPackages table
  amount               // Invoice amount (decimal)
  status               // ENUM: 'paid', 'pending', 'overdue', 'canceled'
  issueDate            // Date invoice issued
  dueDate              // Payment due date
  paidDate             // Date payment received (nullable)
  paymentMethod        // Method of payment (e.g., 'bank_transfer')
  period               // Billing period description
  periodStart          // Start date of the subscription period
  periodEnd            // End date of the subscription period
  notes                // Additional information
  createdAt            // Record creation timestamp
  updatedAt            // Record update timestamp
}
```

#### SubscriptionPackage

Defines available subscription plans and pricing:

```javascript
SubscriptionPackage {
  id                   // UUID primary key
  name                 // Package name (e.g., 'Basic', 'Professional', 'Enterprise')
  description          // Detailed description of the package
  monthlyPrice         // Monthly subscription price
  annualPrice          // Annual subscription price (usually discounted)
  features             // JSON array of included features
  isActive             // Whether this package is currently available
  createdAt            // Record creation timestamp
  updatedAt            // Record update timestamp
}
```

#### SubscriptionFeature

Details features available in subscription packages:

```javascript
SubscriptionFeature {
  id                   // UUID primary key
  name                 // Feature name
  description          // Feature description
  category             // Feature category for grouping
  isActive             // Whether this feature is currently available
  createdAt            // Record creation timestamp
  updatedAt            // Record update timestamp
}
```

#### FreeTrial

Manages pharmacy free trial periods:

```javascript
FreeTrial {
  id                   // UUID primary key
  partnerId            // Foreign key to Partners table
  subscriptionPackageId // Foreign key to SubscriptionPackages table
  startDate            // Free trial start date
  endDate              // Free trial end date
  status               // ENUM: 'active', 'expiring', 'expired', 'converted'
  convertedToSubscription // Boolean indicating if converted to paid
  conversionDate       // Date when converted to paid subscription
  createdAt            // Record creation timestamp
  updatedAt            // Record update timestamp
}
```

## API Endpoints

### Invoices

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/billing/invoices` | GET | Retrieve invoice list with optional filtering |
| `/api/billing/invoices/:id` | GET | Get detailed information about a specific invoice |
| `/api/billing/invoices/:id/pay` | POST | Record payment for an invoice |

### Free Trials

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/billing/free-trials` | GET | List all free trials with status information |
| `/api/billing/free-trials/:id` | GET | Get specific free trial details |
| `/api/billing/free-trials/:id/convert` | POST | Convert a free trial to a paid subscription |

### Subscription Plans

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/billing/plans` | GET | List all available subscription plans |
| `/api/billing/plans/:id` | GET | Get detailed information about a specific plan |

### Billing Statistics

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/billing` | GET | Get overall billing statistics (totals, counts by status) |

## UI Component Design

The Billing Module follows the FARMANESIA-EVO design system with a red-orange color scheme:

### Color Scheme
- Primary gradient: `bg-gradient-to-r from-red-600 to-orange-500`
- Accent elements: `text-red-600`, `border-red-100`
- Status indicators:
  - Paid: `green-500`
  - Pending: `yellow-500`
  - Overdue: `red-600`
  - Expired: `gray-500`

### Components

#### BillingStats
Displays key financial metrics with card-based UI and numerical statistics using the red-orange gradient for headers.

#### StatusBadge
Visual indicator for different statuses using appropriate colors:
- Paid: Green with checkmark icon
- Pending: Yellow with clock icon
- Overdue: Red with warning icon
- Expired/Canceled: Gray with X icon

#### InvoicesTable and FreeTrialsTable
Responsive tables with sorting, pagination, and status filtering, with the following features:
- Consistent card container with `border-red-100` and white background
- Hover effects on rows with subtle `bg-red-50` highlighting
- Action buttons using the red-orange gradient

## Integration with Other Modules

The Billing Module integrates with:

1. **Partner Management Module**
   - User account lifecycle from free trial to paid subscription
   - Partner profile information for billing

2. **Finance Module**
   - Revenue tracking and reporting
   - Payment reconciliation

3. **Admin Dashboard**
   - Overall subscription analytics
   - Partner lifecycle management

## Error Handling and Fallbacks

Following the project's established "Data Mock First" approach:

1. All UI components initialize with mock data during loading
2. API endpoints fetch actual data from database with proper error handling
3. If database queries fail, structured fallback to predefined mock data occurs
4. Error states never show blank UI but rather informative messages with the option to retry

## Deployment and Environment Configuration

The Billing Module requires the following environment variables:

```
DATABASE_URL=postgres://user:password@localhost:5432/farmanesia
PAYMENT_GATEWAY_API_KEY=your_payment_gateway_key
PAYMENT_GATEWAY_SECRET=your_payment_gateway_secret
NOTIFICATION_API_KEY=your_notification_service_key
```

## Security Considerations

1. All API endpoints enforce authentication via getServerSession
2. Role-based access control restricts billing operations to authorized personnel
3. Payment information is securely handled and not stored directly in the database
4. Audit logging tracks all billing-related operations
