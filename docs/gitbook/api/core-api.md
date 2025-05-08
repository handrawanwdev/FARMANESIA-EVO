# API Core FARMANESIA-EVO

## 1. Pengenalan

API Core FARMANESIA-EVO menyediakan endpoint untuk autentikasi, manajemen pengguna, dan manajemen partner. Semua API menggunakan format JSON untuk request dan response dengan standar RESTful.

## 2. Base URL

```
http://localhost:7072/api
```

Pada environment production:

```
https://farmanesia-evo.com/api
```

## 3. Autentikasi

Autentikasi menggunakan NextAuth.js dengan JWT. Sebagian besar endpoint memerlukan token JWT yang valid di header.

### 3.1. Login

**Endpoint**: `POST /auth/login`

**Deskripsi**: Melakukan autentikasi pengguna dan mengembalikan token JWT.

**Request Body**:

```json
{
  "email": "example@farmanesia.com",
  "password": "your_secure_password"
}
```

**Response Success (200)**:

```json
{
  "success": true,
  "user": {
    "id": "5f9d7a3b-8c14-42b5-9de3-832a35c5b814",
    "name": "John Doe",
    "email": "example@farmanesia.com",
    "role": "ADMIN"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "expiresAt": "2025-05-09T15:00:00.000Z"
}
```

**Response Error (401)**:

```json
{
  "success": false,
  "error": "Invalid credentials"
}
```

### 3.2. Logout

**Endpoint**: `POST /auth/logout`

**Deskripsi**: Melakukan logout dan menginvalidasi token JWT.

**Headers**:
- `Authorization: Bearer {token}`

**Response Success (200)**:

