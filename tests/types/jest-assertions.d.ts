/**
 * Jest Assertion Type Definitions
 * 
 * These type definitions specifically address the 'Assertion' type used in clinic-service.test.ts
 */

declare global {
  // Define the Assertion interface specifically for the test files using it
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

    // DOM-specific matchers
    toBeInTheDocument(): Assertion;
    toHaveClass(className: string): Assertion;
    toHaveAttribute(name: string, value?: string): Assertion;
    toBeVisible(): Assertion;
    toBeDisabled(): Assertion;
    toBeEnabled(): Assertion;
    toBeRequired(): Assertion;
    toHaveTextContent(text: string | RegExp): Assertion;
    toHaveValue(value: any): Assertion;
    toHaveFocus(): Assertion;
    
    // Negation
    not: Assertion;
  }
}

export {};
