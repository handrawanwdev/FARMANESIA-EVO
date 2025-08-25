/**
 * Custom Jest globals file
 * 
 * This file defines the global types used in Jest tests to fix TypeScript errors.
 */

// Define the global expect interface that matches what Jest actually uses at runtime
global.expect = expect as any;

// Export the extended expect type for TypeScript
export {};
