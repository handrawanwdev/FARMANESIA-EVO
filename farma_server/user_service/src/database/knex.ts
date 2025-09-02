import knexConfig from '../knexfile';
import knex, { Knex } from 'knex';

// Initialize knex with the configuration
const db: Knex = knex(knexConfig);

export default db;
