# Authentication API

## Overview

The Authentication API handles user authentication, session management, and permission verification in the FARMANESIA-EVO system.

**API Base Path**: `/api/auth`

## Authentication Flow

```mermaid
sequenceDiagram
    participant Client
    participant AuthAPI as Auth API
    participant JWT as JWT Service
    participant DB as User Database
    
    Client->>AuthAPI: POST /api/auth/login
    AuthAPI->>DB: Verify credentials
    DB-->>AuthAPI: User found + roles
    AuthAPI->>JWT: Generate tokens
    JWT-->>AuthAPI: Access + refresh tokens
    AuthAPI-->>Client: Return tokens
    
    Note over Client,AuthAPI: For subsequent requests
    Client->>AuthAPI: Request with Authorization header
    AuthAPI->>JWT: Validate token
    JWT-->>AuthAPI: Token validity + user info
    AuthAPI-->>Client: Protected resource
```

## Related Documentation

- [Authentication Sequence Diagrams](../comprehensive/sequence-diagrams.md#authentication-flows)
- [Security Architecture](../comprehensive/architecture-documentation.md#security-architecture)
- [User Entity Relationships](../comprehensive/entity-relationship-diagram.md#user-management)

## Endpoints

### Login

Authenticates a user and returns JWT tokens.

**Endpoint**: `POST /api/auth/login`

**Security**: Public

#### Request Body

```json
{
  "email": "pharmacist@example.com",
  "password": "securepassword",
  "tenantId": "pharmacy-123"
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `email` | string | Yes | User email address |
| `password` | string | Yes | User password |
| `tenantId` | string | Yes | ID of the pharmacy/tenant |

#### Response

```json
{
  "success": true,
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "user-123",
      "email": "pharmacist@example.com",
      "name": "John Doe",
      "role": "PHARMACIST",
      "permissions": ["inventory.read", "inventory.write", "pos.read"]
    }
  },
  "meta": {
    "timestamp": "2025-08-18T08:30:45Z",
    "tokenExpiry": "2025-08-18T09:30:45Z"
  },
  "errors": null
}
```

#### Error Responses

**Invalid Credentials (401)**

```json
{
  "success": false,
  "data": null,
  "meta": {
    "timestamp": "2025-08-18T08:30:45Z"
  },
  "errors": [
    {
      "code": "AUTHENTICATION_ERROR",
      "message": "Invalid email or password"
    }
  ]
}
```

**Account Locked (403)**

```json
{
  "success": false,
  "data": null,
  "meta": {
    "timestamp": "2025-08-18T08:30:45Z"
  },
  "errors": [
    {
      "code": "ACCOUNT_LOCKED",
      "message": "Account has been locked due to multiple failed login attempts"
    }
  ]
}
```

### Refresh Token

Generates new access token using refresh token.

**Endpoint**: `POST /api/auth/refresh-token`

**Security**: Public

#### Request Body

```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `refreshToken` | string | Yes | Valid refresh token previously issued |

#### Response

```json
{
  "success": true,
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  },
  "meta": {
    "timestamp": "2025-08-18T08:45:45Z",
    "tokenExpiry": "2025-08-18T09:45:45Z"
  },
  "errors": null
}
```

#### Error Responses

**Invalid Token (401)**

```json
{
  "success": false,
  "data": null,
  "meta": {
    "timestamp": "2025-08-18T08:45:45Z"
  },
  "errors": [
    {
      "code": "INVALID_TOKEN",
      "message": "Refresh token is invalid or expired"
    }
  ]
}
```

### Logout

Invalidates the user's current session.

**Endpoint**: `POST /api/auth/logout`

**Security**: JWT Authentication

#### Request Headers

```
Authorization: Bearer {accessToken}
```

#### Response

```json
{
  "success": true,
  "data": {
    "message": "Successfully logged out"
  },
  "meta": {
    "timestamp": "2025-08-18T09:00:45Z"
  },
  "errors": null
}
```

### Get Current User

Retrieves the currently authenticated user's information.

**Endpoint**: `GET /api/auth/user`

**Security**: JWT Authentication

#### Request Headers

```
Authorization: Bearer {accessToken}
```

#### Response

```json
{
  "success": true,
  "data": {
    "user": {
      "id": "user-123",
      "email": "pharmacist@example.com",
      "name": "John Doe",
      "role": "PHARMACIST",
      "tenantId": "pharmacy-123",
      "permissions": ["inventory.read", "inventory.write", "pos.read"],
      "lastLogin": "2025-08-18T08:30:45Z",
      "settings": {
        "theme": "light",
        "language": "en",
        "timezone": "Asia/Jakarta"
      }
    }
  },
  "meta": {
    "timestamp": "2025-08-18T09:15:45Z"
  },
  "errors": null
}
```

### Check Permission

Verifies if the current user has a specific permission.

**Endpoint**: `GET /api/auth/check-permission`

**Security**: JWT Authentication

#### Query Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `permission` | string | Yes | The permission to check |

#### Request Example

```
GET /api/auth/check-permission?permission=inventory.write
```

#### Response

```json
{
  "success": true,
  "data": {
    "hasPermission": true
  },
  "meta": {
    "timestamp": "2025-08-18T09:30:45Z"
  },
  "errors": null
}
```

### Update Password

Updates the current user's password.

**Endpoint**: `PUT /api/auth/password`

**Security**: JWT Authentication

#### Request Body

```json
{
  "currentPassword": "currentSecurePassword",
  "newPassword": "newSecurePassword",
  "confirmPassword": "newSecurePassword"
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `currentPassword` | string | Yes | Current user password |
| `newPassword` | string | Yes | New password (must meet complexity requirements) |
| `confirmPassword` | string | Yes | Confirmation of the new password |

#### Response

```json
{
  "success": true,
  "data": {
    "message": "Password updated successfully"
  },
  "meta": {
    "timestamp": "2025-08-18T10:00:45Z"
  },
  "errors": null
}
```

#### Error Responses

**Password Validation Error (400)**

```json
{
  "success": false,
  "data": null,
  "meta": {
    "timestamp": "2025-08-18T10:00:45Z"
  },
  "errors": [
    {
      "code": "VALIDATION_ERROR",
      "message": "Password validation failed",
      "details": "Password must be at least 8 characters with at least one uppercase letter, one number, and one special character"
    }
  ]
}
```

### Forgot Password

Initiates the password reset process.

**Endpoint**: `POST /api/auth/forgot-password`

**Security**: Public

#### Request Body

```json
{
  "email": "pharmacist@example.com",
  "tenantId": "pharmacy-123"
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `email` | string | Yes | User email address |
| `tenantId` | string | Yes | ID of the pharmacy/tenant |

#### Response

```json
{
  "success": true,
  "data": {
    "message": "If an account exists with this email, a password reset link has been sent"
  },
  "meta": {
    "timestamp": "2025-08-18T10:15:45Z"
  },
  "errors": null
}
```

### Reset Password

Resets the user's password using a valid reset token.

**Endpoint**: `POST /api/auth/reset-password`

**Security**: Public

#### Request Body

```json
{
  "resetToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "newPassword": "newSecurePassword",
  "confirmPassword": "newSecurePassword"
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `resetToken` | string | Yes | Valid reset token received via email |
| `newPassword` | string | Yes | New password (must meet complexity requirements) |
| `confirmPassword` | string | Yes | Confirmation of the new password |

#### Response

```json
{
  "success": true,
  "data": {
    "message": "Password has been successfully reset"
  },
  "meta": {
    "timestamp": "2025-08-18T10:30:45Z"
  },
  "errors": null
}
```

### Get Permissions

Retrieves the list of all available permissions.

**Endpoint**: `GET /api/auth/permissions`

**Security**: JWT Authentication (Admin only)

#### Response

```json
{
  "success": true,
  "data": {
    "permissions": [
      {
        "name": "inventory.read",
        "description": "View inventory items"
      },
      {
        "name": "inventory.write",
        "description": "Create and update inventory items"
      },
      {
        "name": "inventory.delete",
        "description": "Delete inventory items"
      },
      {
        "name": "pos.read",
        "description": "Access POS system"
      },
      {
        "name": "pos.transaction",
        "description": "Process transactions in POS"
      }
    ]
  },
  "meta": {
    "timestamp": "2025-08-18T11:00:45Z"
  },
  "errors": null
}
```

## Error Codes

| Code | Description |
|------|-------------|
| `AUTHENTICATION_ERROR` | Invalid credentials |
| `INVALID_TOKEN` | JWT token is invalid or expired |
| `ACCOUNT_LOCKED` | User account has been locked |
| `AUTHORIZATION_ERROR` | User lacks required permissions |
| `VALIDATION_ERROR` | Request validation failed |
| `RATE_LIMIT_EXCEEDED` | Too many authentication attempts |

## Implementation Notes

### Authentication Process

1. The client sends credentials to `/api/auth/login`
2. Server validates credentials and generates JWT tokens
3. Client stores tokens securely (HTTP-only cookies or secure storage)
4. Client includes access token in `Authorization` header for subsequent requests
5. When access token expires, client uses refresh token to get a new one
6. For logout, both tokens are invalidated on the server

### Token Security

- Access tokens are valid for 1 hour
- Refresh tokens are valid for 7 days
- Tokens contain user ID, role, permissions, and tenant ID
- Tokens are signed with RS256 algorithm
- Token validation includes signature check and expiration check

### Password Requirements

- Minimum 8 characters
- At least one uppercase letter
- At least one number
- At least one special character
- Not similar to previous passwords
- Changed at least once every 90 days

### Rate Limiting

- Login: 5 attempts per account in 15 minutes
- Forgot password: 3 attempts per account in 60 minutes
- API-wide rate limiting also applies (see [API Overview](./README.md#rate-limiting))

## Swagger / OpenAPI Specification

```yaml
openapi: 3.0.0
info:
  title: FARMANESIA-EVO Authentication API
  description: API endpoints for user authentication and authorization
  version: 1.0.0
servers:
  - url: https://api.farmanesia.com/v1
    description: Production server
  - url: https://api-staging.farmanesia.com/v1
    description: Staging server
  - url: http://localhost:7071/api
    description: Development server

paths:
  /auth/login:
    post:
      summary: Authenticate user
      description: Authenticates a user and returns JWT tokens
      tags:
        - Authentication
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required:
                - email
                - password
                - tenantId
              properties:
                email:
                  type: string
                  format: email
                password:
                  type: string
                  format: password
                tenantId:
                  type: string
      responses:
        '200':
          description: Successful authentication
          content:
            application/json:
              schema:
                type: object
                properties:
                  success:
                    type: boolean
                    example: true
                  data:
                    type: object
                    properties:
                      accessToken:
                        type: string
                      refreshToken:
                        type: string
                      user:
                        type: object
                        properties:
                          id:
                            type: string
                          email:
                            type: string
                          name:
                            type: string
                          role:
                            type: string
                          permissions:
                            type: array
                            items:
                              type: string
                  meta:
                    type: object
                    properties:
                      timestamp:
                        type: string
                        format: date-time
                      tokenExpiry:
                        type: string
                        format: date-time
                  errors:
                    type: null
        '401':
          description: Authentication failed
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/ErrorResponse'

  /auth/refresh-token:
    post:
      summary: Refresh access token
      description: Generates new access token using refresh token
      tags:
        - Authentication
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required:
                - refreshToken
              properties:
                refreshToken:
                  type: string
      responses:
        '200':
          description: Token refreshed successfully
          content:
            application/json:
              schema:
                type: object
                properties:
                  success:
                    type: boolean
                    example: true
                  data:
                    type: object
                    properties:
                      accessToken:
                        type: string
                      refreshToken:
                        type: string
                  meta:
                    type: object
                    properties:
                      timestamp:
                        type: string
                        format: date-time
                      tokenExpiry:
                        type: string
                        format: date-time
                  errors:
                    type: null
        '401':
          description: Invalid refresh token
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/ErrorResponse'

components:
  schemas:
    ErrorResponse:
      type: object
      properties:
        success:
          type: boolean
          example: false
        data:
          type: null
        meta:
          type: object
          properties:
            timestamp:
              type: string
              format: date-time
        errors:
          type: array
          items:
            type: object
            properties:
              code:
                type: string
              message:
                type: string
              field:
                type: string
              details:
                type: string

  securitySchemes:
    BearerAuth:
      type: http
      scheme: bearer
      bearerFormat: JWT
```
