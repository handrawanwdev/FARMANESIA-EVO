# API Authentication Patterns

## Overview

This document outlines the standard authentication patterns used across the FARMANESIA-EVO API endpoints. Following these patterns ensures consistent security implementation and user experience across all modules.

## Authentication Mechanisms

### 1. Server-Side Authentication with NextAuth

Most API endpoints use the NextAuth server-side session validation pattern:

```typescript
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/pages/api/auth/[...nextauth]';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // Verify authentication
  const session = await getServerSession(req, res, authOptions);
  
  if (!session) {
    return res.status(401).json({ 
      success: false,
      error: 'Unauthorized' 
    });
  }
  
  // Extract tenant ID from session (for multi-tenant endpoints)
  const tenantId = (session?.user as any)?.tenantId;
  
  // Continue with authenticated request handling...
}
```

### 2. Role-Based Access Control

For endpoints requiring specific permissions:

```typescript
// After authentication check
if (!['ADMIN', 'MANAGER', 'FINANCE'].includes((session.user as any).role)) {
  return res.status(403).json({
    success: false,
    error: 'Forbidden: You do not have permission to access this resource'
  });
}
```

### 3. Client-Side Authentication with ApiService

Client-side requests use the ApiService which includes:

- Token management
- Token validation and refresh
- Authentication error handling with diagnostics
- Automatic redirection to login page on auth failures

## Environment-Specific Authentication

### Development Environment

In development, some endpoints allow skipping authentication to facilitate testing:

```typescript
// Skip authentication only in development
if (!session && process.env.NODE_ENV === 'production') {
  logger.warn('Unauthorized access attempt to API');
  return res.status(401).json({ message: 'Unauthorized' });
}
```

This pattern should be used judiciously and clearly documented.

### Production Environment

In production, authentication should always be enforced for protected endpoints.

## Token Diagnostics

The ApiService includes token diagnostics to help debug authentication issues:

1. Token expiration tracking
2. Token state checking (valid, expired, invalid, none)
3. Detailed logging during authentication errors

## Best Practices

1. **Always authenticate at the beginning** of the request handler
2. **Log authentication failures** with appropriate context for security monitoring
3. **Include timeout protection** for authentication operations
4. **Use appropriate HTTP status codes**:
   - 401 for unauthenticated requests
   - 403 for authenticated but unauthorized requests
5. **Ensure consistent response formats** for authentication errors across all endpoints

## Implementation Patterns by Module

### Clinic Module

Authentication using NextAuth with development-mode bypass for local testing. Example:

```typescript
const session = await getServerSession(req, res, authOptions);
if (!session && process.env.NODE_ENV === 'production') {
  logger.warn('Unauthorized access attempt to clinic API');
  return res.status(401).json({ message: 'Unauthorized' });
}
```

### Inventory Module

Strict authentication with no bypass and tenant-specific data access:

```typescript
const session = await getServerSession(req, res, authOptions);
if (!session) {
  return res.status(401).json({ message: 'Unauthorized' });
}
const tenantId = (session?.user as any)?.tenantId || 'default';
```

### Finance Module

Authentication with role-based access control for sensitive operations:

```typescript
const session = await getServerSession(req, res, authOptions);
if (!session) {
  return res.status(401).json({ success: false, error: 'Unauthorized' });
}
// Role-based checks for specific operations
if (req.method === 'POST' && !['ADMIN', 'MANAGER', 'FINANCE'].includes((session.user as any).role)) {
  return res.status(403).json({ success: false, error: 'Forbidden: Insufficient permissions' });
}
```

## Migration and Standardization Roadmap

1. Move authentication logic to middleware where possible
2. Standardize error responses across all endpoints
3. Implement consistent token refresh behavior for all client-side operations
4. Add comprehensive audit logging for authentication events
