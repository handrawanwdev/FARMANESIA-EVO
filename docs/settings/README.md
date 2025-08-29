# Settings Module Documentation

## ⚙️ System Configuration & Administration

Comprehensive documentation for the FARMANESIA-EVO Settings and System Administration module.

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
The Settings module provides comprehensive system configuration, user management, tenant administration, and security controls for the entire FARMANESIA-EVO ecosystem. It manages global settings, user permissions, system preferences, and administrative functions.

### Key Components
- **System Configuration**: Global system settings and preferences
- **User Management**: User accounts, roles, and permissions
- **Tenant Administration**: Multi-tenant configuration and isolation
- **Security Settings**: Authentication, authorization, and security policies
- **Integration Management**: External service configurations and API keys

### Technology Stack
```
Frontend:
├── Next.js 13+ (React Framework)
├── TypeScript (Type Safety)
├── Tailwind CSS (Red-Orange Theme)
├── Shadcn/UI (Component Library)
├── React Hook Form (Form Management)
├── Zod (Schema Validation)
└── React Icons (Icon System)

Backend:
├── Next.js API Routes
├── Sequelize ORM
├── PostgreSQL Database
├── NextAuth.js (Authentication)
├── bcrypt (Password Hashing)
├── Winston Logger
└── Redis Cache

Security:
├── JWT Token Management
├── Role-Based Access Control (RBAC)
├── Multi-Factor Authentication (MFA)
├── Audit Logging
└── Data Encryption
```

## Product Requirements Document

### Product Vision
Create a comprehensive administration system that provides secure, scalable, and user-friendly management of system configurations, user permissions, and tenant operations while maintaining high security standards and operational efficiency.

### Core Features

#### 1. System Configuration
- **Global Settings**: System-wide configuration parameters
- **Feature Toggles**: Enable/disable system features dynamically
- **Performance Settings**: System performance and optimization parameters
- **Maintenance Mode**: System maintenance and update management
- **Backup Configuration**: Automated backup settings and schedules

#### 2. User Management
- **User Accounts**: Complete user lifecycle management
- **Role Management**: Role-based access control system
- **Permission Management**: Granular permission assignment
- **Authentication Settings**: Login policies and security requirements
- **User Activity Monitoring**: User behavior and access tracking

#### 3. Tenant Administration
- **Tenant Configuration**: Multi-tenant setup and management
- **Data Isolation**: Tenant data separation and security
- **Resource Allocation**: Tenant resource limits and quotas
- **Billing Integration**: Tenant billing and subscription management
- **Custom Branding**: Tenant-specific branding and customization

#### 4. Security Management
- **Security Policies**: Password policies and security rules
- **Access Control**: IP restrictions and access limitations
- **Audit Logging**: Comprehensive security audit trails
- **Encryption Settings**: Data encryption and key management
- **Compliance Management**: Regulatory compliance configurations

#### 5. Integration Management
- **API Configuration**: External API settings and credentials
- **Service Integration**: Third-party service configurations
- **Webhook Management**: Webhook endpoints and event handling
- **Data Synchronization**: External data sync configurations
- **Monitoring Integration**: System monitoring and alerting setup

### User Stories

#### System Administrator User Stories
```
As a system administrator, I want to:
- Configure global system settings and parameters
- Manage user accounts and permissions across all tenants
- Monitor system performance and security
- Configure backup and disaster recovery settings
- Manage system updates and maintenance windows
- Set up and configure external integrations
```

#### Tenant Administrator User Stories
```
As a tenant administrator, I want to:
- Configure tenant-specific settings and preferences
- Manage users and roles within my organization
- Customize branding and user interface elements
- Configure integration settings for my tenant
- Monitor user activity and system usage
- Manage tenant billing and subscription settings
```

#### User User Stories
```
As a user, I want to:
- Update my personal profile and preferences
- Change my password and security settings
- Configure notification preferences
- Set up two-factor authentication
- View my activity history and login sessions
- Customize my dashboard and interface preferences
```

## Business Requirements Document

### Business Objectives
1. **Security Compliance**: Maintain 100% compliance with security standards
2. **Operational Efficiency**: Reduce administrative overhead by 50%
3. **User Satisfaction**: Achieve 95% user satisfaction with system usability
4. **System Reliability**: Maintain 99.9% system uptime and availability
5. **Scalability**: Support unlimited tenant growth and user expansion

