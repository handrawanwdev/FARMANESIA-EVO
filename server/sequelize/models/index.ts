// Import models
import { SubscriptionPackage } from './subscription-package';
import { SubscriptionFeature } from './subscription-feature';
import { Tenant } from './tenant';

// Export all models
export {
  SubscriptionPackage,
  SubscriptionFeature,
  Tenant
};

// Define associations
const models = {
  SubscriptionPackage,
  SubscriptionFeature,
  Tenant,
};

// Set up associations
Object.values(models).forEach((model: any) => {
  if (model.associate) {
    model.associate(models);
  }
});
