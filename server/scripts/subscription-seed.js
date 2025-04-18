/**
 * Script for seeding subscription plan data
 */

const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function seedSubscriptionPlans() {
  console.log('Seeding subscription plans...');

  // Create subscription plans
  const plans = [
    {
      name: 'Basic Plan',
      description: 'Essential features for small pharmacies',
      price: 49.99,
      interval: 'monthly',
      features: [
        'Inventory Management',
        'POS System',
        'Up to 5 Staff Accounts',
        'Basic Reporting',
        'Customer Management'
      ],
      active: true
    },
    {
      name: 'Professional Plan',
      description: 'Advanced features for growing businesses',
      price: 99.99,
      interval: 'monthly',
      features: [
        'All Basic Plan Features',
        'Advanced Analytics',
        'Up to 15 Staff Accounts',
        'E-prescriptions',
        'Multi-branch Support',
        'Priority Support'
      ],
      active: true
    },
    {
      name: 'Enterprise Plan',
      description: 'Complete solution for large pharmacy chains',
      price: 199.99,
      interval: 'monthly',
      features: [
        'All Professional Plan Features',
        'Unlimited Staff Accounts',
        'Multi-tenant Management',
        'Custom Reports',
        'API Access',
        'Dedicated Account Manager',
        'Advanced Security Features'
      ],
      active: true
    },
    {
      name: 'Annual Basic',
      description: 'Basic plan with annual billing (save 10%)',
      price: 539.88, // 49.99 * 12 * 0.9
      interval: 'annual',
      features: [
        'Inventory Management',
        'POS System',
        'Up to 5 Staff Accounts',
        'Basic Reporting',
        'Customer Management',
        '10% Annual Discount'
      ],
      active: true
    },
    {
      name: 'Annual Professional',
      description: 'Professional plan with annual billing (save 10%)',
      price: 1079.88, // 99.99 * 12 * 0.9
      interval: 'annual',
      features: [
        'All Basic Plan Features',
        'Advanced Analytics',
        'Up to 15 Staff Accounts',
        'E-prescriptions',
        'Multi-branch Support',
        'Priority Support',
        '10% Annual Discount'
      ],
      active: true
    }
  ];

  for (const plan of plans) {
    // Check if plan already exists
    const existingPlan = await prisma.subscriptionPlan.findFirst({
      where: { name: plan.name }
    });

    if (!existingPlan) {
      await prisma.subscriptionPlan.create({
        data: plan
      });
      console.log(`Created plan: ${plan.name}`);
    } else {
      console.log(`Plan already exists: ${plan.name}`);
    }
  }

  console.log('Subscription plans seeding complete!');
}

module.exports = seedSubscriptionPlans;

// Run directly if this script is executed directly
if (require.main === module) {
  seedSubscriptionPlans()
    .then(async () => {
      await prisma.$disconnect();
    })
    .catch(async (e) => {
      console.error(e);
      await prisma.$disconnect();
      process.exit(1);
    });
}