### Functional Requirements

#### Core Administration Operations
- Comprehensive system configuration management
- Multi-level user and role management system
- Tenant isolation and resource management
- Security policy enforcement and monitoring
- Integration configuration and management

#### Security Requirements
- Multi-factor authentication support
- Role-based access control with granular permissions
- Comprehensive audit logging and monitoring
- Data encryption at rest and in transit
- Regular security assessment and compliance reporting

#### Integration Requirements
- Single sign-on (SSO) integration capabilities
- External authentication provider support
- API key management and rotation
- Webhook configuration and management
- Third-party service integration management

### Non-Functional Requirements

#### Performance
- Settings page loading: < 2 seconds
- User management operations: < 3 seconds
- Configuration updates: < 5 seconds
- Audit log queries: < 10 seconds

#### Scalability
- Support for 1000+ users per tenant
- Handle 100+ concurrent administrators
- Manage 50+ tenant configurations
- Process 10,000+ audit log entries per day

#### Security
- 256-bit AES encryption for sensitive data
- Multi-factor authentication enforcement
- Session timeout and management
- IP-based access restrictions

## Entity Relationship Diagram

```mermaid
erDiagram
    SYSTEM_SETTINGS {
        string id PK
        string category
        string key
        text value
        string dataType
        text description
        boolean isEncrypted
        datetime createdAt
        datetime updatedAt
    }
    
    TENANTS {
        string id PK
        string name
        string subdomain
        text configuration
        string status
        date subscriptionStart
        date subscriptionEnd
        string planType
        boolean isActive
        datetime createdAt
        datetime updatedAt
    }
    
    USERS {
        string id PK
        string tenantId FK
        string email
        string passwordHash
        string firstName
        string lastName
        string phone
        boolean isActive
        boolean emailVerified
        datetime lastLoginAt
        text preferences
        datetime createdAt
        datetime updatedAt
    }
    
    ROLES {
        string id PK
        string tenantId FK
        string name
        string description
        text permissions
        boolean isSystemRole
        boolean isActive
        datetime createdAt
        datetime updatedAt
    }
    
    USER_ROLES {
        string id PK
        string userId FK
        string roleId FK
        datetime assignedAt
        string assignedBy FK
    }
    
    PERMISSIONS {
        string id PK
        string name
        string resource
        string action
        string description
        string category
        boolean isSystemPermission
    }
    
    AUDIT_LOGS {
        string id PK
        string tenantId FK
        string userId FK
        string action
        string resource
        text details
        string ipAddress
        string userAgent
        datetime timestamp
    }
    
    API_KEYS {
        string id PK
        string tenantId FK
        string name
        string keyHash
        text permissions
        date expiresAt
        boolean isActive
        string createdBy FK
        datetime createdAt
    }
    
    SECURITY_POLICIES {
        string id PK
        string tenantId FK
        string policyType
        text configuration
        boolean isActive
        datetime createdAt
        datetime updatedAt
    }

    TENANTS ||--o{ USERS : contains
    TENANTS ||--o{ ROLES : defines
    USERS ||--o{ USER_ROLES : has
    ROLES ||--o{ USER_ROLES : assigned_to
    ROLES }o--o{ PERMISSIONS : includes
    USERS ||--o{ AUDIT_LOGS : generates
    TENANTS ||--o{ API_KEYS : owns
    TENANTS ||--o{ SECURITY_POLICIES : enforces
```

## System Flow Diagrams

### User Management Flow

```mermaid
flowchart TD
    A[Create User Request] --> B[Validate User Data]
    B --> C[Check Email Uniqueness]
    C --> D{Email Exists?}
    D -->|Yes| E[Return Error]
    D -->|No| F[Hash Password]
    F --> G[Create User Record]
    G --> H[Assign Default Role]
    H --> I[Send Welcome Email]
    I --> J[Log User Creation]
    J --> K[Return Success]
```

### Permission Check Flow

