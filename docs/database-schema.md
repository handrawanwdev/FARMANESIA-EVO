# Database Schema Farmanesia Multi-Partner

## Entity Relationship Diagram (ERD)

```
┌─────────────┐     ┌──────────────┐     ┌────────────────┐     ┌──────────────┐
│   Tenant    │     │     User     │     │    Product     │     │   Customer   │
├─────────────┤     ├──────────────┤     ├────────────────┤     ├──────────────┤
│ id          │1    │ id           │     │ id             │     │ id           │
│ name        ├────┬┤ username     │     │ name           │     │ name         │
│ slug        │    ││ password     │     │ description    │     │ phone        │
│ logo        │    ││ name         │     │ price          │     │ email        │
│ address     │    ││ role         │     │ costPrice      │     │ address      │
│ phone       │    │└─►tenantId    │     │ barcode        │     │ tenantId◄────┤
│ email       │    │    createdAt  │     │ category       │     │ createdAt    │
│ active      │    │    updatedAt  │     │ stock          │     │ updatedAt    │
│ createdAt   │    │              *│     │ tenantId◄──────┤     │             *│
│ updatedAt   │    │               │     │ createdAt      │     └──────┬───────┘
└─────────────┘    │               │     │ updatedAt      │            │
                   └──────┬────────┘     │               *│            │
                          │              └────────┬───────┘            │
                          │                      │                     │
                          │                      │                     │
                   ┌──────┴────────┐     ┌──────┴────────┐     ┌──────┴───────┐
                   │  Transaction  │     │TransactionItem│     │  StockMovement│
                   ├───────────────┤     ├───────────────┤     ├───────────────┤
                   │ id            │1    │ id            │     │ id            │
                   │ customerId◄───┼─────┤ transactionId │     │ productId     │
                   │ total         │    1│ productId     │     │ quantity      │
                   │ paymentMethod │     │ quantity      │     │ type          │
                   │ tenantId◄─────┤     │ price        *│     │ reference     │
                   │ createdAt     │     └───────────────┘     │ createdBy     │
                   │              *│                           │ tenantId◄─────┤
                   └───────────────┘                           │ createdAt    *│
                                                               └───────────────┘


  ┌─────────────┐     ┌────────────────┐      ┌─────────────┐     ┌──────────────┐
  │   Supplier  │     │    Purchase    │      │PurchaseItem │     │   Inventory  │
  ├─────────────┤     ├────────────────┤      ├─────────────┤     ├──────────────┤
  │ id          │1    │ id             │1     │ id          │     │ id           │
  │ name        ├────┬┤ supplierId     │     ┌┤ purchaseId  │     │ productId    │
  │ contact     │    ││ status         │     │└┬►productId  │     │ batch        │
  │ email       │    ││ total          │     │ │ quantity   │     │ expiryDate   │
  │ address     │    ││ approvedBy     │     │ │ price     *│     │ location     │
  │ phone       │    ││ tenantId◄──────┤     │ └───────────┬┘     │ stock        │
  │ tenantId◄───┤    ││ createdAt      │     │             │      │ minStock     │
  │ createdAt   │    ││ updatedAt     *│     │             │      │ tenantId◄────┤
  │ updatedAt  *│    │└───────────────┬┘     │             │      │ updatedAt   *│
  └─────────────┘    │                │      │             │      └──────────────┘
                     │                │      │             │
                     │                │      │             │
                     │                │      │             │
                     │                │      │             │
  ┌─────────────┐    │                │      │             │      ┌──────────────┐
  │   Category  │    │                │      │             │      │    Branch    │
  ├─────────────┤    │                │      │             │      ├──────────────┤
  │ id          │    │                │      │             │      │ id           │
  │ name        │    │                │      │             │      │ name         │
  │ description │    │                │      │             │      │ address      │
  │ tenantId◄───┤    │                │      │             │      │ phone        │
  │ createdAt   │    │                │      │             │      │ isActive     │
  │ updatedAt  *│    │                │      │             │      │ tenantId◄────┤
  └─────────────┘    │                │      │             │      │ createdAt    │
                     │                │      │             │      │ updatedAt   *│
                     │                │      │             │      └──────────────┘
                     │                │      │             │
                     │                │      │             │
            ┌────────┴────────┐       │      │      ┌─────┴────────┐
            │    Settings     │       │      │      │    Product   │
            ├─────────────────┤       │      │      │(continued)   │
            │ id              │       │      │      └─────┬────────┘
            │ key             │       │      │            │
            │ value           │       │      │            │
            │ description     │       │      └────────────┘
            │ tenantId◄───────┤       │               
            │ updatedAt      *│       │
            └─────────────────┘       │
                                      │
                                      │
                          ┌───────────┴───────┐
                          │     Purchase      │
                          │   (continued)     │
                          └───────────────────┘
```

