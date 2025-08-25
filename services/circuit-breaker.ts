/**
 * Circuit Breaker implementation for API calls
 * Helps prevent cascading failures by detecting when services are unavailable
 */

export enum CircuitState {
  CLOSED = 'CLOSED',  // Normal operation, calls allowed
  OPEN = 'OPEN',      // Failure threshold reached, calls blocked
  HALF_OPEN = 'HALF_OPEN', // Testing if service has recovered
}

export interface CircuitBreakerOptions {
  failureThreshold: number;      // Number of failures before opening circuit
  resetTimeout: number;          // Time in ms to wait before trying again (moving to HALF_OPEN)
  halfOpenSuccessThreshold: number; // Number of successes in HALF_OPEN before closing circuit
  maxRetryAttempts: number;      // Maximum number of retry attempts
  monitorInterval?: number;      // Interval to check and log circuit status (ms)
}

export interface CircuitBreakerStats {
  state: CircuitState;
  failures: number;
  successes: number;
  lastFailureTime: Date | null;
  lastFailureReason: string | null;
  totalCalls: number;
  successfulCalls: number;
  failedCalls: number;
  blockedCalls: number;
  retryAttempts: number;
  serviceId: string;
}

export class CircuitBreaker {
  private state: CircuitState = CircuitState.CLOSED;
  private failures: number = 0;
  private successes: number = 0;
  private lastFailureTime: Date | null = null;
  private lastFailureReason: string | null = null;
  private resetTimeoutId: NodeJS.Timeout | null = null;
  private monitorIntervalId: NodeJS.Timeout | null = null;
  private totalCalls: number = 0;
  private successfulCalls: number = 0;
  private failedCalls: number = 0;
  private blockedCalls: number = 0;
  private retryAttempts: number = 0;

  /**
   * Create a new CircuitBreaker
   * @param serviceId Unique identifier for the service being protected
   * @param options Circuit breaker configuration options
   */
  constructor(
    private serviceId: string,
    private options: CircuitBreakerOptions = {
      failureThreshold: 5,
      resetTimeout: 30000, // 30 seconds
      halfOpenSuccessThreshold: 2,
      maxRetryAttempts: 3,
      monitorInterval: 60000, // 1 minute
    }
  ) {
    // Start monitoring interval if enabled
    if (options.monitorInterval) {
      this.monitorIntervalId = setInterval(() => {
        this.logStatus();
      }, options.monitorInterval);
    }
  }

  /**
   * Execute a function with circuit breaker protection
   * @param fn Function to execute
   * @returns Result of the function or throws error if circuit is open
   */
  async execute<T>(fn: () => Promise<T>): Promise<T> {
    this.totalCalls++;
    
    // Check if circuit is open
    if (this.state === CircuitState.OPEN) {
      // If circuit is open and reset timeout has elapsed, move to half-open
      if (this.lastFailureTime && 
          (Date.now() - this.lastFailureTime.getTime()) > this.options.resetTimeout) {
        this.toHalfOpen();
      } else {
        // Circuit is open and timeout hasn't elapsed, block the call
        this.blockedCalls++;
        console.warn(`CircuitBreaker[${this.serviceId}]: Circuit is OPEN, call blocked`);
        throw new Error(`Service ${this.serviceId} is unavailable (Circuit OPEN)`);
      }
    }

    try {
      // Execute the function
      const result = await fn();
      
      // Handle success
      this.onSuccess();
      return result;
    } catch (error) {
      // Handle failure
      this.onFailure(error);
      
      // Retry logic
      if (this.retryAttempts < this.options.maxRetryAttempts) {
        this.retryAttempts++;
        console.info(`CircuitBreaker[${this.serviceId}]: Retry attempt ${this.retryAttempts}`);
        
        // Exponential backoff
        const backoffTime = Math.pow(2, this.retryAttempts) * 100;
        await new Promise(resolve => setTimeout(resolve, backoffTime));
        
        // Recursive retry
        return this.execute(fn);
      }
      
      // Reset retry counter after max attempts
      this.retryAttempts = 0;
      throw error;
    }
  }

  /**
   * Handle successful execution
   */
  private onSuccess(): void {
    this.successfulCalls++;
    
    if (this.state === CircuitState.HALF_OPEN) {
      this.successes++;
      if (this.successes >= this.options.halfOpenSuccessThreshold) {
        this.toClose();
      }
    }
    
    // Reset failures in CLOSED state for consecutive failures tracking
    if (this.state === CircuitState.CLOSED) {
      this.failures = 0;
    }
  }

  /**
   * Handle execution failure
   */
  private onFailure(error: any): void {
    this.failedCalls++;
    this.failures++;
    this.lastFailureTime = new Date();
    this.lastFailureReason = error?.message || 'Unknown error';
    
    // If in HALF_OPEN, go back to OPEN
    if (this.state === CircuitState.HALF_OPEN) {
      this.toOpen();
      return;
    }
    
    // If failures threshold reached in CLOSED state, open the circuit
    if (this.state === CircuitState.CLOSED && this.failures >= this.options.failureThreshold) {
      this.toOpen();
    }
  }

