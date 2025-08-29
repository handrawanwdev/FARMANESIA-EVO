# Finance Module - Detailed Usage Instructions

## Table of Contents
1. [Getting Started](#getting-started)
2. [Dashboard Overview](#dashboard-overview)
3. [Income Management](#income-management)
4. [Expense Management](#expense-management)
5. [Transfer Operations](#transfer-operations)
6. [Invoice Management](#invoice-management)
7. [Ledger Operations](#ledger-operations)
8. [Financial Reports](#financial-reports)
9. [Troubleshooting](#troubleshooting)

## Getting Started

### System Requirements
- **Browser**: Chrome 90+, Firefox 88+, Safari 14+, Edge 90+
- **Screen Resolution**: Minimum 1024x768, Recommended 1920x1080
- **Internet Connection**: Required for real-time data sync
- **User Role**: ADMIN, MANAGER, or FINANCE role required

### Initial Setup
1. **Login**: Access system with valid credentials
2. **Role Verification**: Ensure proper finance module permissions
3. **Dashboard Access**: Navigate to `/finance` from main menu
4. **Data Sync**: Wait for initial data load (may show mock data if offline)

## Dashboard Overview

### Key Metrics Display
The finance dashboard shows 8 primary financial indicators:

```
┌─────────────────┬─────────────────┬─────────────────┬─────────────────┐
│ Total Income    │ Total Expenses  │ Net Profit      │ Cash on Hand    │
│ Rp 45,250,000   │ Rp 32,180,000   │ Rp 13,070,000   │ Rp 8,500,000    │
└─────────────────┴─────────────────┴─────────────────┴─────────────────┘
┌─────────────────┬─────────────────┬─────────────────┬─────────────────┐
│ Accounts Recv.  │ Accounts Pay.   │ Asset Value     │ Inventory Value │
│ Rp 12,300,000   │ Rp 8,750,000    │ Rp 125,000,000  │ Rp 45,600,000   │
└─────────────────┴─────────────────┴─────────────────┴─────────────────┘
```

### Navigation Menu
- **Dashboard**: Overview and key metrics
- **Income**: Revenue transactions and management
- **Expenses**: Expense tracking and approval
- **Transfers**: Inter-account transfers
- **Ledger**: Double-entry bookkeeping
- **Invoices**: Invoice management and payments
- **Reports**: Financial statements and analytics

## Income Management

### Adding New Income Transaction

1. **Access Income Page**
   ```
   Navigation: Finance → Income
   ```

2. **Click "Add Income" Button**
   - Located in top-right corner
   - Opens income transaction form

3. **Fill Required Fields**
   ```
   Date: [Select transaction date]
   Amount: [Enter amount in IDR]
   Category: [Select from dropdown]
   Description: [Brief description]
   Payment Method: [Cash/Bank/E-wallet]
   Account: [Select destination account]
   ```

4. **Optional Fields**
   ```
   Reference Number: [External reference]
   Notes: [Additional details]
   Attachments: [Upload receipts/documents]
   ```

5. **Submit Transaction**
   - Click "Save Income" button
   - System validates data
   - Creates ledger entries automatically
   - Updates account balance

### Income Categories
- **Penjualan**: Product sales revenue
- **Layanan**: Service income
- **Kemitraan**: Partnership income
- **Investasi**: Investment returns
- **Lain-lain**: Other income sources

### Bulk Import Process
1. **Download Template**
   ```
   Actions → Export → Download Excel Template
   ```

2. **Fill Template Data**
   ```
   Columns: Date, Amount, Category, Description, Account
   Format: YYYY-MM-DD for dates, numbers without currency symbols
   ```

3. **Import File**
   ```
   Actions → Import → Select Excel File → Validate → Import
   ```

## Expense Management

### Creating Expense Transaction

1. **Navigate to Expenses**
   ```
   Finance → Expenses → Add Expense
   ```

2. **Expense Form Fields**
   ```
   Required:
   - Date: Transaction date
   - Amount: Expense amount
   - Category: Expense category
   - Description: Purpose of expense
   - Account: Source account
   
   Optional:
   - Vendor: Supplier/vendor name
   - Receipt: Upload receipt image
   - Project: Link to project (if applicable)
   ```

3. **Approval Process**
   ```
   Amount < 500K: Auto-approved
   500K - 2M: Supervisor approval
   2M - 10M: Manager approval
   > 10M: Admin approval
   ```

### Expense Categories
- **Pembelian Produk**: Product purchases
- **Gaji Karyawan**: Staff salaries
- **Operasional**: Operational expenses
- **Marketing**: Marketing and advertising
- **Maintenance**: Equipment maintenance
- **Pajak**: Tax payments

### Approval Workflow
1. **Submit Expense**: User creates expense request
2. **System Check**: Automatic amount threshold check
3. **Approval Queue**: Routed to appropriate approver
4. **Notification**: Approver receives email/system notification
5. **Decision**: Approve, reject, or escalate
6. **Execution**: Approved expenses processed automatically

## Transfer Operations

### Inter-Account Transfers

1. **Access Transfer Page**
   ```
   Finance → Transfers → New Transfer
   ```

2. **Transfer Form**
   ```
   Source Account: [Select from dropdown]
   Destination Account: [Select different account]
   Amount: [Transfer amount]
   Description: [Transfer purpose]
   Reference: [Optional reference number]
   ```

3. **Validation Rules**
   - Source ≠ Destination account
   - Sufficient source account balance
   - Positive transfer amount
   - Valid account selections

4. **Processing Steps**
   ```
   1. Validate transfer data
   2. Check source balance
   3. Lock accounts (prevent concurrent modifications)
   4. Deduct from source
   5. Add to destination
   6. Create transfer record
   7. Generate ledger entries
   8. Unlock accounts
   9. Send confirmations
   ```

### Account Types
- **Cash**: Physical cash accounts
- **Bank**: Bank account balances
- **E-wallet**: Digital wallet balances
- **Investment**: Investment account balances

## Invoice Management

### Creating Supplier Invoice

1. **New Invoice Form**
   ```
   Finance → Invoices → Create Invoice
   ```

2. **Invoice Header**
   ```
   Invoice Number: [Auto-generated or manual]
   Supplier: [Select or create supplier]
   Invoice Date: [Date received]
   Due Date: [Payment due date]
   Purchase Order: [Link to PO if applicable]
   ```

3. **Invoice Items**
   ```
   For each item:
   - Product/Service: [Description]
   - Quantity: [Number of units]
   - Unit Price: [Price per unit]
   - Total: [Auto-calculated]
   ```

4. **Invoice Totals**
   ```
   Subtotal: [Sum of all items]
   Tax (PPN): [11% if applicable]
   Discount: [Any applicable discounts]
   Total Amount: [Final amount due]
   ```

### Payment Recording

1. **Select Invoice**
   ```
   Finance → Invoices → [Select invoice] → Record Payment
   ```

2. **Payment Details**
   ```
   Payment Date: [Date payment made]
   Amount: [Payment amount]
   Payment Method: [Cash/Bank/Check/Transfer]
   Reference: [Check number/transfer ID]
   Notes: [Additional payment notes]
   ```

3. **Payment Status Updates**
   ```
   Full Payment: Status → "Paid"
   Partial Payment: Status → "Partial", remaining balance updated
   Overpayment: Creates credit balance for supplier
   ```

### Invoice Status Workflow
```
Pending → Confirmed → Processing → Paid
    ↓         ↓           ↓
 Overdue → Overdue → Overdue
```

## Ledger Operations

### Viewing Ledger Entries

1. **Access Ledger**
   ```
   Finance → Ledger
   ```

2. **Filter Options**
   ```
   Date Range: [From date] to [To date]
   Account Code: [Specific account or all]
   Transaction Type: [Income/Expense/Transfer/All]
   Search: [Description or reference search]
   ```

3. **Ledger Display**
   ```
   Date | Account | Description | Debit | Credit | Balance
   -----|---------|-------------|-------|--------|--------
   ```

### Creating Manual Journal Entry

1. **Journal Entry Form**
   ```
   Finance → Ledger → New Journal Entry
   ```

2. **Entry Requirements**
   ```
   Journal Date: [Effective date]
   Description: [Entry description]
   Reference: [Optional reference number]
   
   Debit Entries:
   - Account Code: [Chart of accounts]
   - Amount: [Debit amount]
   
   Credit Entries:
   - Account Code: [Chart of accounts]  
   - Amount: [Credit amount]
   
   Validation: Total Debits = Total Credits
   ```

### Chart of Accounts Structure
```
1000-1999: Assets
  1100-1199: Current Assets
  1200-1299: Fixed Assets
2000-2999: Liabilities  
  2100-2199: Current Liabilities
  2200-2299: Long-term Liabilities
3000-3999: Equity
4000-4999: Revenue
5000-5999: Expenses
```

## Financial Reports

### Available Report Types

1. **Income Statement (P&L)**
   ```
   Revenue
   - Cost of Goods Sold
   = Gross Profit
   - Operating Expenses
   = Operating Income
   +/- Other Income/Expenses
   = Net Income
   ```

2. **Balance Sheet**
   ```
   Assets = Liabilities + Equity
   
   Current Assets + Fixed Assets = Current Liabilities + 
   Long-term Liabilities + Owner's Equity
   ```

3. **Cash Flow Statement**
   ```
   Operating Activities
   + Investing Activities  
   + Financing Activities
   = Net Change in Cash
   ```

### Generating Reports

1. **Report Configuration**
   ```
   Finance → Reports → [Select Report Type]
   ```

2. **Filter Settings**
   ```
   Date Range: [Start] to [End]
   Branch: [All branches or specific]
   Format: [Summary/Detailed]
   Comparison: [Previous period/Budget]
   ```

3. **Export Options**
   ```
   View: Display in browser
   PDF: Download PDF file
   Excel: Download Excel spreadsheet
   CSV: Download CSV data
   Email: Send report via email
   ```

### Report Scheduling
```
Finance → Reports → Schedule → Configure:
- Report Type
- Frequency (Daily/Weekly/Monthly)
- Recipients
- Format
- Delivery Method
```

## Troubleshooting

### Common Issues and Solutions

#### 1. Data Not Loading
**Symptoms**: Blank screens, loading indicators
**Solutions**:
- Check internet connection
- Refresh browser page (Ctrl+F5)
- Clear browser cache
- Verify user permissions
- Check system status indicator

#### 2. Transaction Validation Errors
**Symptoms**: Form submission fails, error messages
**Solutions**:
- Verify all required fields completed
- Check amount format (numbers only, no currency symbols)
- Ensure date format is correct (YYYY-MM-DD)
- Verify account balances for transfers/expenses
- Check approval status for pending transactions

#### 3. Report Generation Failures
**Symptoms**: Reports don't generate, timeout errors
**Solutions**:
- Reduce date range for large datasets
- Try different export format
- Check system load during off-peak hours
- Verify report permissions
- Contact system administrator for server issues

#### 4. Import/Export Problems
**Symptoms**: File upload fails, export downloads incomplete
**Solutions**:
- Verify file format matches template
- Check file size limits (max 10MB)
- Ensure proper column headers in Excel
- Use supported browsers for downloads
- Check popup blockers for export files

### Error Codes Reference
```
ERR_001: Invalid user permissions
ERR_002: Insufficient account balance  
ERR_003: Database connection timeout
ERR_004: Invalid transaction data
ERR_005: Approval workflow error
ERR_006: Report generation timeout
ERR_007: File upload size exceeded
ERR_008: Invalid date format
ERR_009: Duplicate transaction reference
ERR_010: System maintenance mode
```

### Support Contacts
- **Technical Support**: tech-support@farmanesia.com
- **Finance Questions**: finance-help@farmanesia.com  
- **System Administrator**: admin@farmanesia.com
- **Emergency Contact**: +62-xxx-xxxx-xxxx

### Performance Tips
1. **Use date filters** to limit large data queries
2. **Close unused browser tabs** to free memory
3. **Regular cache clearing** for optimal performance
4. **Batch operations** during off-peak hours
5. **Monitor system status** before critical operations
