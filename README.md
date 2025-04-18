<div align="center">

# 🏥 FARMANESIA EVO B2B ERP PLATFORM

[![Next.js](https://img.shields.io/badge/Next.js-black?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)

**A comprehensive, modern ERP solution designed specifically for pharmacies and healthcare providers**

[Features](#key-features) • [Architecture](#system-architecture) • [Screenshots](#screenshots) • [Getting Started](#getting-started) • [Tech Stack](#tech-stack)

</div>

## 🚀 Overview

Farmanesia EVO is a cutting-edge B2B ERP platform tailored for the pharmaceutical industry. Our platform streamlines operations, enhances inventory management, and optimizes financial tracking with a beautiful red-orange themed UI that prioritizes user experience.

## 🔑 Key Features

- **Multi-tenant Architecture** - Support for multiple pharmacy businesses with isolated data
- **Role-Based Access Control** - Custom dashboards for different roles (Admin, Manager, Pharmacist, Cashier)
- **Signature Red-Orange UI** - Beautiful, intuitive interface with consistent styling across modules
- **Real-time Analytics** - Live dashboards with actionable insights for better decision making
- **Multi-branch Support** - Seamless management of multiple locations from a single platform
- **Regulatory Compliance** - Built-in tools to ensure adherence to pharmaceutical regulations
- **Integrated POS System** - Direct connection between inventory and point-of-sale operations

## 🏗️ System Architecture

Farmanesia EVO implements a sophisticated multi-layered architecture designed for scalability and security:

### 1. 🔝 Parent System Layer

- **Admin Dashboard** - Comprehensive partner management and global reporting
- **Monitoring Center** - Real-time activity tracking and cross-partner analytics
- **System Admin** - Centralized tenant configuration and access management tools

### 2. 🏢 Multi-tenant Management Layer

- **Tenant Router** - Intelligent request routing to appropriate tenant environments
- **Role Manager** - Dynamic role assignment and permission enforcement
- **API Gateway** - Secure entry point with rate limiting and authentication
- **Data Aggregator** - Cross-tenant reporting with privacy controls

### 3. 📊 Core Business Modules

<table>
  <tr>
    <td align="center"><b>🛒 POS System</b></td>
    <td align="center"><b>💊 Pharmacy</b></td>
    <td align="center"><b>📦 Inventory</b></td>
  </tr>
  <tr>
    <td align="center"><b>💰 Finance</b></td>
    <td align="center"><b>🛍️ Procurement</b></td>
    <td align="center"><b>👥 CRM</b></td>
  </tr>
  <tr>
    <td align="center"><b>📊 Reports</b></td>
    <td align="center"><b>✅ Compliance</b></td>
    <td align="center"><b>⚙️ Admin</b></td>
  </tr>
</table>

### 4. 🌐 Multi-branch Management

- **Branch Admin** - Localized settings and staff management
- **Stock Transfer** - Streamlined inventory movement between locations
- **Unified Sales** - Consolidated revenue tracking across all branches
- **Role Matrix** - Granular permission control for branch-specific operations

### 5. 💾 Data Layer

- **Tenant Databases** - Isolated data storage with strong security boundaries
- **Data Warehouse** - Consolidated analytics with tenant-aware queries
- **Configuration Store** - Central system settings and tenant preferences

### 6. 🔄 Integration Layer

- **Healthcare Insurance** - Seamless connection with BPJS and other providers
- **Regulatory Systems** - BPOM integration for compliance reporting
- **Payment Gateways** - Multiple payment option support
- **External APIs** - Extensible framework for third-party connections

## 🖥️ Screenshots

<div align="center">

| Admin Dashboard | Inventory Management | Financial Summary |
|:---:|:---:|:---:|
| ![Admin Dashboard](https://via.placeholder.com/320x180?text=Admin+Dashboard) | ![Inventory](https://via.placeholder.com/320x180?text=Inventory) | ![Finance](https://via.placeholder.com/320x180?text=Finance) |

</div>

## 🚀 Getting Started

### Prerequisites

- Node.js 16.x or later
- npm, yarn, or pnpm
- Database setup (MySQL/PostgreSQL)

### Installation

1. Clone the repository
   ```bash
   git clone https://github.com/winsitoruser/FARMANESIA-EVO.git
   cd FARMANESIA-EVO
   ```

2. Install dependencies
   ```bash
   npm install
   # or
   yarn install
   ```

3. Set up environment variables
   ```bash
   cp .env.example .env.local
   # Edit .env.local with your database credentials
   ```

4. Run the development server
   ```bash
   npm run dev
   # or
   yarn dev
   ```

5. Open [http://localhost:7071](http://localhost:7071) with your browser to see the result.

## 📁 Project Structure

```
FARMANESIA-EVO/
├── components/         # Reusable UI components with atomic design
│   ├── shared/        # Global shared components
│   ├── inventory/     # Inventory-specific components
│   └── finance/       # Finance module components
├── hooks/             # Custom React hooks
├── lib/               # Core utilities and helper functions
├── modules/           # Business logic organized by domain
│   ├── inventory/     # Inventory module logic and services
│   ├── finance/       # Finance module services
│   └── pos/           # Point of Sale system logic
├── pages/             # Next.js pages and API routes
│   ├── api/           # Backend API endpoints
│   ├── admin/         # Admin interfaces
│   └── pos/           # POS interfaces
├── public/            # Static assets
└── styles/            # Global styles and Tailwind config
```

## 🛠️ Tech Stack

### Frontend
- **Next.js** - React framework with server-side rendering
- **TypeScript** - Static typing for better code quality
- **Tailwind CSS** - Utility-first CSS framework
- **React** - UI library for component-based development
- **ShadcnUI** - Beautiful, accessible UI components

### Backend
- **Next.js API Routes** - Serverless API endpoints
- **Prisma** - Type-safe database access
- **PostgreSQL** - Primary relational database

### DevOps
- **GitHub Actions** - CI/CD automation
- **Docker** - Containerized development and deployment

## 🔐 Role-Based Access

Farmanesia EVO implements sophisticated role-based access control:

| Role | Dashboard URL | Access Level |
|------|--------------|---------------|
| Super Admin | `/admins/dashboard` | Full system access with tenant management |
| Manager | `/admin/dashboard` | Branch management and reporting |
| Pharmacist | `/inventory` | Inventory and prescription management |
| Cashier | `/pos/kasir` | Point of sale operations |
| Staff | `/dashboard` | Role-specific limited access |

## 📄 License

This project is proprietary software licensed under the terms of the Farmanesia license agreement.

## 🤝 Contributing

Contributions are welcome! Please contact the development team for guidelines on how to participate in this project.
