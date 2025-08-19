# FARMANESIA-EVO Architecture Documentation

This document provides a comprehensive overview of the FARMANESIA-EVO system architecture at three levels of detail.

## Level 1: System Overview

The FARMANESIA-EVO system follows a modern microservices architecture with a Next.js frontend and multiple specialized backend services.

```mermaid
graph TD
    Client[Client Browser] --> FE[Next.js Frontend]
    FE --> AG[API Gateway]
    AG --> SR[Service Registry]
    AG --> Auth[Auth Service]
    AG --> Inv[Inventory Service]
    AG --> POS[POS Service]
    AG --> Pur[Purchasing Service]
    AG --> Fin[Finance Service]
    AG --> Cust[Customers Service]
    AG --> Sched[Schedules Service]
    AG --> Set[Settings Service]
    AG --> App[Approvals Service]
    AG --> Bill[Billing Service]
    AG --> Not[Notifications Service]
    AG --> Mon[Monitoring Service]
    
    Auth --> PostgresDB[(PostgreSQL DB)]
    Inv --> PostgresDB
    POS --> PostgresDB
    Pur --> PostgresDB
    Cust --> PostgresDB
    Sched --> PostgresDB
    Set --> PostgresDB
    
    Fin --> MySQLDB[(MySQL DB)]
    App --> MySQLDB
    Bill --> MySQLDB
    
    Not --> Redis[(Redis)]
    
    Mon --> ELK[Elasticsearch/Kibana]
    Mon --> Prom[Prometheus/Grafana]
    
    Client --> CDN[CDN/Static Assets]
```

### Key Components

1. **Client Layer**
   - Web browser-based interface
   - Progressive enhancement for offline capabilities
   - Responsive design for mobile and desktop

2. **Frontend Layer**
   - Next.js-based application
   - Server-side rendering for SEO and performance
   - Client-side hydration for interactive UI
   - Tailwind CSS for styling with consistent red-orange theme

3. **API Gateway Layer**
   - Central entry point for all backend services
   - Authentication and authorization enforcement
   - Request routing to appropriate microservices
   - Rate limiting and API monitoring

4. **Backend Services Layer**
   - Specialized microservices for different business domains
   - Containerized with Docker
   - Service discovery via Service Registry
   - Domain-driven design principles

5. **Data Storage Layer**
   - PostgreSQL for most services
   - MySQL for approvals and billing services
   - Redis for caching and real-time notifications
   - Elasticsearch for logging and search capabilities

6. **Monitoring Layer**
   - Prometheus for metrics collection
   - Grafana for visualization and alerting
   - Elasticsearch and Kibana for log aggregation

## Level 2: Service Breakdown

### Frontend Architecture

```mermaid
graph TD
    Page[Next.js Pages] --> Router[Next.js Router]
    Router --> Components[React Components]
    Router --> Layouts[Layout Components]
    Components --> Hooks[Custom React Hooks]
    Components --> Context[React Context API]
    Components --> State[Global State Management]
    Hooks --> API[API Fetchers]
    Hooks --> Auth[Authentication Logic]
    API --> Adapter[Adapter Layer]
    Adapter --> LiveAPI[Live API Endpoints]
    Adapter --> MockAPI[Mock Data]
```

The Next.js frontend follows a modular architecture with:

1. **Pages** - Route-based components following Next.js conventions
2. **Components** - Reusable UI elements organized by business domain
3. **Hooks** - Custom logic for data fetching, state management, and business rules
4. **Context Providers** - Global state management using React Context API
5. **Adapters** - Middleware layer for API communication with fallback mechanisms

The "Data Mock First" approach ensures the UI remains functional even when backend services are unavailable by:
- Implementing mock data for all API endpoints
- Graceful degradation when services are unavailable
- Timeout handling and retry mechanisms
- Clear indicators when using mock data

### Backend Microservices Architecture

Each backend microservice follows a similar internal architecture:

```mermaid
graph TD
    API[API Layer] --> Service[Service Layer]
    Service --> Repository[Repository Layer]
    Repository --> Database[(Database)]
    Repository --> Cache[(Cache)]
    API --> Auth[Authentication]
    API --> Validation[Request Validation]
    Service --> Events[Event Emitter]
    Events --> Queue[Message Queue]
```

Common microservice components:
1. **API Layer** - Express.js routes and controllers
2. **Service Layer** - Business logic implementation
3. **Repository Layer** - Data access patterns and ORM integration
4. **Database Layer** - Sequelize models and schema
5. **Authentication** - JWT validation and role-based access
6. **Validation** - Input validation and sanitization
7. **Events** - Asynchronous communication between services

