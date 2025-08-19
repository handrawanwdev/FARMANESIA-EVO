/**
 * Printer Error Handler Hook
 * 
 * This hook provides UI components with easy access to printer error handling,
 * connection state monitoring, and recovery options. It interfaces with the 
 * printer connection manager to provide user-friendly error messages and
 * recovery steps.
 */

import { useState, useEffect, useCallback } from 'react';
import { 
  printerConnectionManager, 
  ConnectionState, 
  PrinterError, 
  PrinterErrorCategory
} from '../../services/pos/printer-connection-manager';
import { PrinterDevice } from '../../services/pos/thermal-printer-service';

// Interface for error state
export interface PrinterErrorState {
  active: boolean;
  message: string;
  category: PrinterErrorCategory;
  recoverySteps: string[];
  canRecover: boolean;
  technicalDetails?: string;
}

// Interface for the hook return value
export interface PrinterErrorHandlerResult {
  // Connection state
  connectionState: ConnectionState;
  currentPrinter: PrinterDevice | null;
  isConnected: boolean;
  isConnecting: boolean;
  hasError: boolean;
  
  // Error information
  error: PrinterErrorState | null;
  
  // Error handling functions
  dismissError: () => void;
  attemptRecovery: () => void;
  
  // UI helpers
  getConnectionStateText: () => string;
  getErrorIcon: () => string;
  getConnectionStatusColor: () => string;
}

/**
 * Hook for handling printer errors in UI components
 */
export const usePrinterErrorHandler = (): PrinterErrorHandlerResult => {
  // State
  const [connectionState, setConnectionState] = useState<ConnectionState>(ConnectionState.DISCONNECTED);
  const [currentPrinter, setCurrentPrinter] = useState<PrinterDevice | null>(null);
  const [error, setError] = useState<PrinterErrorState | null>(null);
  
  // Derived state
  const isConnected = connectionState === ConnectionState.CONNECTED;
  const isConnecting = connectionState === ConnectionState.CONNECTING;
  const hasError = connectionState === ConnectionState.ERROR || error !== null;
  
  // Initialize state from connection manager
  useEffect(() => {
    const initialState = printerConnectionManager.getConnectionState();
    setConnectionState(initialState.state);
    setCurrentPrinter(initialState.printer);
    
    if (initialState.error) {
      setError({
        active: true,
        message: initialState.error.message,
        category: initialState.error.category,
        recoverySteps: initialState.error.recoverySteps || [],
        canRecover: initialState.error.recoverable,
        technicalDetails: initialState.error.technicalDetails
      });
    }
  }, []);
  
  // Listen for connection state changes
  useEffect(() => {
    const unsubscribe = printerConnectionManager.onStateChange((state, printer) => {
      setConnectionState(state);
      setCurrentPrinter(printer);
    });
    
    return unsubscribe;
  }, []);
  
  // Listen for errors
  useEffect(() => {
    const unsubscribe = printerConnectionManager.onError((error, printer) => {
      setError({
        active: true,
        message: error.message,
        category: error.category,
        recoverySteps: error.recoverySteps || [],
        canRecover: error.recoverable,
        technicalDetails: error.technicalDetails
      });
    });
    
    return unsubscribe;
  }, []);
  
  /**
   * Dismiss the current error
   */
  const dismissError = useCallback(() => {
    setError(null);
  }, []);
  
  /**
   * Attempt recovery from the error
   */
  const attemptRecovery = useCallback(() => {
    printerConnectionManager.triggerReconnect();
    
    // Keep the error visible, but update it to show recovery in progress
    if (error) {
      setError({
        ...error,
        message: 'Attempting to reconnect to the printer...',
        active: true
      });
    }
  }, [error]);
  
  /**
   * Get human-readable connection state text
   */
  const getConnectionStateText = useCallback(() => {
    switch (connectionState) {
      case ConnectionState.CONNECTED:
        return `Connected to ${currentPrinter?.name || 'printer'}`;
        
      case ConnectionState.CONNECTING:
        return 'Connecting to printer...';
        
      case ConnectionState.DISCONNECTING:
        return 'Disconnecting...';
        
      case ConnectionState.ERROR:
        return error?.message || 'Printer error';
        
      case ConnectionState.DISCONNECTED:
      default:
        return 'Not connected';
    }
  }, [connectionState, currentPrinter, error]);
  
  /**
   * Get appropriate icon for the current error
   */
  const getErrorIcon = useCallback(() => {
    if (!error) return 'printer-off';
    
    switch (error.category) {
      case PrinterErrorCategory.CONNECTION:
        return 'wifi-off';
        
      case PrinterErrorCategory.HARDWARE:
        return 'alert-triangle';
        
      case PrinterErrorCategory.PAPER:
        return 'file-x';
        
      case PrinterErrorCategory.PERMISSION:
        return 'shield-off';
        
      case PrinterErrorCategory.DATA:
        return 'file-warning';
        
      default:
        return 'alert-circle';
    }
  }, [error]);
  
  /**
   * Get color based on connection status for UI elements
   */
  const getConnectionStatusColor = useCallback(() => {
    switch (connectionState) {
      case ConnectionState.CONNECTED:
        return 'green';
        
      case ConnectionState.CONNECTING:
      case ConnectionState.DISCONNECTING:
        return 'orange';
        
      case ConnectionState.ERROR:
        return 'red';
        
      case ConnectionState.DISCONNECTED:
      default:
        return 'gray';
    }
  }, [connectionState]);
  
  return {
    // Connection state
    connectionState,
    currentPrinter,
    isConnected,
    isConnecting,
    hasError,
    
    // Error information
    error,
    
    // Error handling functions
    dismissError,
    attemptRecovery,
    
    // UI helpers
    getConnectionStateText,
    getErrorIcon,
    getConnectionStatusColor
  };
};

export default usePrinterErrorHandler;
