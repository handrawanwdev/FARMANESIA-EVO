/**
 * Printer Connection Manager
 * 
 * Provides robust connection management and error recovery strategies for thermal printers.
 * Implements connection state monitoring, error classification, user-friendly error messages,
 * and automatic recovery procedures.
 */

import logger from '../../lib/logger';
import { printerAnalytics, PrinterErrorType, PrinterEventType } from './printer-analytics-service';
import { PrinterDevice } from './thermal-printer-service';
import mobileBluetoothService from './mobile-bluetooth-service';

// Constants
const SERVICE_NAME = 'printer-connection-manager';
const DEFAULT_RECONNECT_ATTEMPTS = 3;
const RECONNECT_DELAY_BASE = 2000; // 2 seconds
const HEALTH_CHECK_INTERVAL = 30000; // 30 seconds

// Connection state enum
export enum ConnectionState {
  DISCONNECTED = 'disconnected',
  CONNECTING = 'connecting',
  CONNECTED = 'connected',
  DISCONNECTING = 'disconnecting',
  ERROR = 'error'
}

// Error category for better user guidance
export enum PrinterErrorCategory {
  CONNECTION = 'connection',
  HARDWARE = 'hardware',
  PAPER = 'paper',
  PERMISSION = 'permission',
  DATA = 'data',
  UNKNOWN = 'unknown'
}

// Error with detailed information for recovery
export interface PrinterError {
  code: string;
  message: string;
  category: PrinterErrorCategory;
  recoverable: boolean;
  technicalDetails?: string;
  recoverySteps?: string[];
}

// Connection manager options
export interface ConnectionManagerOptions {
  autoReconnect: boolean;
  maxReconnectAttempts: number;
  healthCheckEnabled: boolean;
  healthCheckInterval: number;
  debugMode: boolean;
}

/**
 * Printer Connection Manager
 * 
 * Handles all aspects of printer connectivity with advanced error handling
 * and recovery strategies.
 */
export class PrinterConnectionManager {
  private static instance: PrinterConnectionManager;
  private currentPrinter: PrinterDevice | null = null;
  private connectionState: ConnectionState = ConnectionState.DISCONNECTED;
  private lastError: PrinterError | null = null;
  private reconnectAttempts: number = 0;
  private reconnectTimer: any = null;
  private healthCheckTimer: any = null;
  private connectionHandlers: Map<string, (device: PrinterDevice) => Promise<boolean>> = new Map();
  private port: any = null;
  
  // Options with defaults
  private options: ConnectionManagerOptions = {
    autoReconnect: true,
    maxReconnectAttempts: DEFAULT_RECONNECT_ATTEMPTS,
    healthCheckEnabled: true,
    healthCheckInterval: HEALTH_CHECK_INTERVAL,
    debugMode: false
  };
  
  // Event listeners
  private stateChangeListeners: ((state: ConnectionState, device: PrinterDevice | null) => void)[] = [];
  private errorListeners: ((error: PrinterError, device: PrinterDevice | null) => void)[] = [];
  
  private constructor() {
    this.initialize();
  }
  
  /**
   * Get singleton instance
   */
  public static getInstance(): PrinterConnectionManager {
    if (!PrinterConnectionManager.instance) {
      PrinterConnectionManager.instance = new PrinterConnectionManager();
    }
    return PrinterConnectionManager.instance;
  }
  
  /**
   * Initialize the connection manager
   */
  private initialize(): void {
    logger.info(`[${SERVICE_NAME}] Initializing printer connection manager`);
    
    // Register connection handlers for different printer types
    this.registerConnectionHandlers();
    
    // Set up event listeners for network changes
    if (typeof window !== 'undefined') {
      window.addEventListener('online', this.handleNetworkStatusChange.bind(this));
      window.addEventListener('offline', this.handleNetworkStatusChange.bind(this));
    }
    
    // Try to restore previous connection if available
    this.tryRestorePreviousConnection();
  }
  
