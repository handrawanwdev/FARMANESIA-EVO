# Arsitektur Sistem FARMANESIA-EVO

## 1. Gambaran Umum Arsitektur

FARMANESIA-EVO dibangun dengan arsitektur modern berbasis microservices dengan monorepo implementation yang memungkinkan skalabilitas dan maintainability yang baik. Sistem ini menggunakan arsitektur aplikasi web full-stack dengan Next.js di frontend dan Node.js di backend.

```
┌─────────────────────────────────────────────────────────────────────────┐
│                        FARMANESIA-EVO ARCHITECTURE                       │
├─────────────────┬─────────────────────────────┬─────────────────────────┤
│                 │                             │                         │
│   CLIENT LAYER  │      APPLICATION LAYER      │     DATA LAYER          │
│                 │                             │                         │
├─────────────────┼─────────────────────────────┼─────────────────────────┤
│                 │                             │                         │
│  ┌─────────┐    │  ┌─────────────────────┐    │  ┌─────────────────┐   │
│  │ Next.js │    │  │     API Routes      │    │  │     MySQL       │   │
│  │ Frontend│◄───┼──┤(NextAuth, REST API) │◄───┼──┤    Database     │   │
│  │         │    │  │                     │    │  │                 │   │
│  └────┬────┘    │  └──────────┬──────────┘    │  └────────┬────────┘   │
│       │         │             │               │           │            │
│       │         │  ┌──────────┴──────────┐    │  ┌────────┴────────┐   │
│       │         │  │     Services        │    │  │   Sequelize     │   │
│       └────────────┤ (Business Logic)    │◄───┼──┤      ORM        │   │
│                 │  │                     │    │  │                 │   │
│                 │  └──────────┬──────────┘    │  └────────┬────────┘   │
│                 │             │               │           │            │
│                 │  ┌──────────┴──────────┐    │  ┌────────┴────────┐   │
│                 │  │    External APIs    │    │  │  MongoDB Atlas  │   │
│                 │  │  (Payment Gateway,  │────┼─►│(Log & Analytics)│   │
│                 │  │   Notifications)    │    │  │                 │   │
│                 │  └─────────────────────┘    │  └─────────────────┘   │
│                 │                             │                         │
└─────────────────┴─────────────────────────────┴─────────────────────────┘
```

## 2. Komponen Utama

### 2.1. Client Layer

- **Frontend Framework**: Next.js (React)
- **State Management**: React Context API, SWR untuk data fetching
- **Styling**: Tailwind CSS dengan skema warna merah-oranye (`from-red-600 to-orange-500`)
- **Authentication**: NextAuth.js dengan JWT

### 2.2. Application Layer

- **API Layer**: Next.js API Routes
- **Authentication**: NextAuth dengan JWT dan role-based access control
- **Business Logic**: Terpisah dalam services termodulasi
- **External APIs**: Integrasi dengan payment gateway (Midtrans) dan layanan notifikasi

### 2.3. Data Layer

- **Primary Database**: MySQL
- **ORM**: Sequelize untuk interaksi dengan database
- **Migration System**: Sequelize Migrations
- **Analytics & Logging**: MongoDB Atlas

## 3. Flow Arsitektur

### 3.1. Request Flow

```
┌─────────┐     ┌─────────┐     ┌──────────┐     ┌─────────┐     ┌───────────┐
│  User   │────►│Next.js  │────►│API Routes│────►│Services │────►│  Database │
│ Browser │     │Frontend │     │(Server)  │     │(Business│     │  (MySQL)  │
└─────────┘     └─────────┘     └──────────┘     │ Logic)  │     └───────────┘
                                                 └─────────┘
```

### 3.2. Authentication Flow

```
┌─────────┐     ┌─────────┐     ┌──────────┐     ┌─────────┐
│  User   │────►│  Login  │────►│NextAuth  │────►│Generate │
│ Browser │     │  Form   │     │   API    │     │   JWT   │
└─────────┘     └─────────┘     └──────────┘     └────┬────┘
                                                      │
┌─────────┐     ┌─────────┐     ┌──────────┐     ┌────▼────┐
│Protected│◄────│Validate │◄────│ Request  │◄────│ Store   │
│ Routes  │     │  Roles  │     │with Token│     │in Cookie│
└─────────┘     └─────────┘     └──────────┘     └─────────┘
```

## 4. Microservices Structure

FARMANESIA-EVO diorganisir dalam microservices yang terintegrasi namun independen:

### 4.1. Core Services

