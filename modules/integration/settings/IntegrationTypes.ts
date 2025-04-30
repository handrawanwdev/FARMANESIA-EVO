// Types for Integration Settings

export interface IntegrationConfig {
  id: string;
  name: string;
  type: IntegrationType;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  credentials: Record<string, any>;
  settings: Record<string, any>;
  status: IntegrationStatus;
  lastSyncTime?: string;
}

export type IntegrationType = 
  | 'payment_gateway' 
  | 'tax_authority' 
  | 'inventory' 
  | 'shipping' 
  | 'erp' 
  | 'accounting' 
  | 'pos' 
  | 'customer_management' 
  | 'other';

export type IntegrationStatus = 'active' | 'inactive' | 'error' | 'pending';

export interface PaymentGatewayConfig extends IntegrationConfig {
  type: 'payment_gateway';
  credentials: {
    apiKey: string;
    secretKey: string;
    merchantId?: string;
    environment: 'sandbox' | 'production';
  };
  settings: {
    supportedMethods: string[];
    callbackUrl: string;
    notificationUrl: string;
    autoRedirect: boolean;
  };
}

export interface TaxAuthorityConfig extends IntegrationConfig {
  type: 'tax_authority';
  credentials: {
    username: string;
    password: string;
    apiKey?: string;
    certificateFile?: string;
  };
  settings: {
    autoSubmit: boolean;
    reminderDays: number;
    taxIdNumber: string;
  };
}

export interface InventoryConfig extends IntegrationConfig {
  type: 'inventory';
  credentials: {
    apiKey: string;
    apiEndpoint: string;
  };
  settings: {
    syncInterval: number; // in minutes
    syncOnChange: boolean;
    notifyOnLowStock: boolean;
    lowStockThreshold: number;
  };
}

export interface ShippingConfig extends IntegrationConfig {
  type: 'shipping';
  credentials: {
    apiKey: string;
    accountId: string;
  };
  settings: {
    defaultCourier: string;
    printLabels: boolean;
    trackingEnabled: boolean;
    sendNotifications: boolean;
  };
}

export interface ERPConfig extends IntegrationConfig {
  type: 'erp';
  credentials: {
    apiKey: string;
    apiEndpoint: string;
    username?: string;
    password?: string;
  };
  settings: {
    syncOrders: boolean;
    syncInventory: boolean;
    syncCustomers: boolean;
    syncFinancials: boolean;
  };
}