  /**
   * Configure the connection manager
   */
  public configure(options: Partial<ConnectionManagerOptions>): void {
    this.options = { ...this.options, ...options };
    
    // Update health check timer if interval changed
    if (this.healthCheckTimer && this.options.healthCheckEnabled) {
      clearInterval(this.healthCheckTimer);
      this.startHealthCheck();
    }
    
    logger.debug(`[${SERVICE_NAME}] Connection manager configured`, { options: this.options });
  }
  
  /**
   * Register connection handlers for different printer types
   */
  private registerConnectionHandlers(): void {
    // USB printer connection handler
    this.connectionHandlers.set('usb', async (device: PrinterDevice): Promise<boolean> => {
      try {
        if (!navigator.serial) {
          throw new Error('Web Serial API not supported in this browser');
        }
        
        // Request port from user
        this.port = await navigator.serial.requestPort();
        
        // Open the port with appropriate options for thermal printers
        await this.port.open({ baudRate: 9600 });
        
        logger.info(`[${SERVICE_NAME}] Connected to USB printer: ${device.name}`);
        return true;
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error connecting to USB printer';
        logger.error(`[${SERVICE_NAME}] USB connection error`, { error: errorMessage });
        
        // Classify and handle the error
        this.handleConnectionError(error, device);
        return false;
      }
    });
    
    // Bluetooth printer connection handler using mobile-optimized service
    this.connectionHandlers.set('bluetooth', async (device: PrinterDevice): Promise<boolean> => {
      try {
        // Use the mobile Bluetooth service for handling Bluetooth connections
        const connected = await mobileBluetoothService.connectToPrinter(device);
        if (!connected) {
          throw new Error('Failed to connect to Bluetooth printer');
        }
        
        logger.info(`[${SERVICE_NAME}] Connected to Bluetooth printer: ${device.name}`);
        return true;
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error connecting to Bluetooth printer';
        logger.error(`[${SERVICE_NAME}] Bluetooth connection error`, { error: errorMessage });
        
        // Classify and handle the error
        this.handleConnectionError(error, device);
        return false;
      }
    });
    
    // Network printer connection handler
    this.connectionHandlers.set('network', async (device: PrinterDevice): Promise<boolean> => {
      try {
        // Network printers would typically use WebSockets or HTTP
        // This is a simplified implementation
        if (!device.address) {
          throw new Error('Network printer address not specified');
        }
        
        // Simulate network connection (in real implementation, establish WebSocket/HTTP connection)
        // For demo purposes only
        const connected = await new Promise<boolean>((resolve) => {
          setTimeout(() => resolve(true), 500);
        });
        
        logger.info(`[${SERVICE_NAME}] Connected to network printer: ${device.name} at ${device.address}`);
        return connected;
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error connecting to network printer';
        logger.error(`[${SERVICE_NAME}] Network connection error`, { error: errorMessage });
        
        // Classify and handle the error
        this.handleConnectionError(error, device);
        return false;
      }
    });
  }
  
  /**
   * Connect to a printer
   */
  public async connectPrinter(printer: PrinterDevice): Promise<boolean> {
    try {
      // Update state
      this.connectionState = ConnectionState.CONNECTING;
      this.notifyStateChange();
      
      logger.info(`[${SERVICE_NAME}] Connecting to ${printer.type} printer: ${printer.name}`);
      
      // Reset reconnect attempts
      this.reconnectAttempts = 0;
      
      // Get the appropriate connection handler
      const connectionHandler = this.connectionHandlers.get(printer.type);
      
      if (!connectionHandler) {
        throw new Error(`Unsupported printer type: ${printer.type}`);
      }
      
      // Connect using the appropriate handler
      const connected = await connectionHandler(printer);
      
      if (connected) {
        // Update state and current printer
        this.currentPrinter = printer;
        this.connectionState = ConnectionState.CONNECTED;
        this.lastError = null;
        
        // Store connection information
        if (typeof window !== 'undefined' && window.localStorage) {
          localStorage.setItem('lastConnectedPrinter', JSON.stringify(printer));
        }
        
        // Start health check
        if (this.options.healthCheckEnabled) {
          this.startHealthCheck();
        }
        
        // Track connection event
        printerAnalytics.trackConnection(
          true,
          printer.deviceId,
          printer.name,
          printer.type,
          {
            connectionManager: true,
            recoveryAttempt: this.reconnectAttempts > 0
          }
        );
        
        this.notifyStateChange();
        return true;
      } else {
        this.connectionState = ConnectionState.ERROR;
        this.notifyStateChange();
        
        // Track connection failure
        printerAnalytics.trackConnection(
          false,
          printer.deviceId,
          printer.name,
          printer.type,
          {
            connectionManager: true,
            errorMessage: this.lastError?.message || 'Unknown error'
          }
        );
        
        return false;
      }
    } catch (error) {
      this.connectionState = ConnectionState.ERROR;
      this.handleConnectionError(error, printer);
      this.notifyStateChange();
      
      return false;
    }
  }
  
