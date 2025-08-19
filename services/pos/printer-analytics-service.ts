/**
 * Printer Analytics Service
 * 
 * Tracks and stores thermal printer usage, success rates, and error patterns
 * to help identify issues and optimize the printing experience.
 */

import { v4 as uuidv4 } from 'uuid';

// Analytics event types
export enum PrinterEventType {
  DISCOVERY = 'printer_discovery',
  CONNECT = 'printer_connect',
  DISCONNECT = 'printer_disconnect',
  PRINT_START = 'print_start',
  PRINT_SUCCESS = 'print_success',
  PRINT_ERROR = 'print_error',
  CONFIGURATION = 'printer_config',
}

// Error types for categorization
export enum PrinterErrorType {
  CONNECTION = 'connection_error',
  TIMEOUT = 'timeout_error',
  PAPER_OUT = 'paper_out',
  PRINTER_OFFLINE = 'printer_offline',
  COMMAND_ERROR = 'command_error',
  PERMISSION_DENIED = 'permission_denied',
  UNKNOWN = 'unknown_error',
}

// Analytics event interface
export interface PrinterAnalyticsEvent {
  id: string;
  timestamp: number;
  eventType: PrinterEventType;
  printerId?: string;
  printerName?: string;
  printerType?: string;
  userId?: string;
  storeId?: string;
  duration?: number;
  errorType?: PrinterErrorType;
  errorMessage?: string;
  printJobId?: string;
  documentType?: string;
  documentSize?: number;
  metadata?: Record<string, any>;
}

// Summary statistics interface
export interface PrinterAnalyticsSummary {
  totalPrintAttempts: number;
  successfulPrints: number;
  failedPrints: number;
  successRate: number;
  averagePrintDuration: number;
  errorBreakdown: Record<PrinterErrorType, number>;
  printerUsage: Record<string, number>;
  dailyActivity: Record<string, number>;
  lastUpdated: number;
}

/**
 * Service for tracking and analyzing printer usage and performance
 */
export class PrinterAnalyticsService {
  private static instance: PrinterAnalyticsService;
  private events: PrinterAnalyticsEvent[] = [];
  private LOCAL_STORAGE_KEY = 'farmanesia_printer_analytics';
  private analyticsEndpoint = '/api/analytics/printer-usage';
  private flushInterval: NodeJS.Timeout | null = null;
  private isInitialized = false;
  private maxLocalEvents = 100;
  
  private constructor() {
    // Private constructor to enforce singleton pattern
  }
  
  /**
   * Get the singleton instance of the service
   */
  public static getInstance(): PrinterAnalyticsService {
    if (!PrinterAnalyticsService.instance) {
      PrinterAnalyticsService.instance = new PrinterAnalyticsService();
    }
    return PrinterAnalyticsService.instance;
  }
  
  /**
   * Initialize the analytics service
   */
  public initialize(): void {
    if (this.isInitialized) return;
    
    // Load any stored events from local storage
    this.loadFromLocalStorage();
    
    // Set up interval to flush events to server
    this.flushInterval = setInterval(() => {
      this.flushEvents().catch(console.error);
    }, 5 * 60 * 1000); // Every 5 minutes
    
    this.isInitialized = true;
  }
  
  /**
   * Track printer discovery attempt
   */
  public trackDiscovery(count: number, metadata?: Record<string, any>): void {
    this.trackEvent({
      eventType: PrinterEventType.DISCOVERY,
      metadata: { 
        printersFound: count,
        ...metadata 
      }
    });
  }
  
  /**
   * Track printer connection attempt
   */
  public trackConnection(
    success: boolean, 
    printerId: string, 
    printerName: string, 
    printerType: string,
    metadata?: Record<string, any>
  ): void {
    this.trackEvent({
      eventType: PrinterEventType.CONNECT,
      printerId,
      printerName,
      printerType,
      metadata: { 
        success,
        ...metadata 
      }
    });
  }
  
