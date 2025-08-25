/**
 * Extended Jest TypeScript definitions
 * This file properly extends Jest's types to fix TypeScript errors in test files.
 */
import '@testing-library/jest-dom';

declare global {
  namespace jest {
    interface Expect {
      <T = any>(actual: T): jest.Matchers<void>;
    }
    
    interface Matchers<R, T = {}> {
      // Basic matchers
      toBeTruthy(): R;
      toBeFalsy(): R;
      toBe(expected: any): R;
      toBeCloseTo(expected: number, precision?: number): R;
      toBeDefined(): R;
      toBeUndefined(): R;
      toBeInstanceOf(expected: any): R;
      toBeNull(): R;
      toBeNaN(): R;
      toBeTruthy(): R;
      toEqual(expected: any): R;
      toHaveLength(expected: number): R;
      toHaveProperty(property: string, value?: any): R;
      toMatch(expected: string | RegExp): R;
      toMatchObject(expected: object): R;
      toStrictEqual(expected: any): R;
      toContain(expected: any): R;
      toContainEqual(expected: any): R;
      toThrow(expected?: any): R;
      toThrowError(expected?: any): R;
      
      // Numeric comparisons
      toBeGreaterThan(expected: number): R;
      toBeGreaterThanOrEqual(expected: number): R;
      toBeLessThan(expected: number): R;
      toBeLessThanOrEqual(expected: number): R;
      
      // Negated matchers
      not: Matchers<R>;
      
      // Mock function matchers
      toHaveBeenCalled(): R;
      toHaveBeenCalledTimes(expected: number): R;
      toHaveBeenCalledWith(...args: any[]): R;
      toHaveBeenLastCalledWith(...args: any[]): R;
      toHaveBeenNthCalledWith(nth: number, ...args: any[]): R;
      toHaveReturned(): R;
      toHaveReturnedTimes(expected: number): R;
      toHaveReturnedWith(expected: any): R;
      toHaveLastReturnedWith(expected: any): R;
      toHaveNthReturnedWith(nth: number, expected: any): R;
      
      // DOM matchers
      toBeDisabled(): R;
      toBeEnabled(): R;
      toBeEmpty(): R;
      toBeInTheDocument(): R;
      toBeInvalid(): R;
      toBeRequired(): R;
      toBeValid(): R;
      toBeVisible(): R;
      toHaveAttribute(attr: string, value?: any): R;
      toHaveClass(...classNames: string[]): R;
      toHaveFocus(): R;
      toHaveTextContent(text: string | RegExp): R;
      toHaveValue(value?: any): R;
    }
  }

  // Explicitly define the global expect function
  const expect: jest.Expect;
}

// Define Patient interface for specific clinic service tests
declare global {
  interface Patient {
    id: string | number;
    name: string;
    email?: string;
    phone?: string;
    contactNumber?: string;
    address?: string;
    dateOfBirth?: string | Date;
    gender?: string;
    medicalHistory?: any[];
    insurance?: {
      provider?: string;
      policyNumber?: string;
      coverageDetails?: any;
    };
    emergencyContact?: {
      name?: string;
      relationship?: string;
      phone?: string;
    };
    [key: string]: any; // Allow for any additional properties
  }
}

export {}; // Make this a module
