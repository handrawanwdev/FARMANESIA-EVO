<div align="center">

# 🏥 FARMANESIA EVO B2B ERP PLATFORM

[![Next.js](https://img.shields.io/badge/Next.js-black?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![CI/CD](https://img.shields.io/github/workflow/status/winsitoruser/FARMANESIA-EVO/Farmanesia%20CI/CD%20Pipeline?style=for-the-badge&label=CI/CD)](https://github.com/winsitoruser/FARMANESIA-EVO/actions)
[![Deployment](https://img.shields.io/badge/Deployment-Vercel%20%7C%20Netlify-blue?style=for-the-badge)](https://farmanesia.id)

**A comprehensive, modern ERP solution designed specifically for pharmacies and healthcare providers**

[Features](#key-features) • [Architecture](#system-architecture) • [Screenshots](#screenshots) • [Getting Started](#getting-started) • [Tech Stack](#tech-stack)

</div>
wq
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
- **Staff Location Management** - Efficient staff allocation with specific work locations (pharmacy, clinic, cashier, etc.)
- **Financial Report Export** - Comprehensive financial reports (daily, monthly, expenses, profit/loss) with Excel export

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

## 📊 CI/CD Pipeline

Farmanesia EVO uses a robust CI/CD pipeline for automated testing, building, and deployment:

### GitHub Actions Workflow

Our CI/CD pipeline performs the following steps:
- **Lint & Test**: Runs code linting and automated tests
- **Build**: Compiles the application for production
- **Deploy**: Automatically deploys to staging or production environments

### Deployment Options

- **Vercel**: Primary deployment platform with preview environments for each PR
- **Netlify**: Alternative deployment option with built-in CDN and Edge functions

### Environment Variables

For deployment, you'll need to configure the following secrets:
- `VERCEL_TOKEN`: Your Vercel API token
- `VERCEL_ORG_ID`: Your Vercel organization ID
- `VERCEL_PROJECT_ID`: Your Vercel project ID
- `DATABASE_URL`: Your database connection string
- `NEXT_PUBLIC_API_URL`: Public API endpoint URL

## 🧪 Test Coverage Dashboard

Farmanesia EVO includes a built-in service test coverage dashboard to monitor the quality and coverage of standardized services.

### Accessing the Dashboard

1. Log in with admin or developer credentials
2. Navigate to `/admin/test-coverage` or click on "Test Coverage" in the admin sidebar
3. The dashboard displays coverage metrics and test results for key services

### Running Test Coverage

We provide several npm scripts to generate and view test coverage data:

```bash
# Run tests with coverage and generate dashboard data
npm run coverage:full

# Generate coverage summary only (skips running tests)
npm run coverage:summary

# Generate coverage report for CI environments
npm run coverage:ci
```

### Coverage Thresholds

Farmanesia EVO enforces the following code coverage thresholds:

| Service | Statements | Branches | Functions | Lines |
|---------|------------|----------|-----------|-------|
| BaseService | 95% | 90% | 95% | 95% |
| InventoryService | 90% | 80% | 85% | 90% |
| FinanceService | 90% | 80% | 85% | 90% |
| ClinicService | 90% | 80% | 85% | 90% |
| Global | 80% | 70% | 80% | 80% |

### Coverage Reports

Detailed HTML coverage reports are generated at `/coverage/lcov-report/index.html` for local viewing.

## 📁 Project Structure

```
FARMANESIA-EVO/
├── .github/            # GitHub Actions workflows
├── components/         # Reusable UI components with atomic design
│   ├── shared/        # Global shared components
│   ├── inventory/     # Inventory-specific components
│   └── finance/       # Finance module components
├── contexts/          # React contexts for state management
├── hooks/             # Custom React hooks
├── lib/               # Core utilities and helper functions
├── modules/           # Business logic organized by domain
│   ├── inventory/     # Inventory module logic and services
│   ├── finance/       # Finance module services
│   └── pos/           # Point of Sale system logic
├── pages/             # Next.js pages and API routes
│   ├── api/           # Backend API endpoints
│   ├── admin/         # Admin interfaces
│   ├── auth/          # Authentication pages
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
- **Vercel/Netlify** - Cloud deployment platforms
- **Docker** - Containerized development and deployment

### Security
- **JWT Authentication** - Secure token-based authentication
- **Role-Based Access Control** - Fine-grained permission system
- **Environment Segregation** - Isolated development, staging, and production environments

## 🔐 Role-Based Access

Farmanesia EVO implements sophisticated role-based access control:

| Role | Dashboard URL | Access Level |
|------|--------------|---------------|
| Super Admin | `/admins/dashboard` | Full system access with tenant management |
| Manager | `/admin/dashboard` | Branch management and reporting |
| Pharmacist | `/inventory` | Inventory and prescription management |
| Cashier | `/pos/kasir` | Point of sale operations |
| Staff | `/dashboard` | Role-specific limited access |
| Partner | `/dashboard` | Pharmacy partner dashboard |

## 📄 License

This project is proprietary software licensed under the terms of the Farmanesia license agreement.

## 🤝 Contributing

Contributions are welcome! Please contact the development team for guidelines on how to participate in this project.