  /**
   * Disconnect from the current printer
   */
  public async disconnectPrinter(): Promise<void> {
    if (!this.currentPrinter || this.connectionState === ConnectionState.DISCONNECTED) {
      return;
    }
    
    try {
      this.connectionState = ConnectionState.DISCONNECTING;
      this.notifyStateChange();
      
      logger.info(`[${SERVICE_NAME}] Disconnecting from printer: ${this.currentPrinter.name}`);
      
      // Stop health check
      if (this.healthCheckTimer) {
        clearInterval(this.healthCheckTimer);
        this.healthCheckTimer = null;
      }
      
      // Stop any reconnect attempts
      if (this.reconnectTimer) {
        clearTimeout(this.reconnectTimer);
        this.reconnectTimer = null;
      }
      
      // Handle type-specific disconnection
      switch (this.currentPrinter.type) {
        case 'usb':
          if (this.port) {
            await this.port.close();
            this.port = null;
          }
          break;
          
        case 'bluetooth':
          await mobileBluetoothService.disconnect();
          break;
          
        case 'network':
          // Close network connection (implementation depends on how it was established)
          break;
      }
      
      // Track disconnection
      if (this.currentPrinter) {
        printerAnalytics.trackEvent(
          PrinterEventType.DISCONNECTED,
          {
            deviceName: this.currentPrinter.name,
            deviceId: this.currentPrinter.deviceId,
            deviceType: this.currentPrinter.type,
            reason: 'user_requested'
          }
        );
      }
      
      this.currentPrinter = null;
      this.connectionState = ConnectionState.DISCONNECTED;
      this.notifyStateChange();
      
      logger.info(`[${SERVICE_NAME}] Disconnected from printer`);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error during disconnection';
      logger.error(`[${SERVICE_NAME}] Error disconnecting from printer`, { error: errorMessage });
      
      // Even if there's an error, we consider the printer disconnected
      this.currentPrinter = null;
      this.connectionState = ConnectionState.DISCONNECTED;
      this.notifyStateChange();
    }
  }
  
  /**
   * Check printer health
   */
  private async checkPrinterHealth(): Promise<void> {
    if (!this.currentPrinter || this.connectionState !== ConnectionState.CONNECTED) {
      return;
    }
    
    try {
      logger.debug(`[${SERVICE_NAME}] Checking printer health: ${this.currentPrinter.name}`);
      
      // Implement printer-type specific health checks
      let isHealthy = false;
      
      switch (this.currentPrinter.type) {
        case 'usb':
          // For USB printers, we can send a status request command
          // This is a simplified check - real implementation would send ESC/POS status request
          isHealthy = this.port && this.port.writable;
          break;
          
        case 'bluetooth':
          // Use mobile Bluetooth service to check connection state
          const state = mobileBluetoothService.getConnectionState();
          isHealthy = state.connected;
          break;
          
        case 'network':
          // For network printers, we might send a ping or status request
          // Simplified check for demo purposes
          isHealthy = true;
          break;
      }
      
      if (!isHealthy) {
        logger.warn(`[${SERVICE_NAME}] Printer health check failed: ${this.currentPrinter.name}`);
        
        // If health check fails, consider the printer disconnected
        this.connectionState = ConnectionState.ERROR;
        
        // Create a generic health check error
        this.lastError = {
          code: 'HEALTH_CHECK_FAILED',
          message: 'Printer not responding to health check',
          category: PrinterErrorCategory.CONNECTION,
          recoverable: true,
          recoverySteps: [
            'Check if the printer is powered on',
            'Ensure the printer is within range (for Bluetooth)',
            'Try reconnecting the printer'
          ]
        };
        
        this.notifyStateChange();
        this.notifyError();
        
        // Attempt reconnection if enabled
        if (this.options.autoReconnect) {
          this.attemptReconnection();
        }
      }
    } catch (error) {
      logger.error(`[${SERVICE_NAME}] Error during printer health check`, { error });
    }
  }
  
