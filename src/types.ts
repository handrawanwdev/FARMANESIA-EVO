import { Product, Transaction, User } from '@prisma/client';

export type ProductWithExpiry = Product & {
  expiryDate?: Date;
  stock?: number;
};

export type TransactionWithTotal = Transaction & {
  total: number;
};

export type UserWithRole = User & {
  role: 'USER' | 'PHARMACIST' | 'ADMIN';
};
