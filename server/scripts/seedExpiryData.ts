import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

const seedData = [
  {
    name: 'Paracetamol 500mg',
    expiryDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 1 month
    stock: 50,
    price: 5.99,
    costPrice: 3.50,
    category: 'Pain Relief'
  },
  {
    name: 'Amoxicillin 250mg',
    expiryDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000), // 2 months
    stock: 30,
    price: 12.99,
    costPrice: 8.00,
    category: 'Antibiotic'  
  },
  {
    name: 'Ibuprofen 200mg',
    expiryDate: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000), // Expired 15 days ago
    stock: 20,
    price: 6.50,
    costPrice: 4.00,
    category: 'Pain Relief'
  },
  {
    name: 'Vitamin C 1000mg',
    expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 year
    stock: 100,
    price: 9.99,
    costPrice: 5.50,
    category: 'Supplement'
  }
];

async function main() {
  await prisma.product.createMany({
    data: seedData
  });
  console.log('Successfully seeded test medications');
}

main()
  .catch(e => console.error(e))
  .finally(async () => await prisma.$disconnect());
