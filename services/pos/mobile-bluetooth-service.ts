/**
 * Mobile Bluetooth Printer Service
 * 
 * This service provides specialized support for Bluetooth thermal printers on mobile devices
 * using the Web Bluetooth API. It includes device discovery, connection management,
 * and mobile-optimized printing.
 */

import logger from '../../lib/logger';
import { printerAnalytics, PrinterEventType, PrinterErrorType } from './printer-analytics-service';
import { PrinterDevice, PrintOptions } from './thermal-printer-service';

const SERVICE_NAME = 'mobile-bluetooth-service';

// Bluetooth service UUIDs for common thermal printers
const PRINTER_SERVICE_UUIDS = [
  '000018f0-0000-1000-8000-00805f9b34fb', // Common thermal printer service
  '49535343-fe7d-4ae5-8fa9-9fafd205e455', // ESC/POS printer service
  'e7810a71-73ae-499d-8c15-faa9aef0c3f2', // STAR printers
  '00001101-0000-1000-8000-00805f9b34fb'  // Serial Port Profile (SPP)
];

// Printer characteristic UUIDs
const PRINTER_CHARACTERISTIC_UUIDS = {
  WRITE: '00002af1-0000-1000-8000-00805f9b34fb',
  READ: '00002af0-0000-1000-8000-00805f9b34fb',
  NOTIFY: '00002af2-0000-1000-8000-00805f9b34fb'
};

export interface BluetoothPrinterState {
  device: any | null;
  server: any | null;
  service: any | null;
  writeCharacteristic: any | null;
  notifyCharacteristic: any | null;
  connected: boolean;
  connecting: boolean;
  error: string | null;
  reconnectAttempts: number;
}

/**
 * Mobile Bluetooth Printer Service specifically optimized for mobile browsers
 */
export class MobileBluetoothService {
  private static instance: MobileBluetoothService;
  private printerState: BluetoothPrinterState;
  private reconnectionTimer: any = null;
  private maxReconnectAttempts: number = 5;
  private reconnectDelay: number = 2000; // ms
  private storedDeviceIds: string[] = [];
  
  private constructor() {
    this.printerState = {
      device: null,
      server: null,
      service: null,
      writeCharacteristic: null,
      notifyCharacteristic: null,
      connected: false,
      connecting: false,
      error: null,
      reconnectAttempts: 0
    };
    
    this.initialize();
  }
  
  /**
   * Get singleton instance
   */
  public static getInstance(): MobileBluetoothService {
    if (!MobileBluetoothService.instance) {
      MobileBluetoothService.instance = new MobileBluetoothService();
    }
    return MobileBluetoothService.instance;
  }
  
  /**
   * Initialize service and load any saved devices
   */
  private initialize(): void {
    logger.info(`[${SERVICE_NAME}] Initializing Mobile Bluetooth Service`);
    
    // Check if Web Bluetooth API is available
    if (typeof navigator !== 'undefined' && 'bluetooth' in navigator) {
      logger.info(`[${SERVICE_NAME}] Web Bluetooth API is available`);
    } else {
      logger.warn(`[${SERVICE_NAME}] Web Bluetooth API is not available on this device/browser`);
    }
    
    // Load stored device IDs from localStorage
    this.loadStoredDeviceIds();
    
    // Listen for device connection/disconnection events
    this.setupConnectionListeners();
  }
  
  /**
   * Check if Web Bluetooth is supported on this device/browser
   */
  public isSupported(): boolean {
    return typeof navigator !== 'undefined' && 'bluetooth' in navigator;
  }
  
  /**
   * Discover available Bluetooth printers
   */
  public async discoverPrinters(): Promise<PrinterDevice[]> {
    try {
      if (!this.isSupported()) {
        throw new Error('Web Bluetooth API is not supported in this browser/device');
      }
      
      logger.info(`[${SERVICE_NAME}] Starting printer discovery`);
      this.printerState.connecting = true;
      
      // Use the Web Bluetooth API to request a device
      const device = await (navigator as any).bluetooth.requestDevice({
        filters: [
          { services: PRINTER_SERVICE_UUIDS },
          // Include previously connected devices by their IDs
          ...this.storedDeviceIds.map(id => ({ deviceId: id }))
        ],
        // Fallback to accept all printers if filters don't match anything
        acceptAllDevices: this.storedDeviceIds.length === 0
      });
      
      if (!device) {
        throw new Error('No printer selected');
      }
      
      // Convert to our PrinterDevice format
      const printer: PrinterDevice = {
        deviceId: device.id,
        name: device.name || 'Unknown Bluetooth Printer',
        connected: device.gatt?.connected || false,
        type: 'bluetooth'
      };
      
      // Store this device ID for future connections
      this.addStoredDeviceId(device.id);
      
      logger.info(`[${SERVICE_NAME}] Discovered printer: ${printer.name}`);
      
      // Track discovery
      printerAnalytics.trackDiscovery(1, {
        methodUsed: 'webBluetooth',
        deviceName: device.name,
        deviceId: device.id,
        isMobileDevice: this.isMobileDevice()
      });
      
      this.printerState.connecting = false;
      return [printer];
    } catch (error) {
      this.printerState.connecting = false;
      this.printerState.error = error instanceof Error ? error.message : 'Unknown error during discovery';
      
      logger.error(`[${SERVICE_NAME}] Error discovering printers`, { 
        error: this.printerState.error 
      });
      
      // Track error
      printerAnalytics.trackError(
        PrinterErrorType.DISCOVERY_ERROR,
        this.printerState.error,
        { methodUsed: 'webBluetooth', isMobileDevice: this.isMobileDevice() }
      );
      
      return [];
    }
  }
  