### Service-Specific Details

#### Auth Service
- Centralized authentication and authorization
- JWT token generation and validation
- Role-based access control
- User registration and management
- Integration with external authentication providers

#### Inventory Service
- Product and category management
- Stock level tracking
- Expiry date monitoring
- Stock movement tracking
- Barcode and batch management

#### POS Service
- Transaction processing
- Receipt generation
- Payment method integration
- Cashier operations
- Customer management for transactions

#### Finance Service
- Expense tracking
- Revenue recording
- Financial reporting
- Bank account management
- Budget planning and monitoring

#### Purchasing Service
- Supplier management
- Purchase order creation and tracking
- Goods receipt processing
- Purchase returns handling
- Supplier invoice management

#### Customer Service
- Customer profile management
- Customer segmentation
- Medical records (for pharmacy patients)
- Customer loyalty programs
- Customer feedback and surveys

#### Approvals Service
- Multi-level approval workflows
- Approval assignments
- Status tracking
- Document management for approvals
- Notification integration

#### Billing Service
- Invoice generation
- Payment tracking
- Credit management
- Billing reporting
- Integration with finance service

#### Notifications Service
- Real-time alerts
- Email notifications
- SMS integration
- Push notifications
- Scheduled reminders

#### Monitoring Service
- System health checks
- Performance metrics collection
- Error logging and tracking
- Resource utilization monitoring
- Alerting and reporting

## Level 3: Detailed Component Design

### Authentication Flow

```mermaid
sequenceDiagram
    participant Client
    participant Frontend
    participant APIGateway
    participant AuthService
    participant OtherServices
    participant Database
    
    Client->>Frontend: Login Request (username/password)
    Frontend->>APIGateway: POST /api/auth/login
    APIGateway->>AuthService: Forward login request
    AuthService->>Database: Validate credentials
    Database-->>AuthService: User exists/Password valid
    AuthService->>AuthService: Generate JWT token
    AuthService-->>APIGateway: Return JWT token + user info
    APIGateway-->>Frontend: Return auth response
    Frontend->>Frontend: Store token in secure storage
    
    Client->>Frontend: Request protected resource
    Frontend->>APIGateway: Request with Authorization header
    APIGateway->>AuthService: Validate token
    AuthService-->>APIGateway: Token validation result
    alt Valid Token
        APIGateway->>OtherServices: Forward request with tenant context
        OtherServices-->>APIGateway: Service response
        APIGateway-->>Frontend: Return response
    else Invalid Token
        APIGateway-->>Frontend: 401 Unauthorized
        Frontend->>Frontend: Redirect to login
    end
```

### API Authentication Implementation

```mermaid
sequenceDiagram
    participant Client as Client App
    participant ApiService as ApiService Singleton
    participant Axios as Axios Instance
    participant Backend as API Endpoint
    
    Client->>ApiService: get/post/put/delete request
    ApiService->>Axios: Forward request with auth token
    Note over Axios: Request interceptor adds token
    Axios->>Backend: HTTP request with Authorization header
    Backend->>Backend: Validate token via auth-middleware
    Backend-->>Axios: Response (200 OK or 401 Unauthorized)
    Axios-->>ApiService: Forward response or handle error
    ApiService-->>Client: Return data or throw error
```

#### API Authentication Pattern

The FARMANESIA-EVO system implements a centralized authentication pattern for API requests:

1. **Centralized ApiService**
   - Singleton pattern ensures one instance manages all API calls
   - Automatically injects authentication tokens into requests
   - Handles token refresh and authentication errors
   - Provides consistent error handling across all modules

2. **Module-specific API Services**
   - Each module (Approvals, Inventory, etc.) has its own API service
   - All module API services use the central ApiService for HTTP requests
   - Provides domain-specific methods while delegating authentication to ApiService

3. **Backend Authentication**
   - API routes use NextAuth session authentication via auth-middleware
   - Consistent 401/403 response pattern for unauthorized requests
   - Role-based permission checks for endpoint access

4. **Resilience Features**
   - Token refresh mechanism when tokens expire
   - Automatic redirect to login on authentication failures
   - Offline support with request queueing
   - Fallback to mock data with clear indicators

### Transaction Processing Flow

