/**
 * Type definitions for Jest
 * 
 * This file extends Jest's matcher types to resolve any TypeScript errors
 * with assertions in test files.
 */
/// <reference types="jest" />
/// <reference types="@testing-library/jest-dom" />

// Fix type issues with Jest matchers
interface Assertion {
  toBeTruthy(): void;
  toBeFalsy(): void;
  toHaveBeenCalled(): void;
  toHaveBeenCalledWith(...args: any[]): void;
  toHaveBeenCalledTimes(expected: number): void;
  toHaveLength(expected: number): void;
  toEqual(expected: any): void;
  toBe(expected: any): void;
  toBeDefined(): void;
  toBeUndefined(): void;
  toBeNull(): void;
  toMatchObject(expected: any): void;
  toContain(expected: any): void;
  toStrictEqual(expected: any): void;
  not: Assertion;
  [key: string]: any;
}

// Additional patient type for clinic-service.test.ts
declare global {
  namespace jest {
    // Extend the existing types
    interface Matchers<R> {
      toBeTruthy(): R;
      toBeFalsy(): R;
      toHaveBeenCalled(): R;
      toHaveBeenCalledWith(...args: any[]): R;
      toHaveBeenCalledTimes(expected: number): R;
      toHaveLength(expected: number): R;
      toEqual(expected: any): R;
      toBe(expected: any): R;
      toBeDefined(): R;
      toBeUndefined(): R;
      toBeNull(): R;
      toBeNaN(): R;
      toHaveProperty(property: string, value?: any): R;
      toBeGreaterThan(expected: number): R;
      toBeGreaterThanOrEqual(expected: number): R;
      toBeLessThan(expected: number): R;
      toBeLessThanOrEqual(expected: number): R;
      toContain(expected: any): R;
      toContainEqual(expected: any): R;
      toThrow(expected?: any): R;
      toThrowError(expected?: any): R;
      toMatchObject(expected: any): R;
      toStrictEqual(expected: any): R;
      toMatch(expected: string | RegExp): R;
      toHaveBeenLastCalledWith(...args: any[]): R;
      toBeCloseTo(expected: number, precision?: number): R;
      not: Matchers<R>;
    }
  }
}

// Add more specific types for Patient type issues in clinic tests
interface Patient {
  id: string | number;
  name: string;
  email?: string;
  phone?: string;
  contactNumber?: string; // Adding this to fix specific type error
  address?: string;
  dateOfBirth?: Date | string;
  gender?: string;
  [key: string]: any; // Allow for additional properties
}

// Empty export to make this a module
export {};
