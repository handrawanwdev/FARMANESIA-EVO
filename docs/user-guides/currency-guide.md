# Currency Module User Guide

## Overview

The Currency module allows you to manage all currencies used in your pharmacy system, set conversion rates, and perform currency conversions. This guide will walk you through using all features of the Currency module.

## Accessing the Currency Module

1. Log in to your FARMANESIA-EVO account with your credentials
2. In the horizontal navigation bar, click on "Finance"
3. Select "Currency" from the dropdown menu

![Currency Module Navigation](./images/currency-nav.png)

## Module Interface

The Currency module has two main tabs:
- **Currency Management**: Add, edit, delete, and set default currencies
- **Currency Converter**: Convert amounts between different currencies

### Currency Management

![Currency Management Tab](./images/currency-management.png)

#### Features

| Feature | Description |
|---------|-------------|
| View Currencies | See all currencies in a table with code, name, symbol, exchange rate, and status |
| Add Currency | Add new currencies to the system |
| Edit Currency | Modify existing currency details |
| Delete Currency | Remove currencies that are no longer needed |
| Set Default | Set a currency as the system's default currency |

#### How to Add a New Currency

1. Click the "Add Currency" button (red-orange gradient button at the top right)
2. Fill in the required fields in the modal:
   - **Code**: Standard currency code (e.g., IDR, USD)
   - **Name**: Full currency name (e.g., Indonesian Rupiah)
   - **Symbol**: Currency symbol (e.g., Rp, $)
   - **Exchange Rate**: Rate relative to the base currency
   - **Default**: Toggle if this should be the default currency
3. Click "Add" to save the new currency

![Add Currency Form](./images/add-currency.png)

#### How to Edit a Currency

1. Find the currency you want to edit in the table
2. Click the edit icon (pencil) in the Actions column
3. Update the desired fields in the modal
4. Click "Update" to save changes

#### How to Delete a Currency

1. Find the currency you want to delete in the table
2. Click the delete icon (trash) in the Actions column
3. Confirm deletion in the prompt
4. Note: You cannot delete the default currency

#### How to Set a Default Currency

1. Find the currency you want to set as default
2. Toggle the "Default" switch to ON
3. Confirm the change in the prompt
4. The previous default currency will be automatically set to non-default

### Currency Converter

![Currency Converter Tab](./images/currency-converter.png)

#### How to Convert Currencies

1. Click on the "Currency Converter" tab
2. Enter the amount you want to convert
3. Select the source currency from the dropdown
4. Select the target currency from the dropdown
5. Click "Convert" to see the result
6. The converted amount, along with the exchange rate used, will be displayed below

## Best Practices

1. **Keep Exchange Rates Updated**: Regularly update exchange rates to ensure accurate financial reporting
2. **Default Currency**: Set your local currency as the default for easier accounting
3. **Standard Codes**: Always use standard international currency codes (ISO 4217)

## Troubleshooting

| Issue | Solution |
|-------|----------|
| Can't delete a currency | Check if it's set as the default currency or if it's being used in transactions |
| Exchange rate issues | Ensure you're using the correct format (numeric values only) |
| Currency not showing in converter | Make sure the currency is active in the management tab |

## Need Help?

If you encounter any issues or have questions about the Currency module, please contact support at support@farmanesia.com or through the in-app chat support.

---

*This guide is part of the FARMANESIA-EVO documentation. Last updated: April 30, 2025.*