```mermaid
sequenceDiagram
    participant Cashier
    participant POSModule
    participant APIGateway
    participant POSService
    participant InventoryService
    participant BillingService
    participant NotificationService
    
    Cashier->>POSModule: Create new transaction
    POSModule->>POSModule: Scan/select products
    POSModule->>APIGateway: Submit transaction
    APIGateway->>POSService: Process transaction
    POSService->>InventoryService: Update inventory levels
    POSService->>POSService: Generate receipt number
    POSService-->>APIGateway: Transaction created
    APIGateway->>BillingService: Generate invoice
    BillingService-->>APIGateway: Invoice created
    APIGateway->>NotificationService: Send receipt notification
    APIGateway-->>POSModule: Transaction complete
    POSModule->>Cashier: Display receipt/Print options
```

### Inventory Management Component Diagram

```mermaid
graph TD
    subgraph "Frontend Components"
        PL[Product List] --> PD[Product Details]
        PL --> SM[Stock Movements]
        PL --> SO[Stock Opname]
        PL --> EC[Expiry Calendar]
        PD --> PM[Product Modification]
        PD --> PC[Product Categories]
    end
    
    subgraph "API Endpoints"
        GET_Products[GET /api/inventory/products]
        GET_Product[GET /api/inventory/products/:id]
        POST_Product[POST /api/inventory/products]
        PUT_Product[PUT /api/inventory/products/:id]
        DELETE_Product[DELETE /api/inventory/products/:id]
        GET_Movements[GET /api/inventory/movements]
        POST_Movement[POST /api/inventory/movements]
        GET_Expiry[GET /api/inventory/expiry]
        GET_Stock[GET /api/inventory/stock]
    end
    
    subgraph "Services"
        ProductService[Product Service]
        MovementService[Movement Service]
        ExpiryService[Expiry Service]
        StockService[Stock Service]
    end
    
    subgraph "Repositories"
        ProductRepo[Product Repository]
        MovementRepo[Movement Repository]
        InventoryRepo[Inventory Repository]
    end
    
    PL --> GET_Products
    PD --> GET_Product
    PM --> POST_Product
    PM --> PUT_Product
    PM --> DELETE_Product
    SM --> GET_Movements
    SM --> POST_Movement
    EC --> GET_Expiry
    SO --> GET_Stock
    
    GET_Products --> ProductService
    GET_Product --> ProductService
    POST_Product --> ProductService
    PUT_Product --> ProductService
    DELETE_Product --> ProductService
    GET_Movements --> MovementService
    POST_Movement --> MovementService
    GET_Expiry --> ExpiryService
    GET_Stock --> StockService
    
    ProductService --> ProductRepo
    MovementService --> MovementRepo
    ExpiryService --> InventoryRepo
    StockService --> InventoryRepo
    
    ProductRepo --> Database[(PostgreSQL)]
    MovementRepo --> Database
    InventoryRepo --> Database
```

### Data Adapter Pattern Implementation

```mermaid
graph TD
    Component[React Component] --> Hook[Data Hook]
    Hook --> Adapter[Data Adapter]
    
    Adapter --> API[API Call]
    API --> Timeout{Timeout?}
    
    Timeout -->|Yes| Retry[Retry Logic]
    Retry --> MaxRetries{Max Retries?}
    MaxRetries -->|Yes| LegacyEndpoint[Legacy Endpoint]
    MaxRetries -->|No| API
    
    Timeout -->|No| Success{Success?}
    LegacyEndpoint --> Success
    
    Success -->|Yes| LiveData[Live Data]
    Success -->|No| MockData[Mock Data]
    
    LiveData --> Component
    MockData --> Component
```

The data adapter pattern provides:
1. **Abstraction** - Components interact with data through hooks, not directly with API
2. **Resilience** - Multiple fallback mechanisms (retry, legacy endpoints, mock data)
3. **Consistency** - Uniform data structure regardless of source
4. **Monitoring** - Centralized error tracking and timeout detection
5. **Mocking** - Development without backend dependencies

### Environment Configuration

```mermaid
graph TD
    ENV[Environment Variables] --> Config[Configuration Files]
    Config --> Services[Service Initialization]
    
    ENV --> NextConfig[Next.js Config]
    ENV --> DockerCompose[Docker Compose]
    
    subgraph "Environment Types"
        Dev[Development]
        Test[Testing]
        Staging[Staging]
        Prod[Production]
    end
    
    Dev --> LocalDB[Local Database]
    Dev --> MockServices[Mock Services]
    
    Test --> TestDB[Test Database]
    Test --> IsolatedServices[Isolated Services]
    
    Staging --> StagingDB[Staging Database]
    Staging --> StagingServices[Staging Services]
    
    Prod --> ProdDB[Production Database]
    Prod --> ProdServices[Production Services]
    Prod --> Monitoring
```

## Technology Stack