## Daftar Tabel dan Struktur

### Tabel Tenant
```sql
CREATE TABLE "Tenant" (
  "id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  "name" VARCHAR(255) NOT NULL,
  "slug" VARCHAR(100) NOT NULL UNIQUE,
  "logo" VARCHAR(255),
  "address" TEXT,
  "phone" VARCHAR(20),
  "email" VARCHAR(100),
  "active" BOOLEAN DEFAULT TRUE,
  "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX "idx_tenant_slug" ON "Tenant"("slug");
```

### Tabel User
```sql
CREATE TABLE "User" (
  "id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  "username" VARCHAR(50) NOT NULL,
  "password" VARCHAR(255) NOT NULL,
  "name" VARCHAR(100) NOT NULL,
  "role" VARCHAR(20) NOT NULL,
  "tenantId" UUID REFERENCES "Tenant"("id") ON DELETE SET NULL,
  "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE("username", "tenantId")
);

CREATE INDEX "idx_user_tenant" ON "User"("tenantId");
```

### Tabel Product
```sql
CREATE TABLE "Product" (
  "id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  "name" VARCHAR(255) NOT NULL,
  "description" TEXT,
  "price" DECIMAL(12,2) NOT NULL,
  "costPrice" DECIMAL(12,2) NOT NULL,
  "barcode" VARCHAR(50),
  "category" VARCHAR(50) NOT NULL,
  "stock" INTEGER DEFAULT 0,
  "tenantId" UUID REFERENCES "Tenant"("id") ON DELETE CASCADE,
  "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX "idx_product_tenant" ON "Product"("tenantId");
CREATE INDEX "idx_product_barcode" ON "Product"("barcode");
CREATE INDEX "idx_product_category" ON "Product"("category");
```

### Tabel Category
```sql
CREATE TABLE "Category" (
  "id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  "name" VARCHAR(100) NOT NULL,
  "description" TEXT,
  "tenantId" UUID NOT NULL REFERENCES "Tenant"("id") ON DELETE CASCADE,
  "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE("name", "tenantId")
);

CREATE INDEX "idx_category_tenant" ON "Category"("tenantId");
```

### Tabel Customer
```sql
CREATE TABLE "Customer" (
  "id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  "name" VARCHAR(100) NOT NULL,
  "phone" VARCHAR(20),
  "email" VARCHAR(100),
  "address" TEXT,
  "tenantId" UUID REFERENCES "Tenant"("id") ON DELETE CASCADE,
  "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX "idx_customer_tenant" ON "Customer"("tenantId");
CREATE INDEX "idx_customer_phone" ON "Customer"("phone");
```

### Tabel Transaction
```sql
CREATE TABLE "Transaction" (
  "id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  "customerId" UUID REFERENCES "Customer"("id") ON DELETE SET NULL,
  "total" DECIMAL(12,2) NOT NULL,
  "paymentMethod" VARCHAR(50) NOT NULL,
  "tenantId" UUID NOT NULL REFERENCES "Tenant"("id") ON DELETE CASCADE,
  "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  "cashierId" UUID REFERENCES "User"("id") ON DELETE SET NULL,
  "receiptNumber" VARCHAR(50),
  "status" VARCHAR(20) DEFAULT 'completed'
);

CREATE INDEX "idx_transaction_tenant" ON "Transaction"("tenantId");
CREATE INDEX "idx_transaction_customer" ON "Transaction"("customerId");
CREATE INDEX "idx_transaction_date" ON "Transaction"("createdAt");
```

### Tabel TransactionItem
```sql
CREATE TABLE "TransactionItem" (
  "id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  "transactionId" UUID NOT NULL REFERENCES "Transaction"("id") ON DELETE CASCADE,
  "productId" UUID NOT NULL REFERENCES "Product"("id") ON DELETE CASCADE,
  "quantity" INTEGER NOT NULL,
  "price" DECIMAL(12,2) NOT NULL,
  "discount" DECIMAL(12,2) DEFAULT 0
);

CREATE INDEX "idx_transactionitem_transaction" ON "TransactionItem"("transactionId");
CREATE INDEX "idx_transactionitem_product" ON "TransactionItem"("productId");
```

### Tabel Supplier
```sql
CREATE TABLE "Supplier" (
  "id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  "name" VARCHAR(100) NOT NULL,
  "contact" VARCHAR(100),
  "email" VARCHAR(100),
  "address" TEXT,
  "phone" VARCHAR(20),
  "tenantId" UUID NOT NULL REFERENCES "Tenant"("id") ON DELETE CASCADE,
  "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX "idx_supplier_tenant" ON "Supplier"("tenantId");
```

