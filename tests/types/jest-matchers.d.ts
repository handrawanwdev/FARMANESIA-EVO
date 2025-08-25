/**
 * TypeScript definitions for Jest matchers
 * This file fixes the TypeScript errors related to Jest matchers in test files.
 */

// Add expect type to the global scope
declare global {
  // Define the Assertion interface that all matchers are based on
  interface Assertion {
    // Basic matchers
    toBeTruthy(): Assertion;
    toBeFalsy(): Assertion;
    toBe(expected: any): Assertion;
    toBeCloseTo(expected: number, precision?: number): Assertion;
    toBeDefined(): Assertion;
    toBeUndefined(): Assertion;
    toBeInstanceOf(expected: any): Assertion;
    toBeNull(): Assertion;
    toBeNaN(): Assertion;
    toEqual(expected: any): Assertion;
    toHaveLength(expected: number): Assertion;
    toHaveProperty(property: string, value?: any): Assertion;
    toMatch(expected: string | RegExp): Assertion;
    toMatchObject(expected: object): Assertion;
    toStrictEqual(expected: any): Assertion;
    toContain(expected: any): Assertion;
    toContainEqual(expected: any): Assertion;
    toThrow(expected?: any): Assertion;
    toThrowError(expected?: any): Assertion;
    
    // Numeric comparisons
    toBeGreaterThan(expected: number): Assertion;
    toBeGreaterThanOrEqual(expected: number): Assertion;
    toBeLessThan(expected: number): Assertion;
    toBeLessThanOrEqual(expected: number): Assertion;
    
    // Mock function matchers
    toHaveBeenCalled(): Assertion;
    toHaveBeenCalledTimes(expected: number): Assertion;
    toHaveBeenCalledWith(...args: any[]): Assertion;
    toHaveBeenLastCalledWith(...args: any[]): Assertion;
    toHaveBeenNthCalledWith(nth: number, ...args: any[]): Assertion;
    toHaveReturned(): Assertion;
    toHaveReturnedTimes(expected: number): Assertion;
    toHaveReturnedWith(expected: any): Assertion;
    toHaveLastReturnedWith(expected: any): Assertion;
    toHaveNthReturnedWith(nth: number, expected: any): Assertion;

    // Negation
    not: Assertion;
  }

  // Add a property to the global namespace
  var expect: (actual: any) => Assertion;
}

export {};
