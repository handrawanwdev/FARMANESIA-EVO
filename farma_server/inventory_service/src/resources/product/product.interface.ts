// product.interface.ts
export interface Product {
  id: string;
  name: string;
  sku?: string;
  description?: string;
  category: string;
  categoryColor?: string;
  price: number;
  stock: number;
  unit?: string;
  location?: string;
  expiry?: Date;
  supplier?: string;
  supplierId?: string;
  reorderPoint: number;
  image?: string;
  isTooling: boolean;
  composition?: string;
  tenantId?: string;
  isActive: boolean;
  deletedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}
