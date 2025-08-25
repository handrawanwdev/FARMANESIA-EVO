/**
 * Setup file to enhance Jest typings
 */

// Extend the Jest matchers interface
declare global {
  namespace jest {
    interface Matchers<R> {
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
    }
  }
  
  // Type declarations for extending DOM interfaces
  interface Window {
    performance: Performance;
  }
}

// Type for Performance API to fix spyOn usage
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
  }
}

// Make TypeScript treat this as a module
export {};
