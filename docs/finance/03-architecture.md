# Finance Module - System Architecture

## Architecture Overview

Modul Finance FARMANESIA-EVO menggunakan arsitektur modern dengan pendekatan microservices-ready, clean architecture, dan separation of concerns yang jelas.

## System Architecture Diagram

```mermaid
graph TB
    subgraph "Frontend Layer"
        UI[React Components]
        State[State Management]
        Hooks[Custom Hooks]
        Services[Frontend Services]
    end
    
    subgraph "API Layer"
        Routes[Next.js API Routes]
        Middleware[Auth Middleware]
        Validation[Input Validation]
        Controllers[Business Controllers]
    end
    
    subgraph "Business Logic Layer"
        Adapters[Database Adapters]
        Services2[Business Services]
        Utils[Utility Functions]
        Validators[Business Validators]
    end
    
    subgraph "Data Layer"
        Sequelize[Sequelize ORM]
        Prisma[Prisma Client]
        Cache[Redis Cache]
        Database[(PostgreSQL)]
    end
    
    subgraph "External Services"
        Auth[NextAuth]
        Export[Export Services]
        Email[Email Service]
        Storage[File Storage]
    end

    UI --> State
    State --> Hooks
    Hooks --> Services
    Services --> Routes
    Routes --> Middleware
    Middleware --> Validation
    Validation --> Controllers
    Controllers --> Adapters
    Adapters --> Services2
    Services2 --> Utils
    Utils --> Validators
    Adapters --> Sequelize
    Adapters --> Prisma
    Sequelize --> Database
    Prisma --> Database
    Cache --> Database
    Controllers --> Auth
    Services --> Export
    Services --> Email
    Export --> Storage
```

## Component Architecture

### 1. Frontend Architecture

```mermaid
graph LR
    subgraph "Pages Layer"
        Dashboard[/finance]
        Income[/finance/income]
        Expenses[/finance/expenses]
        Transfers[/finance/transfers]
        Ledger[/finance/ledger]
        Invoices[/finance/invoices]
        Reports[/finance/reports]
    end
    
    subgraph "Components Layer"
        Charts[Chart Components]
        Tables[Table Components]
        Forms[Form Components]
        Modals[Modal Components]
        Shared[Shared UI Components]
    end
    
    subgraph "Hooks Layer"
        DataHooks[Data Fetching Hooks]
        StateHooks[State Management Hooks]
        UtilHooks[Utility Hooks]
    end
    
    subgraph "Services Layer"
        API[API Client]
        Export2[Export Service]
        Validation2[Form Validation]
        Utils2[Utility Functions]
    end

    Dashboard --> Charts
    Income --> Forms
    Expenses --> Tables
    Transfers --> Modals
    Ledger --> Shared
    Invoices --> Charts
    Reports --> Tables
    
    Charts --> DataHooks
    Tables --> StateHooks
    Forms --> UtilHooks
    Modals --> DataHooks
    
    DataHooks --> API
    StateHooks --> Export2
    UtilHooks --> Validation2
    API --> Utils2
```

### 2. Backend Architecture

```mermaid
graph TB
    subgraph "API Routes"
        SummaryAPI[/api/finance/summary-real]
        RevenueAPI[/api/finance/revenue]
        ExpensesAPI[/api/finance/expenses]
        TransfersAPI[/api/finance/transfers]
        LedgerAPI[/api/finance/ledger]
        InvoicesAPI[/api/finance/invoices]
        ReportsAPI[/api/finance/reports]
    end
    
    subgraph "Middleware Stack"
        AuthMW[Authentication]
        ValidationMW[Input Validation]
        RateLimitMW[Rate Limiting]
        LoggingMW[Request Logging]
        ErrorMW[Error Handling]
    end
    
    subgraph "Business Logic"
        FinanceAdapter[Finance Adapter]
        TransactionService[Transaction Service]
        LedgerService[Ledger Service]
        ReportService[Report Service]
        ExportService[Export Service]
    end
    
    subgraph "Data Access"
        SequelizeModels[Sequelize Models]
        PrismaClient[Prisma Client]
        CacheLayer[Cache Layer]
        MockData[Mock Data Fallback]
    end

    SummaryAPI --> AuthMW
    RevenueAPI --> ValidationMW
    ExpensesAPI --> RateLimitMW
    TransfersAPI --> LoggingMW
    LedgerAPI --> ErrorMW
    
    AuthMW --> FinanceAdapter
    ValidationMW --> TransactionService
    RateLimitMW --> LedgerService
    LoggingMW --> ReportService
    ErrorMW --> ExportService
    
    FinanceAdapter --> SequelizeModels
    TransactionService --> PrismaClient
    LedgerService --> CacheLayer
    ReportService --> MockData
```

