'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Add clinic billing settings to subscription features
    await queryInterface.bulkInsert('SubscriptionFeatures', [
      {
        id: Sequelize.UUIDV4,
        name: 'clinic_billing',
        description: 'Clinic billing and invoicing features',
        moduleId: await getModuleId(queryInterface, 'clinic'),
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: Sequelize.UUIDV4,
        name: 'clinic_patient_management',
        description: 'Patient records and management',
        moduleId: await getModuleId(queryInterface, 'clinic'),
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: Sequelize.UUIDV4,
        name: 'clinic_appointments',
        description: 'Appointment scheduling',
        moduleId: await getModuleId(queryInterface, 'clinic'),
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      }
    ]);
    
    // Update premium package to include clinic features by default
    await queryInterface.sequelize.query(`
      INSERT INTO "SubscriptionPackageFeatures" ("id", "subscriptionPackageId", "subscriptionFeatureId", "createdAt", "updatedAt")
      SELECT 
        gen_random_uuid(),
        sp.id,
        sf.id,
        NOW(),
        NOW()
      FROM "SubscriptionPackages" sp
      CROSS JOIN "SubscriptionFeatures" sf
      WHERE sp.name = 'Premium' 
      AND sf.name IN ('clinic_billing', 'clinic_patient_management', 'clinic_appointments')
    `);
  },

  down: async (queryInterface, Sequelize) => {
    // Remove clinic features from packages
    await queryInterface.sequelize.query(`
      DELETE FROM "SubscriptionPackageFeatures"
      WHERE "subscriptionFeatureId" IN (
        SELECT id FROM "SubscriptionFeatures" 
        WHERE name LIKE 'clinic_%'
      )
    `);
    
    // Remove clinic features
    await queryInterface.bulkDelete('SubscriptionFeatures', {
      name: {
        [Sequelize.Op.like]: 'clinic_%'
      }
    });
  }
};

async function getModuleId(queryInterface, moduleName) {
  const [module] = await queryInterface.sequelize.query(
    `SELECT id FROM "Modules" WHERE name = :name LIMIT 1`,
    {
      replacements: { name: moduleName },
      type: queryInterface.sequelize.QueryTypes.SELECT
    }
  );
  return module ? module.id : null;
}
