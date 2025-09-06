# Developer Setup & Contribution Guide

## Quick Start

### Prerequisites
- **Node.js**: v18+ (recommended v20)
- **PostgreSQL**: v14+ 
- **Git**: Latest version
- **IDE**: VS Code with TypeScript extensions

### Installation
```bash
# Clone repository
git clone https://github.com/winsitoruser/FARMANESIA-EVO.git
cd FARMANESIA-EVO

# Install dependencies
npm install --legacy-peer-deps

# Setup environment
cp .env.example .env.local

# Configure database
createdb farmanesia_dev
npm run db:migrate
npm run db:seed

# Start development server
npm run dev
```

### Environment Configuration
```env
# Database
DATABASE_URL=postgresql://user:password@localhost:5432/farmanesia_dev

# Authentication
NEXTAUTH_SECRET=your-super-secret-key
NEXTAUTH_URL=http://localhost:3000
JWT_SECRET=your-jwt-secret

# API Configuration
NEXT_PUBLIC_API_URL=http://localhost:3000/api
```

## Project Structure

### Directory Layout
```
FARMANESIA-EVO/
├── components/           # Reusable UI components
│   ├── auth/            # Authentication components
│   ├── shared/          # Shared components
│   └── ui/              # Base UI components
├── pages/               # Next.js pages and API routes
│   ├── api/             # Backend API endpoints
│   ├── pos/             # POS module pages
│   ├── inventory/       # Inventory module pages
│   └── finance/         # Finance module pages
├── hooks/               # Custom React hooks
├── lib/                 # Utility libraries
├── models/              # Sequelize database models
├── server/              # Server-side adapters
├── services/            # Business logic services
├── types/               # TypeScript type definitions
└── docs/                # Documentation
```

### Key Components

#### Authentication System
```typescript
// hooks/useRolePermissions.ts
export const useRolePermissions = () => {
  const { data: session } = useSession();
  
  const hasPermission = (permission: string) => {
    return rolePermissions[session?.user?.role]?.includes(permission) || 
           rolePermissions[session?.user?.role]?.includes('*');
  };
  
  return { hasPermission, userRole: session?.user?.role };
};
```

#### Permission Gate Component
```typescript
// components/auth/PermissionGate.tsx
interface PermissionGateProps {
  permissions: string[];
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export const PermissionGate: React.FC<PermissionGateProps> = ({
  permissions,
  children,
  fallback = null
}) => {
  const { hasPermission } = useRolePermissions();
  
  const hasRequiredPermission = permissions.some(permission => 
    hasPermission(permission)
  );
  
  return hasRequiredPermission ? <>{children}</> : <>{fallback}</>;
};
```

## Development Patterns

### API Adapter Pattern
All database operations use the adapter pattern for consistency:

```typescript
// server/sequelize/adapters/example-adapter.ts
export const exampleAdapter = {
  async getData(filters: FilterOptions) {
    try {
      // Set timeout protection
      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Timeout')), 10000)
      );
      
      // Database operation
      const queryPromise = Model.findAndCountAll({
        where: buildWhereClause(filters),
        limit: filters.limit,
        offset: filters.offset
      });
      
      const result = await Promise.race([queryPromise, timeoutPromise]);
      
      return {
        success: true,
        data: result.rows,
        meta: { 
          total: result.count, 
          isMock: false 
        }
      };
    } catch (error) {
      logger.error('Database error, using mock data', { error });
      
      return {
        success: true,
        data: mockData,
        meta: { 
          total: mockData.length, 
          isMock: true 
        }
      };
    }
  }
};
```

### API Route Pattern
```typescript
// pages/api/example/index.ts
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]';
import { exampleAdapter } from '@/server/sequelize/adapters/example-adapter';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // Authentication check
  const session = await getServerSession(req, res, authOptions);
  if (!session) {
    return res.status(401).json({ 
      success: false, 
      error: 'Authentication required' 
    });
  }
  
  // Method handling
  switch (req.method) {
    case 'GET':
      return handleGet(req, res, session);
    case 'POST':
      return handlePost(req, res, session);
    default:
      return res.status(405).json({ 
        success: false, 
        error: 'Method not allowed' 
      });
  }
}

async function handleGet(req: NextApiRequest, res: NextApiResponse, session: any) {
  try {
    const result = await exampleAdapter.getData(req.query);
    return res.json(result);
  } catch (error) {
    return res.status(500).json({ 
      success: false, 
      error: 'Internal server error' 
    });
  }
}
```

