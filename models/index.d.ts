import { Sequelize, Model, ModelStatic, BuildOptions } from 'sequelize';

// Definisi Model
export interface PartnerAttributes {
  id: string;
  name: string;
  type: string;
  status: string;
  location: string;
  address?: string;
  phone?: string;
  email?: string;
  ownerName?: string;
  businessLicenseNumber?: string;
  pharmacistName?: string;
  pharmacistLicense?: string;
  city?: string;
  province?: string;
  postalCode?: string;
  userId?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface PartnerInstance extends Model<PartnerAttributes>, PartnerAttributes {
  subscription?: SubscriptionInstance;
  cluster?: ClusterInstance;
  enabledModules?: EnabledModuleInstance[];
  customizations?: PartnerCustomizationInstance[];
  user?: UserInstance;
  applications?: PartnerApplicationInstance[];
}

export interface SubscriptionAttributes {
  id: string;
  partnerId: string;
  plan: string;
  status: string;
  startDate: Date;
  endDate: Date;
  renewalDate: Date;
  price: number;
  paymentStatus?: string;
  lastPaymentDate?: Date;
  autoRenew: boolean;
  duration?: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface SubscriptionInstance extends Model<SubscriptionAttributes>, SubscriptionAttributes {
  partner?: PartnerInstance;
}

export interface ModuleAttributes {
  id: string;
  name: string;
  description?: string;
  icon?: string;
  price: number;
  availableInPlans: string[];
  isStandard: boolean;
  version: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ModuleInstance extends Model<ModuleAttributes>, ModuleAttributes {
  enabledIn?: EnabledModuleInstance[];
  features?: ModuleFeatureInstance[];
  customizationOptions?: CustomizationOptionInstance[];
}

export interface EnabledModuleAttributes {
  id: string;
  partnerId: string;
  moduleId: string;
  activatedAt: Date;
  status: string;
  version: string;
  expiresAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface EnabledModuleInstance extends Model<EnabledModuleAttributes>, EnabledModuleAttributes {
  partner?: PartnerInstance;
  module?: ModuleInstance;
}

export interface ClusterAttributes {
  id: string;
  partnerId: string;
  name: string;
  status: string;
  region: string;
  dashboardUrl?: string;
  apiEndpoint?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ClusterInstance extends Model<ClusterAttributes>, ClusterAttributes {
  partner?: PartnerInstance;
  services?: DeployedServiceInstance[];
}

export interface DeployedServiceAttributes {
  id: string;
  clusterId: string;
  moduleId: string;
  name: string;
  status: string;
  endpoint?: string;
  version: string;
  deployedAt: Date;
  lastUpdatedAt?: Date;
  config: any;
  createdAt: Date;
  updatedAt: Date;
}

export interface DeployedServiceInstance extends Model<DeployedServiceAttributes>, DeployedServiceAttributes {
  cluster?: ClusterInstance;
  module?: ModuleInstance;
}

export interface CustomizationOptionAttributes {
  id: string;
  name: string;
  description?: string;
  moduleId?: string;
  availableInPlans: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface CustomizationOptionInstance extends Model<CustomizationOptionAttributes>, CustomizationOptionAttributes {
  module?: ModuleInstance;
  values?: OptionValueInstance[];
  partnerCustomizations?: PartnerCustomizationInstance[];
}

export interface OptionValueAttributes {
  id: string;
  optionId: string;
  name: string;
  price: number;
  includedInPlans: string[];
  isDefault: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface OptionValueInstance extends Model<OptionValueAttributes>, OptionValueAttributes {
  option?: CustomizationOptionInstance;
  selectedBy?: PartnerCustomizationInstance[];
}

export interface PartnerCustomizationAttributes {
  id: string;
  partnerId: string;
  customizationId: string;
  selectedOptionValue: string;
  appliedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface PartnerCustomizationInstance extends Model<PartnerCustomizationAttributes>, PartnerCustomizationAttributes {
  partner?: PartnerInstance;
  customizationOption?: CustomizationOptionInstance;
  selectedValue?: OptionValueInstance;
}

export interface ModuleFeatureAttributes {
  id: string;
  moduleId: string;
  name: string;
  description?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface ModuleFeatureInstance extends Model<ModuleFeatureAttributes>, ModuleFeatureAttributes {
  module?: ModuleInstance;
}

export interface UserAttributes {
  id: string;
  name: string;
  email: string;
  password: string;
  role: string;
  status: string;
  emailVerified?: Date;
  workLocation?: string;
  image?: string;
  lastLogin?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserInstance extends Model<UserAttributes>, UserAttributes {
  partner?: PartnerInstance;
}

export interface PartnerApplicationAttributes {
  id: string;
  businessName: string;
  businessType: string;
  businessAddress: string;
  businessPhone: string;
  businessEmail: string;
  city: string;
  province: string;
  postalCode?: string;
  ownerName: string;
  ownerPhone: string;
  ownerEmail: string;
  businessLicenseNumber: string;
  businessLicenseDoc?: string;
  pharmacistName?: string;
  pharmacistLicense?: string;
  pharmacistLicenseDoc?: string;
  taxId?: string;
  taxIdDoc?: string;
  additionalDocs?: any;
  status: string;
  submissionDate: Date;
  reviewDate?: Date;
  reviewedBy?: string;
  approvalNotes?: string;
  partnerId?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface PartnerApplicationInstance extends Model<PartnerApplicationAttributes>, PartnerApplicationAttributes {
  partner?: PartnerInstance;
}

// Definisi untuk produk dan transaksi
export interface ProductAttributes {
  id: string;
  name: string;
  sku?: string;
  description?: string;
  category: string;
  price: number;
  stock?: number;
  unit?: string;
  image?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface ProductInstance extends Model<ProductAttributes>, ProductAttributes {
  transactionItems?: TransactionItemInstance[];
}

export interface TransactionAttributes {
  id: string;
  partnerId: string;
  customerId?: string;
  employeeId?: string;
  total: number;
  subtotal: number;
  tax?: number;
  discount?: number;
  paymentMethod?: string;
  paymentStatus: string;
  status: string;
  notes?: string;
  isPaid: boolean;
  paymentDelay?: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface TransactionInstance extends Model<TransactionAttributes>, TransactionAttributes {
  partner?: PartnerInstance;
  customer?: any;
  employee?: any;
  items?: TransactionItemInstance[];
}

export interface BankAccountAttributes {
  id: string;
  partnerId: string;
  branchId?: string;
  tenantId: string;
  name: string;
  accountNumber?: string;
  bankName?: string;
  type: 'cash' | 'bank';
  balance: number;
  currency: string;
  isActive: boolean;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface BankAccountInstance extends Model<BankAccountAttributes>, BankAccountAttributes {
  partner?: PartnerInstance;
  branch?: any;
}

export interface TransactionItemAttributes {
  id: string;
  transactionId: string;
  productId: string;
  quantity: number;
  price: number;
  subtotal: number;
  discount?: number;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface TransactionItemInstance extends Model<TransactionItemAttributes>, TransactionItemAttributes {
  transaction?: TransactionInstance;
  product?: ProductInstance;
}

// Interface for DB
export interface DBInterface {
  Appointment: any;
  DoctorSchedule: any;
  sequelize: Sequelize;
  Sequelize: any;
  Partner: ModelStatic<PartnerInstance>;
  Subscription: ModelStatic<SubscriptionInstance>;
  Module: ModelStatic<ModuleInstance>;
  EnabledModule: ModelStatic<EnabledModuleInstance>;
  Cluster: ModelStatic<ClusterInstance>;
  DeployedService: ModelStatic<DeployedServiceInstance>;
  CustomizationOption: ModelStatic<CustomizationOptionInstance>;
  OptionValue: ModelStatic<OptionValueInstance>;
  PartnerCustomization: ModelStatic<PartnerCustomizationInstance>;
  ModuleFeature: ModelStatic<ModuleFeatureInstance>;
  User: ModelStatic<UserInstance>;
  PartnerApplication: ModelStatic<PartnerApplicationInstance>;
  Product: ModelStatic<ProductInstance>;
  Transaction: ModelStatic<TransactionInstance>;
  TransactionItem: ModelStatic<TransactionItemInstance>;
  BankAccount: ModelStatic<BankAccountInstance>;
}

declare const db: DBInterface;
export default db;