### Frontend
- **Framework**: Next.js with React
- **Styling**: Tailwind CSS
- **State Management**: React Context API, Custom hooks
- **API Communication**: Axios with custom client
- **Authentication**: NextAuth.js with JWT
- **UI Components**: Custom component library with red-orange theme

### Backend
- **API Gateway**: Express.js
- **Service Framework**: Node.js with Express
- **Authentication**: JSON Web Tokens (JWT)
- **Database ORM**: Sequelize (migrated from Prisma)
- **Validation**: Express Validator
- **Documentation**: Swagger / OpenAPI

### Databases
- **Primary Database**: PostgreSQL
- **Secondary Database**: MySQL
- **Caching**: Redis
- **Search**: Elasticsearch

### DevOps
- **Containerization**: Docker
- **Orchestration**: Docker Compose
- **CI/CD**: GitHub Actions
- **Monitoring**: Prometheus, Grafana
- **Logging**: ELK Stack (Elasticsearch, Logstash, Kibana)

### Testing
- **Unit Testing**: Jest
- **E2E Testing**: Cypress
- **API Testing**: Supertest

## Deployment Architecture

```mermaid
graph TD
    GitHub[GitHub Repository] --> |Push| GHActions[GitHub Actions]
    GHActions --> |Build| DockerImage[Docker Image]
    DockerImage --> |Push| Registry[Docker Registry]
    
    Registry --> |Pull| DevEnv[Development Environment]
    Registry --> |Pull| StagingEnv[Staging Environment]
    Registry --> |Pull| ProdEnv[Production Environment]
    
    StagingEnv --> |Deploy| StagingInfra[Staging Infrastructure]
    ProdEnv --> |Deploy| ProdInfra[Production Infrastructure]
    
    subgraph "Production Infrastructure"
        LB[Load Balancer]
        FrontendServer1[Frontend Server 1]
        FrontendServer2[Frontend Server 2]
        APIGateway1[API Gateway 1]
        APIGateway2[API Gateway 2]
        ServiceMesh[Service Mesh]
        DBCluster[Database Cluster]
        CacheCluster[Cache Cluster]
    end
    
    LB --> FrontendServer1
    LB --> FrontendServer2
    FrontendServer1 --> APIGateway1
    FrontendServer2 --> APIGateway2
    APIGateway1 --> ServiceMesh
    APIGateway2 --> ServiceMesh
    ServiceMesh --> DBCluster
    ServiceMesh --> CacheCluster
```

## Security Architecture

The FARMANESIA-EVO system implements multiple layers of security:

1. **Authentication**
   - JWT-based token authentication
   - Secure password hashing
   - Role-based access control
   - Session management with expiration

2. **API Security**
   - HTTPS for all communication
   - Input validation and sanitization
   - Rate limiting and throttling
   - CORS configuration

3. **Data Security**
   - Multi-tenant data isolation
   - Database-level permissions
   - Encryption for sensitive data
   - Regular backups

4. **Infrastructure Security**
   - Network segmentation
   - Firewall configuration
   - Container security
   - Regular security patches

5. **Monitoring and Auditing**
   - Access logs
   - Change tracking
   - Anomaly detection
   - Security incident response

## Resilience Patterns

FARMANESIA-EVO implements multiple resilience patterns to ensure system stability:

### Circuit Breaker Pattern

```mermaid
stateDiagram-v2
    [*] --> Closed
    Closed --> Open : Failure threshold exceeded
    Open --> HalfOpen : Timeout elapsed
    HalfOpen --> Closed : Success threshold reached
    HalfOpen --> Open : Failure occurs
```

1. **Implementation**
   - Service calls wrapped in circuit breaker
   - Failure thresholds configured per service
   - Automatic recovery attempts
   - Fallback mechanisms when circuit is open

2. **Benefits**
   - Prevents cascading failures
   - Enables graceful degradation
   - Allows self-healing
   - Improves user experience during partial outages

### Retry Pattern with Exponential Backoff

```mermaid
sequenceDiagram
    participant Client
    participant Service
    
    Client->>Service: Request
    Service--xClient: Failure
    Note over Client: Wait 100ms
    Client->>Service: Retry
    Service--xClient: Failure
    Note over Client: Wait 200ms
    Client->>Service: Retry
    Service--xClient: Failure
    Note over Client: Wait 400ms
    Client->>Service: Retry
    Service-->>Client: Success
```

1. **Implementation**
   - Initial retry delay: 100ms
   - Backoff multiplier: 2x
   - Maximum retry attempts: 5
   - Jitter added to prevent thundering herd

2. **Use Cases**
   - Transient network issues
   - Database connection failures
   - Rate limiting responses
   - Service temporary unavailability

### Bulkhead Pattern

