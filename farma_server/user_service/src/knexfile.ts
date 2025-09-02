import path from 'path';
import { Knex } from 'knex';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const knexConfig: Knex.Config = {
  client: 'mysql2',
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
    directory: path.join(__dirname, 'database', 'migrations'),
  },
  seeds: {
    directory: path.join(__dirname, 'database', 'seeds'),
  },
};

export default knexConfig;
