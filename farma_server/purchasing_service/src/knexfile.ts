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
      path.resolve(ROOT, 'user_service', 'src', 'database', 'migrations'),
      path.resolve(ROOT, 'inventory_service', 'src', 'database', 'migrations'),
      path.resolve(__dirname, 'database', 'migrations'),
      path.join(ROOT, "pos_service", "src", "database", "migrations"),
      // add other service migration directories here
    ],
  },
  seeds: {
    directory: [
      // path.join(ROOT, "user_service", "src", "database", "seeds"),
      // path.join(ROOT, "inventory_service", "src", "database", "seeds"),
      path.join(__dirname, 'database', 'seeds'),
      // path.join(ROOT, "pos_service", "src", "database", "seeds"),
    ],
  },

  searchPath: ['public'],
};

export default knexConfig;