### Tabel Purchase
```sql
CREATE TABLE "Purchase" (
  "id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  "supplierId" UUID NOT NULL REFERENCES "Supplier"("id") ON DELETE CASCADE,
  "status" VARCHAR(20) NOT NULL,
  "total" DECIMAL(12,2) NOT NULL,
  "approvedBy" UUID REFERENCES "User"("id") ON DELETE SET NULL,
  "tenantId" UUID NOT NULL REFERENCES "Tenant"("id") ON DELETE CASCADE,
  "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  "purchaseNumber" VARCHAR(50)
);

CREATE INDEX "idx_purchase_tenant" ON "Purchase"("tenantId");
CREATE INDEX "idx_purchase_supplier" ON "Purchase"("supplierId");
CREATE INDEX "idx_purchase_date" ON "Purchase"("createdAt");
```

### Tabel PurchaseItem
```sql
CREATE TABLE "PurchaseItem" (
  "id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  "purchaseId" UUID NOT NULL REFERENCES "Purchase"("id") ON DELETE CASCADE,
  "productId" UUID NOT NULL REFERENCES "Product"("id") ON DELETE CASCADE,
  "quantity" INTEGER NOT NULL,
  "price" DECIMAL(12,2) NOT NULL
);

CREATE INDEX "idx_purchaseitem_purchase" ON "PurchaseItem"("purchaseId");
CREATE INDEX "idx_purchaseitem_product" ON "PurchaseItem"("productId");
```

### Tabel StockMovement
```sql
CREATE TABLE "StockMovement" (
  "id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  "productId" UUID NOT NULL REFERENCES "Product"("id") ON DELETE CASCADE,
  "quantity" INTEGER NOT NULL,
  "type" VARCHAR(20) NOT NULL,
  "reference" VARCHAR(100),
  "createdBy" UUID REFERENCES "User"("id") ON DELETE SET NULL,
  "tenantId" UUID NOT NULL REFERENCES "Tenant"("id") ON DELETE CASCADE,
  "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  "note" TEXT
);

CREATE INDEX "idx_stockmovement_tenant" ON "StockMovement"("tenantId");
CREATE INDEX "idx_stockmovement_product" ON "StockMovement"("productId");
CREATE INDEX "idx_stockmovement_date" ON "StockMovement"("createdAt");
```

### Tabel Inventory
```sql
CREATE TABLE "Inventory" (
  "id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  "productId" UUID NOT NULL REFERENCES "Product"("id") ON DELETE CASCADE,
  "batch" VARCHAR(50),
  "expiryDate" DATE,
  "location" VARCHAR(50),
  "stock" INTEGER NOT NULL,
  "minStock" INTEGER,
  "tenantId" UUID NOT NULL REFERENCES "Tenant"("id") ON DELETE CASCADE,
  "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE("productId", "batch", "tenantId")
);

CREATE INDEX "idx_inventory_tenant" ON "Inventory"("tenantId");
CREATE INDEX "idx_inventory_product" ON "Inventory"("productId");
CREATE INDEX "idx_inventory_expiry" ON "Inventory"("expiryDate");
```

### Tabel Branch
```sql
CREATE TABLE "Branch" (
  "id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  "name" VARCHAR(100) NOT NULL,
  "address" TEXT,
  "phone" VARCHAR(20),
  "isActive" BOOLEAN DEFAULT TRUE,
  "tenantId" UUID NOT NULL REFERENCES "Tenant"("id") ON DELETE CASCADE,
  "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX "idx_branch_tenant" ON "Branch"("tenantId");
```

### Tabel Settings
```sql
CREATE TABLE "Settings" (
  "id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  "key" VARCHAR(100) NOT NULL,
  "value" TEXT NOT NULL,
  "description" TEXT,
  "tenantId" UUID NOT NULL REFERENCES "Tenant"("id") ON DELETE CASCADE,
  "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE("key", "tenantId")
);

CREATE INDEX "idx_settings_tenant" ON "Settings"("tenantId");
```

## Skema Prisma

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model Tenant {
  id           String     @id @default(uuid())
  name         String
  slug         String     @unique
  logo         String?
  address      String?
  phone        String?
  email        String?
  active       Boolean    @default(true)
  createdAt    DateTime   @default(now())
  updatedAt    DateTime   @updatedAt
  
  // Relasi
  users        User[]
  products     Product[]
  customers    Customer[]
  transactions Transaction[]
  suppliers    Supplier[]
  purchases    Purchase[]
  stockMovements StockMovement[]
  inventories  Inventory[]
  branches     Branch[]
  settings     Settings[]
  categories   Category[]
}