  /**
   * Connect to a Bluetooth printer
   */
  public async connectToPrinter(printer: PrinterDevice): Promise<boolean> {
    try {
      if (!this.isSupported()) {
        throw new Error('Web Bluetooth API is not supported in this browser/device');
      }
      
      logger.info(`[${SERVICE_NAME}] Connecting to Bluetooth printer: ${printer.name}`);
      this.printerState.connecting = true;
      this.printerState.error = null;
      
      // Get existing device or discover new one
      let device;
      
      if (this.printerState.device && this.printerState.device.id === printer.deviceId) {
        device = this.printerState.device;
      } else {
        // Try to retrieve device by ID if it was previously paired
        try {
          device = await (navigator as any).bluetooth.getDevices()
            .then((devices: any[]) => devices.find(d => d.id === printer.deviceId));
        } catch (e) {
          // If getDevices isn't supported or fails, we'll need to discover again
          logger.warn(`[${SERVICE_NAME}] Could not retrieve device by ID, will try discovery`, { error: e });
        }
        
        // If still no device, we need to discover
        if (!device) {
          const discoveredPrinters = await this.discoverPrinters();
          if (discoveredPrinters.length === 0) {
            throw new Error('No printers discovered');
          }
          device = await (navigator as any).bluetooth.getDevices()
            .then((devices: any[]) => devices.find(d => d.id === discoveredPrinters[0].deviceId));
        }
      }
      
      if (!device) {
        throw new Error('Unable to find printer device');
      }
      
      // Connect to the GATT server
      const server = await device.gatt?.connect();
      
      // Get the primary service
      let service = null;
      for (const serviceUUID of PRINTER_SERVICE_UUIDS) {
        try {
          service = await server.getPrimaryService(serviceUUID);
          if (service) break;
        } catch (e) {
          // Try next service UUID
          logger.debug(`[${SERVICE_NAME}] Service ${serviceUUID} not available, trying next`);
        }
      }
      
      if (!service) {
        throw new Error('Printer service not found');
      }
      
      // Get characteristics
      const writeCharacteristic = await service.getCharacteristic(PRINTER_CHARACTERISTIC_UUIDS.WRITE);
      
      // Get notify characteristic if available
      let notifyCharacteristic = null;
      try {
        notifyCharacteristic = await service.getCharacteristic(PRINTER_CHARACTERISTIC_UUIDS.NOTIFY);
        // Start notifications
        await notifyCharacteristic.startNotifications();
        notifyCharacteristic.addEventListener('characteristicvaluechanged', this.handleNotification.bind(this));
      } catch (e) {
        // Notify characteristic is optional
        logger.debug(`[${SERVICE_NAME}] Notify characteristic not available`);
      }
      
      // Update state
      this.printerState = {
        ...this.printerState,
        device,
        server,
        service,
        writeCharacteristic,
        notifyCharacteristic,
        connected: true,
        connecting: false,
        error: null,
        reconnectAttempts: 0
      };
      
      logger.info(`[${SERVICE_NAME}] Connected to Bluetooth printer: ${device.name}`);
      
      // Track connection success
      printerAnalytics.trackConnection(
        true,
        device.id,
        device.name,
        'bluetooth',
        { 
          connectionMethod: 'webBluetooth',
          isMobileDevice: this.isMobileDevice()
        }
      );
      
      return true;
    } catch (error) {
      this.printerState.connecting = false;
      this.printerState.connected = false;
      this.printerState.error = error instanceof Error ? error.message : 'Unknown error during connection';
      
      logger.error(`[${SERVICE_NAME}] Error connecting to printer`, { 
        error: this.printerState.error,
        printer: printer.name 
      });
      
      // Track connection error
      printerAnalytics.trackConnection(
        false,
        printer.deviceId,
        printer.name,
        'bluetooth',
        { 
          errorMessage: this.printerState.error,
          connectionMethod: 'webBluetooth',
          isMobileDevice: this.isMobileDevice()
        }
      );
      
      return false;
    }
  }
  