```mermaid
graph TD
    Client[Client Requests] --> Router[Request Router]
    Router --> Pool1[Service Pool 1]
    Router --> Pool2[Service Pool 2]
    Router --> Pool3[Service Pool 3]
    
    subgraph "Service Pool 1"
        S1I1[Instance 1]
        S1I2[Instance 2]
    end
    
    subgraph "Service Pool 2"
        S2I1[Instance 1]
        S2I2[Instance 2]
    end
    
    subgraph "Service Pool 3"
        S3I1[Instance 1]
        S3I2[Instance 2]
    end
```

1. **Implementation**
   - Separate connection pools per service
   - Dedicated resources for critical functions
   - Isolation of failure domains
   - Queue management for overflow

2. **Benefits**
   - Failure isolation
   - Resource protection
   - Improved stability
   - Better resource utilization

### Fallback Strategy

```mermaid
graph TD
    Request[Client Request] --> Primary[Primary Source]
    Primary --> Check{Success?}
    Check -->|Yes| Return[Return Result]
    Check -->|No| Secondary[Secondary Source]
    Secondary --> Check2{Success?}
    Check2 -->|Yes| Return
    Check2 -->|No| Cache[Cache Data]
    Cache --> Check3{Success?}
    Check3 -->|Yes| Return
    Check3 -->|No| Default[Default Data]
    Default --> Return
```

1. **Fallback Hierarchy**
   - Primary API source
   - Secondary/backup API endpoints
   - Local cache data
   - Static default data
   - Graceful UI degradation

2. **Implementation Details**
   - Data adapter pattern for consistent interfaces
   - Cache invalidation strategies
   - Clear user feedback when fallbacks are used
   - Monitoring of fallback usage

## Monitoring and Observability

```mermaid
graph TD
    App[Application] --> Metrics[Metrics Collection]
    App --> Logs[Log Generation]
    App --> Traces[Distributed Tracing]
    
    Metrics --> Prometheus[Prometheus]
    Logs --> Elasticsearch[Elasticsearch]
    Traces --> Jaeger[Jaeger]
    
    Prometheus --> Grafana[Grafana Dashboards]
    Elasticsearch --> Kibana[Kibana Visualizations]
    Jaeger --> TraceViewer[Trace Viewer]
    
    Grafana --> Alerts[Alert Manager]
    Kibana --> Alerts
    TraceViewer --> Alerts
    
    Alerts --> Notification[Notification System]
```

### Metrics Collection

1. **System Metrics**
   - CPU, memory, and disk utilization
   - Network traffic and latency
   - Connection pool status
   - Queue depths

2. **Application Metrics**
   - Request rates and durations
   - Error rates and types
   - Business metrics (transactions, users, etc.)
   - Custom gauges for domain-specific metrics

3. **Visualization**
   - Real-time dashboards
   - Historical trends
   - Anomaly detection
   - Capacity planning

### Logging Strategy

1. **Standardized Log Format**
   ```json
   {
     "timestamp": "2025-08-18T08:15:30.123Z",
     "level": "info",
     "service": "inventory-service",
     "traceId": "abc123",
     "tenantId": "pharmacy-1",
     "userId": "user-456",
     "message": "Product created",
     "data": {
       "productId": "prod-789",
       "name": "Paracetamol 500mg"
     }
   }
   ```

2. **Log Levels**
   - ERROR: Errors requiring immediate attention
   - WARN: Potential issues or unexpected behavior
   - INFO: Significant but normal operations
   - DEBUG: Detailed information for troubleshooting
   - TRACE: Very detailed debugging information

3. **Centralized Logging**
   - ELK Stack (Elasticsearch, Logstash, Kibana)
   - Log aggregation and indexing
   - Retention policies
   - Search capabilities

### Distributed Tracing

1. **OpenTelemetry Implementation**
   - Propagation of trace context across services
   - Automatic instrumentation for common libraries
   - Custom spans for business operations
   - Baggage for custom attributes

2. **Trace Visualization**
   - End-to-end request flows
   - Service dependency mapping
   - Performance bottleneck identification
   - Error correlation

3. **Sampling Strategy**
   - 100% sampling for errors and critical paths
   - Adaptive sampling for high-volume endpoints
   - Preservation of related traces

### Alerting and Incident Management

1. **Alert Definitions**
   - SLO-based alerts (error rates, latencies)
   - Resource utilization thresholds
   - Business metric anomalies
   - Security-related alerts

2. **Alert Severity Levels**
   - P1: Critical - Immediate response required (24/7)
   - P2: High - Response within 1 hour
   - P3: Medium - Response within 4 hours
   - P4: Low - Response during business hours