  /**
   * Track printer disconnection
   */
  public trackDisconnection(
    printerId: string, 
    printerName: string, 
    metadata?: Record<string, any>
  ): void {
    this.trackEvent({
      eventType: PrinterEventType.DISCONNECT,
      printerId,
      printerName,
      metadata
    });
  }
  
  /**
   * Track print job start
   */
  public trackPrintStart(
    printerId: string, 
    printerName: string, 
    documentType: string,
    documentSize?: number,
    metadata?: Record<string, any>
  ): string {
    const printJobId = uuidv4();
    
    this.trackEvent({
      eventType: PrinterEventType.PRINT_START,
      printerId,
      printerName,
      printJobId,
      documentType,
      documentSize,
      metadata
    });
    
    return printJobId;
  }
  
  /**
   * Track print job success
   */
  public trackPrintSuccess(
    printJobId: string,
    printerId: string, 
    printerName: string, 
    duration: number,
    metadata?: Record<string, any>
  ): void {
    this.trackEvent({
      eventType: PrinterEventType.PRINT_SUCCESS,
      printerId,
      printerName,
      printJobId,
      duration,
      metadata
    });
  }
  
  /**
   * Track print job error
   */
  public trackPrintError(
    printJobId: string,
    printerId: string, 
    printerName: string, 
    errorType: PrinterErrorType,
    errorMessage: string,
    metadata?: Record<string, any>
  ): void {
    this.trackEvent({
      eventType: PrinterEventType.PRINT_ERROR,
      printerId,
      printerName,
      printJobId,
      errorType,
      errorMessage,
      metadata
    });
  }
  
  /**
   * Track printer configuration change
   */
  public trackConfigurationChange(
    printerId: string,
    printerName: string,
    configChanges: Record<string, any>
  ): void {
    this.trackEvent({
      eventType: PrinterEventType.CONFIGURATION,
      printerId,
      printerName,
      metadata: { configChanges }
    });
  }
  
  /**
   * Generic event tracker
   */
  private trackEvent(event: Partial<PrinterAnalyticsEvent>): void {
    // Create complete event object
    const completeEvent: PrinterAnalyticsEvent = {
      id: uuidv4(),
      timestamp: Date.now(),
      eventType: event.eventType as PrinterEventType,
      printerId: event.printerId,
      printerName: event.printerName,
      printerType: event.printerType,
      userId: this.getCurrentUserId(),
      storeId: this.getCurrentStoreId(),
      duration: event.duration,
      errorType: event.errorType,
      errorMessage: event.errorMessage,
      printJobId: event.printJobId,
      documentType: event.documentType,
      documentSize: event.documentSize,
      metadata: event.metadata,
    };
    
    // Add to local collection
    this.events.push(completeEvent);
    
    // Save to local storage
    this.saveToLocalStorage();
    
    // If we've reached the threshold, flush events to server
    if (this.events.length >= this.maxLocalEvents) {
      this.flushEvents().catch(console.error);
    }
  }
  
  /**
   * Get current user ID from the app context
   */
  private getCurrentUserId(): string | undefined {
    // Implementation depends on how user authentication is handled in the app
    try {
      const userData = localStorage.getItem('user_data');
      if (userData) {
        const user = JSON.parse(userData);
        return user.id;
      }
    } catch (error) {
      console.error('Error getting current user ID:', error);
    }
    return undefined;
  }
  
  /**
   * Get current store ID from the app context
   */
  private getCurrentStoreId(): string | undefined {
    // Implementation depends on how multi-store functionality is handled
    try {
      const storeData = localStorage.getItem('active_store');
      if (storeData) {
        const store = JSON.parse(storeData);
        return store.id;
      }
    } catch (error) {
      console.error('Error getting current store ID:', error);
    }
    return undefined;
  }
  
