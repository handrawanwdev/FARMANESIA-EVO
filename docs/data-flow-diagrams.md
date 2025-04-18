# Data Flow Diagrams Farmanesia Multi-Partner

## Context Diagram (Level 0)

```
                    ┌─────────────┐
                    │             │
   ┌───────────────►│   Super     │
   │                │   Admin     │◄────────────┐
   │                │             │             │
   │                └─────────────┘             │
   │                                            │
   │                                            │
   │                                            │
   │                ┌─────────────┐             │
   │                │             │             │
┌──┴───────┐        │  Manager    │        ┌────┴─────┐
│          │◄───────┤             ├───────►│          │
│          │        └─────────────┘        │          │
│          │                               │          │
│ Sistem   │        ┌─────────────┐        │  Database│
│ Farmanesia◄───────┤ Pharmacist  ├───────►│          │
│ Multi-   │        │             │        │          │
│ Partner  │        └─────────────┘        │          │
│          │                               │          │
│          │        ┌─────────────┐        │          │
│          │◄───────┤   Cashier   ├───────►│          │
└──┬───────┘        │             │        └────┬─────┘
   │                └─────────────┘             │
   │                                            │
   │                                            │
   │                ┌─────────────┐             │
   │                │             │             │
   └───────────────►│  Customer   │◄────────────┘
                    │             │
                    └─────────────┘
```

## Level 1 DFD

```
┌─────────────┐    Login     ┌─────────────┐
│             │──────────────►             │
│   User      │◄─────────────┤    1.0      │
│             │   Response   │             │
└─────────────┘              │  Authentication│
                             │  Process    │
                             └──────┬──────┘
                                    │
                                    │ User & Tenant
                                    │    Data
                                    ▼
                             ┌─────────────┐
                             │    D1       │
                             │             │
                             │   User &    │
                             │   Tenant    │
                             │  Database   │
                             └─────────────┘

┌─────────────┐   Request    ┌─────────────┐
│             │──────────────►             │
│  Super      │◄─────────────┤    2.0      │
│  Admin      │   Response   │             │
└─────────────┘              │ Tenant      │
                             │ Management  │
                             └──────┬──────┘
                                    │
                                    │ Tenant
                                    │  Data
                                    ▼
                             ┌─────────────┐
                             │    D2       │
                             │             │
                             │   Tenant    │
                             │  Database   │
                             └─────────────┘

┌─────────────┐   Request    ┌─────────────┐
│             │──────────────►             │
│ Admin/      │◄─────────────┤    3.0      │
│ Manager     │   Response   │             │
└─────────────┘              │ Inventory   │
                             │ Management  │
                             └──────┬──────┘
                                    │
                                    │ Product
                                    │  Data
                                    ▼
                             ┌─────────────┐
                             │    D3       │
                             │             │
                             │  Product    │
                             │  Database   │
                             └─────────────┘

┌─────────────┐   Sales      ┌─────────────┐
│             │  Request     │             │
│  Cashier    │──────────────►    4.0      │
│             │◄─────────────┤             │
└─────────────┘  Receipt     │ POS         │
                             │ System      │
                             └──────┬──────┘
                                    │
                                    │ Transaction
                                    │    Data
                                    ▼
                             ┌─────────────┐
                             │    D4       │
                             │             │
                             │ Transaction │
                             │  Database   │
                             └─────────────┘
```

## Level 2 DFD - Proses Autentikasi dengan Multi-Tenant (Proses 1.0)

```
┌─────────────┐   Login      ┌─────────────┐
│             │  Request     │             │
│   User      │──────────────►   1.1       │
│             │              │             │
└─────────────┘              │ Validate    │
                             │ Credentials │
                             └──────┬──────┘
                                    │
                                    │ User
                                    │ Credentials
                                    ▼
                             ┌─────────────┐
                             │    D1       │
                             │             │
                             │   User      │
                             │  Database   │
                             └──────┬──────┘
                                    │
                                    │ User &
                                    │ Tenant ID
                                    ▼
                             ┌─────────────┐
                             │   1.2       │
                             │             │
                             │  Verify     │
                             │  Tenant     │
                             └──────┬──────┘
                                    │
                                    │ Tenant
                                    │ Data
                                    ▼
                             ┌─────────────┐
                             │    D2       │
                             │             │
                             │   Tenant    │
                             │  Database   │
                             └──────┬──────┘
                                    │
                                    │ Tenant
                                    │ Access
                                    ▼
                             ┌─────────────┐
                             │   1.3       │
                             │             │
                             │  Generate   │
                             │  JWT Token  │
                             └──────┬──────┘
                                    │
                                    │ JWT Token with
                                    │ Tenant & Role
                                    ▼
                             ┌─────────────┐
                             │   1.4       │
                             │             │
                             │  Role-based │
                             │ Redirection │
                             └──────┬──────┘
                                    │
                                    │ Redirect 
                                    │ Response
                                    ▼
┌─────────────┐   Dashboard  ┌─────────────┐
│             │◄─────────────┤   1.5       │
│   User      │              │             │
│             │              │ Initialize  │
└─────────────┘              │ User Session│
                             └─────────────┘
```

## Level 2 DFD - Manajemen Tenant (Proses 2.0)

