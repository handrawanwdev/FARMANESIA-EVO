# Payment Methods Module User Guide

## Overview

The Payment Methods module allows you to manage all payment options available in your pharmacy, including cash, cards, e-wallets, and more. You can control fees, activation status, and integration with payment gateways.

## Accessing the Payment Methods Module

1. Log in to your FARMANESIA-EVO account with your credentials
2. In the horizontal navigation bar, click on "Finance"
3. Select "Payment Methods" from the dropdown menu

![Payment Methods Navigation](./images/payment-methods-nav.png)

## Module Interface

The Payment Methods interface consists of a card container with:
- Page header and description
- "Add Payment Method" button (with red-orange gradient)
- Table of existing payment methods

![Payment Methods Interface](./images/payment-methods-main.png)

### Payment Methods Table

The table displays all payment methods with the following information:

| Column | Description |
|--------|-------------|
| Method | Name of the payment method |
| Type | Category (Cash, Card, Bank Transfer, E-Wallet, etc.) |
| Description | Short description of the payment method |
| Fee (%) | Transaction fee percentage charged |
| Verification | Whether verification is required (Yes/No) |
| Status | Active or Inactive status with toggle switch |
| Actions | Edit and Delete buttons |

## Managing Payment Methods

### How to Add a Payment Method

1. Click the "Add Payment Method" button (red-orange gradient button)
2. Fill in the required fields in the modal:
   - **Name**: Name of the payment method (e.g., DANA, Visa)
   - **Type**: Select from dropdown (Cash, Card, Bank Transfer, E-Wallet, etc.)
   - **Description**: Brief description for staff reference
   - **Fee (%)**: Transaction fee percentage
   - **Integration Key**: API key for integration (if applicable)
   - **Requires Verification**: Toggle if verification is needed
   - **Active**: Toggle to activate immediately
3. Click "Add" to save the new payment method

![Add Payment Method Form](./images/add-payment-method.png)

### How to Edit a Payment Method

1. Find the payment method you want to modify
2. Click the edit icon (pencil) in the Actions column
3. Update the desired fields in the modal
4. Click "Update" to save changes

### How to Delete a Payment Method

1. Find the payment method you want to remove
2. Click the delete icon (trash) in the Actions column
3. Confirm deletion in the prompt
4. Note: System default payment methods (like Cash) cannot be deleted

### How to Toggle Payment Method Status

1. Find the payment method in the table
2. Click the status toggle switch
3. The toggle will change color (red-orange when active, gray when inactive)
4. The status change takes effect immediately

## Payment Method Types

| Type | Description | Examples |
|------|-------------|----------|
| Cash | Physical cash payments | Cash, Change |
| Card | Credit and debit cards | Visa, Mastercard |
| Bank Transfer | Direct bank transfers | BCA Transfer, Mandiri |
| E-Wallet | Mobile payment services | DANA, GoPay, OVO |
| QRIS | QRIS code payments | QRIS |
| BNPL | Buy Now, Pay Later services | Kredivo, Akulaku |
| Other | Miscellaneous payment types | Store Credit, Gift Card |

## Integration with Payment Gateways

For payment methods that connect to external payment gateways:

1. Make sure you have the correct integration key from the provider
2. Enter the key in the "Integration Key" field when adding or editing
3. Set the status to "Active"
4. Test the integration with a small transaction before full deployment

## Best Practices

1. **Limit Active Methods**: Only activate payment methods that are regularly used
2. **Update Fees**: Keep transaction fees updated to reflect current rates
3. **Verification**: Enable verification for high-value payment methods
4. **Documentation**: Add clear descriptions to help staff understand each payment option

## Troubleshooting

| Issue | Solution |
|-------|----------|
| Payment method not appearing in POS | Check that the status is set to "Active" |
| Integration errors | Verify the Integration Key is correct and not expired |
| Fee calculation issues | Ensure percentage is entered correctly (e.g., 2.5 for 2.5%) |
| Cannot delete a method | System payment methods cannot be deleted |

## Need Help?

If you encounter any issues or have questions about the Payment Methods module, please contact support at support@farmanesia.com or through the in-app chat support.

---

*This guide is part of the FARMANESIA-EVO documentation. Last updated: April 30, 2025.*