  /**
   * Start the health check timer
   */
  private startHealthCheck(): void {
    if (this.healthCheckTimer) {
      clearInterval(this.healthCheckTimer);
    }
    
    this.healthCheckTimer = setInterval(
      () => this.checkPrinterHealth(),
      this.options.healthCheckInterval
    );
  }
  
  /**
   * Handle network status changes
   */
  private handleNetworkStatusChange(): void {
    const isOnline = typeof navigator !== 'undefined' ? navigator.onLine : true;
    
    logger.info(`[${SERVICE_NAME}] Network status changed: ${isOnline ? 'online' : 'offline'}`);
    
    // If we're online and have a printer that was disconnected, try reconnecting
    if (isOnline && 
        this.currentPrinter && 
        this.connectionState !== ConnectionState.CONNECTED && 
        this.options.autoReconnect) {
      
      logger.info(`[${SERVICE_NAME}] Network is back online, attempting to reconnect printer`);
      this.attemptReconnection();
    }
  }
  
  /**
   * Try to restore previous printer connection
   */
  private async tryRestorePreviousConnection(): Promise<void> {
    if (typeof window === 'undefined' || !window.localStorage) {
      return;
    }
    
    const savedPrinterJson = localStorage.getItem('lastConnectedPrinter');
    if (!savedPrinterJson) {
      return;
    }
    
    try {
      const savedPrinter = JSON.parse(savedPrinterJson) as PrinterDevice;
      
      logger.info(`[${SERVICE_NAME}] Found previously connected printer: ${savedPrinter.name}`);
      
      // Don't auto-connect for now, just store the reference
      this.currentPrinter = savedPrinter;
    } catch (error) {
      logger.warn(`[${SERVICE_NAME}] Error parsing saved printer information`, { error });
    }
  }
  