3. **Incident Response Process**
   - Alert notification (email, SMS, chat)
   - On-call rotation
   - Escalation paths
   - Incident documentation
   - Post-mortem analysis

## Data Consistency Strategies

```mermaid
graph TD
    Event[Domain Event] --> EventBus[Event Bus]
    EventBus --> Service1[Service 1]
    EventBus --> Service2[Service 2]
    EventBus --> Service3[Service 3]
    
    Service1 --> DB1[(Database 1)]
    Service2 --> DB2[(Database 2)]
    Service3 --> DB3[(Database 3)]
    
    DB1 -.->|Eventually Consistent| DB2
    DB2 -.->|Eventually Consistent| DB3
    DB3 -.->|Eventually Consistent| DB1
```

### CAP Theorem Considerations

FARMANESIA-EVO prioritizes availability and partition tolerance over strict consistency (AP system) for most services, with specific exceptions for financial transactions.

1. **Strong Consistency Areas**
   - Financial transactions
   - Inventory adjustments
   - User authentication
   - Order processing

2. **Eventual Consistency Areas**
   - Analytics and reporting
   - Customer profiles
   - Product catalogs
   - Notification delivery

### Data Consistency Patterns

1. **Saga Pattern**
   ```mermaid
   sequenceDiagram
       participant POS as POS Service
       participant Inv as Inventory Service
       participant Bill as Billing Service
       participant Comp as Compensating Transaction
       
       POS->>Inv: Reduce stock
       Inv-->>POS: Stock reduced
       POS->>Bill: Create invoice
       Bill--xPOS: Failed to create invoice
       POS->>Comp: Initiate compensation
       Comp->>Inv: Restore stock
       Inv-->>Comp: Stock restored
       Comp-->>POS: Compensation complete
   ```

2. **Event Sourcing**
   - Store state changes as immutable events
   - Reconstruct state from event history
   - Supports audit trails and temporal queries
   - Used for inventory movements and financial transactions

3. **CQRS (Command Query Responsibility Segregation)**
   ```mermaid
   graph TD
       Client[Client] --> Command[Command API]
       Client --> Query[Query API]
       
       Command --> CommandHandler[Command Handler]
       CommandHandler --> EventStore[Event Store]
       EventStore --> EventHandler[Event Handler]
       EventHandler --> ReadModel[Read Model]
       
       Query --> ReadModel
   ```

4. **Outbox Pattern**
   - Atomic operations with local database
   - Message publication via outbox table
   - Background processor for message delivery
   - Guarantees eventual consistency

## Disaster Recovery and Business Continuity

```mermaid
graph TD
    subgraph "Primary Region"
        PrimaryApp[Application Servers]
        PrimaryDB[Database Primary]
        PrimaryCache[Cache Cluster]
    end
    
    subgraph "Disaster Recovery Region"
        DRApp[Standby Application Servers]
        DRDB[Database Replica]
        DRCache[Cache Cluster]
    end
    
    PrimaryDB -->|Continuous Replication| DRDB
    PrimaryApp -->|Configuration Sync| DRApp
    PrimaryCache -->|Data Sync| DRCache
    
    Backup[Regular Backups] -->|Restore if needed| DRDB
    
    Monitor[Monitoring System] --> Healthcheck{Health Check}
    Healthcheck -->|Failure Detected| Failover[Failover Process]
    Failover --> DRApp
    Failover --> DRDB
```

### Backup Strategy

1. **Database Backups**
   - Daily full backups
   - Hourly incremental backups
   - Transaction log backups every 15 minutes
   - Retention policy: 30 days on hot storage, 1 year on cold storage

2. **Application Backups**
   - Configuration files
   - Custom scripts and extensions
   - Deployment manifests
   - Documentation

3. **Validation and Testing**
   - Weekly automated restore tests
   - Quarterly full recovery drills
   - Integrity verification

### Recovery Time and Point Objectives

1. **Recovery Time Objective (RTO)**
   - Tier 1 (Critical): < 1 hour
   - Tier 2 (Important): < 4 hours
   - Tier 3 (Non-critical): < 24 hours

2. **Recovery Point Objective (RPO)**
   - Tier 1 (Critical): < 15 minutes
   - Tier 2 (Important): < 1 hour
   - Tier 3 (Non-critical): < 24 hours

### Failover Process

1. **Detection**
   - Automated health checks
   - Alert thresholds
   - Manual failover option

2. **Failover Steps**
   - Promote database replica to primary
   - Switch application servers
   - Update DNS or load balancer configuration
   - Verify system integrity