model User {
  id       String   @id @default(uuid())
  username String
  password String
  name     String
  role     String
  tenant   Tenant?  @relation(fields: [tenantId], references: [id])
  tenantId String?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  
  // Relasi
  approvedPurchases Purchase[] @relation("ApprovedBy")
  stockMovements    StockMovement[] @relation("CreatedBy")
  transactions      Transaction[] @relation("Cashier")
  
  @@unique([username, tenantId])
}

model Product {
  id          String   @id @default(uuid())
  name        String
  description String?
  price       Float
  costPrice   Float
  barcode     String?
  category    String
  stock       Int      @default(0)
  tenant      Tenant?  @relation(fields: [tenantId], references: [id])
  tenantId    String?
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  
  // Relasi
  transactionItems TransactionItem[]
  purchaseItems    PurchaseItem[]
  stockMovements   StockMovement[]
  inventories      Inventory[]
}

model Category {
  id          String   @id @default(uuid())
  name        String
  description String?
  tenant      Tenant   @relation(fields: [tenantId], references: [id])
  tenantId    String
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  
  @@unique([name, tenantId])
}

model Customer {
  id        String   @id @default(uuid())
  name      String
  phone     String?
  email     String?
  address   String?
  tenant    Tenant?  @relation(fields: [tenantId], references: [id])
  tenantId  String?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  
  // Relasi
  transactions Transaction[]
}

model Transaction {
  id           String   @id @default(uuid())
  customer     Customer? @relation(fields: [customerId], references: [id])
  customerId   String?
  cashier      User?    @relation("Cashier", fields: [cashierId], references: [id])
  cashierId    String?
  total        Float
  paymentMethod String
  receiptNumber String?
  status       String   @default("completed")
  tenant       Tenant?  @relation(fields: [tenantId], references: [id])
  tenantId     String?
  createdAt    DateTime @default(now())
  
  // Relasi
  items      TransactionItem[]
}

model TransactionItem {
  id           String     @id @default(uuid())
  transaction  Transaction @relation(fields: [transactionId], references: [id])
  transactionId String
  product      Product    @relation(fields: [productId], references: [id])
  productId    String
  quantity     Int
  price        Float
  discount     Float      @default(0)
}

model Supplier {
  id           String     @id @default(uuid())
  name         String
  contact      String?
  email        String?
  address      String?
  phone        String?
  tenant       Tenant     @relation(fields: [tenantId], references: [id])
  tenantId     String
  createdAt    DateTime   @default(now())
  updatedAt    DateTime   @updatedAt
  
  // Relasi
  purchases    Purchase[]
}

model Purchase {
  id           String     @id @default(uuid())
  supplier     Supplier   @relation(fields: [supplierId], references: [id])
  supplierId   String
  status       String     
  total        Float
  approvedBy   User?      @relation("ApprovedBy", fields: [approvedById], references: [id])
  approvedById String?
  purchaseNumber String?
  tenant       Tenant     @relation(fields: [tenantId], references: [id])
  tenantId     String
  createdAt    DateTime   @default(now())
  updatedAt    DateTime   @updatedAt
  
  // Relasi
  items        PurchaseItem[]
}

model PurchaseItem {
  id           String     @id @default(uuid())
  purchase     Purchase   @relation(fields: [purchaseId], references: [id])
  purchaseId   String
  product      Product    @relation(fields: [productId], references: [id])
  productId    String
  quantity     Int
  price        Float
}

model StockMovement {
  id           String     @id @default(uuid())
  product      Product    @relation(fields: [productId], references: [id])
  productId    String
  quantity     Int        
  type         String     
  reference    String?    
  createdBy    User?      @relation("CreatedBy", fields: [createdById], references: [id])
  createdById  String?
  tenant       Tenant     @relation(fields: [tenantId], references: [id])
  tenantId     String
  createdAt    DateTime   @default(now())
  note         String?
}

model Inventory {
  id           String     @id @default(uuid())
  product      Product    @relation(fields: [productId], references: [id])
  productId    String
  batch        String?
  expiryDate   DateTime?
  location     String?
  stock        Int
  minStock     Int?
  tenant       Tenant     @relation(fields: [tenantId], references: [id])
  tenantId     String
  updatedAt    DateTime   @updatedAt
  
  @@unique([productId, batch, tenantId])
}

model Branch {
  id           String     @id @default(uuid())
  name         String
  address      String?
  phone        String?
  isActive     Boolean    @default(true)
  tenant       Tenant     @relation(fields: [tenantId], references: [id])
  tenantId     String
  createdAt    DateTime   @default(now())
  updatedAt    DateTime   @updatedAt
}

model Settings {
  id           String     @id @default(uuid())
  key          String
  value        String
  description  String?
  tenant       Tenant     @relation(fields: [tenantId], references: [id])
  tenantId     String
  updatedAt    DateTime   @updatedAt
  
  @@unique([key, tenantId])
}
```