- **Authentication Service**: Mengelola user authentication dan authorization
- **User Management Service**: Mengelola user profiles dan roles
- **Notification Service**: Menangani email dan notifikasi in-app

### 4.2. Business Services

- **Inventory Module**: Manajemen stok dan produk dengan skema warna merah-oranye
- **Billing Module**: Pengelolaan invoice, subscription, dan payment processing
- **Finance Module**: Pencatatan dan analisis keuangan
- **POS Module**: Point of Sale untuk transaksi kasir
- **Partner Module**: Manajemen mitra apotek
- **Credit Rating System**: Sistem peringkat kredit untuk apotek

## 5. Deployment Architecture

FARMANESIA-EVO menggunakan arsitektur deployment modern berbasis cloud:

```
┌─────────────────────────────────────────────────────────────────────┐
│                         PRODUCTION ENVIRONMENT                       │
├────────────────────┬────────────────────────┬────────────────────────┤
│                    │                        │                        │
│    ┌──────────┐    │    ┌──────────────┐    │     ┌─────────────┐    │
│    │ Netlify  │    │    │  Netlify     │    │     │   MySQL     │    │
│    │ Frontend │◄───┼───►│  Functions   │◄───┼────►│  Database   │    │
│    │          │    │    │  (Backend)   │    │     │             │    │
│    └──────────┘    │    └──────────────┘    │     └─────────────┘    │
│                    │                        │                        │
├────────────────────┼────────────────────────┼────────────────────────┤
│                    │                        │                        │
│    ┌──────────┐    │    ┌──────────────┐    │     ┌─────────────┐    │
│    │ GitHub   │    │    │  GitHub      │    │     │ Database     │    │
│    │ Repository◄───┼───►│  Actions     │◄───┼────►│ Migrations   │    │
│    │          │    │    │  (CI/CD)     │    │     │             │    │
│    └──────────┘    │    └──────────────┘    │     └─────────────┘    │
│                    │                        │                        │
└────────────────────┴────────────────────────┴────────────────────────┘
```

### 5.1. CI/CD Pipeline

1. Developer push code ke GitHub repository
2. GitHub Actions menjalankan test suite
3. Jika test success, GitHub Actions deploy ke:
   - Development environment untuk feature branches
   - Production environment untuk main branch
4. Netlify melakukan build dan deploy aplikasi
5. Database migrations dijalankan melalui script deployment

## 6. Sistem Keamanan

### 6.1. Authentication & Authorization

- **JWT-based Authentication**: Menggunakan NextAuth.js
- **Role-Based Access Control**: Implementasi role untuk:
  - Super Admin (ADMIN): `/admins/dashboard`
  - Manager (MANAGER): `/admin/dashboard`
  - Pharmacist (PHARMACIST): `/inventory`
  - Cashier (CASHIER): `/pos/kasir`
  - Other staff: `/dashboard`
  - Partner Admin: `/partner-admin/*`

### 6.2. Data Security

- **Encryption**: Data sensitif dienkripsi (passwords, payment details)
- **HTTPS**: Semua komunikasi menggunakan HTTPS
- **API Security**: Rate limiting dan validasi input
- **Database Security**: Prepared statements untuk mencegah SQL injection

## 7. Integrasi Dengan Sistem Eksternal

### 7.1. Payment Gateway

- **Midtrans**: Primary payment processor dengan integrasi API
- **Manual Payment**: Fallback untuk pembayaran manual

### 7.2. Notification Systems

- **Email Service**: Integrasi dengan SMTP untuk notifikasi email
- **Push Notifications**: Untuk notifikasi real-time di aplikasi

## 8. Monitoring dan Logging

- **Error Tracking**: Integrasi dengan service monitoring error
- **Performance Monitoring**: Analisis performa aplikasi
- **User Activity Logging**: Tracking aktivitas untuk security dan analytics
- **System Health Checks**: Monitoring kesehatan sistem

## 9. Skalabilitas Arsitektur

### 9.1. Horizontal Scaling

- Netlify Functions dapat di-scale secara otomatis
- Database bisa di-scale dengan read replicas

### 9.2. Performance Optimization

- Static Generation dan Incremental Static Regeneration (ISR) untuk halaman statis
- Caching layer untuk data yang sering diakses
- Code splitting dan lazy loading di frontend

## 10. Disaster Recovery

- **Database Backups**: Backup otomatis daily, weekly, dan monthly
- **Deployment Rollbacks**: Kemampuan untuk rollback deployment gagal
- **Multi-region Deployment**: Untuk high availability (future plan)