## Technology Stack

### Frontend Technologies
```yaml
Framework: Next.js 13+ (App Router)
UI Library: React 18+
Styling: Tailwind CSS
Components: Shadcn/ui
Charts: ApexCharts, Recharts
State Management: React Hooks + Context
Form Handling: React Hook Form
Validation: Zod
HTTP Client: Fetch API with custom wrapper
Icons: React Icons (Feather, Heroicons)
Notifications: React Hot Toast
```

### Backend Technologies
```yaml
Runtime: Node.js 18+
Framework: Next.js API Routes
ORM Primary: Sequelize 6+
ORM Secondary: Prisma 5+
Database: PostgreSQL 14+
Cache: Redis (optional)
Authentication: NextAuth.js
Validation: Joi, Zod
File Processing: XLSX, PDFKit
Email: Nodemailer
Storage: Local/S3 compatible
```

### Development Tools
```yaml
Language: TypeScript 5+
Package Manager: npm/yarn
Linting: ESLint
Formatting: Prettier
Testing: Jest, React Testing Library
Build Tool: Next.js built-in
Deployment: Netlify, Vercel
Monitoring: Console logging + external service
```

## Design Patterns

### 1. Repository Pattern
```typescript
// Abstract repository interface
interface IFinanceRepository {
  getTransactions(filters: TransactionFilters): Promise<Transaction[]>;
  createTransaction(data: CreateTransactionData): Promise<Transaction>;
  updateTransaction(id: string, data: UpdateTransactionData): Promise<Transaction>;
  deleteTransaction(id: string): Promise<void>;
}

// Sequelize implementation
class SequelizeFinanceRepository implements IFinanceRepository {
  async getTransactions(filters: TransactionFilters): Promise<Transaction[]> {
    // Sequelize implementation
  }
}

// Prisma implementation (fallback)
class PrismaFinanceRepository implements IFinanceRepository {
  async getTransactions(filters: TransactionFilters): Promise<Transaction[]> {
    // Prisma implementation
  }
}
```

### 2. Adapter Pattern
```typescript
// Database adapter with fallback
class FinanceAdapter {
  private primaryRepo: IFinanceRepository;
  private fallbackRepo: IFinanceRepository;
  
  constructor() {
    this.primaryRepo = new SequelizeFinanceRepository();
    this.fallbackRepo = new PrismaFinanceRepository();
  }
  
  async getTransactions(filters: TransactionFilters): Promise<Transaction[]> {
    try {
      return await this.primaryRepo.getTransactions(filters);
    } catch (error) {
      console.warn('Primary repository failed, using fallback');
      return await this.fallbackRepo.getTransactions(filters);
    }
  }
}
```

### 3. Factory Pattern
```typescript
// Service factory for different transaction types
class TransactionServiceFactory {
  static create(type: TransactionType): ITransactionService {
    switch (type) {
      case 'INCOME':
        return new IncomeTransactionService();
      case 'EXPENSE':
        return new ExpenseTransactionService();
      case 'TRANSFER':
        return new TransferTransactionService();
      default:
        throw new Error(`Unknown transaction type: ${type}`);
    }
  }
}
```

### 4. Observer Pattern
```typescript
// Event system for transaction updates
class TransactionEventEmitter {
  private listeners: Map<string, Function[]> = new Map();
  
  on(event: string, callback: Function) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event)!.push(callback);
  }
  
  emit(event: string, data: any) {
    const callbacks = this.listeners.get(event) || [];
    callbacks.forEach(callback => callback(data));
  }
}

// Usage
const eventEmitter = new TransactionEventEmitter();
eventEmitter.on('transaction.created', (transaction) => {
  // Update cache
  // Send notifications
  // Update related modules
});
```

## Security Architecture

### 1. Authentication Flow
```mermaid
sequenceDiagram
    participant User
    participant Frontend
    participant NextAuth
    participant Database
    participant API

    User->>Frontend: Login request
    Frontend->>NextAuth: Authenticate
    NextAuth->>Database: Verify credentials
    Database-->>NextAuth: User data
    NextAuth-->>Frontend: JWT token
    Frontend->>API: Request with token
    API->>NextAuth: Verify token
    NextAuth-->>API: User session
    API-->>Frontend: Protected data
```

