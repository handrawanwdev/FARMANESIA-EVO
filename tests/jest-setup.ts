/**
 * Jest setup file
 * 
 * This file is loaded by Jest before running tests
 * It sets up global test utilities and type augmentations
 */

import '@testing-library/jest-dom';

// Global mocks for tests
jest.mock('../services/api-service');
jest.mock('../services/enhanced-cache-service');
jest.mock('../services/circuit-breaker');

// Add any global setup needed for all tests
beforeAll(() => {
  // Set up global test environment
  // @ts-ignore - intentionally overriding console.error for testing
  global.console.error = jest.fn() as any;
  
  // Create a global expect-any utility to bypass TypeScript errors
  // @ts-ignore
  global.expectAny = expect;
});

// Reset mocks between tests
afterEach(() => {
  jest.clearAllMocks();
});

// Global type definitions for testing
declare global {
  // Make TypeScript happy with the global expectAny
  var expectAny: jest.Expect;
  
  // Extend all service types with additional test methods
  namespace jest {
    interface Matchers<R, T = {}> {
      // Add missing Jest matchers
      toHaveBeenCalledWith(...args: any[]): R;
      toHaveBeenCalled(): R;
      toHaveBeenCalledTimes(n: number): R;
      toBeTruthy(): R;
      toBeFalsy(): R;
      toBe(expected: any): R;
      toEqual(expected: any): R;
      toHaveLength(expected: number): R;
      toBeDefined(): R;
      toBeUndefined(): R;
      toMatchObject(expected: any): R;
      toContain(expected: any): R;
      toContainEqual(expected: any): R;
    }
  }
}
