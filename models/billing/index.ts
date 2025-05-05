import { Sequelize } from 'sequelize';
import dotenv from 'dotenv';

dotenv.config();

// Inisialisasi koneksi database
const sequelize = new Sequelize(
  process.env.DATABASE_URL || 'mysql://user:password@localhost:3306/farmanesia_billing',
  {
    dialect: 'mysql',
    logging: process.env.NODE_ENV === 'development' ? console.log : false,
    dialectOptions: {
      ssl: process.env.NODE_ENV === 'production' ? {
        require: true,
        rejectUnauthorized: false,
      } : false,
    },
  }
);

// Ekspor instance sequelize
export default sequelize;