### 2. Authorization Layers
```typescript
// Role-based access control
enum UserRole {
  ADMIN = 'ADMIN',
  MANAGER = 'MANAGER',
  FINANCE = 'FINANCE',
  CASHIER = 'CASHIER'
}

// Permission matrix
const PERMISSIONS = {
  'finance.dashboard.view': [UserRole.ADMIN, UserRole.MANAGER, UserRole.FINANCE],
  'finance.transactions.create': [UserRole.ADMIN, UserRole.MANAGER, UserRole.FINANCE],
  'finance.transactions.delete': [UserRole.ADMIN, UserRole.MANAGER],
  'finance.reports.view': [UserRole.ADMIN, UserRole.MANAGER, UserRole.FINANCE],
  'finance.settings.modify': [UserRole.ADMIN]
};

// Middleware implementation
function requirePermission(permission: string) {
  return (req: NextApiRequest, res: NextApiResponse, next: NextFunction) => {
    const userRole = req.session?.user?.role;
    if (!PERMISSIONS[permission]?.includes(userRole)) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }
    next();
  };
}
```

### 3. Data Security
```typescript
// Tenant isolation
class TenantIsolationMiddleware {
  static async isolate(req: NextApiRequest, res: NextApiResponse, next: NextFunction) {
    const session = await getServerSession(req, res, authOptions);
    const tenantId = session?.user?.tenantId;
    
    if (!tenantId) {
      return res.status(400).json({ error: 'Tenant ID required' });
    }
    
    // Add tenant filter to all queries
    req.tenantId = tenantId;
    next();
  }
}

// Input sanitization
class InputSanitizer {
  static sanitizeFinancialData(data: any) {
    return {
      amount: parseFloat(data.amount) || 0,
      description: data.description?.toString().trim().substring(0, 255) || '',
      category: data.category?.toString().trim() || '',
      date: new Date(data.date) || new Date()
    };
  }
}
```

## Performance Architecture

### 1. Caching Strategy
```mermaid
graph LR
    subgraph "Cache Layers"
        Browser[Browser Cache]
        CDN[CDN Cache]
        Server[Server Cache]
        Database[Database Cache]
    end
    
    subgraph "Cache Types"
        Static[Static Assets]
        API[API Responses]
        Query[Query Results]
        Session[Session Data]
    end
    
    Browser --> Static
    CDN --> Static
    Server --> API
    Server --> Query
    Database --> Session
```

### 2. Database Optimization
```sql
-- Optimized indexes for finance queries
CREATE INDEX CONCURRENTLY idx_transactions_tenant_date 
ON transactions(tenant_id, date DESC);

CREATE INDEX CONCURRENTLY idx_transactions_category_date 
ON transactions(category_id, date DESC) 
WHERE deleted_at IS NULL;

CREATE INDEX CONCURRENTLY idx_ledger_entries_account_date 
ON finance_ledger_entries(account_code, journal_date DESC);

-- Partitioning for large tables
CREATE TABLE transactions_2024 PARTITION OF transactions
FOR VALUES FROM ('2024-01-01') TO ('2025-01-01');
```

### 3. Query Optimization
```typescript
// Optimized query with pagination
class OptimizedFinanceQueries {
  static async getTransactionsPaginated(
    tenantId: string, 
    page: number, 
    limit: number,
    filters: TransactionFilters
  ) {
    const offset = (page - 1) * limit;
    
    return await Transaction.findAndCountAll({
      where: {
        tenant_id: tenantId,
        deleted_at: null,
        ...this.buildWhereClause(filters)
      },
      include: [
        { model: TransactionCategory, as: 'category' },
        { model: BankAccount, as: 'account' }
      ],
      order: [['date', 'DESC']],
      limit,
      offset,
      // Use raw queries for better performance
      raw: false,
      nest: true
    });
  }
}
```

## Error Handling Architecture

### 1. Error Classification
```typescript
// Custom error types
class FinanceError extends Error {
  constructor(
    message: string,
    public code: string,
    public statusCode: number = 500
  ) {
    super(message);
    this.name = 'FinanceError';
  }
}

class ValidationError extends FinanceError {
  constructor(message: string, public field: string) {
    super(message, 'VALIDATION_ERROR', 400);
  }
}

class InsufficientFundsError extends FinanceError {
  constructor(available: number, required: number) {
    super(
      `Insufficient funds. Available: ${available}, Required: ${required}`,
      'INSUFFICIENT_FUNDS',
      400
    );
  }
}
```