```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

### 3.3. Me

**Endpoint**: `GET /auth/me`

**Deskripsi**: Mendapatkan informasi pengguna yang sedang login.

**Headers**:
- `Authorization: Bearer {token}`

**Response Success (200)**:

```json
{
  "id": "5f9d7a3b-8c14-42b5-9de3-832a35c5b814",
  "name": "John Doe",
  "email": "example@farmanesia.com",
  "role": "ADMIN",
  "partnerId": null,
  "createdAt": "2025-01-01T00:00:00.000Z"
}
```

**Response Error (401)**:

```json
{
  "error": "Not authenticated"
}
```

## 4. User Management

### 4.1. Get All Users

**Endpoint**: `GET /users`

**Deskripsi**: Mendapatkan daftar semua pengguna. Memerlukan role ADMIN.

**Headers**:
- `Authorization: Bearer {token}`

**Query Parameters**:
- `page`: Nomor halaman (default: 1)
- `limit`: Jumlah item per halaman (default: 10)
- `role`: Filter berdasarkan role
- `search`: Kata kunci pencarian

**Response Success (200)**:

```json
{
  "users": [
    {
      "id": "5f9d7a3b-8c14-42b5-9de3-832a35c5b814",
      "name": "John Doe",
      "email": "john@farmanesia.com",
      "role": "ADMIN",
      "createdAt": "2025-01-01T00:00:00.000Z"
    },
    {
      "id": "6e0a8b4c-9d25-53c6-0ef4-943b46d6c925",
      "name": "Jane Smith",
      "email": "jane@farmanesia.com",
      "role": "MANAGER",
      "createdAt": "2025-01-02T00:00:00.000Z"
    }
  ],
  "pagination": {
    "currentPage": 1,
    "totalPages": 5,
    "totalItems": 48,
    "itemsPerPage": 10
  }
}
```

### 4.2. Get User

**Endpoint**: `GET /users/{id}`

**Deskripsi**: Mendapatkan informasi pengguna berdasarkan ID. Memerlukan role ADMIN atau user harus mengakses datanya sendiri.

**Headers**:
- `Authorization: Bearer {token}`

**Response Success (200)**:

```json
{
  "id": "5f9d7a3b-8c14-42b5-9de3-832a35c5b814",
  "name": "John Doe",
  "email": "john@farmanesia.com",
  "role": "ADMIN",
  "partnerId": null,
  "createdAt": "2025-01-01T00:00:00.000Z",
  "updatedAt": "2025-01-01T00:00:00.000Z"
}
```

**Response Error (404)**:

```json
{
  "error": "User not found"
}
```

### 4.3. Create User

**Endpoint**: `POST /users`

**Deskripsi**: Membuat pengguna baru. Memerlukan role ADMIN.

**Headers**:
- `Authorization: Bearer {token}`

**Request Body**:

```json
{
  "name": "New User",
  "email": "newuser@farmanesia.com",
  "password": "secure_password",
  "role": "PHARMACIST",
  "partnerId": "7e3f1d9c-4b2a-5c8e-9f7d-6e5d4c3b2a1f"
}
```

**Response Success (201)**:

```json
{
  "id": "7f1b9c2d-0e3a-41f5-8g6h-7i8j9k0l1m2n",
  "name": "New User",
  "email": "newuser@farmanesia.com",
  "role": "PHARMACIST",
  "partnerId": "7e3f1d9c-4b2a-5c8e-9f7d-6e5d4c3b2a1f",
  "createdAt": "2025-05-08T15:30:00.000Z"
}
```

**Response Error (400)**:

```json
{
  "error": "Validation error",
  "details": [
    {
      "field": "email",
      "message": "Email already in use"
    }
  ]
}
```

### 4.4. Update User

**Endpoint**: `PUT /users/{id}`

**Deskripsi**: Memperbarui informasi pengguna. Memerlukan role ADMIN atau user harus memperbarui datanya sendiri.

**Headers**:
- `Authorization: Bearer {token}`

**Request Body**:

```json
{
  "name": "Updated Name",
  "email": "updated@farmanesia.com",
  "role": "MANAGER"
}
```

**Response Success (200)**:

```json
{
  "id": "5f9d7a3b-8c14-42b5-9de3-832a35c5b814",
  "name": "Updated Name",
  "email": "updated@farmanesia.com",
  "role": "MANAGER",
  "updatedAt": "2025-05-08T15:35:00.000Z"
}
```

### 4.5. Delete User

**Endpoint**: `DELETE /users/{id}`

**Deskripsi**: Menghapus pengguna. Memerlukan role ADMIN.

**Headers**:
- `Authorization: Bearer {token}`

**Response Success (200)**:

```json
{
  "success": true,
  "message": "User deleted successfully"
}
```

### 4.6. Change Password

**Endpoint**: `POST /users/change-password`

**Deskripsi**: Mengubah password pengguna.

**Headers**:
- `Authorization: Bearer {token}`

**Request Body**:

```json
{
  "currentPassword": "old_password",
  "newPassword": "new_secure_password",
  "confirmPassword": "new_secure_password"
}
```

**Response Success (200)**:

```json
{
  "success": true,
  "message": "Password changed successfully"
}
```

**Response Error (400)**:

```json
{
  "error": "Passwords do not match"
}
```

## 5. Partner Management

### 5.1. Get All Partners

**Endpoint**: `GET /partners`

**Deskripsi**: Mendapatkan daftar semua partner apotek.

**Headers**:
- `Authorization: Bearer {token}`

**Query Parameters**:
- `page`: Nomor halaman (default: 1)
- `limit`: Jumlah item per halaman (default: 10)
- `status`: Filter berdasarkan status (ACTIVE, SUSPENDED, INACTIVE)
- `search`: Kata kunci pencarian

**Response Success (200)**:

```json
{
  "partners": [
    {
      "id": "7e3f1d9c-4b2a-5c8e-9f7d-6e5d4c3b2a1f",
      "name": "Apotek Cepat Sehat",
      "email": "info@cepatsehat.com",
      "phone": "081234567890",
      "status": "ACTIVE",
      "locations": [
        {
          "id": "8a2b3c4d-5e6f-7g8h-9i0j-1k2l3m4n5o6p",
          "address": "Jl. Pahlawan No. 123",
          "city": "Jakarta Selatan",
          "postalCode": "12345",
          "isMain": true
        }
      ],
      "subscription": {
        "packageName": "Professional",
        "status": "ACTIVE",
        "endDate": "2025-06-08"
      },
      "createdAt": "2025-01-01T00:00:00.000Z"
    },
    // Other partners...
  ],
  "pagination": {
    "currentPage": 1,
    "totalPages": 5,
    "totalItems": 42,
    "itemsPerPage": 10
  }
}
```

### 5.2. Get Partner

**Endpoint**: `GET /partners/{id}`

**Deskripsi**: Mendapatkan informasi partner berdasarkan ID.

**Headers**:
- `Authorization: Bearer {token}`

**Response Success (200)**:

```json
{
  "id": "7e3f1d9c-4b2a-5c8e-9f7d-6e5d4c3b2a1f",
  "name": "Apotek Cepat Sehat",
  "email": "info@cepatsehat.com",
  "phone": "081234567890",
  "status": "ACTIVE",
  "locations": [
    {
      "id": "8a2b3c4d-5e6f-7g8h-9i0j-1k2l3m4n5o6p",
      "address": "Jl. Pahlawan No. 123",
      "city": "Jakarta Selatan",
      "postalCode": "12345",
      "isMain": true
    }
  ],
  "subscription": {
    "id": "9c0b1a2d-3e4f-5g6h-7i8j-9k0l1m2n3o4p",
    "packageId": "1a2b3c4d-5e6f-7g8h-9i0j-1k2l3m4n5o6p",
    "packageName": "Professional",
    "startDate": "2025-05-08",
    "endDate": "2025-06-08",
    "status": "ACTIVE"
  },
  "creditRating": {
    "score": 85,
    "lastUpdated": "2025-05-01"
  },
  "users": [
    {
      "id": "2e3f4g5h-6i7j-8k9l-0m1n-2o3p4q5r6s7t",
      "name": "Partner Admin",
      "email": "admin@cepatsehat.com",
      "role": "PARTNER_ADMIN"
    }
  ],
  "createdAt": "2025-01-01T00:00:00.000Z",
  "updatedAt": "2025-05-01T10:15:30.000Z"
}
```

### 5.3. Create Partner

**Endpoint**: `POST /partners`

**Deskripsi**: Membuat partner baru. Memerlukan role ADMIN.

**Headers**:
- `Authorization: Bearer {token}`

**Request Body**:

```json
{
  "name": "Apotek Baru",
  "email": "info@apotekbaru.com",
  "phone": "085678901234",
  "locations": [
    {
      "address": "Jl. Merdeka No. 456",
      "city": "Jakarta Pusat",
      "postalCode": "54321",
      "isMain": true
    }
  ],
  "admin": {
    "name": "Admin Apotek",
    "email": "admin@apotekbaru.com",
    "password": "secure_password"
  }
}
```

**Response Success (201)**:

```json
{
  "id": "1a2b3c4d-5e6f-7g8h-9i0j-1k2l3m4n5o6p",
  "name": "Apotek Baru",
  "email": "info@apotekbaru.com",
  "phone": "085678901234",
  "status": "ACTIVE",
  "locations": [
    {
      "id": "2c3d4e5f-6g7h-8i9j-0k1l-2m3n4o5p6q7r",
      "address": "Jl. Merdeka No. 456",
      "city": "Jakarta Pusat",
      "postalCode": "54321",
      "isMain": true
    }
  ],
  "admin": {
    "id": "3d4e5f6g-7h8i-9j0k-1l2m-3n4o5p6q7r8s",
    "name": "Admin Apotek",
    "email": "admin@apotekbaru.com",
    "role": "PARTNER_ADMIN"
  },
  "createdAt": "2025-05-08T15:40:00.000Z"
}
```

### 5.4. Update Partner

**Endpoint**: `PUT /partners/{id}`

**Deskripsi**: Memperbarui informasi partner. Memerlukan role ADMIN atau PARTNER_ADMIN untuk partner tersebut.

**Headers**:
- `Authorization: Bearer {token}`

**Request Body**:

```json
{
  "name": "Apotek Baru Updated",
  "email": "updated@apotekbaru.com",
  "phone": "085678901235",
  "status": "ACTIVE"
}
```

**Response Success (200)**:

```json
{
  "id": "1a2b3c4d-5e6f-7g8h-9i0j-1k2l3m4n5o6p",
  "name": "Apotek Baru Updated",
  "email": "updated@apotekbaru.com",
  "phone": "085678901235",
  "status": "ACTIVE",
  "updatedAt": "2025-05-08T15:45:00.000Z"
}
```

### 5.5. Add Partner Location

**Endpoint**: `POST /partners/{id}/locations`

**Deskripsi**: Menambahkan lokasi baru untuk partner.

**Headers**:
- `Authorization: Bearer {token}`

**Request Body**:

```json
{
  "address": "Jl. Alternatif No. 789",
  "city": "Jakarta Utara",
  "postalCode": "67890",
  "isMain": false
}
```

**Response Success (201)**:

```json
{
  "id": "4e5f6g7h-8i9j-0k1l-2m3n-4o5p6q7r8s9t",
  "partnerId": "1a2b3c4d-5e6f-7g8h-9i0j-1k2l3m4n5o6p",
  "address": "Jl. Alternatif No. 789",
  "city": "Jakarta Utara",
  "postalCode": "67890",
  "isMain": false,
  "createdAt": "2025-05-08T15:50:00.000Z"
}
```

### 5.6. Update Partner Status

**Endpoint**: `PATCH /partners/{id}/status`

**Deskripsi**: Memperbarui status partner. Memerlukan role ADMIN.

**Headers**:
- `Authorization: Bearer {token}`

**Request Body**:

```json
{
  "status": "SUSPENDED",
  "reason": "Payment overdue for 30 days"
}
```

**Response Success (200)**:

```json
{
  "id": "1a2b3c4d-5e6f-7g8h-9i0j-1k2l3m4n5o6p",
  "status": "SUSPENDED",
  "updatedAt": "2025-05-08T15:55:00.000Z"
}
```

## 6. Error Handling

API menggunakan kode status HTTP standar dan struktur error yang konsisten:

- **400 Bad Request**: Request tidak valid
- **401 Unauthorized**: Authentication gagal
- **403 Forbidden**: Tidak memiliki izin
- **404 Not Found**: Resource tidak ditemukan
- **500 Internal Server Error**: Kesalahan server

Format error:

```json
{
  "error": "Error message",
  "details": []  // Optional additional error details
}
```

## 7. Rate Limiting

API menerapkan rate limiting untuk mencegah abuse:

- 100 requests per menit untuk endpoint authentication
- 300 requests per menit untuk endpoint lainnya

Response ketika rate limit terlampaui (429 Too Many Requests):

```json
{
  "error": "Rate limit exceeded",
  "retryAfter": 30  // Seconds until retry allowed
}
```

## 8. Implementasi Client

### 8.1. Contoh Login dengan React (SWR)

```jsx
import { useState } from 'react';
import { useRouter } from 'next/router';
import { mutate } from 'swr';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email, password })
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Login failed');
      }
      
      // Update session data
      mutate('/api/auth/me', data.user, false);
      
      // Redirect based on user role
      if (data.user.role === 'ADMIN') {
        router.push('/admins/dashboard');
      } else if (data.user.role === 'MANAGER') {
        router.push('/admin/dashboard');
      } else if (data.user.role === 'PHARMACIST') {
        router.push('/inventory');
      } else if (data.user.role === 'CASHIER') {
        router.push('/pos/kasir');
      } else if (data.user.role === 'PARTNER_ADMIN') {
        router.push('/partner-admin/dashboard');
      } else {
        router.push('/dashboard');
      }
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-md">
        <h2 className="text-2xl font-bold mb-6 text-center text-gray-800">Login to FARMANESIA-EVO</h2>
        
        {error && (
          <div className="bg-red-50 text-red-600 p-3 rounded-md mb-4">
            {error}
          </div>
        )}
        
        <form onSubmit={handleLogin}>
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-medium mb-2">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
              required
            />
          </div>
          
          <div className="mb-6">
            <label className="block text-gray-700 text-sm font-medium mb-2">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
              required
            />
          </div>
          
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2 px-4 bg-gradient-to-r from-red-600 to-orange-500 text-white font-medium rounded-md hover:from-red-700 hover:to-orange-600 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default LoginPage;
```

### 8.2. Contoh Fetch Partner Data dengan Autentikasi

```javascript
const fetchPartners = async (page = 1, limit = 10) => {
  // Get token from localStorage or context
  const token = localStorage.getItem('token');
  
  if (!token) {
    throw new Error('Not authenticated');
  }
  
  const response = await fetch(`/api/partners?page=${page}&limit=${limit}`, {
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });
  
  if (!response.ok) {
    if (response.status === 401) {
      // Handle expired token
      localStorage.removeItem('token');
      window.location.href = '/login';
      throw new Error('Session expired. Please login again.');
    }
    
    const error = await response.json();
    throw new Error(error.error || 'Failed to fetch partners');
  }
  
  return response.json();
};
```

### 8.3. Contoh Hooks untuk API

```javascript
// hooks/useAuth.js
import { useEffect } from 'react';
import { useRouter } from 'next/router';
import useSWR from 'swr';

