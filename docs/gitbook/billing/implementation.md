# Billing Module Implementation Guide

## Overview

This implementation guide provides practical instructions for developers working on the Billing Module in FARMANESIA-EVO. It covers common development scenarios, integration points with other modules, and best practices for maintaining and extending the module.

## Prerequisites

Before implementing changes to the Billing Module, ensure you have:

1. PostgreSQL database configured with the necessary tables
2. Node.js environment set up for backend development
3. Next.js development environment for frontend
4. Understanding of the red-orange design scheme used throughout the project

## Development Environment Setup

### Local Environment Variables

Create a `.env.local` file with the following variables:

```
# Database Connection
DATABASE_URL=postgres://username:password@localhost:5432/farmanesia
SHADOW_DATABASE_URL=postgres://username:password@localhost:5432/farmanesia_shadow

# NextAuth Configuration
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-nextauth-secret

# Payment Processing (if applicable)
PAYMENT_GATEWAY_API_KEY=your-payment-gateway-api-key
PAYMENT_GATEWAY_SECRET=your-payment-gateway-secret
```

### Database Migrations

To set up the required database tables, run the Sequelize migrations:

```bash
# Navigate to project root
cd /path/to/FARMANESIA-EVO

# Run migrations
npx sequelize-cli db:migrate
```

This will create the necessary tables including `Invoices`, `SubscriptionPackages`, `SubscriptionFeatures`, and `FreeTrials`.

## Common Implementation Scenarios

### Adding a New Subscription Package

1. **Create the Package in Database**

   Use Sequelize to create a new subscription package:

   ```javascript
   // Example: Creating a new subscription package
   const newPackage = await models.SubscriptionPackage.create({
     name: 'Premium Plus',
     description: 'Enhanced features for growing pharmacies',
     monthlyPrice: 399000,
     annualPrice: 3990000,
     features: JSON.stringify(['feature1', 'feature2', 'feature3']),
     isActive: true
   });
   ```

2. **Update Frontend Options**

   Add the new package to the frontend options in the subscription selection components.

   ```tsx
   // Example: Adding a new package option to a dropdown
   const subscriptionOptions = [
     { value: 'basic', label: 'Basic', price: 149000 },
     { value: 'professional', label: 'Professional', price: 299000 },
     { value: 'premium-plus', label: 'Premium Plus', price: 399000 }, // New option
     { value: 'enterprise', label: 'Enterprise', price: 499000 }
   ];
   ```

### Implementing a New Payment Method

1. **Backend Implementation**

   Add the payment method to the payment processing service:

   ```javascript
   // server/services/paymentService.js
   
   async function processPayment(invoiceId, paymentMethod, amount) {
     switch (paymentMethod) {
       case 'bank_transfer':
         return processBankTransfer(invoiceId, amount);
       case 'credit_card':
         return processCreditCard(invoiceId, amount);
       case 'qris':
         return processQRIS(invoiceId, amount);
       case 'new_payment_method': // New method
         return processNewPaymentMethod(invoiceId, amount);
       default:
         throw new Error('Unsupported payment method');
     }
   }
   
   async function processNewPaymentMethod(invoiceId, amount) {
     // Implementation for new payment method
     // ...
     return {
       success: true,
       transactionId: 'trans-123',
       timestamp: new Date()
     };
   }
   ```

2. **Frontend Implementation**

   Add the payment method option to the frontend:

   ```tsx
   // Example: Adding a new payment method
   const paymentMethods = [
     { value: 'bank_transfer', label: 'Bank Transfer' },
     { value: 'credit_card', label: 'Credit/Debit Card' },
     { value: 'qris', label: 'QRIS' },
     { value: 'new_payment_method', label: 'New Payment Method' } // New method
   ];
   ```

### Creating a Custom Invoice Report

