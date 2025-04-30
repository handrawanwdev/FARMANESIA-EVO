// Migration script for purchasing module
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('Starting purchasing module migration...');

  // Ensure the database is updated with the latest schema
  // This would typically be done with Prisma migrate command
  // But here we're ensuring connections between modules

  // Create sample supplier analysis records
  const tenants = await prisma.tenant.findMany({
    select: { id: true }
  });

  for (const tenant of tenants) {
    console.log(`Processing tenant: ${tenant.id}`);
    
    // Get suppliers from the existing database
    const suppliers = await prisma.supplier.findMany({
      where: { tenantId: tenant.id },
      select: { id: true, name: true }
    });

    // Create supplier analysis for each supplier
    for (const supplier of suppliers) {
      const existingAnalysis = await prisma.supplierAnalysis.findFirst({
        where: { 
          supplierId: supplier.id,
          tenantId: tenant.id
        }
      });

      if (!existingAnalysis) {
        await prisma.supplierAnalysis.create({
          data: {
            supplierId: supplier.id,
            supplierName: supplier.name,
            totalOrders: Math.floor(Math.random() * 20),
            totalAmount: Math.random() * 100000000,
            onTimeDelivery: Math.floor(Math.random() * 10),
            lateDelivery: Math.floor(Math.random() * 5),
            qualityIssues: Math.floor(Math.random() * 3),
            lastOrder: new Date(),
            performanceScore: Math.random() * 100,
            tenantId: tenant.id
          }
        });
        console.log(`Created analysis for supplier: ${supplier.name}`);
      }
    }

    // Create sample defecta items
    const products = await prisma.product.findMany({
      where: { 
        tenantId: tenant.id,
        stock: { lt: 50 }
      },
      take: 10
    });

    for (const product of products) {
      const existingDefecta = await prisma.defectaItem.findFirst({
        where: {
          productId: product.id,
          tenantId: tenant.id
        }
      });

      if (!existingDefecta) {
        await prisma.defectaItem.create({
          data: {
            productId: product.id,
            productName: product.name,
            currentStock: product.stock,
            minimumStock: 50,
            suggestedOrder: 100 - product.stock,
            priority: ['low', 'medium', 'high'][Math.floor(Math.random() * 3)],
            status: 'pending',
            tenantId: tenant.id
          }
        });
        console.log(`Created defecta for product: ${product.name}`);
      }
    }
  }

  console.log('Purchasing module migration completed successfully!');
}

main()
  .catch((e) => {
    console.error('Error during migration:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
