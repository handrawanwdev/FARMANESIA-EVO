# FARMANESIA-EVO System-Wide Architecture

## 🏗️ Enterprise Architecture Overview

Comprehensive system-wide architecture documentation for the FARMANESIA-EVO pharmacy and clinic management platform.

## 📋 Table of Contents

1. [System Overview](#system-overview)
2. [High-Level Architecture](#high-level-architecture)
3. [Module Integration Architecture](#module-integration-architecture)
4. [Data Flow Architecture](#data-flow-architecture)
5. [Security Architecture](#security-architecture)
6. [Deployment Architecture](#deployment-architecture)
7. [Performance Architecture](#performance-architecture)
8. [Integration Patterns](#integration-patterns)

## System Overview

### Platform Vision
FARMANESIA-EVO is a comprehensive, multi-tenant SaaS platform that integrates pharmacy operations, clinic management, and business intelligence into a unified ecosystem. The platform serves pharmacies, clinics, and healthcare providers across Indonesia with full regulatory compliance.

### Core Principles
- **Multi-tenant Architecture**: Secure tenant isolation with shared infrastructure
- **Microservices Pattern**: Modular, loosely-coupled service architecture
- **Event-Driven Design**: Asynchronous communication and real-time updates
- **API-First Approach**: RESTful APIs with comprehensive documentation
- **Security by Design**: End-to-end security with HIPAA compliance

### Technology Stack Overview
```
Frontend Layer:
├── Next.js 13+ (App Router)
├── TypeScript (Type Safety)
├── Tailwind CSS (Red-Orange Theme)
├── Shadcn/UI Components
├── Recharts (Analytics)
└── PWA Support

Backend Layer:
├── Next.js API Routes
├── Sequelize ORM
├── PostgreSQL Database
├── Redis Cache & Queue
├── Winston Logging
└── NextAuth.js

Infrastructure:
├── Netlify (Frontend Hosting)
├── PostgreSQL (Primary Database)
├── Redis (Cache & Sessions)
├── External APIs (SMS, Email, Payment)
└── CDN (Static Assets)
```

## High-Level Architecture

### System Architecture Diagram

```mermaid
graph TB
    subgraph "Client Layer"
        WEB[Web Application]
        MOBILE[Mobile PWA]
        API_CLIENT[API Clients]
    end
    
    subgraph "API Gateway Layer"
        GATEWAY[API Gateway]
        AUTH[Authentication Service]
        RATE_LIMIT[Rate Limiting]
    end
    
    subgraph "Application Layer"
        POS[POS Module]
        INV[Inventory Module]
        FIN[Finance Module]
        TAX[Tax Module]
        CUS[Customer Module]
        SCH[Schedule Module]
        DASH[Dashboard Module]
        NOT[Notification Module]
        SET[Settings Module]
        PUR[Purchasing Module]
    end
    
    subgraph "Integration Layer"
        INT_POS[POS Integration]
        INT_FIN[Finance Integration]
        INT_INV[Inventory Integration]
        INT_NOT[Notification Integration]
    end
    
    subgraph "Data Layer"
        DB[(PostgreSQL Database)]
        CACHE[(Redis Cache)]
        FILES[File Storage]
    end
    
    subgraph "External Services"
        SMS[SMS Service]
        EMAIL[Email Service]
        PAYMENT[Payment Gateway]
        BANK[Banking API]
    end
    
    WEB --> GATEWAY
    MOBILE --> GATEWAY
    API_CLIENT --> GATEWAY
    
    GATEWAY --> AUTH
    GATEWAY --> RATE_LIMIT
    GATEWAY --> POS
    GATEWAY --> INV
    GATEWAY --> FIN
    GATEWAY --> TAX
    GATEWAY --> CUS
    GATEWAY --> SCH
    GATEWAY --> DASH
    GATEWAY --> NOT
    GATEWAY --> SET
    GATEWAY --> PUR
    
    POS --> INT_POS
    FIN --> INT_FIN
    INV --> INT_INV
    NOT --> INT_NOT
    
    INT_POS --> DB
    INT_FIN --> DB
    INT_INV --> DB
    INT_NOT --> CACHE
    
    POS --> DB
    INV --> DB
    FIN --> DB
    TAX --> DB
    CUS --> DB
    SCH --> DB
    DASH --> CACHE
    NOT --> SMS
    NOT --> EMAIL
    POS --> PAYMENT
    FIN --> BANK
```

### Multi-Tenant Architecture

```mermaid
graph TB
    subgraph "Tenant A"
        TA_APP[Application Instance]
        TA_DATA[Tenant A Data]
    end
    
    subgraph "Tenant B"
        TB_APP[Application Instance]
        TB_DATA[Tenant B Data]
    end
    
    subgraph "Shared Infrastructure"
        SHARED_APP[Shared Application Layer]
        SHARED_CACHE[Shared Cache Layer]
        SHARED_DB[(Shared Database)]
    end
    
    TA_APP --> SHARED_APP
    TB_APP --> SHARED_APP
    SHARED_APP --> SHARED_CACHE
    SHARED_APP --> SHARED_DB
    
    TA_DATA --> SHARED_DB
    TB_DATA --> SHARED_DB
```

## Module Integration Architecture

### Core Module Dependencies

```mermaid
graph LR
    subgraph "Core Business Modules"
        POS[POS System]
        INV[Inventory]
        FIN[Finance]
        TAX[Tax Engine]
    end
    
    subgraph "Supporting Modules"
        CUS[Customers]
        SCH[Schedule]
        PUR[Purchasing]
        NOT[Notifications]
    end
    
    subgraph "System Modules"
        DASH[Dashboard]
        SET[Settings]
    end
    
    POS --> FIN
    POS --> INV
    POS --> TAX
    POS --> CUS
    
    INV --> PUR
    INV --> FIN
    
    FIN --> TAX
    FIN --> DASH
    
    CUS --> NOT
    CUS --> SCH
    
    SCH --> NOT
    
    PUR --> INV
    PUR --> FIN
    
    DASH --> POS
    DASH --> INV
    DASH --> FIN
    DASH --> CUS
    
    SET --> POS
    SET --> INV
    SET --> FIN
    SET --> CUS
    SET --> SCH
    SET --> NOT
```

### Integration Service Architecture

```mermaid
graph TB
    subgraph "Integration Services"
        POS_FIN[POS-Finance Integration]
        POS_INV[POS-Inventory Integration]
        PUR_INV[Purchasing-Inventory Integration]
        CUS_NOT[Customer-Notification Integration]
        SCH_NOT[Schedule-Notification Integration]
    end
    
    subgraph "Event Bus"
        EVENTS[Event Management System]
    end
    
    POS --> POS_FIN
    POS --> POS_INV
    POS_FIN --> FIN
    POS_INV --> INV
    
    PUR --> PUR_INV
    PUR_INV --> INV
    
    CUS --> CUS_NOT
    SCH --> SCH_NOT
    CUS_NOT --> NOT
    SCH_NOT --> NOT
    
    POS_FIN --> EVENTS
    POS_INV --> EVENTS
    PUR_INV --> EVENTS
    CUS_NOT --> EVENTS
    SCH_NOT --> EVENTS
```

## Data Flow Architecture

### Transaction Data Flow

```mermaid
sequenceDiagram
    participant U as User
    participant P as POS System
    participant I as Inventory
    participant F as Finance
    participant T as Tax Engine
    participant N as Notifications
    participant D as Dashboard
    
    U->>P: Process Sale
    P->>I: Check Stock Availability
    I->>P: Stock Status
    P->>T: Calculate Tax
    T->>P: Tax Amount
    P->>P: Complete Transaction
    
    P->>F: Record Revenue
    P->>I: Update Stock Levels
    P->>N: Send Receipt
    
    F->>D: Update Financial Metrics
    I->>D: Update Inventory Metrics
    
    N->>U: Delivery Confirmation
```

### Customer Journey Data Flow

```mermaid
sequenceDiagram
    participant C as Customer
    participant CUS as Customer System
    participant SCH as Schedule System
    participant POS as POS System
    participant NOT as Notifications
    participant FIN as Finance
    
    C->>SCH: Book Appointment
    SCH->>NOT: Send Confirmation
    NOT->>C: Appointment Confirmed
    
    C->>POS: Visit & Purchase
    POS->>CUS: Update Customer Record
    POS->>FIN: Record Transaction
    CUS->>NOT: Trigger Loyalty Points
    NOT->>C: Points Earned Notification
    
    POS->>NOT: Schedule Prescription Reminder
    NOT->>C: Refill Reminder (Future)
```

### Inventory Management Flow

```mermaid
sequenceDiagram
    participant S as Supplier
    participant PUR as Purchasing
    participant INV as Inventory
    participant FIN as Finance
    participant POS as POS System
    participant D as Dashboard
    
    PUR->>S: Purchase Order
    S->>PUR: Goods Delivery
    PUR->>INV: Goods Receipt
    INV->>INV: Update Stock Levels
    PUR->>FIN: Record Expense
    
    POS->>INV: Stock Inquiry
    INV->>POS: Stock Status
    POS->>INV: Reduce Stock (Sale)
    
    INV->>D: Stock Level Updates
    FIN->>D: Cost Analysis Updates
```

## Security Architecture

### Authentication & Authorization Flow

```mermaid
graph TB
    subgraph "Authentication Layer"
        LOGIN[Login Interface]
        AUTH_SERVICE[NextAuth.js Service]
        SESSION[Session Management]
    end
    
    subgraph "Authorization Layer"
        RBAC[Role-Based Access Control]
        PERMISSIONS[Permission Engine]
        TENANT_ISOLATION[Tenant Isolation]
    end
    
    subgraph "Security Controls"
        ENCRYPTION[Data Encryption]
        AUDIT[Audit Logging]
        RATE_LIMITING[Rate Limiting]
        IP_FILTERING[IP Filtering]
    end
    
    LOGIN --> AUTH_SERVICE
    AUTH_SERVICE --> SESSION
    SESSION --> RBAC
    RBAC --> PERMISSIONS
    PERMISSIONS --> TENANT_ISOLATION
    
    TENANT_ISOLATION --> ENCRYPTION
    TENANT_ISOLATION --> AUDIT
    TENANT_ISOLATION --> RATE_LIMITING
    TENANT_ISOLATION --> IP_FILTERING
```

### Data Security Architecture

```mermaid
graph LR
    subgraph "Data at Rest"
        DB_ENCRYPT[Database Encryption]
        FILE_ENCRYPT[File Encryption]
        BACKUP_ENCRYPT[Backup Encryption]
    end
    
    subgraph "Data in Transit"
        TLS[TLS/SSL Encryption]
        API_SECURITY[API Security]
        VPN[VPN Connections]
    end
    
    subgraph "Data Processing"
        FIELD_ENCRYPT[Field-Level Encryption]
        TOKENIZATION[Data Tokenization]
        MASKING[Data Masking]
    end
    
    DB_ENCRYPT --> TLS
    FILE_ENCRYPT --> API_SECURITY
    BACKUP_ENCRYPT --> VPN
    
    TLS --> FIELD_ENCRYPT
    API_SECURITY --> TOKENIZATION
    VPN --> MASKING
```

## Deployment Architecture

### Production Environment

```mermaid
graph TB
    subgraph "CDN Layer"
        CDN[Content Delivery Network]
    end
    
    subgraph "Load Balancer"
        LB[Load Balancer]
    end
    
    subgraph "Application Servers"
        APP1[App Server 1]
        APP2[App Server 2]
        APP3[App Server 3]
    end
    
    subgraph "Database Cluster"
        DB_PRIMARY[(Primary DB)]
        DB_REPLICA[(Read Replica)]
        DB_BACKUP[(Backup DB)]
    end
    
    subgraph "Cache Layer"
        REDIS_MASTER[(Redis Master)]
        REDIS_SLAVE[(Redis Slave)]
    end
    
    subgraph "External Services"
        SMS_SERVICE[SMS Gateway]
        EMAIL_SERVICE[Email Service]
        PAYMENT_SERVICE[Payment Gateway]
    end
    
    CDN --> LB
    LB --> APP1
    LB --> APP2
    LB --> APP3
    
    APP1 --> DB_PRIMARY
    APP2 --> DB_PRIMARY
    APP3 --> DB_PRIMARY
    
    DB_PRIMARY --> DB_REPLICA
    DB_PRIMARY --> DB_BACKUP
    
    APP1 --> REDIS_MASTER
    APP2 --> REDIS_MASTER
    APP3 --> REDIS_MASTER
    
    REDIS_MASTER --> REDIS_SLAVE
    
    APP1 --> SMS_SERVICE
    APP1 --> EMAIL_SERVICE
    APP1 --> PAYMENT_SERVICE
```

### Development & Staging Pipeline

```mermaid
graph LR
    subgraph "Development"
        DEV_CODE[Development Code]
        DEV_DB[(Dev Database)]
    end
    
    subgraph "CI/CD Pipeline"
        GIT[Git Repository]
        BUILD[Build Process]
        TEST[Automated Tests]
        DEPLOY[Deployment]
    end
    
    subgraph "Staging"
        STAGING_APP[Staging Environment]
        STAGING_DB[(Staging Database)]
    end
    
    subgraph "Production"
        PROD_APP[Production Environment]
        PROD_DB[(Production Database)]
    end
    
    DEV_CODE --> GIT
    GIT --> BUILD
    BUILD --> TEST
    TEST --> DEPLOY
    
    DEPLOY --> STAGING_APP
    STAGING_APP --> STAGING_DB
    
    DEPLOY --> PROD_APP
    PROD_APP --> PROD_DB
```

## Performance Architecture

### Caching Strategy

```mermaid
graph TB
    subgraph "Browser Cache"
        BROWSER[Browser Cache]
    end
    
    subgraph "CDN Cache"
        CDN_CACHE[CDN Cache]
    end
    
    subgraph "Application Cache"
        REDIS_CACHE[Redis Cache]
        MEMORY_CACHE[In-Memory Cache]
    end
    
    subgraph "Database Cache"
        QUERY_CACHE[Query Cache]
        CONNECTION_POOL[Connection Pool]
    end
    
    BROWSER --> CDN_CACHE
    CDN_CACHE --> REDIS_CACHE
    REDIS_CACHE --> MEMORY_CACHE
    MEMORY_CACHE --> QUERY_CACHE
    QUERY_CACHE --> CONNECTION_POOL
```

### Performance Optimization Layers

```mermaid
graph LR
    subgraph "Frontend Optimization"
        CODE_SPLIT[Code Splitting]
        LAZY_LOAD[Lazy Loading]
        IMAGE_OPT[Image Optimization]
    end
    
    subgraph "API Optimization"
        PAGINATION[Pagination]
        COMPRESSION[Response Compression]
        CACHING[Response Caching]
    end
    
    subgraph "Database Optimization"
        INDEXING[Database Indexing]
        QUERY_OPT[Query Optimization]
        PARTITIONING[Table Partitioning]
    end
    
    CODE_SPLIT --> PAGINATION
    LAZY_LOAD --> COMPRESSION
    IMAGE_OPT --> CACHING
    
    PAGINATION --> INDEXING
    COMPRESSION --> QUERY_OPT
    CACHING --> PARTITIONING
```

## Integration Patterns

### Event-Driven Integration

```mermaid
graph TB
    subgraph "Event Publishers"
        POS_EVENTS[POS Events]
        INV_EVENTS[Inventory Events]
        CUS_EVENTS[Customer Events]
    end
    
    subgraph "Event Bus"
        EVENT_QUEUE[Event Queue]
        EVENT_ROUTER[Event Router]
    end
    
    subgraph "Event Subscribers"
        FIN_HANDLER[Finance Handler]
        NOT_HANDLER[Notification Handler]
        DASH_HANDLER[Dashboard Handler]
    end
    
    POS_EVENTS --> EVENT_QUEUE
    INV_EVENTS --> EVENT_QUEUE
    CUS_EVENTS --> EVENT_QUEUE
    
    EVENT_QUEUE --> EVENT_ROUTER
    
    EVENT_ROUTER --> FIN_HANDLER
    EVENT_ROUTER --> NOT_HANDLER
    EVENT_ROUTER --> DASH_HANDLER
```

### API Integration Patterns

```mermaid
graph LR
    subgraph "Internal APIs"
        REST_API[REST APIs]
        GRAPHQL[GraphQL Endpoints]
        WEBHOOK[Webhook Handlers]
    end
    
    subgraph "External APIs"
        SMS_API[SMS Gateway API]
        EMAIL_API[Email Service API]
        PAYMENT_API[Payment Gateway API]
        BANK_API[Banking API]
    end
    
    subgraph "Integration Layer"
        API_CLIENT[API Client]
        RETRY_LOGIC[Retry Logic]
        CIRCUIT_BREAKER[Circuit Breaker]
    end
    
    REST_API --> API_CLIENT
    GRAPHQL --> API_CLIENT
    WEBHOOK --> API_CLIENT
    
    API_CLIENT --> RETRY_LOGIC
    RETRY_LOGIC --> CIRCUIT_BREAKER
    
    CIRCUIT_BREAKER --> SMS_API
    CIRCUIT_BREAKER --> EMAIL_API
    CIRCUIT_BREAKER --> PAYMENT_API
    CIRCUIT_BREAKER --> BANK_API
```

### Data Synchronization Patterns

```mermaid
sequenceDiagram
    participant A as Module A
    participant E as Event Bus
    participant B as Module B
    participant C as Module C
    participant D as Database
    
    A->>E: Publish Event
    E->>B: Notify Module B
    E->>C: Notify Module C
    
    B->>D: Update Data
    C->>D: Update Data
    
    B->>E: Acknowledge
    C->>E: Acknowledge
    
    E->>A: Confirm Processing
```

## System Scalability

### Horizontal Scaling Strategy

```mermaid
graph TB
    subgraph "Load Distribution"
        LB[Load Balancer]
        APP1[App Instance 1]
        APP2[App Instance 2]
        APP3[App Instance 3]
        APPN[App Instance N]
    end
    
    subgraph "Database Scaling"
        WRITE_DB[(Write Database)]
        READ_DB1[(Read Replica 1)]
        READ_DB2[(Read Replica 2)]
    end
    
    subgraph "Cache Scaling"
        CACHE_CLUSTER[Redis Cluster]
        CACHE1[(Cache Node 1)]
        CACHE2[(Cache Node 2)]
        CACHE3[(Cache Node 3)]
    end
    
    LB --> APP1
    LB --> APP2
    LB --> APP3
    LB --> APPN
    
    APP1 --> WRITE_DB
    APP2 --> READ_DB1
    APP3 --> READ_DB2
    
    APP1 --> CACHE_CLUSTER
    APP2 --> CACHE_CLUSTER
    APP3 --> CACHE_CLUSTER
    
    CACHE_CLUSTER --> CACHE1
    CACHE_CLUSTER --> CACHE2
    CACHE_CLUSTER --> CACHE3
```

### Monitoring & Observability

```mermaid
graph TB
    subgraph "Application Monitoring"
        APM[Application Performance Monitoring]
        LOGS[Centralized Logging]
        METRICS[System Metrics]
    end
    
    subgraph "Infrastructure Monitoring"
        SERVER_MON[Server Monitoring]
        DB_MON[Database Monitoring]
        NETWORK_MON[Network Monitoring]
    end
    
    subgraph "Business Monitoring"
        KPI_MON[KPI Monitoring]
        USER_MON[User Activity Monitoring]
        REVENUE_MON[Revenue Monitoring]
    end
    
    subgraph "Alerting System"
        ALERTS[Alert Manager]
        NOTIFICATIONS[Alert Notifications]
        ESCALATION[Escalation Rules]
    end
    
    APM --> ALERTS
    LOGS --> ALERTS
    METRICS --> ALERTS
    
    SERVER_MON --> ALERTS
    DB_MON --> ALERTS
    NETWORK_MON --> ALERTS
    
    KPI_MON --> ALERTS
    USER_MON --> ALERTS
    REVENUE_MON --> ALERTS
    
    ALERTS --> NOTIFICATIONS
    NOTIFICATIONS --> ESCALATION
```

---

**Last Updated**: August 2025  
**Version**: 2.0.0  
**Architecture Status**: ✅ Production Ready

This system-wide architecture documentation provides the foundation for understanding how all FARMANESIA-EVO modules work together to deliver a comprehensive pharmacy and clinic management platform. The architecture emphasizes scalability, security, and maintainability while ensuring optimal performance and user experience.