### Component Development
```typescript
// components/example/ExampleComponent.tsx
import { useState, useEffect } from 'react';
import { useRolePermissions } from '@/hooks/useRolePermissions';
import { PermissionGate } from '@/components/auth/PermissionGate';

interface ExampleComponentProps {
  data: any[];
  onAction: (id: string) => void;
}

export const ExampleComponent: React.FC<ExampleComponentProps> = ({
  data,
  onAction
}) => {
  const { hasPermission } = useRolePermissions();
  const [loading, setLoading] = useState(false);
  
  return (
    <div className="bg-white rounded-lg shadow-sm border border-red-100">
      <div className="bg-gradient-to-r from-red-600 to-orange-500 text-white p-4">
        <h2 className="text-xl font-semibold">Example Component</h2>
      </div>
      
      <div className="p-4">
        {data.map(item => (
          <div key={item.id} className="flex justify-between items-center p-2">
            <span>{item.name}</span>
            
            <PermissionGate permissions={['example.edit']}>
              <button 
                onClick={() => onAction(item.id)}
                className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded"
              >
                Edit
              </button>
            </PermissionGate>
          </div>
        ))}
      </div>
    </div>
  );
};
```

## Code Standards

### TypeScript Guidelines
```typescript
// Always define interfaces for props and data
interface UserData {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: Date;
}

// Use proper typing for API responses
interface APIResponse<T> {
  success: boolean;
  data: T;
  meta: {
    total?: number;
    page?: number;
    limit?: number;
    isMock: boolean;
  };
  error?: string;
}

// Use enums for constants
enum UserRole {
  SUPER_ADMIN = 'SUPER_ADMIN',
  ADMIN = 'ADMIN',
  MANAGER = 'MANAGER',
  PHARMACIST = 'PHARMACIST',
  CASHIER = 'CASHIER'
}
```

### Styling Guidelines
```typescript
// Use consistent color scheme (red-orange)
const colorClasses = {
  primary: 'bg-gradient-to-r from-red-600 to-orange-500',
  secondary: 'bg-red-50 text-red-600',
  border: 'border-red-100',
  hover: 'hover:bg-red-50 hover:text-red-600',
  button: 'bg-red-500 hover:bg-red-600 text-white'
};

// Card container pattern
<div className="bg-white rounded-lg shadow-sm border border-red-100">
  <div className="bg-gradient-to-r from-red-600 to-orange-500 text-white p-4">
    <h2>Title</h2>
  </div>
  <div className="p-4">
    {/* Content */}
  </div>
</div>
```

## Testing

### Unit Testing
```typescript
// __tests__/components/ExampleComponent.test.tsx
import { render, screen, fireEvent } from '@testing-library/react';
import { ExampleComponent } from '@/components/example/ExampleComponent';

describe('ExampleComponent', () => {
  const mockData = [
    { id: '1', name: 'Test Item 1' },
    { id: '2', name: 'Test Item 2' }
  ];
  
  it('renders data correctly', () => {
    render(<ExampleComponent data={mockData} onAction={jest.fn()} />);
    
    expect(screen.getByText('Test Item 1')).toBeInTheDocument();
    expect(screen.getByText('Test Item 2')).toBeInTheDocument();
  });
  
  it('calls onAction when button clicked', () => {
    const mockOnAction = jest.fn();
    render(<ExampleComponent data={mockData} onAction={mockOnAction} />);
    
    fireEvent.click(screen.getByText('Edit'));
    expect(mockOnAction).toHaveBeenCalledWith('1');
  });
});
```

