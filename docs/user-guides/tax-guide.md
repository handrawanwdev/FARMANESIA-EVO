# Tax Module User Guide

## Overview

The Tax Module in FARMANESIA-EVO helps you manage various tax types, including PPN (Value Added Tax) and PPh21 (Income Tax). This comprehensive guide will walk you through using each component of the tax module to efficiently manage your pharmacy's tax obligations.

## Accessing the Tax Module

1. Log in to your FARMANESIA-EVO account with your credentials
2. In the horizontal navigation bar, click on "Finance"
3. Select "Tax" from the dropdown menu

![Tax Module Navigation](./images/tax-nav.png)

## Module Interface

The Tax module features a horizontal navigation bar with tabs for different tax types:
- **PPN** (Value Added Tax)
- **PPh21** (Income Tax)
- **PPh Badan** (Corporate Income Tax) - Coming Soon
- **Faktur Pajak** (Tax Invoices) - Coming Soon
- **DJP Online** (Tax Authority Integration) - Coming Soon
- **Laporan Pajak** (Tax Reports) - Coming Soon

Each tab displays a card container with a red-orange border and white background.

![Tax Module Interface](./images/tax-main.png)

## PPN (Value Added Tax) Component

The PPN component manages VAT collection, reporting, and payment.

### PPN Interface

The PPN component has three main tabs:
- **Summary**: Overview of VAT totals and obligations
- **Transactions**: List of all VAT-eligible transactions
- **Reports**: Generate and access VAT reports

![PPN Component](./images/ppn-component.png)

### PPN Summary Tab

The Summary tab provides an overview of your current VAT position:

- **VAT Collected**: Total VAT collected from sales
- **VAT Paid**: Total VAT paid on purchases
- **Net VAT Position**: Difference between collected and paid
- **Payment Status**: Current status of VAT payments
- **Period Selection**: Dropdown to view different tax periods

### PPN Transactions Tab

View and manage individual transactions that include VAT:

1. Use the filters to select:
   - **Date Range**: Start and end dates
   - **Transaction Type**: Sales, Purchases, or All
   - **Status**: Pending, Processed, Reported, or Paid

2. The transaction table shows:
   - Transaction ID
   - Date
   - Type (Sale/Purchase)
   - Description
   - Taxable Amount
   - Tax Amount
   - Status

3. Actions available:
   - **View Details**: See full transaction details
   - **Edit**: Modify transaction information
   - **Mark as Reported**: Flag as included in a report

### PPN Reports Tab

Generate and download VAT reports:

1. Select the report period (Monthly, Quarterly, Annual)
2. Choose the specific period from the dropdown
3. Click "Generate Report" (red-orange gradient button)
4. Download the report in various formats (PDF, Excel, CSV)

## PPh21 (Income Tax) Component

The PPh21 component manages employee income tax calculation, withholding, and reporting.

### PPh21 Interface

The PPh21 component has three main tabs:
- **Summary**: Overview of PPh21 withholding totals
- **Employees**: List of employees with tax calculations
- **Payments**: Record and track tax payments

![PPh21 Component](./images/pph21-component.png)

### PPh21 Summary Tab

The Summary tab provides an overview of employee income tax:

- **Total Employees**: Number of taxable employees
- **Monthly Withholding**: Total tax withheld this month
- **YTD Withholding**: Year-to-date tax withholding
- **Payment Status**: Current status of PPh21 payments
- **Period Selection**: Dropdown to view different tax periods

### PPh21 Employees Tab

Manage employee tax information:

1. The employee table shows:
   - Employee Name
   - Tax ID (NPWP)
   - Position
   - Monthly Salary
   - Taxable Income
   - Monthly Tax

2. Actions available:
   - **View Details**: See full employee tax breakdown
   - **Edit**: Update employee tax information
   - **Calculate**: Recalculate tax for specific employee

3. To add a new employee tax record:
   - Click "Add Employee" (red-orange gradient button)
   - Complete the form with employee details
   - Click "Add" to save

### PPh21 Payments Tab

Record and track PPh21 payments to tax authorities:

1. The payments table shows:
   - Payment ID
   - Period
   - Amount
   - Payment Date
   - Reference Number
   - Status

2. To record a new payment:
   - Click "Record Payment" (red-orange gradient button)
   - Fill in payment details
   - Upload proof of payment (if available)
   - Click "Submit" to save

## Tax Calculations

### PPN Calculation

PPN is calculated at 11% of the taxable value:
- For sales: PPN is added to the sale price
- For purchases: PPN paid is recorded for potential credits

### PPh21 Calculation

PPh21 is calculated based on:
- Employee's monthly salary
- Allowances and benefits
- Tax deductions
- Progressive tax rates as per current regulations

## Reporting Periods

| Tax Type | Reporting Frequency | Due Date |
|----------|---------------------|----------|
| PPN | Monthly | 20th of following month |
| PPh21 | Monthly | 10th of following month |

## Best Practices

1. **Regular Updates**: Process transactions regularly to keep tax data current
2. **Verification**: Verify tax calculations before submitting reports
3. **Backups**: Download and store all tax reports securely
4. **Compliance**: Stay updated on tax regulation changes

## Troubleshooting

| Issue | Solution |
|-------|----------|
| Missing transactions | Check transaction date and filters |
| Calculation errors | Verify tax rates and base amounts |
| Report generation fails | Check if all required data is available |
| Payment recording issues | Ensure all required fields are completed |

## Need Help?

If you encounter any issues or have questions about the Tax module, please contact support at support@farmanesia.com or through the in-app chat support.

---

*This guide is part of the FARMANESIA-EVO documentation. Last updated: April 30, 2025.*
