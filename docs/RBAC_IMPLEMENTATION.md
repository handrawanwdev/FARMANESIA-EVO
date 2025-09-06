# Role-Based Access Control (RBAC) Implementation

## Overview
FARMANESIA-EVO implements comprehensive Role-Based Access Control (RBAC) to ensure secure access to different modules and functionalities based on user roles and permissions.

## Permission System Architecture

### Core Components

#### 1. Role Permissions Hook (`/hooks/useRolePermissions.ts`)
Central permission mapping system that defines what each role can access:

```typescript
const rolePermissions = {
  SUPER_ADMIN: ['*'], // All permissions
  ADMIN: ['*'], // All permissions
  PARTNER: [
    'pos.view', 'pos.edit', 'pos.manage',
    'inventory.view', 'inventory.edit', 'inventory.manage',
    'finance.view', 'finance.edit', 'finance.manage',
    'approvals.view', 'approvals.approve', 'approvals.manage'
  ],
  MANAGER: [
    'pos.view', 'pos.edit',
    'inventory.view', 'inventory.edit',
    'finance.view', 'finance.edit',
    'approvals.view', 'approvals.approve'
  ],
  PHARMACIST: [
    'pos.view', 'pos.edit',
    'inventory.view', 'inventory.edit',
    'approvals.view'
  ],
  CASHIER: [
    'pos.view', 'pos.edit'
  ]
};
```

#### 2. Permission Gate Component (`/components/auth/PermissionGate.tsx`)
Wraps UI elements to show/hide based on permissions:

```typescript
<PermissionGate permissions={['pos.edit']}>
  <Button>Edit POS Settings</Button>
</PermissionGate>
```

### Protected Pages and Features

#### 1. POS Kasir Page (`/pages/pos/kasir.tsx`)
- **Required Permissions**: `pos.view` or `pos.edit`
- **Additional Requirements**: Active shift must be opened
- **Protection Features**:
  - Page-level access control with redirect
  - Shift validation before transactions
  - Access denied popup for unauthorized users
  - Shift opening dialog with validation

#### 2. Approvals Navigation
- **Required Permissions**: `approvals.view`, `approvals.approve`, or `approvals.manage`
- **Protection Features**:
  - Navigation icon click validation
  - Role-specific popup messages
  - Current role display in access denied dialog

## Shift Management System

### Overview
POS operations require an active shift to be opened before performing transactions.

### Implementation
```typescript
// Shift state management
const [shiftStatus, setShiftStatus] = useState({
  isOpen: false,
  shiftId: null,
  openedAt: null,
  openedBy: null
});

// Shift validation
const validateShift = () => {
  const savedShift = localStorage.getItem('currentShift');
  if (!savedShift) {
    setShowShiftDialog(true);
    return false;
  }
  return true;
};
```

### Shift Flow
1. User accesses POS kasir page
2. System checks for active shift in localStorage
3. If no shift exists, shows shift opening dialog
4. User must open shift before performing transactions
5. All POS actions validate active shift

## Access Control Flow

### Authentication Flow
```
User Login → Role Assignment → Permission Mapping → Page Access Control
```

### Permission Check Flow
```
Page/Action Request → Check User Role → Map to Permissions → Allow/Deny Access
```

### Error Handling
- **Unauthorized Access**: Shows popup dialog with role information
- **Missing Permissions**: Displays required permissions list
- **Shift Required**: Shows shift opening dialog

## UI Components

### Access Denied Dialog
```typescript
<Dialog open={showAccessDenied} onOpenChange={setShowAccessDenied}>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Akses Ditolak</DialogTitle>
      <DialogDescription>
        Anda tidak memiliki izin untuk mengakses halaman ini.
        Role Anda: {userRole}
        Izin yang dibutuhkan: {requiredPermissions.join(', ')}
      </DialogDescription>
    </DialogHeader>
  </DialogContent>
</Dialog>
```

### Shift Opening Dialog
```typescript
<Dialog open={showShiftDialog} onOpenChange={setShowShiftDialog}>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Buka Shift</DialogTitle>
      <DialogDescription>
        Anda harus membuka shift terlebih dahulu sebelum melakukan transaksi POS.
      </DialogDescription>
    </DialogHeader>
  </DialogContent>
</Dialog>
```

## Security Features

### 1. Multi-Layer Protection
- **Page Level**: Route protection with middleware
- **Component Level**: Permission gates for UI elements
- **Action Level**: API endpoint validation
- **Data Level**: Tenant-based data segregation

### 2. Session Management
- NextAuth.js integration
- JWT token validation
- Role-based session data
- Automatic session refresh

### 3. Error Prevention
- Graceful fallback for unauthorized access
- Clear error messages with role context
- No silent failures or broken UI states

## Implementation Guidelines

### Adding New Protected Features
1. Define required permissions in `useRolePermissions`
2. Add permission checks to role mapping
3. Wrap UI components with `PermissionGate`
4. Add page-level protection if needed
5. Implement appropriate error dialogs

### Best Practices
- Always provide clear error messages
- Show user's current role in access denied dialogs
- Use consistent permission naming conventions
- Implement graceful fallbacks for missing permissions
- Test with different user roles

## Testing Scenarios

### Test Cases
1. **Super Admin**: Should access all features
2. **Manager**: Should access most features except sensitive admin functions
3. **Pharmacist**: Should access inventory and limited POS features
4. **Cashier**: Should only access POS features
5. **Unauthorized User**: Should see appropriate error messages

### Validation Points
- Page access with different roles
- Feature visibility based on permissions
- Shift requirement enforcement
- Error message accuracy
- Navigation restrictions

## Future Enhancements

### Planned Features
1. **Dynamic Permissions**: Runtime permission updates
2. **Audit Logging**: Track all permission checks and access attempts
3. **Permission Groups**: Organize permissions into logical groups
4. **Time-based Access**: Temporary permission grants
5. **IP-based Restrictions**: Location-based access control

### Maintenance
- Regular permission audit
- Role mapping updates
- Security vulnerability assessments
- Performance optimization for permission checks