```
┌─────────────┐   Create     ┌─────────────┐
│             │   Tenant     │             │
│ Super Admin │──────────────►   2.1       │
│             │              │             │
└─────────────┘              │ Tenant      │
                             │ Creation    │
                             └──────┬──────┘
                                    │
                                    │ New Tenant
                                    │ Data
                                    ▼
                             ┌─────────────┐
                             │    D2       │
                             │             │
                             │   Tenant    │
                             │  Database   │
                             └─────────────┘

┌─────────────┐   User       ┌─────────────┐
│             │  Management  │             │
│ Super Admin │──────────────►   2.2       │
│             │              │             │
└─────────────┘              │ User        │
                             │ Assignment  │
                             └──────┬──────┘
                                    │
                                    │ User-Tenant
                                    │ Association
                                    ▼
                             ┌─────────────┐
                             │    D1       │
                             │             │
                             │   User      │
                             │  Database   │
                             └─────────────┘

┌─────────────┐   View       ┌─────────────┐
│             │  Analytics   │             │
│ Super Admin │──────────────►   2.3       │
│             │              │             │
└─────────────┘              │ Cross-Tenant│
                             │ Analytics   │
                             └─────────────┘
                                    ▲
                                    │
                    ┌───────────────┴────────────────┐
                    │                                │
               ┌────┴─────┐                    ┌─────┴────┐
               │    D3    │                    │    D4    │
               │          │                    │          │
               │ Product  │                    │Transaction│
               │ Database │                    │ Database │
               └──────────┘                    └──────────┘
```

## Level 2 DFD - Manajemen Inventori dengan Tenant Isolation (Proses 3.0)

```
┌─────────────┐   Product    ┌─────────────┐
│             │  Management  │             │
│ Pharmacist/ │──────────────►   3.1       │
│ Manager     │              │             │
└─────────────┘              │ Product     │
                             │ CRUD        │
                             └──────┬──────┘
                                    │
                                    │ Product Data
                                    │ + Tenant ID
                                    ▼
                             ┌─────────────┐
                             │    D3       │
                             │             │
                             │  Product    │
                             │  Database   │
                             └─────────────┘

┌─────────────┐   Stock      ┌─────────────┐
│             │  Management  │             │
│ Pharmacist  │──────────────►   3.2       │
│             │              │             │
└─────────────┘              │ Stock       │
                             │ Updates     │
                             └──────┬──────┘
                                    │
                                    │ Stock Movement
                                    │ Data + Tenant ID
                                    ▼
                             ┌─────────────┐
                             │    D5       │
                             │             │
                             │ Stock       │
                             │ Movement DB │
                             └─────────────┘

┌─────────────┐   Expiry     ┌─────────────┐
│             │  Monitoring  │             │
│ Pharmacist  │──────────────►   3.3       │
│             │              │             │
└─────────────┘              │ Expiry      │
                             │ Tracking    │
                             └──────┬──────┘
                                    │
                                    │ Product
                                    │ Data
                                    ▼
                             ┌─────────────┐
                             │    D3       │
                             │             │
                             │  Product    │
                             │  Database   │
                             └─────────────┘

  Tenant Isolation Filter
┌─────────────────────────┐
│                         │
│ All operations filtered │
│ by current Tenant ID    │
│                         │
└─────────────────────────┘
```

## Level 2 DFD - Sistem POS dengan Tenant Isolation (Proses 4.0)

```
┌─────────────┐   Sale       ┌─────────────┐
│             │  Initiation  │             │
│   Cashier   │──────────────►   4.1       │
│             │              │             │
└─────────────┘              │ Cart        │
                             │ Management  │
                             └──────┬──────┘
                                    │
                                    │ Product
                                    │ Inquiry
                                    ▼
                             ┌─────────────┐
                             │    D3       │
                             │             │
                             │  Product    │
                             │  Database   │
                             └──────┬──────┘
                                    │
                                    │ Product Data
                                    │ (Tenant-filtered)
                                    ▼
                             ┌─────────────┐
                             │   4.2       │
                             │             │
                             │ Process     │
                             │ Payment     │
                             └──────┬──────┘
                                    │
                                    │ Transaction
                                    │ Data + Tenant ID
                                    ▼
                             ┌─────────────┐
                             │    D4       │
                             │             │
                             │ Transaction │
                             │  Database   │
                             └──────┬──────┘
                                    │
                                    │ Stock
                                    │ Update
                                    ▼
                             ┌─────────────┐
                             │   4.3       │
                             │             │
                             │ Update      │
                             │ Inventory   │
                             └──────┬──────┘
                                    │
                                    │ Stock Movement
                                    │ Data + Tenant ID
                                    ▼
                             ┌─────────────┐
                             │    D5       │
                             │             │
                             │ Stock       │
                             │ Movement DB │
                             └──────┬──────┘
                                    │
                                    │ Receipt
                                    │ Data
                                    ▼
                             ┌─────────────┐
                             │   4.4       │
                             │             │
                             │ Generate    │
                             │ Receipt     │
                             └──────┬──────┘
                                    │
                                    │ Receipt
                                    │
                                    ▼
┌─────────────┐   Receipt    ┌─────────────┐
│             │◄─────────────┤   4.5       │
│  Customer   │              │             │
│             │              │ Print/Send  │
└─────────────┘              │ Receipt     │
                             └─────────────┘

  Tenant Isolation Filter
┌─────────────────────────┐
│                         │
│ All operations filtered │
│ by current Tenant ID    │
│                         │
└─────────────────────────┘
```