1. **Backend Implementation**

   Create an API endpoint for the report:

   ```javascript
   // pages/api/billing/reports/custom-report.ts
   
   import { NextApiRequest, NextApiResponse } from 'next';
   import { getServerSession } from 'next-auth/next';
   import { authOptions } from '../../auth/[...nextauth]';
   import { sequelize } from '../../../../server/sequelize/models';
   
   export default async function handler(req: NextApiRequest, res: NextApiResponse) {
     // Auth check
     const session = await getServerSession(req, res, authOptions);
     if (!session) {
       return res.status(401).json({ error: "Unauthorized" });
     }
     
     const { startDate, endDate, status } = req.query;
     
     try {
       // Query parameters validation
       if (!startDate || !endDate) {
         return res.status(400).json({ error: "Start date and end date are required" });
       }
       
       // Generate report from database
       const reports = await sequelize.models.Invoice.findAll({
         where: {
           issueDate: {
             [sequelize.Op.between]: [startDate, endDate]
           },
           ...(status && { status })
         },
         include: [
           {
             model: sequelize.models.Partner,
             as: 'partner',
             attributes: ['id', 'name', 'email']
           },
           {
             model: sequelize.models.SubscriptionPackage,
             as: 'package',
             attributes: ['name']
           }
         ],
         order: [['issueDate', 'DESC']]
       });
       
       // Calculate totals and other statistics
       const totalAmount = reports.reduce((sum, invoice) => sum + Number(invoice.amount), 0);
       const countByStatus = reports.reduce((acc, invoice) => {
         acc[invoice.status] = (acc[invoice.status] || 0) + 1;
         return acc;
       }, {});
       
       return res.status(200).json({
         reports,
         totalAmount,
         countByStatus,
         startDate,
         endDate
       });
     } catch (error) {
       console.error("Error generating custom report:", error);
       return res.status(500).json({ 
         error: "Failed to generate report",
         fallback: true,
         // Provide fallback mock data
         reports: [],
         totalAmount: 0,
         countByStatus: {}
       });
     }
   }
   ```

2. **Frontend Implementation**

   Create a report component:

   ```tsx
   // components/reports/CustomInvoiceReport.tsx
   
   import React, { useState, useEffect } from 'react';
   import { Card, DatePicker, Select, Button, Table } from 'your-ui-library';
   
   const CustomInvoiceReport = () => {
     const [startDate, setStartDate] = useState<Date>(new Date(new Date().setMonth(new Date().getMonth() - 1)));
     const [endDate, setEndDate] = useState<Date>(new Date());
     const [status, setStatus] = useState<string>('');
     const [reports, setReports] = useState([]);
     const [isLoading, setIsLoading] = useState(false);
     const [stats, setStats] = useState({ totalAmount: 0, countByStatus: {} });
     
     const fetchReport = async () => {
       setIsLoading(true);
       try {
         const response = await fetch(
           `/api/billing/reports/custom-report?startDate=${startDate.toISOString().split('T')[0]}&endDate=${endDate.toISOString().split('T')[0]}${status ? `&status=${status}` : ''}`
         );
         
         if (!response.ok) throw new Error('Failed to fetch report');
         
         const data = await response.json();
         setReports(data.reports);
         setStats({
           totalAmount: data.totalAmount,
           countByStatus: data.countByStatus
         });
       } catch (error) {
         console.error(error);
         // Use fallback data
         setReports([]);
         setStats({ totalAmount: 0, countByStatus: {} });
       } finally {
         setIsLoading(false);
       }
     };
     
     // More component implementation...
     
     return (
       <div className="space-y-6">
         <Card className="p-4 border border-red-100 bg-white">
           <h2 className="text-xl font-bold text-gray-800 mb-4">Custom Invoice Report</h2>
           
           {/* Report filters */}
           <div className="flex flex-wrap gap-4 mb-4">
             <DatePicker
               label="Start Date"
               value={startDate}
               onChange={setStartDate}
               className="border-red-100 focus:border-red-500"
             />
             <DatePicker
               label="End Date"
               value={endDate}
               onChange={setEndDate}
               className="border-red-100 focus:border-red-500"
             />
             <Select
               label="Status"
               value={status}
               onChange={setStatus}
               options={[
                 { value: '', label: 'All Statuses' },
                 { value: 'paid', label: 'Paid' },
                 { value: 'pending', label: 'Pending' },
                 { value: 'overdue', label: 'Overdue' }
               ]}
               className="border-red-100 focus:border-red-500"
             />
             <Button
               onClick={fetchReport}
               className="bg-gradient-to-r from-red-600 to-orange-500 text-white"
               loading={isLoading}
             >
               Generate Report
             </Button>
           </div>
           
           {/* Report statistics */}
           {/* ...stats display... */}
           
           {/* Report table */}
           {/* ...table component... */}
         </Card>
       </div>
     );
   };
   
   export default CustomInvoiceReport;
   ```

