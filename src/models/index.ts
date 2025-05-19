// Ekspor semua model
export * from './pharmacy.model';
export * from './finance-transaction.model';
export * from './transaction-category.model';
export * from './bank-account.model';
export * from './payment-method.model';

// Inisialisasi relasi model
import { sequelize } from '../config/database';
import { 
  Pharmacy, 
  FinanceTransaction, 
  TransactionCategory, 
  BankAccount, 
  PaymentMethod 
} from './';

// Definisikan relasi di sini jika diperlukan
// Contoh:
// Pharmacy.hasMany(FinanceTransaction, { foreignKey: 'pharmacyId' });
// FinanceTransaction.belongsTo(Pharmacy, { foreignKey: 'pharmacyId' });

// Sinkronkan model dengan database (opsional, bisa dipindahkan ke script migrasi)
const syncModels = async () => {
  try {
    await sequelize.sync({ alter: true });
    console.log('Database synchronized successfully');
  } catch (error) {
    console.error('Error synchronizing database:', error);
  }
};

// Jalankan sinkronisasi jika file ini dijalankan langsung
if (require.main === module) {
  syncModels();
}

export {
  sequelize,
  syncModels
};
