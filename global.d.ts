/**
 * Global TypeScript declarations
 * This file contains global type extensions for Jest and other libraries
 */
import '@testing-library/jest-dom';

// This augments jest's expect with missing matcher types
type JestMatchers<R = void> = jest.Matchers<R>;

// Directly extend the global expect interface
declare global {
  namespace jest {
    // Add missing Jest matcher types
    interface Matchers<R, T = any> {
      toHaveBeenCalledWith(...args: any[]): R;
      toBeTruthy(): R;
      toBeFalsy(): R;
      toEqual(expected: any): R;
      toBe(expected: any): R;
      toHaveLength(expected: number): R;
      toHaveBeenCalled(): R;
      toBeDefined(): R;
      toBeUndefined(): R;
      toContain(expected: any): R;
      toThrow(expected?: any): R;
      toThrowError(expected?: any): R;
      toBeGreaterThan(expected: number): R;
      toBeLessThan(expected: number): R;
      toBeNull(): R;
      toBeCloseTo(expected: number, precision?: number): R;
      toMatch(expected: string | RegExp): R;
      toMatchObject(expected: object): R;
      toHaveProperty(path: string, value?: any): R;
      toBeInstanceOf(expected: any): R;
    }

    interface MockInstance<T, Y extends any[]> {
      mockReturnValue(val: T): this;
      mockReturnValueOnce(val: T): this;
      mockImplementation(fn: (...args: Y) => T): this;
      mockImplementationOnce(fn: (...args: Y) => T): this;
      mockReset(): this;
      mockClear(): this;
      mockRestore(): this;
      getMockName(): string;
      mock: { calls: Y[]; results: { type: string; value: T }[] };
    }

    interface SpyInstance<T extends (...args: any) => any> {
      mockReturnValue(val: ReturnType<T>): this;
      mockReturnValueOnce(val: ReturnType<T>): this;
      mockImplementation(fn: T): this;
      mockImplementationOnce(fn: T): this;
      mockReset(): this;
      mockClear(): this;
      mockRestore(): this;
      getMockName(): string;
      mock: { calls: Parameters<T>[]; results: { type: string; value: ReturnType<T> }[] };
    }
    
    type Mocked<T> = {
      [P in keyof T]: T[P] extends (...args: any[]) => any
        ? MockInstance<ReturnType<T[P]>, Parameters<T[P]>>
        : T[P];
    } & T;
    
    // Add missing spyOn overloads
    function spyOn<T>(object: T, method: keyof T): SpyInstance<T[keyof T] extends (...args: any[]) => any ? T[keyof T] : never>;
    function spyOn(object: any, method: string): SpyInstance<any>;
    function spyOn(object: any, method: keyof typeof globalThis): SpyInstance<any>;
    
    function fn<T extends (...args: any[]) => any>(implementation?: T): MockInstance<ReturnType<T>, Parameters<T>>;
  }
  
  // Add expect interface
  interface Expect {
    <T = any>(actual: T): jest.Matchers<void, T>;
    assertions(count: number): void;
    extend(matchers: object): void;
    anything(): any;
    any(constructor: any): any;
    stringContaining(str: string): any;
    stringMatching(str: string | RegExp): any;
    objectContaining(obj: object): any;
    arrayContaining(arr: any[]): any;
    not: Expect;
  }
  
  const expect: Expect;
}

// Extend service interfaces
declare namespace ServiceTypes {
  // Patient interface for clinic service tests
  interface Patient {
    id: string;
    name: string;
    dateOfBirth: string;
    phone: string;
    email: string;
    address: string;
    chronicConditions: string[];
    allergies: string[];
    medicalRecordNumber: string;
    createdAt: string;
    updatedAt: string;
    gender?: "male" | "female" | "other";
    contactNumber?: string;
  }
  
  // Appointment interface for clinic service tests
  interface Appointment {
    id: string;
    patientId: string;
    doctorId: string;
    status: "scheduled" | "confirmed" | "cancelled" | "completed" | "no-show";
    createdAt: string;
    date?: string;
    datetime?: string;
    updatedAt?: string;
    duration?: number;
    reason?: string;
    notes?: string;
  }
  
  // Circuit Breaker Registry
  interface CircuitBreakerRegistry {
    getCircuitBreaker(serviceId: string): {
      getState(): string;
      execute<T>(cb: () => Promise<T>): Promise<T>;
      reset(): void;
    };
  }
  
  // API Service
  interface ApiService {
    get(url: string, params?: any): Promise<any>;
    post(url: string, data?: any): Promise<any>;
    put(url: string, data?: any): Promise<any>;
    delete(url: string): Promise<any>;
    patch(url: string, data?: any): Promise<any>;
  }
}

// Global Performance API
declare global {
  interface Performance {
    now(): number;
    mark(name: string): void;
    measure(name: string, startMark?: string, endMark?: string): void;
    getEntries(): PerformanceEntry[];
    getEntriesByName(name: string, type?: string): PerformanceEntry[];
    getEntriesByType(type: string): PerformanceEntry[];
    clearMarks(name?: string): void;
    clearMeasures(name?: string): void;
    toJSON(): any;
    [key: string]: any; // Allow for any additional properties
  }
}

// This export makes TypeScript treat this file as a module
export {};
