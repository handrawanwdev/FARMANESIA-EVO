/**
 * Comprehensive type definitions for testing
 * 
 * This file extends interfaces and provides necessary typings for all tests
 */

// Import necessary service interfaces
import { ApiService } from '../../types';
import { ClinicService } from '../../services/clinic-service';
import { CircuitBreakerRegistry } from '../../services/circuit-breaker';
import { AxiosRequestConfig } from 'axios';

// Import Jest extended matchers
import 'jest-extended';

declare global {
  namespace jest {
    // Extend Jest's Mock type to make it compatible with MockInstance
    interface MockInstance<T, Y extends any[], Z = unknown> {
      // Add the missing properties from Mock type
      apply: Function['apply'];
      call: Function['call'];
      bind: Function['bind'];
      prototype: any;
      length: number;
      name: string;
      mockImplementation(fn?: (...args: Y) => T): this;
      mockImplementationOnce(fn: (...args: Y) => T): this;
      mockReturnValue(value: T): this;
      mockReturnValueOnce(value: T): this;
      mockResolvedValue<U = T>(value: U | PromiseLike<U>): this;
      mockResolvedValueOnce<U = T>(value: U | PromiseLike<U>): this;
      mockRejectedValue(value: any): this;
      mockRejectedValueOnce(value: any): this;
      mockReset(): this;
      mockClear(): this;
      mockRestore(): this;
      mockName(name: string): this;
    }
    
    // Also ensure Mock has compatible types
    interface Mock<TReturn, TArgs extends any[] = any[], TMock extends {} = {}> {
      new (...args: TArgs): TReturn;
      (...args: TArgs): TReturn;
      mockImplementation(fn: (...args: TArgs) => TReturn): this;
      mockImplementationOnce(fn: (...args: TArgs) => TReturn): this;
      mockReturnValue(value: TReturn): this;
      mockReturnValueOnce(value: TReturn): this;
      mockResolvedValue(value: Awaited<TReturn>): this;
      mockResolvedValueOnce(value: Awaited<TReturn>): this;
      mockRejectedValue(value: any): this;
      mockRejectedValueOnce(value: any): this;
      mockReset(): this;
      mockClear(): this;
      mockRestore(): this;
      mockName(name: string): this;
    }

    // Extend Jest.Mock type
    interface Mock<T = any, Y extends any[] = any[]> {
      mockResolvedValueOnce(value: T): this;
      mockRejectedValueOnce(error: Error | string): this;
    }
  
    // Extend Jest matchers
    interface Matchers<R> {
      toHaveBeenCalledWith(...args: any[]): R;
      toHaveBeenCalled(): R;
      toBeTruthy(): R;
      toBeFalsy(): R;
      toHaveLength(length: number): R;
      toBe(expected: any): R;
      toEqual(expected: any): R;
      toBeNull(): R;
      toBeUndefined(): R;
      toBeGreaterThan(expected: number): R;
      toMatch(expected: string | RegExp): R;
      toHaveProperty(propertyName: string, value?: any): R;
      toContain(expected: any): R;
      toStrictEqual(expected: any): R;
    }
  }

  // Extend window with test types
  interface Window {
    __TEST_TYPES__?: any;
  }
}

// Extend ApiService to include additional test methods
export interface ExtendedApiService extends ApiService {
  patch<T>(endpoint: string, data?: any, config?: AxiosRequestConfig): Promise<T>;
  get: jest.Mock;
  post: jest.Mock;
  put: jest.Mock;
  patch: jest.Mock;
  delete: jest.Mock;
}

// Extended interface for ClinicService
export interface ExtendedClinicService extends ClinicService {
  updateAppointmentStatus(appointmentId: string, status: string, notes?: string): Promise<any>;
  getClinicStatistics(options: any): Promise<any>;
  getPatients: jest.Mock;
  getAppointments: jest.Mock;
  createAppointment: jest.Mock;
  updateAppointment: jest.Mock;
  deleteAppointment: jest.Mock;
}

// Extend CircuitBreakerRegistry for tests
interface ExtendedCircuitBreakerRegistry extends CircuitBreakerRegistry {
  getCircuitBreaker(name: string): any;
}

// Define appointment interface
export interface Appointment {
  id: string;
  patientId: string;
  doctorId: string;
  datetime: string;
  duration: number;
  status: string;
  reason: string;
  createdAt: string;
}

// Extend Appointment interface with additional test properties
interface ExtendedAppointment extends Appointment {
  date?: string;
  gender?: string;
  schedule?: any;
  slots?: Array<{
    id: string;
    time: string;
    duration: number;
    isAvailable: boolean;
    appointmentId?: string;
  }>;
  [key: string]: any;
}

// Add test filter interfaces
interface PatientFilters {
  page?: number;
  pageSize?: number;
  searchTerm?: string;
  sortField?: string;
  sortOrder?: 'asc' | 'desc';
}

// Define appointment filters with date property
interface AppointmentFilters {
  page?: number;
  pageSize?: number;
  patientId?: string;
  doctorId?: string;
  status?: 'scheduled' | 'confirmed' | 'cancelled' | 'completed' | 'no-show';
  date?: string;
  datetime?: string;
  startDate?: string;
  endDate?: string;
  sortField?: string;
  sortOrder?: 'asc' | 'desc';
}

// Make TypeScript treat this as a module
export {};
