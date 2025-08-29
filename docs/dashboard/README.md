# Dashboard Module Documentation

## 📊 Executive Dashboard & Analytics System

Comprehensive documentation for the FARMANESIA-EVO Dashboard and Analytics module.

## 📋 Table of Contents

1. [System Architecture](#system-architecture)
2. [Product Requirements Document (PRD)](#product-requirements-document)
3. [Business Requirements Document (BRD)](#business-requirements-document)
4. [Entity Relationship Diagram (ERD)](#entity-relationship-diagram)
5. [System Flow Diagrams](#system-flow-diagrams)
6. [API Documentation](#api-documentation)
7. [Database Structure](#database-structure)
8. [User Guide](#user-guide)
9. [Technical Implementation](#technical-implementation)

## System Architecture

### Overview
The Dashboard module provides comprehensive business intelligence, real-time analytics, and executive reporting across all FARMANESIA-EVO modules. It aggregates data from POS, Inventory, Finance, Customer, and Schedule systems to deliver actionable insights.

### Key Components
- **Executive Dashboard**: High-level KPIs and business metrics
- **Operational Analytics**: Real-time operational performance monitoring
- **Financial Reporting**: Revenue, profit, and cost analysis
- **Customer Analytics**: Customer behavior and loyalty insights
- **Inventory Intelligence**: Stock optimization and demand forecasting

### Technology Stack
```
Frontend:
├── Next.js 13+ (React Framework)
├── TypeScript (Type Safety)
├── Tailwind CSS (Red-Orange Theme)
├── Shadcn/UI (Component Library)
├── Recharts (Chart Library)
├── React Grid Layout (Dashboard Layout)
└── React Icons (Icon System)

Backend:
├── Next.js API Routes
├── Sequelize ORM
├── PostgreSQL Database
├── Redis Cache (Analytics Cache)
├── Winston Logger
└── Cron Jobs (Scheduled Reports)

Analytics:
├── Data Aggregation Services
├── Real-time Metrics Calculation
├── Trend Analysis Algorithms
├── Forecasting Models
└── Alert System
```

## Product Requirements Document

### Product Vision
Create an intelligent dashboard system that provides real-time business insights, predictive analytics, and actionable recommendations to optimize pharmacy and clinic operations, improve decision-making, and drive business growth.

### Core Features

#### 1. Executive Dashboard
- **KPI Overview**: Key performance indicators at a glance
- **Revenue Metrics**: Sales, profit, and growth tracking
- **Operational Metrics**: Efficiency and productivity measures
- **Customer Metrics**: Acquisition, retention, and satisfaction
- **Trend Analysis**: Historical data and growth patterns

#### 2. Real-time Analytics
- **Live Metrics**: Real-time operational data updates
- **Performance Monitoring**: System and business performance tracking
- **Alert System**: Automated alerts for critical metrics
- **Threshold Management**: Configurable alert thresholds
- **Notification Center**: Centralized alert and notification hub

#### 3. Financial Analytics
- **Revenue Analysis**: Detailed revenue breakdown and trends
- **Profit & Loss**: P&L statements and profitability analysis
- **Cost Analysis**: Operational cost tracking and optimization
- **Cash Flow**: Cash flow analysis and forecasting
- **Budget vs Actual**: Budget performance monitoring

#### 4. Operational Intelligence
- **Inventory Analytics**: Stock levels, turnover, and optimization
- **Sales Performance**: Product and category performance analysis
- **Staff Productivity**: Employee performance and efficiency metrics
- **Customer Insights**: Behavior analysis and segmentation
- **Appointment Analytics**: Scheduling efficiency and utilization

#### 5. Reporting & Export
- **Automated Reports**: Scheduled report generation and delivery
- **Custom Reports**: User-defined report creation
- **Data Export**: Excel, PDF, and CSV export capabilities
- **Report Scheduling**: Automated report distribution
- **Report Templates**: Pre-built report templates

### User Stories

#### Executive User Stories
```
As an executive, I want to:
- View high-level business performance at a glance
- Monitor key financial and operational metrics
- Receive alerts for critical business events
- Access historical trends and forecasting data
- Generate executive reports for stakeholders
- Compare performance across different time periods
```

#### Manager User Stories
```
As a manager, I want to:
- Monitor departmental performance metrics
- Track staff productivity and efficiency
- Analyze customer behavior and preferences
- Optimize inventory levels and purchasing
- Generate operational reports for decision-making
- Set up alerts for operational thresholds
```

#### Analyst User Stories
```
As an analyst, I want to:
- Access detailed analytics and drill-down capabilities
- Create custom reports and dashboards
- Export data for external analysis
- Set up automated report generation
- Analyze trends and patterns in business data
- Build forecasting models and predictions
```

## Business Requirements Document

### Business Objectives
1. **Decision Support**: Improve decision-making through data-driven insights
2. **Operational Efficiency**: Increase operational efficiency by 20% through analytics
3. **Revenue Growth**: Drive 15% revenue growth through customer insights
4. **Cost Optimization**: Reduce operational costs by 10% through analytics
5. **Proactive Management**: Enable proactive management through predictive analytics

### Functional Requirements

#### Core Dashboard Operations
- Real-time data aggregation from all system modules
- Customizable dashboard layouts and widget configuration
- Multi-level drill-down capabilities for detailed analysis
- Automated alert system with configurable thresholds
- Comprehensive reporting with export capabilities

#### Integration Requirements
- Real-time data integration with POS, Inventory, Finance modules
- Customer data integration for behavior analysis
- Schedule data integration for resource utilization
- External system integration for comparative analysis

#### Analytics and Intelligence
- Trend analysis and pattern recognition
- Predictive analytics and forecasting
- Customer segmentation and behavior analysis
- Inventory optimization recommendations
- Performance benchmarking and KPI tracking

### Non-Functional Requirements

#### Performance
- Dashboard loading: < 3 seconds
- Real-time data updates: < 5 seconds
- Report generation: < 30 seconds
- Data export: < 60 seconds for large datasets

#### Scalability
- Support for 1M+ transactions per month
- Handle 100+ concurrent dashboard users
- Process 10GB+ of analytical data
- Multi-tenant analytics with data isolation

#### Reliability
- 99.9% uptime for critical dashboards
- Real-time data synchronization
- Automated backup and recovery
- Fault-tolerant analytics processing

## Entity Relationship Diagram

```mermaid
erDiagram
    DASHBOARD_WIDGETS {
        string id PK
        string tenantId FK
        string userId FK
        string widgetType
        string title
        text configuration
        integer position
        string size
        boolean isActive
        datetime createdAt
        datetime updatedAt
    }
    
    ANALYTICS_METRICS {
        string id PK
        string tenantId FK
        string metricName
        string category
        decimal value
        string unit
        date metricDate
        datetime timestamp
        text metadata
        datetime createdAt
    }
    
    REPORTS {
        string id PK
        string tenantId FK
        string userId FK
        string name
        string type
        text parameters
        string status
        string filePath
        datetime generatedAt
        datetime scheduledAt
        boolean isRecurring
        string frequency
    }
    
    ALERTS {
        string id PK
        string tenantId FK
        string userId FK
        string alertType
        string title
        text message
        string severity
        string status
        text triggerCondition
        datetime triggeredAt
        datetime acknowledgedAt
        datetime resolvedAt
    }
    
    KPI_DEFINITIONS {
        string id PK
        string tenantId FK
        string name
        string description
        string calculation
        string dataSource
        string frequency
        decimal targetValue
        string unit
        boolean isActive
        datetime createdAt
    }
    
    DASHBOARD_LAYOUTS {
        string id PK
        string tenantId FK
        string userId FK
        string name
        text layout
        boolean isDefault
        boolean isShared
        datetime createdAt
        datetime updatedAt
    }
    
    ANALYTICS_CACHE {
        string id PK
        string tenantId FK
        string cacheKey
        text data
        datetime expiresAt
        datetime createdAt
    }
    
    SCHEDULED_JOBS {
        string id PK
        string tenantId FK
        string jobType
        string name
        text configuration
        string status
        datetime lastRun
        datetime nextRun
        string frequency
        boolean isActive
    }

    DASHBOARD_WIDGETS }o--|| DASHBOARD_LAYOUTS : belongs_to
    ANALYTICS_METRICS }o--|| KPI_DEFINITIONS : measures
    REPORTS }o--|| SCHEDULED_JOBS : generates
    ALERTS }o--|| ANALYTICS_METRICS : monitors
```

## System Flow Diagrams

### Dashboard Data Flow

```mermaid
flowchart TD
    A[Source Systems] --> B[Data Aggregation Service]
    B --> C[Analytics Engine]
    C --> D[Metrics Calculation]
    D --> E[Cache Layer]
    E --> F[Dashboard API]
    F --> G[Real-time Updates]
    G --> H[Dashboard UI]
    
    I[Alert Engine] --> J{Threshold Check}
    J -->|Exceeded| K[Generate Alert]
    J -->|Normal| L[Continue Monitoring]
    K --> M[Notification Service]
    M --> N[User Notification]
```

### Report Generation Flow

```mermaid
flowchart TD
    A[Report Request] --> B[Parameter Validation]
    B --> C[Data Query Engine]
    C --> D[Data Aggregation]
    D --> E[Report Template]
    E --> F[Report Generation]
    F --> G[Format Processing]
    G --> H{Export Format}
    H -->|PDF| I[PDF Generator]
    H -->|Excel| J[Excel Generator]
    H -->|CSV| K[CSV Generator]
    I --> L[File Storage]
    J --> L
    K --> L
    L --> M[Download Link]
    M --> N[User Notification]
```

### Real-time Analytics Flow

```mermaid
sequenceDiagram
    participant S as Source System
    participant A as Analytics Service
    participant C as Cache
    participant D as Dashboard
    participant U as User
    
    S->>A: Transaction Data
    A->>A: Process & Calculate Metrics
    A->>C: Update Cache
    A->>D: Push Real-time Update
    D->>U: Display Updated Metrics
    
    loop Every 5 minutes
        A->>A: Aggregate Batch Data
        A->>C: Update Cached Metrics
        A->>D: Refresh Dashboard
    end
    
    alt Threshold Exceeded
        A->>A: Generate Alert
        A->>U: Send Notification
    end
```

## API Documentation

### Core Endpoints

#### Dashboard Data

**GET /api/dashboard/overview**
```typescript
// Get dashboard overview data
Query Parameters: {
  period?: 'today' | 'week' | 'month' | 'quarter' | 'year';
  location?: string;
}

Response: {
  success: boolean;
  data: {
    revenue: {
      current: number;
      previous: number;
      growth: number;
      trend: 'up' | 'down' | 'stable';
    };
    transactions: {
      count: number;
      averageValue: number;
      growth: number;
    };
    customers: {
      total: number;
      new: number;
      returning: number;
      retention: number;
    };
    inventory: {
      totalValue: number;
      lowStock: number;
      outOfStock: number;
      turnover: number;
    };
  };
}
```

**GET /api/dashboard/widgets**
```typescript
// Get user dashboard widgets
Response: {
  success: boolean;
  data: Array<{
    id: string;
    widgetType: string;
    title: string;
    configuration: object;
    position: number;
    size: string;
    data: any;
  }>;
}
```

**POST /api/dashboard/widgets**
```typescript
// Create dashboard widget
Request: {
  widgetType: string;
  title: string;
  configuration: object;
  position: number;
  size: string;
}

Response: {
  success: boolean;
  data: {
    id: string;
    widgetType: string;
    title: string;
  };
}
```

#### Analytics Data

**GET /api/analytics/metrics**
```typescript
// Get analytics metrics
Query Parameters: {
  metrics: string[];
  startDate: string;
  endDate: string;
  granularity?: 'hour' | 'day' | 'week' | 'month';
  groupBy?: string;
}

Response: {
  success: boolean;
  data: {
    metrics: Array<{
      name: string;
      values: Array<{
        timestamp: string;
        value: number;
      }>;
    }>;
    summary: {
      total: number;
      average: number;
      growth: number;
    };
  };
}
```

**GET /api/analytics/trends**
```typescript
// Get trend analysis
Query Parameters: {
  metric: string;
  period: string;
  forecast?: boolean;
}

Response: {
  success: boolean;
  data: {
    trend: 'increasing' | 'decreasing' | 'stable';
    trendStrength: number;
    seasonality: boolean;
    forecast?: Array<{
      date: string;
      predicted: number;
      confidence: number;
    }>;
  };
}
```

#### Reporting

**POST /api/reports/generate**
```typescript
// Generate report
Request: {
  reportType: string;
  parameters: {
    startDate: string;
    endDate: string;
    filters?: object;
    groupBy?: string;
  };
  format: 'pdf' | 'excel' | 'csv';
  delivery?: {
    email?: string;
    schedule?: string;
  };
}

Response: {
  success: boolean;
  data: {
    reportId: string;
    status: 'generating' | 'completed' | 'failed';
    downloadUrl?: string;
    estimatedTime?: number;
  };
}
```

**GET /api/reports/[id]/status**
```typescript
// Check report status
Response: {
  success: boolean;
  data: {
    reportId: string;
    status: string;
    progress: number;
    downloadUrl?: string;
    error?: string;
  };
}
```

#### Alerts

**GET /api/alerts**
```typescript
// Get alerts
Query Parameters: {
  status?: 'active' | 'acknowledged' | 'resolved';
  severity?: 'low' | 'medium' | 'high' | 'critical';
  page?: number;
  limit?: number;
}

Response: {
  success: boolean;
  data: Alert[];
  meta: {
    total: number;
    unread: number;
  };
}
```

**POST /api/alerts/[id]/acknowledge**
```typescript
// Acknowledge alert
Response: {
  success: boolean;
  data: {
    alertId: string;
    status: 'acknowledged';
    acknowledgedAt: string;
  };
}
```

## Database Structure

### Core Tables

#### analytics_metrics
```sql
CREATE TABLE analytics_metrics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    metric_name VARCHAR(100) NOT NULL,
    category VARCHAR(50) NOT NULL,
    value DECIMAL(15,4) NOT NULL,
    unit VARCHAR(20),
    metric_date DATE NOT NULL,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    metadata JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (tenant_id) REFERENCES tenants(id)
);

-- Indexes
CREATE INDEX idx_analytics_metrics_tenant_date ON analytics_metrics(tenant_id, metric_date);
CREATE INDEX idx_analytics_metrics_name ON analytics_metrics(metric_name);
CREATE INDEX idx_analytics_metrics_category ON analytics_metrics(category);
CREATE INDEX idx_analytics_metrics_timestamp ON analytics_metrics(timestamp);
```

#### dashboard_widgets
```sql
CREATE TABLE dashboard_widgets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    user_id UUID NOT NULL,
    widget_type VARCHAR(50) NOT NULL,
    title VARCHAR(200) NOT NULL,
    configuration JSONB NOT NULL,
    position INTEGER NOT NULL,
    size VARCHAR(20) DEFAULT 'medium',
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (tenant_id) REFERENCES tenants(id),
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Indexes
CREATE INDEX idx_dashboard_widgets_user ON dashboard_widgets(user_id);
CREATE INDEX idx_dashboard_widgets_type ON dashboard_widgets(widget_type);
```

#### reports
```sql
CREATE TABLE reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    user_id UUID NOT NULL,
    name VARCHAR(200) NOT NULL,
    type VARCHAR(50) NOT NULL,
    parameters JSONB NOT NULL,
    status VARCHAR(20) DEFAULT 'pending',
    file_path VARCHAR(500),
    generated_at TIMESTAMP,
    scheduled_at TIMESTAMP,
    is_recurring BOOLEAN DEFAULT false,
    frequency VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (tenant_id) REFERENCES tenants(id),
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Indexes
CREATE INDEX idx_reports_tenant_user ON reports(tenant_id, user_id);
CREATE INDEX idx_reports_status ON reports(status);
CREATE INDEX idx_reports_scheduled ON reports(scheduled_at);
```

### Key Queries

#### Revenue Analytics
```sql
SELECT 
    DATE_TRUNC('day', created_at) as date,
    SUM(total_amount) as daily_revenue,
    COUNT(*) as transaction_count,
    AVG(total_amount) as avg_transaction_value
FROM transactions
WHERE tenant_id = ?
    AND created_at >= ?
    AND created_at <= ?
    AND status = 'completed'
GROUP BY DATE_TRUNC('day', created_at)
ORDER BY date;
```

#### Customer Analytics
```sql
SELECT 
    DATE_TRUNC('month', c.created_at) as month,
    COUNT(DISTINCT c.id) as new_customers,
    COUNT(DISTINCT t.customer_id) as active_customers,
    SUM(t.total_amount) as customer_revenue,
    AVG(t.total_amount) as avg_customer_value
FROM customers c
LEFT JOIN transactions t ON c.id = t.customer_id 
    AND t.created_at >= DATE_TRUNC('month', c.created_at)
    AND t.created_at < DATE_TRUNC('month', c.created_at) + INTERVAL '1 month'
WHERE c.tenant_id = ?
    AND c.created_at >= ?
    AND c.created_at <= ?
GROUP BY DATE_TRUNC('month', c.created_at)
ORDER BY month;
```

#### Inventory Performance
```sql
SELECT 
    p.name,
    p.category,
    SUM(ti.quantity) as units_sold,
    SUM(ti.total_price) as revenue,
    AVG(s.quantity) as avg_stock_level,
    (SUM(ti.quantity) / NULLIF(AVG(s.quantity), 0)) as turnover_rate
FROM products p
LEFT JOIN transaction_items ti ON p.id = ti.product_id
LEFT JOIN stock s ON p.id = s.product_id
WHERE p.tenant_id = ?
    AND ti.created_at >= ?
    AND ti.created_at <= ?
GROUP BY p.id, p.name, p.category
ORDER BY revenue DESC;
```

## User Guide

### Getting Started

#### 1. Accessing Dashboard
1. Navigate to `/dashboard` in your browser
2. Login with appropriate dashboard permissions
3. The main dashboard displays key business metrics

#### 2. Customizing Dashboard

**Adding Widgets**
1. Click "Add Widget" button
2. Select widget type (chart, metric, table)
3. Configure widget parameters
4. Position widget on dashboard
5. Save dashboard layout

**Configuring Widgets**
1. Click widget settings icon
2. Modify data sources and filters
3. Adjust visualization options
4. Set refresh intervals
5. Apply changes

#### 3. Viewing Analytics

**Exploring Metrics**
1. Select metric category
2. Choose time period
3. Apply filters as needed
4. Drill down for detailed analysis
5. Export data if required

**Trend Analysis**
1. Select trend analysis tool
2. Choose metrics to analyze
3. Set comparison periods
4. Review trend indicators
5. Generate forecasts

#### 4. Generating Reports

**Creating Custom Reports**
1. Navigate to Reports section
2. Select report template or create new
3. Configure parameters and filters
4. Choose output format
5. Generate and download report

**Scheduling Reports**
1. Create or edit existing report
2. Set up delivery schedule
3. Configure email recipients
4. Set recurring frequency
5. Activate scheduled delivery

#### 5. Managing Alerts

**Setting Up Alerts**
1. Define alert conditions
2. Set threshold values
3. Choose notification methods
4. Configure alert recipients
5. Activate alert monitoring

**Responding to Alerts**
1. Review alert notifications
2. Investigate alert conditions
3. Take corrective actions
4. Acknowledge or resolve alerts
5. Update alert thresholds if needed

### Advanced Features

#### Custom Dashboards
- Create role-specific dashboards
- Share dashboards with team members
- Set up automated dashboard updates
- Configure dashboard permissions

#### Data Export
- Export dashboard data to Excel/CSV
- Schedule automated data exports
- Set up API data feeds
- Configure external integrations

#### Performance Monitoring
- Monitor system performance metrics
- Set up performance alerts
- Track user activity and engagement
- Optimize dashboard performance

### Troubleshooting

#### Common Issues

**Dashboard Loading Slowly**
- Check data refresh intervals
- Optimize widget configurations
- Review database performance
- Contact system administrator

**Missing Data in Reports**
- Verify data source connections
- Check report parameters
- Review data permissions
- Refresh data cache

**Alert Not Triggering**
- Verify alert conditions
- Check threshold settings
- Review notification settings
- Test alert configuration

## Technical Implementation

### Frontend Architecture

#### Component Structure
```
/modules/dashboard/
├── components/
│   ├── DashboardMain.tsx         # Main dashboard
│   ├── WidgetLibrary.tsx         # Widget components
│   ├── ReportBuilder.tsx         # Report creation
│   ├── AlertManager.tsx          # Alert management
│   ├── AnalyticsViewer.tsx       # Analytics display
│   └── ExportManager.tsx         # Data export
├── hooks/
│   ├── useDashboard.ts           # Dashboard state
│   ├── useAnalytics.ts           # Analytics data
│   ├── useReports.ts             # Report management
│   └── useAlerts.ts              # Alert handling
├── services/
│   ├── dashboard-api.ts          # API communication
│   ├── analytics-service.ts      # Analytics processing
│   ├── report-service.ts         # Report generation
│   └── alert-service.ts          # Alert management
└── types/
    └── dashboard-types.ts        # TypeScript definitions
```

### Backend Implementation

#### Analytics Engine
```typescript
// analytics-engine.ts
export class AnalyticsEngine {
  static async calculateMetrics(tenantId: string, period: string) {
    const metrics = {};
    
    // Revenue metrics
    metrics.revenue = await this.calculateRevenueMetrics(tenantId, period);
    
    // Customer metrics
    metrics.customers = await this.calculateCustomerMetrics(tenantId, period);
    
    // Inventory metrics
    metrics.inventory = await this.calculateInventoryMetrics(tenantId, period);
    
    // Cache results
    await this.cacheMetrics(tenantId, period, metrics);
    
    return metrics;
  }
  
  static async generateTrendAnalysis(metric: string, period: string) {
    const data = await this.getHistoricalData(metric, period);
    
    // Calculate trend
    const trend = this.calculateTrend(data);
    
    // Detect seasonality
    const seasonality = this.detectSeasonality(data);
    
    // Generate forecast
    const forecast = this.generateForecast(data, trend, seasonality);
    
    return { trend, seasonality, forecast };
  }
}
```

### Performance Optimizations

#### Caching Strategy
- Dashboard data cached for 5 minutes
- Analytics metrics cached for 15 minutes
- Report results cached for 1 hour
- Real-time metrics updated every 30 seconds

#### Database Optimizations
- Materialized views for complex analytics
- Indexed queries for dashboard performance
- Partitioned tables for historical data
- Optimized aggregation queries

---

**Last Updated**: August 2025  
**Version**: 2.0.0  
**Module Status**: ✅ Production Ready