  /**
   * Classify and handle connection errors
   */
  private handleConnectionError(error: any, printer: PrinterDevice | null): void {
    const errorMessage = error instanceof Error ? error.message : String(error);
    
    // Classify the error
    let category = PrinterErrorCategory.UNKNOWN;
    let recoverable = true;
    let recoverySteps: string[] = [];
    let code = 'UNKNOWN_ERROR';
    
    // Classify based on error message patterns
    if (errorMessage.includes('permission') || errorMessage.includes('access denied')) {
      category = PrinterErrorCategory.PERMISSION;
      code = 'PERMISSION_DENIED';
      recoverySteps = [
        'Grant permission when prompted by the browser',
        'Check browser settings for blocked permissions',
        'Try using a different browser that supports the required APIs'
      ];
    } 
    else if (errorMessage.includes('not found') || errorMessage.includes('no device selected')) {
      category = PrinterErrorCategory.CONNECTION;
      code = 'DEVICE_NOT_FOUND';
      recoverySteps = [
        'Make sure the printer is powered on',
        'Check if the printer is in pairing mode (for Bluetooth)',
        'Try selecting the printer again'
      ];
    } 
    else if (errorMessage.includes('timeout') || errorMessage.includes('no response')) {
      category = PrinterErrorCategory.CONNECTION;
      code = 'CONNECTION_TIMEOUT';
      recoverySteps = [
        'Check if the printer is powered on',
        'Ensure the printer is within range (for Bluetooth)',
        'Try reconnecting after a few moments'
      ];
    } 
    else if (errorMessage.includes('not supported')) {
      category = PrinterErrorCategory.CONNECTION;
      code = 'API_NOT_SUPPORTED';
      recoverable = false;
      recoverySteps = [
        'Use a compatible browser (Chrome for Web Serial/Web Bluetooth)',
        'Try using a different device or connection method'
      ];
    } 
    else if (errorMessage.includes('paper')) {
      category = PrinterErrorCategory.PAPER;
      code = 'PAPER_ISSUE';
      recoverySteps = [
        'Check if the printer has paper',
        'Make sure the paper is loaded correctly',
        'Close the printer cover properly'
      ];
    } 
    else {
      // Generic connection error
      category = PrinterErrorCategory.CONNECTION;
      code = 'CONNECTION_FAILED';
      recoverySteps = [
        'Check if the printer is powered on',
        'Try reconnecting the printer',
        'Restart the printer and try again'
      ];
    }
    
    // Create structured error object
    this.lastError = {
      code,
      message: this.getUserFriendlyErrorMessage(errorMessage, category),
      category,
      recoverable,
      technicalDetails: errorMessage,
      recoverySteps
    };
    
    // Track the error
    printerAnalytics.trackError(
      PrinterErrorType.CONNECTION_ERROR,
      `${code}: ${errorMessage}`,
      {
        deviceName: printer?.name || 'Unknown',
        deviceId: printer?.deviceId || 'Unknown',
        deviceType: printer?.type || 'unknown',
        errorCategory: category,
        isRecoverable: recoverable
      }
    );
    
    // Notify about the error
    this.notifyError();
    
    // If the error is recoverable and auto-reconnect is enabled, attempt reconnection
    if (recoverable && this.options.autoReconnect && printer) {
      this.attemptReconnection();
    }
  }
  
  /**
   * Convert technical error messages to user-friendly messages
   */
  private getUserFriendlyErrorMessage(technical: string, category: PrinterErrorCategory): string {
    switch (category) {
      case PrinterErrorCategory.CONNECTION:
        return 'Could not connect to the printer. Please check that it is powered on and in range.';
        
      case PrinterErrorCategory.HARDWARE:
        return 'The printer reported a hardware issue. It may need maintenance.';
        
      case PrinterErrorCategory.PAPER:
        return 'The printer is out of paper or has a paper jam.';
        
      case PrinterErrorCategory.PERMISSION:
        return 'Permission to access the printer was denied. Please allow access when prompted.';
        
      case PrinterErrorCategory.DATA:
        return 'There was a problem with the data sent to the printer.';
        
      default:
        return 'An unexpected error occurred with the printer connection.';
    }
  }
  