```mermaid
flowchart TD
    A[User Action Request] --> B[Extract User Token]
    B --> C[Validate Token]
    C --> D{Token Valid?}
    D -->|No| E[Return Unauthorized]
    D -->|Yes| F[Get User Roles]
    F --> G[Get Role Permissions]
    G --> H[Check Required Permission]
    H --> I{Permission Granted?}
    I -->|No| J[Return Forbidden]
    I -->|Yes| K[Allow Action]
    K --> L[Log Action]
```

### Configuration Update Flow

```mermaid
sequenceDiagram
    participant A as Admin
    participant S as Settings API
    participant V as Validator
    participant D as Database
    participant C as Cache
    participant L as Logger
    
    A->>S: Update Configuration
    S->>V: Validate Changes
    V->>S: Validation Result
    
    alt Valid Changes
        S->>D: Save Configuration
        S->>C: Update Cache
        S->>L: Log Changes
        S->>A: Success Response
    else Invalid Changes
        S->>A: Validation Error
    end
    
    Note over S,C: Configuration changes take effect immediately
```

## API Documentation

### Core Endpoints

#### System Settings

**GET /api/settings/system**
```typescript
// Get system settings
Query Parameters: {
  category?: string;
  includeEncrypted?: boolean;
}

Response: {
  success: boolean;
  data: Array<{
    key: string;
    value: any;
    category: string;
    description: string;
    dataType: string;
  }>;
}
```

**PUT /api/settings/system**
```typescript
// Update system settings
Request: {
  settings: Array<{
    key: string;
    value: any;
    category?: string;
  }>;
}

Response: {
  success: boolean;
  data: {
    updated: number;
    errors: Array<{
      key: string;
      error: string;
    }>;
  };
}
```

#### User Management

**POST /api/settings/users**
```typescript
// Create user
Request: {
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  roleIds: string[];
  sendWelcomeEmail?: boolean;
}

Response: {
  success: boolean;
  data: {
    userId: string;
    email: string;
    firstName: string;
    lastName: string;
    roles: Role[];
  };
}
```

**GET /api/settings/users**
```typescript
// Get users
Query Parameters: {
  search?: string;
  roleId?: string;
  isActive?: boolean;
  page?: number;
  limit?: number;
}

Response: {
  success: boolean;
  data: User[];
  meta: {
    total: number;
    active: number;
    inactive: number;
  };
}
```

**PUT /api/settings/users/[id]/roles**
```typescript
// Update user roles
Request: {
  roleIds: string[];
}

Response: {
  success: boolean;
  data: {
    userId: string;
    roles: Role[];
  };
}
```

#### Role Management

**POST /api/settings/roles**
```typescript
// Create role
Request: {
  name: string;
  description: string;
  permissions: string[];
}

Response: {
  success: boolean;
  data: {
    roleId: string;
    name: string;
    permissions: Permission[];
  };
}
```

**GET /api/settings/permissions**
```typescript
// Get available permissions
Query Parameters: {
  category?: string;
}

Response: {
  success: boolean;
  data: Array<{
    id: string;
    name: string;
    resource: string;
    action: string;
    description: string;
    category: string;
  }>;
}
```

#### Tenant Management

**GET /api/settings/tenant**
```typescript
// Get tenant configuration
Response: {
  success: boolean;
  data: {
    tenantId: string;
    name: string;
    subdomain: string;
    configuration: {
      branding: object;
      features: string[];
      limits: object;
    };
    subscription: {
      planType: string;
      status: string;
      expiresAt: string;
    };
  };
}
```

**PUT /api/settings/tenant**
```typescript
// Update tenant configuration
Request: {
  name?: string;
  configuration?: {
    branding?: object;
    features?: string[];
    limits?: object;
  };
}

Response: {
  success: boolean;
  data: {
    tenantId: string;
    updated: boolean;
  };
}
```

#### Security Management

**GET /api/settings/security/policies**
```typescript
// Get security policies
Response: {
  success: boolean;
  data: Array<{
    policyType: string;
    configuration: object;
    isActive: boolean;
  }>;
}
```

**PUT /api/settings/security/policies**
```typescript
// Update security policies
Request: {
  policies: Array<{
    policyType: string;
    configuration: object;
    isActive: boolean;
  }>;
}

Response: {
  success: boolean;
  data: {
    updated: number;
    errors: any[];
  };
}
```

#### Audit Logs

