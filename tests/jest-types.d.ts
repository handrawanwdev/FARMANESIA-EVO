/**
 * Jest TypeScript type definitions
 * 
 * This file extends Jest's expect interface to fix TypeScript errors
 * related to Jest assertions in test files.
 */

import 'jest';

declare global {
  namespace jest {
    interface Matchers<R> {
      toHaveBeenCalledWith(...args: any[]): R;
      toBeTruthy(): R;
      toEqual(expected: any): R;
      toHaveLength(expected: number): R;
      toHaveBeenCalled(): R;
      toBeFalsy(): R;
      toBe(expected: any): R;
      toBeDefined(): R;
      toBeNull(): R;
      toBeUndefined(): R;
      toBeGreaterThan(expected: number): R;
      toBeGreaterThanOrEqual(expected: number): R;
      toBeLessThan(expected: number): R;
      toBeLessThanOrEqual(expected: number): R;
      toBeInstanceOf(expected: any): R;
      toContain(expected: any): R;
      toMatch(expected: string | RegExp): R;
      toMatchObject(expected: object): R;
      toHaveProperty(path: string, value?: any): R;
      toThrow(expected?: string | RegExp | Error): R;
    }
  }
}