export function useAuth({ redirectTo = '/login', redirectIfFound = false } = {}) {
  const router = useRouter();
  
  const { data: user, error, mutate } = useSWR('/api/auth/me', async (url) => {
    const response = await fetch(url);
    if (!response.ok) {
      if (response.status === 401) {
        throw new Error('Not authenticated');
      }
      throw new Error('An error occurred while fetching user data');
    }
    return response.json();
  });
  
  const loading = !user && !error;
  const loggedIn = !error && user;
  
  useEffect(() => {
    if (!redirectTo) return;
    
    if (
      // If redirectTo is set, redirect if the user was not found.
      (redirectTo && !redirectIfFound && !loading && !loggedIn) ||
      // If redirectIfFound is also set, redirect if the user was found
      (redirectIfFound && !loading && loggedIn)
    ) {
      router.push(redirectTo);
    }
  }, [redirectTo, redirectIfFound, router, loading, loggedIn]);
  
  return {
    user,
    loading,
    loggedIn,
    error,
    mutate
  };
}

// Usage example
const ProtectedPage = () => {
  const { user, loading } = useAuth();
  
  if (loading) return <div>Loading...</div>;
  
  return (
    <div>
      <h1>Welcome, {user.name}</h1>
      {/* Rest of protected page */}
    </div>
  );
};
```