  /**
   * Save events to local storage
   */
  private saveToLocalStorage(): void {
    if (typeof window === 'undefined') return;
    
    try {
      localStorage.setItem(this.LOCAL_STORAGE_KEY, JSON.stringify(this.events));
    } catch (error) {
      console.error('Error saving printer analytics to local storage:', error);
    }
  }
  
  /**
   * Load events from local storage
   */
  private loadFromLocalStorage(): void {
    if (typeof window === 'undefined') return;
    
    try {
      const storedEvents = localStorage.getItem(this.LOCAL_STORAGE_KEY);
      if (storedEvents) {
        this.events = JSON.parse(storedEvents);
      }
    } catch (error) {
      console.error('Error loading printer analytics from local storage:', error);
      this.events = [];
    }
  }
  
  /**
   * Flush events to the server
   */
  public async flushEvents(): Promise<boolean> {
    if (this.events.length === 0) return true;
    
    try {
      const eventsToSend = [...this.events];
      
      // Send to server
      const response = await fetch(this.analyticsEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ events: eventsToSend }),
      });
      
      if (response.ok) {
        // Clear sent events
        this.events = this.events.filter(event => !eventsToSend.includes(event));
        this.saveToLocalStorage();
        return true;
      } else {
        console.error('Error sending printer analytics to server:', await response.text());
        return false;
      }
    } catch (error) {
      console.error('Failed to flush printer analytics events:', error);
      return false;
    }
  }
  
  /**
   * Get local analytics summary
   */
  public getLocalAnalyticsSummary(): PrinterAnalyticsSummary {
    const summary: PrinterAnalyticsSummary = {
      totalPrintAttempts: 0,
      successfulPrints: 0,
      failedPrints: 0,
      successRate: 0,
      averagePrintDuration: 0,
      errorBreakdown: {} as Record<PrinterErrorType, number>,
      printerUsage: {},
      dailyActivity: {},
      lastUpdated: Date.now()
    };
    
    // Initialize error breakdown
    Object.values(PrinterErrorType).forEach(type => {
      summary.errorBreakdown[type] = 0;
    });
    
    // Process events to build summary
    let totalDuration = 0;
    let durationCount = 0;
    
    for (const event of this.events) {
      // Count print attempts
      if (event.eventType === PrinterEventType.PRINT_START) {
        summary.totalPrintAttempts++;
        
        // Track printer usage
        if (event.printerName) {
          summary.printerUsage[event.printerName] = 
            (summary.printerUsage[event.printerName] || 0) + 1;
        }
        
        // Track daily activity
        const date = new Date(event.timestamp).toISOString().split('T')[0];
        summary.dailyActivity[date] = (summary.dailyActivity[date] || 0) + 1;
      }
      
      // Count successful prints
      if (event.eventType === PrinterEventType.PRINT_SUCCESS) {
        summary.successfulPrints++;
        
        // Track duration for average calculation
        if (event.duration) {
          totalDuration += event.duration;
          durationCount++;
        }
      }
      
      // Count failed prints and categorize errors
      if (event.eventType === PrinterEventType.PRINT_ERROR) {
        summary.failedPrints++;
        
        if (event.errorType) {
          summary.errorBreakdown[event.errorType] = 
            (summary.errorBreakdown[event.errorType] || 0) + 1;
        }
      }
    }
    
    // Calculate derived metrics
    if (summary.totalPrintAttempts > 0) {
      summary.successRate = summary.successfulPrints / summary.totalPrintAttempts;
    }
    
    if (durationCount > 0) {
      summary.averagePrintDuration = totalDuration / durationCount;
    }
    
    return summary;
  }
  
  /**
   * Clean up resources
   */
  public dispose(): void {
    if (this.flushInterval) {
      clearInterval(this.flushInterval);
      this.flushInterval = null;
    }
    
    // Try to flush any remaining events
    this.flushEvents().catch(console.error);
  }
}

// Export a singleton instance
export const printerAnalytics = PrinterAnalyticsService.getInstance();