  /**
   * Send data to the printer
   */
  public async sendData(data: Uint8Array): Promise<boolean> {
    try {
      if (!this.printerState.connected || !this.printerState.writeCharacteristic) {
        throw new Error('Not connected to a printer');
      }
      
      // For larger data, we need to chunk it to avoid Bluetooth packet size limitations
      const CHUNK_SIZE = 512; // Common MTU size for Bluetooth
      
      for (let i = 0; i < data.length; i += CHUNK_SIZE) {
        const chunk = data.slice(i, i + CHUNK_SIZE);
        await this.printerState.writeCharacteristic.writeValue(chunk);
        
        // Small delay to avoid overwhelming the printer
        await new Promise(resolve => setTimeout(resolve, 50));
      }
      
      logger.debug(`[${SERVICE_NAME}] Data sent to printer successfully`);
      
      // Track print success
      printerAnalytics.trackEvent(
        PrinterEventType.PRINT_SUCCESS,
        {
          printMethod: 'bluetooth',
          dataSize: data.length,
          deviceName: this.printerState.device?.name || 'Unknown',
          deviceId: this.printerState.device?.id || 'Unknown'
        }
      );
      
      return true;
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Unknown error sending data';
      logger.error(`[${SERVICE_NAME}] Error sending data to printer`, { error: errorMsg });
      
      // Track print error
      printerAnalytics.trackError(
        PrinterErrorType.PRINT_ERROR,
        errorMsg,
        {
          printMethod: 'bluetooth',
          deviceName: this.printerState.device?.name || 'Unknown',
          deviceId: this.printerState.device?.id || 'Unknown',
          connectionState: this.getConnectionStateString()
        }
      );
      
      // Attempt reconnection if it seems to be a connection issue
      if (errorMsg.includes('disconnect') || !this.printerState.device?.gatt?.connected) {
        this.attemptReconnection();
      }
      
      return false;
    }
  }
  
  /**
   * Disconnect from the current printer
   */
  public async disconnect(): Promise<void> {
    if (this.reconnectionTimer) {
      clearTimeout(this.reconnectionTimer);
      this.reconnectionTimer = null;
    }
    
    if (this.printerState.device && this.printerState.connected) {
      logger.info(`[${SERVICE_NAME}] Disconnecting from printer: ${this.printerState.device.name}`);
      
      try {
        // Stop notifications if active
        if (this.printerState.notifyCharacteristic) {
          try {
            await this.printerState.notifyCharacteristic.stopNotifications();
          } catch (e) {
            // Ignore errors when stopping notifications
          }
        }
        
        // Disconnect from GATT server
        if (this.printerState.server) {
          this.printerState.server.disconnect();
        }
      } catch (error) {
        logger.warn(`[${SERVICE_NAME}] Error during disconnect`, { error });
      }
    }
    
    // Reset state
    this.printerState = {
      device: null,
      server: null,
      service: null,
      writeCharacteristic: null,
      notifyCharacteristic: null,
      connected: false,
      connecting: false,
      error: null,
      reconnectAttempts: 0
    };
    
    logger.info(`[${SERVICE_NAME}] Disconnected from printer`);
  }
  
  /**
   * Get current connection state
   */
  public getConnectionState(): { connected: boolean; connecting: boolean; error: string | null } {
    return {
      connected: this.printerState.connected,
      connecting: this.printerState.connecting,
      error: this.printerState.error
    };
  }
  
  /**
   * Get connection state as a string
   */
  private getConnectionStateString(): string {
    if (this.printerState.connecting) return 'connecting';
    if (this.printerState.connected) return 'connected';
    return 'disconnected';
  }
  
