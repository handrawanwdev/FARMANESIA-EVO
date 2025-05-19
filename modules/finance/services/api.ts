import axios, { AxiosError, AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import { ApiError } from '../types';

// Create axios instance with base config
const api: AxiosInstance = axios.create({
  baseURL: '/api/finance',
  timeout: 30000, // 30 seconds
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for adding auth token
api.interceptors.request.use(
  (config) => {
    // Add auth token if exists
    const token = localStorage.getItem('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response: AxiosResponse) => response.data,
  (error: AxiosError<{ error?: ApiError }>) => {
    // Handle network errors
    if (!error.response) {
      return Promise.reject({
        message: 'Network error. Please check your internet connection.',
        code: 'NETWORK_ERROR',
      } as ApiError);
    }

    // Handle API errors
    const { status, data } = error.response;
    const apiError: ApiError = {
      message: data?.error?.message || 'An unexpected error occurred',
      code: data?.error?.code || 'UNKNOWN_ERROR',
      statusCode: status,
      details: data?.error?.details,
    };

    return Promise.reject(apiError);
  }
);

// Generic HTTP methods with TypeScript support
const http = {
  get: <T = any, R = AxiosResponse<T>>(url: string, config?: AxiosRequestConfig): Promise<T> => 
    api.get<T, R>(url, config) as Promise<T>,
  
  post: <T = any, R = AxiosResponse<T>>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> => 
    api.post<T, R>(url, data, config) as Promise<T>,
  
  put: <T = any, R = AxiosResponse<T>>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> => 
    api.put<T, R>(url, data, config) as Promise<T>,
  
  delete: <T = any, R = AxiosResponse<T>>(url: string, config?: AxiosRequestConfig): Promise<T> => 
    api.delete<T, R>(url, config) as Promise<T>,
  
  patch: <T = any, R = AxiosResponse<T>>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> => 
    api.patch<T, R>(url, data, config) as Promise<T>,
};

export default http;