## Integration with Other Modules

### Integration with Partner Management

When creating a new partner in the Partner Management module, you'll need to set up a free trial:

```javascript
// Example: Creating a free trial when registering a new partner
async function registerPartnerWithFreeTrial(partnerData, subscriptionPackageId) {
  // Start a transaction to ensure data consistency
  const t = await sequelize.transaction();
  
  try {
    // Create the partner
    const partner = await sequelize.models.Partner.create(partnerData, { transaction: t });
    
    // Set up free trial
    const startDate = new Date();
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + 30); // 30-day trial
    
    await sequelize.models.FreeTrial.create({
      partnerId: partner.id,
      subscriptionPackageId,
      startDate,
      endDate,
      status: 'active',
      convertedToSubscription: false,
    }, { transaction: t });
    
    // Commit transaction
    await t.commit();
    
    return partner;
  } catch (error) {
    // Rollback transaction on error
    await t.rollback();
    throw error;
  }
}
```

### Integration with Finance Module

When an invoice is paid, update the finance records:

```javascript
// Example: Recording a payment in the finance module
async function recordInvoicePayment(invoiceId, paymentData) {
  const t = await sequelize.transaction();
  
  try {
    // Update invoice status
    const invoice = await sequelize.models.Invoice.findByPk(invoiceId, { transaction: t });
    if (!invoice) throw new Error('Invoice not found');
    
    invoice.status = 'paid';
    invoice.paidDate = new Date();
    invoice.paymentMethod = paymentData.method;
    await invoice.save({ transaction: t });
    
    // Record the revenue in finance module
    await sequelize.models.Revenue.create({
      partnerId: invoice.partnerId,
      amount: invoice.amount,
      description: `Invoice payment: ${invoice.invoiceNumber}`,
      category: 'subscription',
      paymentMethod: paymentData.method,
      date: new Date(),
    }, { transaction: t });
    
    // Commit transaction
    await t.commit();
    
    return invoice;
  } catch (error) {
    // Rollback transaction on error
    await t.rollback();
    throw error;
  }
}
```

### Integration with Notification System

When invoices are generated or approaching due dates, send notifications:

```javascript
// Example: Sending invoice notification
async function sendInvoiceNotification(invoice, notificationType) {
  // Get partner details
  const partner = await sequelize.models.Partner.findByPk(invoice.partnerId);
  if (!partner) throw new Error('Partner not found');
  
  // Prepare notification data
  const notificationData = {
    type: notificationType, // 'invoice_created', 'invoice_due', 'payment_received', etc.
    recipientId: partner.id,
    recipientEmail: partner.email,
    subject: '',
    message: '',
    metadata: {
      invoiceId: invoice.id,
      invoiceNumber: invoice.invoiceNumber,
      amount: invoice.amount,
    }
  };
  
  // Set subject and message based on notification type
  switch (notificationType) {
    case 'invoice_created':
      notificationData.subject = 'New Invoice Generated';
      notificationData.message = `Invoice ${invoice.invoiceNumber} has been generated for IDR ${invoice.amount}. Due date: ${invoice.dueDate}.`;
      break;
    case 'invoice_due':
      notificationData.subject = 'Invoice Payment Reminder';
      notificationData.message = `Your invoice ${invoice.invoiceNumber} for IDR ${invoice.amount} is due on ${invoice.dueDate}.`;
      break;
    case 'payment_received':
      notificationData.subject = 'Payment Received';
      notificationData.message = `We have received your payment for invoice ${invoice.invoiceNumber}. Thank you!`;
      break;
    default:
      notificationData.subject = 'Invoice Notification';
      notificationData.message = `Notification regarding invoice ${invoice.invoiceNumber}.`;
  }
  
  // Send the notification
  try {
    await sequelize.models.Notification.create(notificationData);
    
    // If email service is configured, send email
    // await emailService.sendEmail(notificationData);
    
    return true;
  } catch (error) {
    console.error('Failed to send notification:', error);
    return false;
  }
}
```