### API Testing
```typescript
// __tests__/api/example.test.ts
import handler from '@/pages/api/example/index';
import { createMocks } from 'node-mocks-http';

describe('/api/example', () => {
  it('returns data for authenticated user', async () => {
    const { req, res } = createMocks({
      method: 'GET',
      query: { page: '1', limit: '10' }
    });
    
    // Mock session
    jest.mock('next-auth/next', () => ({
      getServerSession: () => ({ user: { id: '1', role: 'ADMIN' } })
    }));
    
    await handler(req, res);
    
    expect(res._getStatusCode()).toBe(200);
    const data = JSON.parse(res._getData());
    expect(data.success).toBe(true);
  });
});
```

## Database Development

### Model Definition
```typescript
// models/Example.js
module.exports = (sequelize, DataTypes) => {
  const Example = sequelize.define('Example', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notEmpty: true,
        len: [1, 255]
      }
    },
    status: {
      type: DataTypes.ENUM('ACTIVE', 'INACTIVE'),
      defaultValue: 'ACTIVE'
    },
    tenantId: {
      type: DataTypes.UUID,
      allowNull: false
    }
  }, {
    tableName: 'examples',
    paranoid: true, // Soft delete
    indexes: [
      { fields: ['tenantId'] },
      { fields: ['status'] },
      { fields: ['name'] }
    ]
  });
  
  Example.associate = (models) => {
    Example.belongsTo(models.Tenant, {
      foreignKey: 'tenantId',
      as: 'tenant'
    });
  };
  
  return Example;
};
```

### Migration Script
```javascript
// migrations/YYYYMMDD-create-example.js
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('examples', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true
      },
      name: {
        type: Sequelize.STRING,
        allowNull: false
      },
      status: {
        type: Sequelize.ENUM('ACTIVE', 'INACTIVE'),
        defaultValue: 'ACTIVE'
      },
      tenantId: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'tenants',
          key: 'id'
        }
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false
      },
      deletedAt: {
        type: Sequelize.DATE
      }
    });
    
    await queryInterface.addIndex('examples', ['tenantId']);
    await queryInterface.addIndex('examples', ['status']);
  },
  
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('examples');
  }
};
```

## Deployment

### Production Build
```bash
# Build application
npm run build

# Start production server
npm start

# Run with PM2
pm2 start ecosystem.config.js
```

### Environment Setup
```javascript
// ecosystem.config.js
module.exports = {
  apps: [{
    name: 'farmanesia-evo',
    script: 'npm',
    args: 'start',
    instances: 2,
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'production',
      PORT: 3000
    }
  }]
};
```

## Contributing Guidelines

### Git Workflow
```bash
# Create feature branch
git checkout -b feature/new-feature

# Make changes and commit
git add .
git commit -m "feat: add new feature"

# Push and create PR
git push origin feature/new-feature
```

### Commit Message Format
```
feat: add new feature
fix: resolve bug in component
docs: update API documentation
style: improve UI styling
refactor: optimize database queries
test: add unit tests
chore: update dependencies
```

### Pull Request Checklist
- [ ] Code follows project standards
- [ ] Tests pass locally
- [ ] Documentation updated
- [ ] No console errors
- [ ] Responsive design tested
- [ ] Permission checks implemented
- [ ] Error handling added

## Troubleshooting

### Common Issues

#### Database Connection
```bash
# Check PostgreSQL status
brew services list | grep postgresql

# Restart PostgreSQL
brew services restart postgresql

# Reset database
npm run db:reset
```

#### Authentication Issues
```bash
# Clear Next.js cache
rm -rf .next

# Restart development server
npm run dev
```

#### Permission Errors
```typescript
// Debug permission issues
console.log('User role:', session?.user?.role);
console.log('Required permissions:', requiredPermissions);
console.log('Has permission:', hasPermission(permission));
```

### Performance Optimization
- Use React.memo for expensive components
- Implement proper pagination
- Add loading states
- Optimize database queries
- Use proper caching strategies

### Security Checklist
- [ ] All API routes have authentication
- [ ] Permission checks on sensitive operations
- [ ] Input validation implemented
- [ ] SQL injection prevention
- [ ] XSS protection enabled
- [ ] CSRF tokens used
