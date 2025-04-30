import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'https://api.farmanesia.id/v1';

// Interface for login credentials
export interface LoginCredentials {
  username: string;
  password: string;
}

// Interface for login response
export interface LoginResponse {
  success: boolean;
  data?: {
    token: string;
    user: {
      id: string;
      username: string;
      name: string;
      role: string;
      branchId?: string;
      branchName?: string;
    };
  };
  message?: string;
  errors?: any;
}

// Interface for current user
export interface User {
  id: string;
  username: string;
  name: string;
  role: string;
  branchId?: string;
  branchName?: string;
}

/**
 * Service for authentication
 */
export class AuthService {
  /**
   * Log in a user
   * @param credentials Login credentials
   * @returns Login response
   */
  async login(credentials: LoginCredentials): Promise<LoginResponse> {
    try {
      // For development: simulated login
      if (process.env.NODE_ENV === 'development' && 
          (!API_BASE_URL.includes('localhost') && !API_BASE_URL.includes('127.0.0.1'))) {
        console.log('[DEV] Simulating login with mock token');
        
        // Create a mock JWT token (this is for development only and not secure)
        const mockToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiIxMjM0NTYiLCJ1c2VybmFtZSI6ImFkbWluIiwibmFtZSI6IkFkbWluIFVzZXIiLCJyb2xlIjoiYWRtaW4iLCJicmFuY2hJZCI6ImJyYW5jaC0wMDEiLCJicmFuY2hOYW1lIjoiS2FudG9yIFB1c2F0IiwiaWF0IjoxNjE5NDgzMjAwLCJleHAiOjk5OTk5OTk5OTl9.H1FPntvBXKvrJVnr1MkumI3FBUi1W35OOjcSQELVbyA';
        
        // Store token in localStorage for future requests
        if (typeof window !== 'undefined') {
          localStorage.setItem('token', mockToken);
          localStorage.setItem('user', JSON.stringify({
            id: '123456',
            username: 'admin',
            name: 'Admin User',
            role: 'admin',
            branchId: 'branch-001',
            branchName: 'Kantor Pusat'
          }));
        }
        
        return {
          success: true,
          data: {
            token: mockToken,
            user: {
              id: '123456',
              username: 'admin',
              name: 'Admin User',
              role: 'admin',
              branchId: 'branch-001',
              branchName: 'Kantor Pusat'
            }
          }
        };
      }
      
      // Real API call for login
      const response = await axios.post<LoginResponse>(`${API_BASE_URL}/auth/login`, credentials);
      
      // Store token and user data
      if (response.data.success && response.data.data) {
        if (typeof window !== 'undefined') {
          localStorage.setItem('token', response.data.data.token);
          localStorage.setItem('user', JSON.stringify(response.data.data.user));
        }
      }
      
      return response.data;
    } catch (error) {
      console.error('Login error:', error);
      
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Login failed'
      };
    }
  }
  
  /**
   * Log out a user
   */
  logout(): void {
    // Clear token and user data from localStorage
    if (typeof window !== 'undefined') {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
  }
  
  /**
   * Get current user
   * @returns Current user
   */
  getCurrentUser(): User | null {
    // Get user data from localStorage
    if (typeof window !== 'undefined') {
      const userData = localStorage.getItem('user');
      
      if (userData) {
        try {
          return JSON.parse(userData);
        } catch (error) {
          console.error('Error parsing user data:', error);
        }
      }
    }
    
    return null;
  }
  
  /**
   * Check if user is logged in
   * @returns True if user is logged in
   */
  isLoggedIn(): boolean {
    if (typeof window !== 'undefined') {
      return !!localStorage.getItem('token');
    }
    
    return false;
  }
  
  /**
   * Check if token is valid
   * @returns True if token is valid
   */
  async validateToken(): Promise<boolean> {
    try {
      if (typeof window !== 'undefined') {
        const token = localStorage.getItem('token');
        
        if (!token) {
          return false;
        }
        
        // For development: skip validation
        if (process.env.NODE_ENV === 'development' && 
            (!API_BASE_URL.includes('localhost') && !API_BASE_URL.includes('127.0.0.1'))) {
          console.log('[DEV] Skipping token validation in development');
          return true;
        }
        
        // Real API call to validate token
        const response = await axios.get(
          `${API_BASE_URL}/auth/validate`, 
          { headers: { Authorization: `Bearer ${token}` } }
        );
        
        return response.data.success === true;
      }
      
      return false;
    } catch (error) {
      console.error('Token validation error:', error);
      return false;
    }
  }
  
  /**
   * Get auth header
   * @returns Auth header
   */
  getAuthHeader(): { Authorization: string } | {} {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('token');
      
      if (token) {
        return { Authorization: `Bearer ${token}` };
      }
    }
    
    return {};
  }
}

// Singleton instance
export const authService = new AuthService();
