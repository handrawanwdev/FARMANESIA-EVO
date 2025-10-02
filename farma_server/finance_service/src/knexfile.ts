import path from 'path';
import { Knex } from 'knex';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const ROOT = path.resolve(__dirname, '..', '..');

const knexConfig: Knex.Config = {
  client: 'pg',
  connection: {
    host: process.env.HOST_DB,
    database: process.env.DBNAME_DB,
    port: Number(process.env.PORT_DB),
    user: process.env.USERNAME_DB,
    password: process.env.PASSWORD_DB,
  },
  pool: {
    min: 2,
    max: 100,
  },
  migrations: {
    directory: [
      path.join(ROOT, "user_service", "src", "database", "migrations"),
      path.join(ROOT, "inventory_service", "src", "database", "migrations"),
      path.join(ROOT, "purchasing_service", "src", "database", "migrations"),
      path.join(ROOT, "pos_service", "src", "database", "migrations"),
      path.join(__dirname, 'database', 'migrations'),
    ],
  },
  seeds: {
    directory: [
      path.join(__dirname, 'database', 'seeds'),
      // path.join(ROOT, "inventory_service", "src", "database", "seeds"),
      // path.join(ROOT, "purchasing_service", "src", "database", "seeds"),
      // path.join(ROOT, "pos_service", "src", "database", "seeds"),
    ],
  },
  searchPath: ['public'],
};

export default knexConfig;
