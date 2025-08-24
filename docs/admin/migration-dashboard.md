# Migration Dashboard Documentation

## Overview
The Migration Dashboard provides administrative tools to monitor and manage the transition from Prisma ORM to Sequelize ORM. It displays performance statistics, migration progress, and allows data export for further analysis.

## Features

### Default ORM Selection
- Sequelize is set as the default ORM
- A confirmation dialog prevents accidental switching from Sequelize to Prisma
- Toggle functionality allows administrators to switch between ORMs for testing purposes

### Progress Tracking
- Visual progress bars showing migration status per module (inventory, purchasing, finance, clinic)
- Detailed table of migrated endpoints including:
  - Endpoint name
  - Migration status
  - Migration date
  - Module/category
  - Performance comparison

### Performance Monitoring
- Real-time performance charts comparing Prisma vs Sequelize
- Metrics tracked include:
  - Execution time (average, peak)
  - Error rate
  - Number of operations
  - Success rate

### Data Export
- Export functionality for migration statistics
- Supported formats:
  - CSV (for spreadsheet analysis)
  - JSON (for programmatic use)
- Data can be filtered by module, date range, and status

## Technical Implementation

### Frontend
- React components with Next.js framework
- Charts using Chart.js
- Data tables with sorting/filtering
- Red-orange color scheme consistent with other modules

### API Endpoints
- `/api/admin/sequelize-status`: Get current Sequelize usage status
- `/api/admin/toggle-sequelize`: Toggle between Prisma and Sequelize
- `/api/admin/performance-stats`: Get performance comparison statistics
- `/api/admin/performance-logs`: Get detailed performance logs and recent requests
- `/api/admin/reset-performance-stats`: Reset all performance statistics

### Services
- `performanceTrackerService.ts`: Handles tracking, storage, and retrieval of performance data
  - Uses local JSON file storage in `/data/performance/`
  - Includes error handling and logging
  - Provides fallback mock data when needed

### Configuration
- Feature flags stored in `config/features.ts`
- Uses the `CONFIG_KEYS.USE_SEQUELIZE` flag to determine active ORM

## Security
- All API endpoints require authentication
- Only users with the `ADMIN` role can access dashboard functionality
- Server-side session validation using `getServerSession`

## Development Guidelines

### Adding New Migrations
When a new endpoint is migrated from Prisma to Sequelize:

1. Update the migration progress data in the dashboard
2. Use the `logPerformance` function to track performance metrics
3. Ensure proper error handling and fallback mechanisms

### Performance Benchmarking
To benchmark a new endpoint:

```typescript
import { logPerformance } from '../services/api/performanceTrackerService';

// Measure Prisma performance
const prismaStart = performance.now();
try {
  const result = await prismaClient.entity.findMany();
  await logPerformance({
    orm: 'prisma',
    operation: 'findMany',
    executionTime: performance.now() - prismaStart,
    success: true
  });
} catch (error) {
  await logPerformance({
    orm: 'prisma',
    operation: 'findMany',
    executionTime: performance.now() - prismaStart,
    success: false
  });
}

// Measure Sequelize performance
const sequelizeStart = performance.now();
try {
  const result = await Entity.findAll();
  await logPerformance({
    orm: 'sequelize',
    operation: 'findAll',
    executionTime: performance.now() - sequelizeStart,
    success: true
  });
} catch (error) {
  await logPerformance({
    orm: 'sequelize',
    operation: 'findAll',
    executionTime: performance.now() - sequelizeStart,
    success: false
  });
}
```

## Troubleshooting
- If performance data isn't being recorded, check that the `/data/performance/` directory exists and is writable
- The service provides fallback data if files are missing or corrupt
- Restart the application after switching ORMs to ensure all endpoints use the selected ORM