**GET /api/settings/audit-logs**
```typescript
// Get audit logs
Query Parameters: {
  userId?: string;
  action?: string;
  resource?: string;
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
}

Response: {
  success: boolean;
  data: Array<{
    id: string;
    userId: string;
    userName: string;
    action: string;
    resource: string;
    details: object;
    ipAddress: string;
    timestamp: string;
  }>;
  meta: {
    total: number;
  };
}
```

## Database Structure

### Core Tables

#### system_settings
```sql
CREATE TABLE system_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    category VARCHAR(50) NOT NULL,
    key VARCHAR(100) NOT NULL,
    value TEXT NOT NULL,
    data_type VARCHAR(20) DEFAULT 'string',
    description TEXT,
    is_encrypted BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    UNIQUE(category, key)
);

-- Indexes
CREATE INDEX idx_system_settings_category ON system_settings(category);
CREATE INDEX idx_system_settings_key ON system_settings(key);
```

#### users
```sql
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    phone VARCHAR(20),
    is_active BOOLEAN DEFAULT true,
    email_verified BOOLEAN DEFAULT false,
    last_login_at TIMESTAMP,
    preferences JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (tenant_id) REFERENCES tenants(id)
);

-- Indexes
CREATE INDEX idx_users_tenant ON users(tenant_id);
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_active ON users(is_active);
```

#### roles
```sql
CREATE TABLE roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    permissions TEXT[],
    is_system_role BOOLEAN DEFAULT false,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (tenant_id) REFERENCES tenants(id)
);

-- Indexes
CREATE INDEX idx_roles_tenant ON roles(tenant_id);
CREATE INDEX idx_roles_name ON roles(name);
CREATE INDEX idx_roles_system ON roles(is_system_role);
```

#### audit_logs
```sql
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID,
    user_id UUID,
    action VARCHAR(100) NOT NULL,
    resource VARCHAR(100) NOT NULL,
    details JSONB,
    ip_address INET,
    user_agent TEXT,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (tenant_id) REFERENCES tenants(id),
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Indexes
CREATE INDEX idx_audit_logs_tenant_timestamp ON audit_logs(tenant_id, timestamp);
CREATE INDEX idx_audit_logs_user ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_action ON audit_logs(action);
CREATE INDEX idx_audit_logs_resource ON audit_logs(resource);
```

### Key Queries

#### User Activity Summary
```sql
SELECT 
    u.first_name,
    u.last_name,
    u.email,
    u.last_login_at,
    COUNT(al.id) as total_actions,
    COUNT(CASE WHEN al.timestamp >= CURRENT_DATE - INTERVAL '7 days' THEN 1 END) as recent_actions
FROM users u
LEFT JOIN audit_logs al ON u.id = al.user_id
WHERE u.tenant_id = ?
    AND u.is_active = true
GROUP BY u.id, u.first_name, u.last_name, u.email, u.last_login_at
ORDER BY u.last_login_at DESC;
```

#### Security Policy Compliance
```sql
SELECT 
    sp.policy_type,
    sp.configuration,
    sp.is_active,
    COUNT(CASE WHEN al.action = 'login_failed' THEN 1 END) as failed_logins,
    COUNT(CASE WHEN al.action = 'password_changed' THEN 1 END) as password_changes
FROM security_policies sp
LEFT JOIN audit_logs al ON al.timestamp >= CURRENT_DATE - INTERVAL '30 days'
WHERE sp.tenant_id = ?
GROUP BY sp.id, sp.policy_type, sp.configuration, sp.is_active;
```

#### System Configuration Status
```sql
SELECT 
    category,
    COUNT(*) as total_settings,
    COUNT(CASE WHEN is_encrypted = true THEN 1 END) as encrypted_settings,
    MAX(updated_at) as last_updated
FROM system_settings
GROUP BY category
ORDER BY category;
```

## User Guide

### Getting Started

#### 1. Accessing Settings Module
1. Navigate to `/settings` in your browser
2. Login with administrator privileges
3. The settings dashboard displays configuration options

#### 2. System Configuration

**Global Settings**
1. Navigate to System Settings
2. Select configuration category
3. Update setting values
4. Save changes
5. Restart services if required

