import sequelize from './index';
import SubscriptionPlan from './SubscriptionPlan';
import Subscription from './Subscription';
import Invoice from './Invoice';
import PaymentMethod from './PaymentMethod';

// Pastikan asosiasi ditetapkan setelah semua model dimuat
// Subscription to SubscriptionPlan association is already set in Subscription.ts

// Ekspor sequelize instance
export { sequelize };

// Ekspor semua model
export {
  SubscriptionPlan,
  Subscription,
  Invoice,
  PaymentMethod
};

// Fungsi inisialisasi model untuk memastikan semua model terdaftar dan terhubung
export const initModels = () => {
  // Force sequelize to initialize all models
  SubscriptionPlan.findOne();
  Subscription.findOne();
  Invoice.findOne();
  PaymentMethod.findOne();
  
  // Return all models for convenience
  return {
    SubscriptionPlan,
    Subscription,
    Invoice,
    PaymentMethod
  };
};

// Ekspor semua model sebagai default
export default {
  SubscriptionPlan,
  Subscription,
  Invoice,
  PaymentMethod,
  sequelize,
  initModels
};