  /**
   * Transition to OPEN state
   */
  private toOpen(): void {
    if (this.state === CircuitState.OPEN) return;
    
    console.warn(`CircuitBreaker[${this.serviceId}]: Circuit OPENED due to ${this.failures} consecutive failures`);
    this.state = CircuitState.OPEN;
    this.successes = 0;
    
    // Schedule reset timeout
    if (this.resetTimeoutId) {
      clearTimeout(this.resetTimeoutId);
    }
    
    this.resetTimeoutId = setTimeout(() => {
      this.toHalfOpen();
    }, this.options.resetTimeout);
  }

  /**
   * Transition to HALF_OPEN state
   */
  private toHalfOpen(): void {
    console.info(`CircuitBreaker[${this.serviceId}]: Circuit HALF-OPEN, testing service`);
    this.state = CircuitState.HALF_OPEN;
    this.successes = 0;
  }

  /**
   * Transition to CLOSED state
   */
  private toClose(): void {
    console.info(`CircuitBreaker[${this.serviceId}]: Circuit CLOSED, service restored`);
    this.state = CircuitState.CLOSED;
    this.failures = 0;
    this.successes = 0;
  }

  /**
   * Get current circuit breaker state
   */
  getState(): CircuitState {
    return this.state;
  }

  /**
   * Get circuit breaker statistics
   */
  getStats(): CircuitBreakerStats {
    return {
      state: this.state,
      failures: this.failures,
      successes: this.successes,
      lastFailureTime: this.lastFailureTime,
      lastFailureReason: this.lastFailureReason,
      totalCalls: this.totalCalls,
      successfulCalls: this.successfulCalls,
      failedCalls: this.failedCalls,
      blockedCalls: this.blockedCalls,
      retryAttempts: this.retryAttempts,
      serviceId: this.serviceId,
    };
  }
  
  /**
   * Log current circuit status
   */
  logStatus(): void {
    console.info(`CircuitBreaker[${this.serviceId}] Stats:`, {
      state: this.state,
      calls: {
        total: this.totalCalls,
        successful: this.successfulCalls,
        failed: this.failedCalls,
        blocked: this.blockedCalls
      },
      lastFailure: this.lastFailureTime ? {
        time: this.lastFailureTime,
        reason: this.lastFailureReason
      } : null
    });
  }

  /**
   * Reset circuit breaker to initial state
   */
  reset(): void {
    this.state = CircuitState.CLOSED;
    this.failures = 0;
    this.successes = 0;
    this.lastFailureTime = null;
    this.lastFailureReason = null;
    
    if (this.resetTimeoutId) {
      clearTimeout(this.resetTimeoutId);
      this.resetTimeoutId = null;
    }
  }

  /**
   * Manually force circuit to OPEN state
   */
  forceOpen(): void {
    this.toOpen();
  }

  /**
   * Manually force circuit to CLOSED state
   */
  forceClose(): void {
    this.toClose();
  }

  /**
   * Clean up resources used by circuit breaker
   */
  dispose(): void {
    if (this.resetTimeoutId) {
      clearTimeout(this.resetTimeoutId);
    }
    
    if (this.monitorIntervalId) {
      clearInterval(this.monitorIntervalId);
    }
  }
}

/**
 * Singleton circuit breaker registry to manage multiple circuit breakers
 */
export class CircuitBreakerRegistry {
  private static instance: CircuitBreakerRegistry;
  private breakers: Map<string, CircuitBreaker> = new Map();
  
  private constructor() {}
  
  /**
   * Get the singleton instance
   */
  static getInstance(): CircuitBreakerRegistry {
    if (!CircuitBreakerRegistry.instance) {
      CircuitBreakerRegistry.instance = new CircuitBreakerRegistry();
    }
    return CircuitBreakerRegistry.instance;
  }
  
  /**
   * Get or create a circuit breaker for a service
   * @param serviceId Unique identifier for the service
   * @param options Circuit breaker options
   * @returns The circuit breaker instance
   */
  getBreaker(serviceId: string, options?: CircuitBreakerOptions): CircuitBreaker {
    if (!this.breakers.has(serviceId)) {
      this.breakers.set(serviceId, new CircuitBreaker(serviceId, options));
    }
    return this.breakers.get(serviceId)!;
  }
  
  /**
   * Get all registered circuit breakers
   */
  getAllBreakers(): Map<string, CircuitBreaker> {
    return this.breakers;
  }
  
  /**
   * Get statistics for all circuit breakers
   */
  getAllStats(): Record<string, CircuitBreakerStats> {
    const stats: Record<string, CircuitBreakerStats> = {};
    this.breakers.forEach((breaker, serviceId) => {
      stats[serviceId] = breaker.getStats();
    });
    return stats;
  }
  
  /**
   * Reset a specific circuit breaker
   */
  resetBreaker(serviceId: string): void {
    const breaker = this.breakers.get(serviceId);
    if (breaker) {
      breaker.reset();
    }
  }
  
  /**
   * Reset all circuit breakers
   */
  resetAll(): void {
    this.breakers.forEach(breaker => breaker.reset());
  }
  
  /**
   * Remove a circuit breaker from the registry
   */
  removeBreaker(serviceId: string): boolean {
    const breaker = this.breakers.get(serviceId);
    if (breaker) {
      breaker.dispose();
      return this.breakers.delete(serviceId);
    }
    return false;
  }
}

// Export a singleton instance
export const circuitBreakerRegistry = CircuitBreakerRegistry.getInstance();