3. **Communication Plan**
   - Internal notification workflow
   - Customer communication templates
   - Status page updates

### Business Continuity

1. **Offline Mode Operations**
   - POS system with local cache
   - Batch synchronization when online
   - Limited functionality documentation

2. **Manual Procedures**
   - Paper-based backup procedures
   - Emergency contact information
   - Critical business function guides

3. **Regular Testing**
   - Scheduled drills
   - Scenario-based exercises
   - Lessons learned documentation

## Performance Optimization

### Caching Strategy

```mermaid
graph TD
    Client[Client] --> CDN[CDN]
    CDN -->|Cache Miss| API[API Gateway]
    
    API --> APICache[API Response Cache]
    APICache -->|Cache Miss| Service[Microservice]
    
    Service --> DataCache[Data Cache]
    DataCache -->|Cache Miss| DB[Database]
```

1. **Multi-Level Caching**
   - Browser/client caching
   - CDN for static assets
   - API response caching
   - Database query caching
   - Object caching

2. **Cache Invalidation**
   - TTL-based expiration
   - Event-based invalidation
   - Versioned cache keys
   - Selective field updates

### Database Optimization

1. **Index Strategy**
   - Strategic indexing based on query patterns
   - Covering indexes for common queries
   - Index maintenance schedule
   - Query performance monitoring

2. **Query Optimization**
   - Query profiling and analysis
   - Pagination for large result sets
   - Denormalization for read-heavy tables
   - Partitioning for large tables

3. **Connection Pooling**
   - Pool sizing based on workload
   - Connection lifetime management
   - Health checking
   - Monitoring and alerting

### Frontend Optimization

1. **Bundle Optimization**
   - Code splitting
   - Tree shaking
   - Lazy loading
   - Minification and compression

2. **Rendering Strategy**
   - Server-side rendering for initial load
   - Client-side hydration
   - Incremental static regeneration
   - Prioritized content loading

## Integration Patterns

```mermaid
graph LR
    subgraph "Synchronous Communication"
        REST[REST API]
        GraphQL[GraphQL API]
    end
    
    subgraph "Asynchronous Communication"
        Events[Event Bus]
        Queue[Message Queue]
        Stream[Event Stream]
    end
    
    Service1[Service 1] --> REST
    Service1 --> Events
    
    REST --> Service2[Service 2]
    GraphQL --> Service2
    
    Events --> Service3[Service 3]
    Queue --> Service4[Service 4]
    Stream --> Service5[Service 5]
```

### Integration Styles

1. **Synchronous Communication**
   - REST APIs with standardized error responses
   - GraphQL for flexible data requirements
   - gRPC for high-performance internal communication

2. **Asynchronous Communication**
   - Event-driven architecture
   - Message queues for task processing
   - Publish-subscribe for notifications

3. **File-Based Integration**
   - Batch processing for reporting
   - ETL processes
   - Legacy system integration

### API Design Principles

1. **RESTful API Standards**
   - Resource-oriented design
   - Proper HTTP method usage
   - Consistent response formats
   - Hypermedia links

2. **API Versioning**
   - URI versioning (e.g., /api/v1/resource)
   - Compatibility policy
   - Deprecation process
   - Documentation

3. **API Documentation**
   - OpenAPI/Swagger specifications
   - Interactive documentation
   - Code examples
   - Postman collections

## Production Deployment: server1.farmanesia.id

This section details the production deployment architecture for server1.farmanesia.id, the primary production instance of FARMANESIA-EVO. For a comprehensive guide on multi-environment deployment processes, refer to the [Multi-Environment Deployment](./multi-environment-deployment.md) documentation.

### Infrastructure Overview

```mermaid
graph TD
    Internet[Internet] -->|HTTPS| Nginx[Nginx Reverse Proxy]
    Nginx -->|SSL Termination| ApiGateway[API Gateway]
    Nginx -->|Static Assets| StaticAssets[Static Assets]
    
    ApiGateway --> Auth[Auth Service]
    ApiGateway --> Inv[Inventory Service]
    ApiGateway --> POS[POS Service]
    ApiGateway --> Finance[Finance Service]
    ApiGateway --> Clinic[Clinic Service]
    
    Auth --> PostgresDB[(PostgreSQL DB)]
    Inv --> PostgresDB
    POS --> PostgresDB
    Finance --> PostgresDB
    Clinic --> PostgresDB
    
    Auth --> Redis[(Redis Cache)]
    ApiGateway --> Redis
    
    subgraph "Monitoring & Logging"
        ElasticSearch[Elasticsearch]
        Logstash[Logstash]
        Kibana[Kibana Dashboard]
    end
    
    Auth -->|Logs| Logstash
    Inv -->|Logs| Logstash
    POS -->|Logs| Logstash
    Finance -->|Logs| Logstash
    Clinic -->|Logs| Logstash
    ApiGateway -->|Logs| Logstash
    Nginx -->|Logs| Logstash
    
    Logstash --> ElasticSearch
    ElasticSearch --> Kibana
    
    Backup[Backup Service] --> PostgresDB
    Certbot[Certbot] --> Nginx
```

