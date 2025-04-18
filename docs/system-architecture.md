# Arsitektur Sistem Farmanesia Multi-Partner

## Struktur Utama Sistem

Farmanesia dirancang sebagai aplikasi manajemen farmasi multi-partner dengan arsitektur sebagai berikut:

### 1. Arsitektur Aplikasi
- **Frontend**: Next.js dengan TypeScript
- **Styling**: Tailwind CSS
- **State Management**: Context API dan store
- **Backend**: Node.js dan Express.js
- **Database**: PostgreSQL dengan Prisma ORM
- **Authentication**: JWT dengan tenant isolation

### 2. Komponen Utama

#### Frontend
- Next.js app dengan routing berbasis halaman
- Modul-modul terpisah untuk setiap fungsi utama
- Context Provider untuk tenant settings dan branding
- UI theme dengan custom styling sesuai tenant

#### Backend
- Express.js REST API
- Middleware untuk tenant isolation
- Role-based access control
- Prisma ORM untuk database access
- JWT untuk authentication dan authorization

#### Database
- PostgreSQL relational database
- Tenant-based data isolation
- Skema dengan relasi antar entitas
- Tenant ID pada setiap tabel relasional

### 3. Container & Deployment
- Docker containerization
- Docker Compose untuk orkestrasi
- Volume untuk persistent data
- Environment variables untuk konfigurasi

## Topologi Sistem

```
           ┌─────────────────────────────────────────────────────────────────┐
           │                       CLIENT DEVICES                            │
           │  ┌───────────────┐  ┌───────────────┐  ┌───────────────────┐   │
           │  │ Admin Browser │  │Manager Browser│  │Pharmacist Browser │   │
           │  └───────┬───────┘  └───────┬───────┘  └─────────┬─────────┘   │
           └─────────────────────────────────────────────────────────────────┘
                       │                 │                     │
                       │                 │                     │
                       ▼                 ▼                     ▼
┌──────────────────────────────────────────────────────────────────────────────┐
│                              LOAD BALANCER                                   │
└─────────────────────────────────────┬────────────────────────────────────────┘
                                      │
                                      │
                                      ▼
┌──────────────────────────────────────────────────────────────────────────────┐
│                           FRONTEND CONTAINER                                 │
│     ┌───────────────────────────────────────────────────────────────┐       │
│     │                          Next.js App                          │       │
│     │  ┌───────────────┐  ┌───────────────┐  ┌───────────────────┐  │       │
│     │  │ Admin Module  │  │Manager Module │  │Inventory Module   │  │       │
│     │  └───────────────┘  └───────────────┘  └───────────────────┘  │       │
│     │  ┌───────────────┐  ┌───────────────┐  ┌───────────────────┐  │       │
│     │  │   POS Module  │  │Finance Module │  │  Settings Module  │  │       │
│     │  └───────────────┘  └───────────────┘  └───────────────────┘  │       │
│     │                                                               │       │
│     └───────────────────────────────┬───────────────────────────────┘       │
└─────────────────────────────────────┼───────────────────────────────────────┘
                                      │
                                      │ API Requests
                                      ▼
┌──────────────────────────────────────────────────────────────────────────────┐
│                           BACKEND CONTAINER                                  │
│     ┌───────────────────────────────────────────────────────────────┐       │
│     │                      Express.js App                           │       │
│     │                                                               │       │
│     │  ┌───────────────┐  ┌───────────────────────────────────┐     │       │
│     │  │   Controllers │  │           Middleware              │     │       │
│     │  ├───────────────┤  ├───────────────────────────────────┤     │       │
│     │  │ Auth          │  │ Tenant Isolation                  │     │       │
│     │  │ Tenant        │  │ Authentication                    │     │       │
│     │  │ Product       │  │ Role-Based Access Control         │     │       │
│     │  │ Transaction   │  └───────────────────────────────────┘     │       │
│     │  │ ...           │                                            │       │
│     │  └───────────────┘  ┌───────────────────────────────────┐     │       │
│     │                     │             Services               │     │       │
│     │  ┌───────────────┐  ├───────────────────────────────────┤     │       │
│     │  │    Routes     │  │ Auth Service                      │     │       │
│     │  ├───────────────┤  │ Tenant Service                    │     │       │
│     │  │ /api/auth     │  │ Product Service                   │     │       │
│     │  │ /api/tenants  │  │ Transaction Service               │     │       │
│     │  │ /api/products │  │ ...                               │     │       │
│     │  │ ...           │  └───────────────────────────────────┘     │       │
│     │  └───────────────┘                                            │       │
│     │                                                               │       │
│     └──────────────────────────────┬────────────────────────────────┘       │
└────────────────────────────────────┼────────────────────────────────────────┘
                                     │
                                     │ Prisma ORM
                                     ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                         DATABASE CONTAINER                                  │
│    ┌────────────────────────────────────────────────────────────────┐      │
│    │                        PostgreSQL                              │      │
│    │                                                                │      │
│    │  ┌─────────────────┐ ┌────────────┐ ┌────────────┐ ┌────────┐  │      │
│    │  │ tenant_a schema │ │tenant_b... │ │tenant_c... │ │ public │  │      │
│    │  ├─────────────────┤ └────────────┘ └────────────┘ └────────┘  │      │
│    │  │┌──────────────┐ │                                           │      │
│    │  ││   Products   │ │                                           │      │
│    │  │├──────────────┤ │                                           │      │
│    │  ││   Users      │ │                                           │      │
│    │  │├──────────────┤ │                                           │      │
│    │  ││ Transactions │ │                                           │      │
│    │  │├──────────────┤ │                                           │      │
│    │  ││    ...       │ │                                           │      │
│    │  │└──────────────┘ │                                           │      │
│    │  └─────────────────┘                                           │      │
│    │                                                                │      │
│    └────────────────────────────────────────────────────────────────┘      │
└─────────────────────────────────────────────────────────────────────────────┘
```

## Highlights Arsitektur

1. **Multi-tenancy**: Isolasi data lengkap antar partner dengan tenant ID pada setiap entitas
2. **Role-Based Access**: Alur akses dan redirect berbeda untuk Super Admin, Manager, Pharmacist, dan Cashier
3. **Tema Kustom**: Implementasi red-orange theme untuk inventory module sesuai preferensi
4. **Docker Containerization**: Deployment yang konsisten dan terukur
5. **Skema Database Relasional**: Hubungan antar entitas dengan tenant isolation

## Teknologi Stack

- **Frontend**: Next.js, TypeScript, Tailwind CSS
- **Backend**: Node.js, Express.js
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Authentication**: JWT (JSON Web Token)
- **Container**: Docker, Docker Compose
- **State Management**: React Context API
