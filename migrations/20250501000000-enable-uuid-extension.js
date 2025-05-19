'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Enable the uuid-ossp extension if it doesn't exist
    await queryInterface.sequelize.query('CREATE EXTENSION IF NOT EXISTS "uuid-ossp"');
  },

  down: async (queryInterface, Sequelize) => {
    // We won't drop the extension in the down migration to avoid breaking other tables
    // that might depend on it
    await queryInterface.sequelize.query('DROP EXTENSION IF EXISTS "uuid-ossp" CASCADE');
  }
};