**Feature Management**
1. Go to Feature Toggles section
2. Enable/disable features as needed
3. Configure feature parameters
4. Apply changes system-wide
5. Monitor feature usage

#### 3. User Management

**Creating Users**
1. Navigate to User Management
2. Click "Add User"
3. Enter user details
4. Assign roles and permissions
5. Send welcome email
6. Activate user account

**Managing Roles**
1. Go to Role Management
2. Create or edit roles
3. Assign permissions to roles
4. Test role permissions
5. Apply role changes

#### 4. Tenant Administration

**Tenant Configuration**
1. Access Tenant Settings
2. Update tenant information
3. Configure branding elements
4. Set resource limits
5. Manage subscription settings

**Multi-tenant Management**
1. View all tenant configurations
2. Monitor tenant usage
3. Manage tenant resources
4. Handle tenant billing
5. Provide tenant support

#### 5. Security Management

**Security Policies**
1. Configure password policies
2. Set session timeout rules
3. Define IP restrictions
4. Enable multi-factor authentication
5. Configure audit logging

**Access Control**
1. Review user permissions
2. Monitor access patterns
3. Investigate security events
4. Update security policies
5. Generate compliance reports

### Advanced Features

#### API Key Management
- Generate and manage API keys
- Set API key permissions and expiration
- Monitor API key usage
- Rotate keys for security

#### Integration Configuration
- Configure external service connections
- Set up webhook endpoints
- Manage authentication credentials
- Test integration connectivity

#### Backup and Recovery
- Configure automated backups
- Set backup schedules and retention
- Test backup restoration
- Monitor backup status

### Troubleshooting

#### Common Issues

**User Login Problems**
- Check user account status
- Verify password policies
- Review security restrictions
- Check audit logs for failures

**Permission Issues**
- Verify user role assignments
- Check permission configurations
- Review resource access rules
- Test permission inheritance

**Configuration Problems**
- Validate configuration syntax
- Check setting dependencies
- Review change history
- Restart affected services

## Technical Implementation

### Frontend Architecture

#### Component Structure
```
/modules/settings/
├── components/
│   ├── SettingsDashboard.tsx     # Main settings hub
│   ├── SystemSettings.tsx        # System configuration
│   ├── UserManagement.tsx        # User administration
│   ├── RoleManager.tsx           # Role and permissions
│   ├── TenantSettings.tsx        # Tenant configuration
│   ├── SecuritySettings.tsx      # Security management
│   └── AuditViewer.tsx           # Audit log viewer
├── hooks/
│   ├── useSettings.ts            # Settings state management
│   ├── useUsers.ts               # User management
│   ├── useRoles.ts               # Role management
│   └── useAuditLogs.ts           # Audit log handling
├── services/
│   ├── settings-api.ts           # API communication
│   ├── user-service.ts           # User operations
│   ├── role-service.ts           # Role management
│   └── security-service.ts       # Security operations
└── types/
    └── settings-types.ts         # TypeScript definitions
```

### Backend Implementation

#### Security Middleware
```typescript
// security-middleware.ts
export class SecurityMiddleware {
  static async checkPermission(
    userId: string,
    resource: string,
    action: string
  ): Promise<boolean> {
    // Get user roles
    const userRoles = await this.getUserRoles(userId);
    
    // Check role permissions
    for (const role of userRoles) {
      if (await this.roleHasPermission(role.id, resource, action)) {
        return true;
      }
    }
    
    return false;
  }
  
  static async auditLog(
    userId: string,
    action: string,
    resource: string,
    details: any,
    request: Request
  ) {
    await AuditLog.create({
      userId,
      action,
      resource,
      details,
      ipAddress: this.getClientIP(request),
      userAgent: request.headers['user-agent'],
      timestamp: new Date()
    });
  }
}
```

### Performance Optimizations

#### Caching Strategy
- User permissions cached for 15 minutes
- System settings cached for 1 hour
- Role definitions cached for 30 minutes
- Tenant configurations cached for 2 hours

#### Security Optimizations
- Password hashing with bcrypt
- JWT token with short expiration
- Rate limiting on authentication endpoints
- Encrypted storage of sensitive settings

---

**Last Updated**: August 2025  
**Version**: 2.0.0  
**Module Status**: ✅ Production Ready
