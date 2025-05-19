# Feature Flags

This document outlines the feature flag system used to enable/disable optional features in the application.

## Core Features (Always Enabled)

These features are considered essential and cannot be disabled:

- **POS (Point of Sale)**: Sales and transaction processing
- **Inventory**: Product and stock management
- **Schedule**: Appointment and shift scheduling
- **Customers**: Customer relationship management
- **Purchasing**: Purchase order and supplier management

## Optional Features

Optional features can be enabled/disabled via the feature flag system.

### Clinic Management

**Path**: `@/features/clinic`

A comprehensive clinic management system including:
- Patient records
- Billing and invoicing
- Appointment scheduling
- Medical records

**Configuration**:
```typescript
// config/features.ts
export const features = {
  clinic: {
    enabled: true, // Set to false to disable
    name: 'Clinic Management',
    description: 'Comprehensive clinic management system',
  }
};
```

### Pharmacy Installation

**Path**: `@/features/pharmacy`

Advanced pharmacy installation features including:
- Prescription management
- Drug interaction checking
- Pharmacy inventory

**Configuration**:
```typescript
// config/features.ts
export const features = {
  pharmacy: {
    enabled: false, // Set to true to enable
    name: 'Pharmacy Installation',
    description: 'Advanced pharmacy installation features',
  }
};
```

## Using Feature Flags

### In API Routes

Use the `withClinic` or `withPharmacy` middleware to protect routes:

```typescript
import { withClinic } from '@/middleware/feature-flags';

async function handler(req, res) {
  // Your route handler
}

export default withClinic(handler);
```

### In Components/Pages

Use the `isFeatureEnabled` function to conditionally render components:

```typescript
import { isFeatureEnabled } from '@/config/features';

function MyComponent() {
  if (isFeatureEnabled('clinic')) {
    return <ClinicDashboard />;
  }
  return <StandardDashboard />;
}
```

## Adding New Features

1. Add a new entry in `config/features.ts`
2. Create your feature code in `server/features/your-feature-name`
3. Use the feature flag system to control access
4. Document your feature in this file

## Best Practices

- Always check feature flags before rendering components or enabling features
- Keep feature-specific code in the features directory
- Update documentation when adding new features
- Test both enabled and disabled states of your features
