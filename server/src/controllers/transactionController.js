const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const createTransaction = async (req, res) => {
  const { customerId, items, paymentMethod, total } = req.body;
  
  const transaction = await prisma.transaction.create({
    data: {
      customerId,
      paymentMethod,
      total,
      items: {
        create: items.map(item => ({
          productId: item.productId,
          quantity: item.quantity,
          price: item.price
        }))
      }
    },
    include: { items: true }
  });
  
  res.status(201).json(transaction);
};

const getTransactionsByDate = async (req, res) => {
  const { date } = req.query;
  const startDate = new Date(date);
  startDate.setHours(0, 0, 0, 0);
  
  const endDate = new Date(startDate);
  endDate.setDate(startDate.getDate() + 1);
  
  const transactions = await prisma.transaction.findMany({
    where: {
      createdAt: {
        gte: startDate,
        lt: endDate
      }
    },
    include: { items: true }
  });
  
  res.json(transactions);
};

module.exports = { createTransaction, getTransactionsByDate };
