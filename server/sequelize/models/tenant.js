'use strict';

module.exports = (sequelize, DataTypes) => {
  const Tenant = sequelize.define('Tenant', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false
    },
    slug: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true
    },
    logo: {
      type: DataTypes.STRING,
      allowNull: true
    },
    address: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    phone: {
      type: DataTypes.STRING,
      allowNull: true
    },
    email: {
      type: DataTypes.STRING,
      allowNull: true
    },
    active: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    },
    updatedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    }
  }, {
    tableName: 'tenants',
    timestamps: true
  });

  Tenant.associate = function(models) {
    // Define associations here
    Tenant.hasMany(models.User, { foreignKey: 'tenantId' });
    Tenant.hasMany(models.Product, { foreignKey: 'tenantId' });
    Tenant.hasMany(models.Customer, { foreignKey: 'tenantId' });
    Tenant.hasMany(models.Transaction, { foreignKey: 'tenantId' });
    Tenant.hasMany(models.Subscription, { foreignKey: 'tenantId' });
    Tenant.hasOne(models.BillingInfo, { foreignKey: 'tenantId' });
    
    // Finance Relations
    Tenant.hasMany(models.FinanceAccount, { foreignKey: 'tenantId' });
    Tenant.hasMany(models.FinanceCategory, { foreignKey: 'tenantId' });
    Tenant.hasMany(models.FinanceTransaction, { foreignKey: 'tenantId' });
    Tenant.hasMany(models.FinanceInvoice, { foreignKey: 'tenantId' });
    Tenant.hasMany(models.FinanceTransferFrom, { foreignKey: 'tenantId' });
    Tenant.hasMany(models.FinanceTransferTo, { foreignKey: 'tenantId' });
    
    // New Finance & Integration Relations
    Tenant.hasMany(models.Currency, { foreignKey: 'tenantId' });
    Tenant.hasMany(models.PaymentMethod, { foreignKey: 'tenantId' });
    Tenant.hasMany(models.TaxTransaction, { foreignKey: 'tenantId' });
    Tenant.hasMany(models.TaxEmployee, { foreignKey: 'tenantId' });
    Tenant.hasMany(models.TaxPayment, { foreignKey: 'tenantId' });
    Tenant.hasMany(models.Integration, { foreignKey: 'tenantId' });
    Tenant.hasMany(models.IntegrationSyncLog, { foreignKey: 'tenantId' });
    Tenant.hasMany(models.FinanceLedgerEntry, { foreignKey: 'tenantId' });
    
    // Purchasing Module Relations
    Tenant.hasMany(models.PurchaseOrder, { foreignKey: 'tenantId' });
    Tenant.hasMany(models.PurchaseItem, { foreignKey: 'tenantId' });
    Tenant.hasMany(models.DefectaItem, { foreignKey: 'tenantId' });
    Tenant.hasMany(models.PurchaseStatus, { foreignKey: 'tenantId' });
    Tenant.hasMany(models.SupplierAnalysis, { foreignKey: 'tenantId' });
  };

  return Tenant;
};