## Error Handling Best Practices

Follow these principles to maintain the project's established error handling strategy:

1. **Data Mock First Approach**

   Always initialize UI with mock data before making API calls:

   ```tsx
   // Example: Data Mock First approach
   const [invoices, setInvoices] = useState(mockInvoices); // Start with mock data
   const [isLoading, setIsLoading] = useState(true);
   const [error, setError] = useState(null);
   
   useEffect(() => {
     const fetchInvoices = async () => {
       try {
         const response = await fetch('/api/billing/invoices');
         if (!response.ok) throw new Error('Failed to fetch invoices');
         
         const data = await response.json();
         setInvoices(data.invoices); // Replace mock data with real data
       } catch (error) {
         console.error(error);
         // Keep using the mock data that was set initially
         setError('Failed to load invoices. Using fallback data.');
       } finally {
         setIsLoading(false);
       }
     };
     
     fetchInvoices();
   }, []);
   ```

2. **API Endpoint Fallbacks**

   Always include fallback data in API error responses:

   ```javascript
   // Example: API with fallback data
   export default async function handler(req: NextApiRequest, res: NextApiResponse) {
     try {
       // Database query
       const result = await sequelize.models.SomeModel.findAll();
       
       return res.status(200).json(result);
     } catch (error) {
       console.error("API Error:", error);
       
       // Return fallback data
       return res.status(500).json({
         error: "An error occurred while fetching data",
         fallback: true,
         data: mockData // Include appropriate mock data
       });
     }
   }
   ```

3. **Transaction Handling**

   Use transactions for operations that modify multiple tables:

   ```javascript
   // Example: Using transactions
   async function performComplexOperation() {
     const t = await sequelize.transaction();
     
     try {
       // Multiple database operations...
       
       await t.commit();
       return { success: true };
     } catch (error) {
       await t.rollback();
       throw error;
     }
   }
   ```

## UI Implementation Guidelines

### Color Scheme Consistency

Always use the project's red-orange color scheme for UI elements:

```tsx
// Correct color use for buttons
<button className="bg-gradient-to-r from-red-600 to-orange-500 text-white px-4 py-2 rounded-md">
  Submit
</button>

// Correct use for hover states
<div className="border border-red-100 hover:bg-red-50 text-gray-800 hover:text-red-600">
  Hover me
</div>

// Correct use for active/selected states
<div className={`${isActive ? 'bg-gradient-to-r from-red-600 to-orange-500 text-white' : 'bg-white text-gray-800'}`}>
  Active state
</div>
```

### Card Container Pattern

Follow the card container pattern used throughout the application:

```tsx
// Example: Card container pattern
<div className="bg-white rounded-lg shadow-sm border border-red-100 p-4">
  <h3 className="text-lg font-semibold text-gray-800 mb-2">Card Title</h3>
  <div className="space-y-2">
    {/* Card content here */}
  </div>
</div>
```

### Loading States

Implement proper loading states for async operations:

```tsx
// Example: Loading state
{isLoading ? (
  <div className="animate-pulse space-y-4">
    <div className="h-4 bg-gray-200 rounded w-1/3"></div>
    <div className="h-8 bg-gray-200 rounded w-2/3"></div>
    <div className="h-4 bg-gray-200 rounded w-1/2"></div>
  </div>
) : (
  // Actual content here
)}
```

## Testing Guidelines

### Unit Testing

Write unit tests for critical billing functions:

```javascript
// Example: Unit test for invoice generation
describe('Invoice Generation', () => {
  it('should generate an invoice with correct data', async () => {
    // Test implementation
    const invoiceData = {
      partnerId: 'test-partner-id',
      subscriptionPackageId: 'test-package-id',
      amount: 149000,
      period: '1 Month'
    };
    
    const invoice = await generateInvoice(invoiceData);
    
    expect(invoice).toHaveProperty('id');
    expect(invoice).toHaveProperty('invoiceNumber');
    expect(invoice.partnerId).toBe(invoiceData.partnerId);
    expect(invoice.amount).toBe(invoiceData.amount);
    expect(invoice.status).toBe('pending');
  });
  
  it('should handle errors during invoice generation', async () => {
    // Test error handling
    // ...
  });
});
```

