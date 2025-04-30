# Integration Settings Module User Guide

## Overview

The Integration Settings module allows you to manage connections between FARMANESIA-EVO and external systems, such as payment gateways, tax authorities, inventory systems, shipping services, and more. This guide will help you set up and manage these integrations effectively.

## Accessing the Integration Settings Module

1. Log in to your FARMANESIA-EVO account with your credentials
2. In the horizontal navigation bar, click on "Integration"
3. Select "Settings" from the dropdown menu

![Integration Settings Navigation](./images/integration-settings-nav.png)

## Module Interface

The Integration Settings interface features a card container with red-orange border styling and includes:
- Page header and description
- Filter tabs for integration types
- "Add Integration" button with red-orange gradient
- Table of existing integrations

![Integration Settings Interface](./images/integration-settings-main.png)

### Integration Types Filter Tabs

The filter tabs allow you to quickly view specific types of integrations:
- **All**: All integration types
- **Active**: Only currently active integrations
- **Payment Gateways**: Payment processing services
- **Tax Authorities**: Government tax systems
- **Inventory**: External inventory management
- **Shipping**: Delivery and logistics services
- **Other**: Miscellaneous integrations

The active tab is highlighted with the red-orange gradient background.

### Integration Table

The table displays all integrations with the following information:

| Column | Description |
|--------|-------------|
| Integration | Name of the integration service |
| Type | Category of integration |
| Status | Active or Inactive status with visual indicator |
| Last Updated | When the integration was last modified |
| Last Sync | When the integration last synchronized data |
| Actions | Toggle, Sync, Edit, and Delete buttons |

## Managing Integrations

### How to Add a New Integration

1. Click the "Add Integration" button (red-orange gradient button)
2. Fill in the required fields in the modal:
   - **Name**: Integration service name
   - **Type**: Select from dropdown (Payment Gateway, Tax Authority, etc.)
   - **Description**: Brief description of the integration purpose
   - **API Endpoint**: The service URL endpoint
   - **API Key**: Authentication key for the service
   - **Active**: Toggle to activate immediately
   - **Sync Frequency**: How often to synchronize (Realtime, Hourly, Daily, etc.)
3. Click "Add" to save the new integration

![Add Integration Form](./images/add-integration.png)

### How to Edit an Integration

1. Find the integration you want to modify in the table
2. Click the edit icon (pencil) in the Actions column
3. Update the desired fields in the modal
4. Click "Update" to save changes
5. Note: After updating API keys or endpoints, you should test the connection

### How to Delete an Integration

1. Find the integration you want to remove
2. Click the delete icon (trash) in the Actions column
3. Confirm deletion in the prompt
4. Note: Deleting an integration will immediately stop any synchronization processes

### How to Toggle Integration Status

1. Find the integration in the table
2. Click the status toggle switch in the Actions column
3. The toggle will change color (red-orange when active, gray when inactive)
4. Active status changes take effect immediately

### How to Manually Synchronize

1. Find the integration you want to synchronize
2. Click the sync icon (rotating arrows) in the Actions column
3. A progress indicator will appear during synchronization
4. Once complete, the Last Sync timestamp will update
5. Any synchronization errors will be displayed in a notification

## Integration Types in Detail

### Payment Gateways

Connects to payment processing services such as:
- Midtrans
- Xendit
- DANA
- OVO Business
- GoPay

Required fields:
- API Key or Client Secret
- Merchant ID
- Callback URL (automatically generated)

### Tax Authorities

Connects to government tax systems such as:
- DJP Online
- e-Faktur
- e-SPT

Required fields:
- API Key
- Tax ID (NPWP)
- Certificate file (if applicable)

### Inventory Systems

Connects to external inventory management systems:
- Branch network inventory
- Distributor systems
- Warehouse management systems

Required fields:
- API Endpoint
- Authentication credentials
- Sync settings for stock levels

### Shipping Services

Connects to delivery and logistics providers:
- JNE
- SiCepat
- AnterAja
- GoSend
- Grab Express

Required fields:
- API Key
- Account ID
- Branch location coordinates

## Synchronization Frequencies

| Frequency | Description | Best Used For |
|-----------|-------------|--------------|
| Realtime | Immediate sync on each transaction | Payment processing |
| Hourly | Syncs every hour | Inventory updates |
| Daily | Syncs once per day | Tax reporting |
| Weekly | Syncs once per week | Analytics services |
| Monthly | Syncs once per month | Archival services |
| Manual | Only syncs when manually triggered | Sensitive operations |

## Best Practices

1. **Security**: Regularly rotate API keys and keep them secure
2. **Testing**: Test integrations in a staging environment before production
3. **Monitoring**: Check synchronization logs regularly for errors
4. **Documentation**: Keep notes on integration specifics in the description field
5. **Redundancy**: Have backup methods for critical operations in case of integration failure

## Troubleshooting

| Issue | Solution |
|-------|----------|
| Failed synchronization | Check API endpoint availability and credentials |
| Authentication errors | Verify API keys are current and have proper permissions |
| Missing data | Check field mappings and required parameters |
| Timeout errors | Consider reducing sync frequency or amount of data transferred |
| Duplicate records | Verify unique identifiers are being used properly |

## Need Help?

If you encounter any issues or have questions about the Integration Settings module, please contact support at support@farmanesia.com or through the in-app chat support.

---

*This guide is part of the FARMANESIA-EVO documentation. Last updated: April 30, 2025.*