### 2. Error Handling Middleware
```typescript
// Global error handler
class ErrorHandler {
  static handle(error: Error, req: NextApiRequest, res: NextApiResponse) {
    console.error('Finance API Error:', {
      error: error.message,
      stack: error.stack,
      url: req.url,
      method: req.method,
      timestamp: new Date().toISOString()
    });

    if (error instanceof FinanceError) {
      return res.status(error.statusCode).json({
        success: false,
        error: error.message,
        code: error.code
      });
    }

    // Fallback to mock data for client
    const mockData = MockDataService.getFinanceData();
    return res.status(200).json({
      success: true,
      data: mockData,
      isFromMock: true,
      error: 'Using fallback data due to system error'
    });
  }
}
```

## Deployment Architecture

### 1. Environment Configuration
```yaml
# Production Environment
NODE_ENV: production
DATABASE_URL: postgresql://user:pass@host:5432/farmanesia_prod
REDIS_URL: redis://redis-host:6379
NEXTAUTH_SECRET: production-secret-key
NEXTAUTH_URL: https://farmanesia.com

# Staging Environment  
NODE_ENV: staging
DATABASE_URL: postgresql://user:pass@staging-host:5432/farmanesia_staging
REDIS_URL: redis://staging-redis:6379
NEXTAUTH_SECRET: staging-secret-key
NEXTAUTH_URL: https://staging.farmanesia.com

# Development Environment
NODE_ENV: development
DATABASE_URL: postgresql://localhost:5432/farmanesia_dev
REDIS_URL: redis://localhost:6379
NEXTAUTH_SECRET: dev-secret-key
NEXTAUTH_URL: http://localhost:3000
```

### 2. Deployment Pipeline
```mermaid
graph LR
    subgraph "Development"
        Dev[Local Development]
        Test[Unit Tests]
        Lint[Code Linting]
    end
    
    subgraph "CI/CD Pipeline"
        Build[Build Process]
        Integration[Integration Tests]
        Security[Security Scan]
        Deploy[Deployment]
    end
    
    subgraph "Production"
        Staging[Staging Environment]
        Prod[Production Environment]
        Monitor[Monitoring]
    end

    Dev --> Test
    Test --> Lint
    Lint --> Build
    Build --> Integration
    Integration --> Security
    Security --> Deploy
    Deploy --> Staging
    Staging --> Prod
    Prod --> Monitor
```

## Monitoring & Observability

### 1. Logging Strategy
```typescript
// Structured logging
class FinanceLogger {
  static logTransaction(action: string, data: any, userId: string) {
    console.log(JSON.stringify({
      timestamp: new Date().toISOString(),
      module: 'finance',
      action,
      userId,
      tenantId: data.tenantId,
      transactionId: data.id,
      amount: data.amount,
      type: data.type,
      level: 'info'
    }));
  }
  
  static logError(error: Error, context: any) {
    console.error(JSON.stringify({
      timestamp: new Date().toISOString(),
      module: 'finance',
      level: 'error',
      message: error.message,
      stack: error.stack,
      context
    }));
  }
}
```

### 2. Health Checks
```typescript
// Health check endpoint
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const health = {
    status: 'healthy',
    timestamp: new Date().toISOString(),
    services: {
      database: await checkDatabase(),
      cache: await checkCache(),
      external: await checkExternalServices()
    }
  };
  
  const isHealthy = Object.values(health.services).every(service => service.status === 'up');
  
  res.status(isHealthy ? 200 : 503).json(health);
}
```

## Scalability Considerations

### 1. Horizontal Scaling
- **Load Balancing**: Multiple Next.js instances behind load balancer
- **Database Sharding**: Partition by tenant_id for multi-tenant scaling
- **Microservices**: Extract finance module to standalone service if needed

### 2. Vertical Scaling
- **Database Optimization**: Connection pooling, query optimization
- **Caching**: Redis for session and query caching
- **CDN**: Static asset delivery optimization

### 3. Performance Monitoring
- **Response Times**: Track API response times
- **Database Queries**: Monitor slow queries
- **Memory Usage**: Track memory consumption
- **Error Rates**: Monitor error frequency and types