### Docker Containerization

The entire production environment is containerized using Docker and orchestrated with Docker Compose:

1. **Service Containers**:
   - API Gateway: Central entry point for all API requests
   - Auth Service: Authentication and user management
   - Inventory Service: Product and stock management
   - POS Service: Point of sale and transaction processing
   - Finance Service: Financial management and reporting
   - Clinic Service: Patient and appointment management

2. **Infrastructure Containers**:
   - PostgreSQL: Primary database
   - Redis: Caching and session management
   - Nginx: Reverse proxy and SSL termination
   - Certbot: Automated SSL certificate management
   - Elasticsearch: Log storage and indexing
   - Logstash: Log processing pipeline
   - Kibana: Log visualization and analysis
   - Backup Service: Database backup and recovery

3. **Networking**:
   - Internal Docker network for service-to-service communication
   - Exposed ports limited to Nginx (80/443)
   - Database and Redis accessible only from internal network

### Database Architecture

1. **Connection Management**:
   - Connection pooling with Sequelize
   - Automatic reconnection with exponential backoff
   - Connection timeout protection
   - Health checks with cache to reduce load

2. **Base Adapter Pattern**:
   - Generic adapter class for all Sequelize models
   - Standardized CRUD operations
   - Transaction support with timeout protection
   - Consistent error handling and logging
   - Automatic retries for transient failures

3. **Data Resilience**:
   - Regular automated backups
   - Point-in-time recovery capability
   - Backup integrity verification
   - Automated rotation and cleanup of old backups
   - Symlinks to latest successful backups

### Error Handling and Resilience

1. **API Error Standardization**:
   - Consistent error response format
   - Proper HTTP status code mapping
   - Error categorization (validation, database, timeout)
   - Error logging with context preservation

2. **Fallback Mechanisms**:
   - Circuit breaker for external dependencies
   - Fallback to mock data when services unavailable
   - Caching of successful responses
   - Graceful degradation strategies

3. **Monitoring and Alerting**:
   - Real-time error monitoring
   - Alert thresholds for error rates
   - Correlation of logs across services
   - Performance bottleneck detection

### SSL and Security

1. **SSL Implementation**:
   - Let's Encrypt certificates with auto-renewal
   - Certbot for certificate management
   - Strong cipher suite configuration
   - HTTP to HTTPS redirection
   - HSTS headers

2. **Security Headers**:
   - Content-Security-Policy
   - X-Content-Type-Options
   - X-Frame-Options
   - X-XSS-Protection
   - Referrer-Policy

3. **Authentication Security**:
   - JWT-based authentication
   - Secure token storage
   - Role-based access control
   - Session timeout and renewal

### Logging and Monitoring

1. **Centralized Logging**:
   - ELK stack integration (Elasticsearch, Logstash, Kibana)
   - Structured JSON logging with Pino
   - Request ID propagation across services
   - Sensitive data redaction
   - Log level configuration per environment

2. **Health Checks**:
   - Service-level health endpoints
   - Database connectivity verification
   - Redis availability monitoring
   - Response time measurement
   - Cache status reporting

3. **Performance Monitoring**:
   - Request duration tracking
   - Database query performance
   - Resource utilization metrics
   - Cache hit/miss ratios
   - API error rates

### Deployment Process

1. **Automated Deployment**:
   - Comprehensive deployment script
   - Pre-deployment validation
   - Configuration backup before changes
   - Progressive service startup
   - Health verification after deployment

2. **Rollback Capability**:
   - Automatic rollback on deployment failure
   - State preservation during rollbacks
   - Configuration version control
   - Database migration rollback

3. **Zero-Downtime Updates**:
   - Blue-green deployment pattern
   - Database migration with backward compatibility
   - Graceful service shutdown
   - Traffic migration after health confirmation

### Environment Configuration

1. **Environment Variables**:
   - Centralized .env.production file
   - Sensitive information isolation
   - Service-specific configurations
   - Reasonable defaults with overrides

2. **Configuration Management**:
   - Version-controlled configuration templates
   - Environment-specific overrides
   - Secrets management
   - Configuration validation