  /**
   * Attempt to reconnect to the printer
   */
  private attemptReconnection(): void {
    // Stop any existing reconnection timer
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    
    // Check if we have a printer to reconnect to
    if (!this.currentPrinter) {
      return;
    }
    
    // Check if we've exceeded max reconnect attempts
    if (this.reconnectAttempts >= this.options.maxReconnectAttempts) {
      logger.warn(`[${SERVICE_NAME}] Max reconnect attempts reached (${this.reconnectAttempts})`);
      return;
    }
    
    this.reconnectAttempts++;
    
    // Calculate delay with exponential backoff
    const delay = RECONNECT_DELAY_BASE * Math.pow(1.5, this.reconnectAttempts - 1);
    
    logger.info(
      `[${SERVICE_NAME}] Scheduling reconnection attempt ${this.reconnectAttempts}/${this.options.maxReconnectAttempts} in ${delay}ms`
    );
    
    // Update state
    this.connectionState = ConnectionState.CONNECTING;
    this.notifyStateChange();
    
    // Schedule reconnection attempt
    this.reconnectTimer = setTimeout(async () => {
      logger.info(
        `[${SERVICE_NAME}] Attempting to reconnect (${this.reconnectAttempts}/${this.options.maxReconnectAttempts})`
      );
      
      const printer = this.currentPrinter;
      if (!printer) return;
      
      try {
        // Attempt to connect
        const connected = await this.connectPrinter(printer);
        
        if (connected) {
          logger.info(`[${SERVICE_NAME}] Reconnection successful`);
          
          // Track reconnection success
          printerAnalytics.trackEvent(
            PrinterEventType.RECONNECT_SUCCESS,
            {
              deviceName: printer.name,
              deviceId: printer.deviceId,
              deviceType: printer.type,
              attemptNumber: this.reconnectAttempts
            }
          );
          
          this.reconnectAttempts = 0;
        } else {
          logger.warn(`[${SERVICE_NAME}] Reconnection failed`);
          
          // Track reconnection failure
          printerAnalytics.trackError(
            PrinterErrorType.RECONNECT_ERROR,
            `Failed to reconnect on attempt ${this.reconnectAttempts}`,
            {
              deviceName: printer.name,
              deviceId: printer.deviceId,
              deviceType: printer.type,
              attemptNumber: this.reconnectAttempts
            }
          );
          
          // Try again if we haven't reached the limit
          if (this.reconnectAttempts < this.options.maxReconnectAttempts) {
            this.attemptReconnection();
          }
        }
      } catch (error) {
        logger.error(`[${SERVICE_NAME}] Error during reconnection attempt`, { error });
        
        // Try again if we haven't reached the limit
        if (this.reconnectAttempts < this.options.maxReconnectAttempts) {
          this.attemptReconnection();
        }
      }
    }, delay);
  }
  
  /**
   * Get the current connection state
   */
  public getConnectionState(): {
    state: ConnectionState;
    printer: PrinterDevice | null;
    error: PrinterError | null;
  } {
    return {
      state: this.connectionState,
      printer: this.currentPrinter,
      error: this.lastError
    };
  }
  
  /**
   * Get user-friendly recovery instructions
   */
  public getRecoveryInstructions(): string[] {
    if (!this.lastError || !this.lastError.recoverySteps || this.lastError.recoverySteps.length === 0) {
      return [
        'Check if the printer is powered on',
        'Make sure the connection is secure',
        'Try disconnecting and reconnecting the printer'
      ];
    }
    
    return this.lastError.recoverySteps;
  }
  
  /**
   * Subscribe to connection state changes
   */
  public onStateChange(listener: (state: ConnectionState, device: PrinterDevice | null) => void): () => void {
    this.stateChangeListeners.push(listener);
    
    // Return unsubscribe function
    return () => {
      this.stateChangeListeners = this.stateChangeListeners.filter(l => l !== listener);
    };
  }
  
  /**
   * Subscribe to error events
   */
  public onError(listener: (error: PrinterError, device: PrinterDevice | null) => void): () => void {
    this.errorListeners.push(listener);
    
    // Return unsubscribe function
    return () => {
      this.errorListeners = this.errorListeners.filter(l => l !== listener);
    };
  }
  
  /**
   * Notify all state change listeners
   */
  private notifyStateChange(): void {
    const state = this.connectionState;
    const device = this.currentPrinter;
    
    this.stateChangeListeners.forEach(listener => {
      try {
        listener(state, device);
      } catch (error) {
        logger.error(`[${SERVICE_NAME}] Error in state change listener`, { error });
      }
    });
  }
  
  /**
   * Notify all error listeners
   */
  private notifyError(): void {
    if (!this.lastError) {
      return;
    }
    
    const error = this.lastError;
    const device = this.currentPrinter;
    
    this.errorListeners.forEach(listener => {
      try {
        listener(error, device);
      } catch (e) {
        logger.error(`[${SERVICE_NAME}] Error in error listener`, { error: e });
      }
    });
  }
  
  /**
   * Manually trigger a reconnection attempt
   */
  public triggerReconnect(): void {
    if (this.currentPrinter && this.connectionState !== ConnectionState.CONNECTED) {
      // Reset reconnect attempts to give it a fresh start
      this.reconnectAttempts = 0;
      this.attemptReconnection();
    }
  }
}

// Export singleton instance
export const printerConnectionManager = PrinterConnectionManager.getInstance();
export default printerConnectionManager;