  /**
   * Attempt to reconnect to the printer
   */
  private async attemptReconnection(): Promise<void> {
    if (
      this.printerState.reconnectAttempts >= this.maxReconnectAttempts || 
      this.printerState.connecting ||
      !this.printerState.device
    ) {
      return;
    }
    
    this.printerState.reconnectAttempts++;
    this.printerState.connecting = true;
    
    logger.info(
      `[${SERVICE_NAME}] Attempting to reconnect to printer (${this.printerState.reconnectAttempts}/${this.maxReconnectAttempts})`
    );
    
    // Use exponential backoff for reconnect delay
    const delay = this.reconnectDelay * Math.pow(1.5, this.printerState.reconnectAttempts - 1);
    
    this.reconnectionTimer = setTimeout(async () => {
      try {
        // Try to reconnect
        if (this.printerState.device) {
          const server = await this.printerState.device.gatt?.connect();
          
          if (server) {
            // Reconnected successfully, now get services and characteristics again
            let service = null;
            for (const serviceUUID of PRINTER_SERVICE_UUIDS) {
              try {
                service = await server.getPrimaryService(serviceUUID);
                if (service) break;
              } catch (e) {
                // Try next service UUID
              }
            }
            
            if (!service) {
              throw new Error('Printer service not found');
            }
            
            const writeCharacteristic = await service.getCharacteristic(PRINTER_CHARACTERISTIC_UUIDS.WRITE);
            
            // Update state
            this.printerState = {
              ...this.printerState,
              server,
              service,
              writeCharacteristic,
              connected: true,
              connecting: false,
              error: null
            };
            
            logger.info(`[${SERVICE_NAME}] Reconnected to printer: ${this.printerState.device.name}`);
            
            // Track reconnection success
            printerAnalytics.trackEvent(
              PrinterEventType.RECONNECT_SUCCESS,
              {
                deviceName: this.printerState.device.name,
                deviceId: this.printerState.device.id,
                reconnectAttempt: this.printerState.reconnectAttempts
              }
            );
            
            return;
          }
        }
        
        throw new Error('Reconnection failed');
      } catch (error) {
        this.printerState.connecting = false;
        this.printerState.connected = false;
        this.printerState.error = `Reconnect attempt ${this.printerState.reconnectAttempts} failed`;
        
        logger.warn(`[${SERVICE_NAME}] Reconnection attempt failed`, { 
          attempt: this.printerState.reconnectAttempts,
          error
        });
        
        // Track reconnection failure
        printerAnalytics.trackError(
          PrinterErrorType.RECONNECT_ERROR,
          this.printerState.error,
          {
            deviceName: this.printerState.device?.name || 'Unknown',
            deviceId: this.printerState.device?.id || 'Unknown',
            reconnectAttempt: this.printerState.reconnectAttempts
          }
        );
        
        // Try again if we haven't reached max attempts
        if (this.printerState.reconnectAttempts < this.maxReconnectAttempts) {
          this.attemptReconnection();
        }
      }
    }, delay);
  }
  
  /**
   * Handle notification from the printer
   */
  private handleNotification(event: any): void {
    const value = event.target.value;
    if (value && value.byteLength > 0) {
      // Process printer status notifications
      // This would implement printer-specific status code parsing
      logger.debug(`[${SERVICE_NAME}] Received notification from printer`, {
        dataLength: value.byteLength
      });
    }
  }
  
  /**
   * Setup connection event listeners
   */
  private setupConnectionListeners(): void {
    if (typeof navigator !== 'undefined' && 'bluetooth' in navigator) {
      // Listen for any disconnection events
      (navigator as any).bluetooth?.addEventListener('disconnected', (event: any) => {
        const device = event.device;
        if (device && this.printerState.device && device.id === this.printerState.device.id) {
          logger.warn(`[${SERVICE_NAME}] Device disconnected: ${device.name}`);
          
          this.printerState.connected = false;
          this.printerState.error = 'Device disconnected';
          
          // Track disconnection
          printerAnalytics.trackEvent(
            PrinterEventType.DISCONNECTED,
            {
              deviceName: device.name,
              deviceId: device.id,
              reason: 'device_disconnected'
            }
          );
          
          // Try to reconnect automatically
          this.attemptReconnection();
        }
      });
    }
  }
  
  /**
   * Load stored device IDs from localStorage
   */
  private loadStoredDeviceIds(): void {
    if (typeof window !== 'undefined' && window.localStorage) {
      const storedIds = localStorage.getItem('bluetooth_printer_ids');
      if (storedIds) {
        try {
          this.storedDeviceIds = JSON.parse(storedIds);
          logger.debug(`[${SERVICE_NAME}] Loaded ${this.storedDeviceIds.length} stored device IDs`);
        } catch (error) {
          logger.warn(`[${SERVICE_NAME}] Error parsing stored device IDs`, { error });
          this.storedDeviceIds = [];
        }
      }
    }
  }
  
  /**
   * Add a device ID to storage
   */
  private addStoredDeviceId(deviceId: string): void {
    if (!this.storedDeviceIds.includes(deviceId)) {
      this.storedDeviceIds.push(deviceId);
      
      if (typeof window !== 'undefined' && window.localStorage) {
        localStorage.setItem('bluetooth_printer_ids', JSON.stringify(this.storedDeviceIds));
        logger.debug(`[${SERVICE_NAME}] Added device ID to storage: ${deviceId}`);
      }
    }
  }
  
  /**
   * Check if running on a mobile device
   */
  private isMobileDevice(): boolean {
    if (typeof navigator === 'undefined') return false;
    
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
  }
}

// Export singleton instance
export const mobileBluetoothService = MobileBluetoothService.getInstance();
export default mobileBluetoothService;
