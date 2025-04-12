const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const seedData = [
  {
    name: 'Paracetamol 500mg',
    stock: 50,
    price: 5.99,
    costPrice: 3.50,
    category: 'Pain Relief'
  },
  {
    name: 'Amoxicillin 250mg',
    stock: 30,
    price: 12.99,
    costPrice: 8.00,
    category: 'Antibiotic'
  },
  {
    name: 'Ibuprofen 200mg',
    stock: 20,
    price: 6.50,
    costPrice: 4.00,
    category: 'Pain Relief'
  },
  {
    name: 'Vitamin C 1000mg',
    stock: 100,
    price: 9.99,
    costPrice: 5.50,
    category: 'Supplement'
  }
];

async function main() {
  await prisma.product.createMany({ data: seedData });
  console.log('✅ Successfully seeded test products');
}

main()
  .catch(e => console.error(e))
  .finally(async () => await prisma.$disconnect());