### Integration Testing

Test integration with other modules:

```javascript
// Example: Integration test for payment processing
describe('Payment Processing', () => {
  it('should update finance records when invoice is paid', async () => {
    // Test implementation
    // ...
  });
  
  it('should send notification when payment is received', async () => {
    // Test implementation
    // ...
  });
});
```

## Deployment

### Database Migrations

Before deploying new features, ensure database migrations are created:

```bash
# Generate a migration for subscription features
npx sequelize-cli migration:generate --name add-subscription-feature

# Edit the generated migration file
# Then apply the migration
npx sequelize-cli db:migrate
```

### Environment Variables

Make sure all required environment variables are set in the Netlify deployment:

```
DATABASE_URL=postgres://username:password@production-db-host/farmanesia
NEXTAUTH_URL=https://farmanesia-evo.netlify.app
NEXTAUTH_SECRET=your-production-nextauth-secret
PAYMENT_GATEWAY_API_KEY=your-production-key
PAYMENT_GATEWAY_SECRET=your-production-secret
```

## Troubleshooting

### Common Issues and Solutions

1. **Invoice Numbers Not Generating Correctly**

   Check the hook implementation in the Invoice model:

   ```javascript
   // Correct hook implementation
   hooks: {
     beforeCreate: (invoice) => {
       if (!invoice.invoiceNumber) {
         const today = new Date();
         const year = today.getFullYear();
         const month = String(today.getMonth() + 1).padStart(2, '0');
         const random = Math.floor(1000 + Math.random() * 9000);
         invoice.invoiceNumber = `INV-${year}${month}-${random}`;
       }
     }
   }
   ```

2. **Free Trial Status Not Updating**

   Implement a daily cron job to update trial statuses:

   ```javascript
   // Example: Cron job to update free trial statuses
   async function updateFreeTrialStatuses() {
     const today = new Date();
     
     try {
       // Find trials that need status update
       const trials = await sequelize.models.FreeTrial.findAll({
         where: {
           status: ['active', 'expiring'],
           convertedToSubscription: false
         }
       });
       
       // Update each trial status
       for (const trial of trials) {
         const daysLeft = Math.ceil((new Date(trial.endDate) - today) / (1000 * 60 * 60 * 24));
         
         if (daysLeft <= 0) {
           trial.status = 'expired';
         } else if (daysLeft <= 5) {
           trial.status = 'expiring';
         }
         
         await trial.save();
       }
       
       console.log(`Updated ${trials.length} free trial statuses`);
     } catch (error) {
       console.error('Error updating free trial statuses:', error);
     }
   }
   ```

3. **Payment Integration Issues**

   Check payment gateway connection and credentials:

   ```javascript
   // Example: Verifying payment gateway connection
   async function verifyPaymentGatewayConnection() {
     try {
       // Test API call to payment gateway
       const result = await paymentGateway.testConnection();
       return { success: true, message: 'Connection successful' };
     } catch (error) {
       return { 
         success: false, 
         message: 'Connection failed', 
         error: error.message 
       };
     }
   }
   ```

## Best Practices Summary

1. **Follow Established Patterns**
   - Use the red-orange color scheme
   - Implement card-based containers
   - Follow the "Data Mock First" approach
   - Use proper error handling with fallbacks

2. **Database Operations**
   - Use transactions for complex operations
   - Create proper migrations for schema changes
   - Validate data before persisting

3. **API Development**
   - Authenticate all endpoints
   - Include fallback data in error responses
   - Use proper status codes

4. **Frontend Development**
   - Maintain consistent styling
   - Implement proper loading states
   - Handle errors gracefully with fallbacks

5. **Integration**
   - Use transactions when working across modules
   - Implement proper event-based notifications
   - Maintain data consistency between modules

By following these guidelines, you'll ensure that your contributions to the Billing Module remain consistent with the overall architecture and design principles of the FARMANESIA-EVO project.
