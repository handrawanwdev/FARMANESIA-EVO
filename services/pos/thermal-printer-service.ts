// Add type definitions for the Web Serial API
declare global {
  interface Navigator {
    serial: {
      requestPort: (options?: { filters: Array<{ usbVendorId: number }> }) => Promise<any>;
      getPorts: () => Promise<any[]>;
    };
  }
}

// Use correct path for imports
import logger from '../../lib/logger';
import { printerAnalytics, PrinterEventType, PrinterErrorType } from './printer-analytics-service';
import receiptTemplateService, { 
  ReceiptTemplate, 
  TemplateSection, 
  TemplateSectionType, 
  TemplateAlignment, 
  TemplateFontSize, 
  TemplateFontStyle 
} from './receipt-template-service';

// Configure service name for logs
const SERVICE_NAME = 'thermal-printer-service';

// Types for thermal printers
export interface PrinterDevice {
  deviceId: string;
  name: string;
  connected: boolean;
  type: 'usb' | 'bluetooth' | 'network';
  address?: string;
}

export interface PrintOptions {
  copies?: number;
  width?: number; // in mm
  characterSet?: string;
  silent?: boolean; // Don`t show printer selection dialog
}

export interface PrintContent {
  text: string;
  style?: `normal` | `bold` | `italic` | `underline`;
  align?: `left` | `center` | `right`;
  size?: `small` | `normal` | `large`;
}

export interface ReceiptData {
  headerImage?: string; // Base64 encoded image
  storeName: string;
  storeAddress: string;
  storePhone?: string;
  receiptTitle: string;
  receiptNumber: string;
  date: string;
  cashier: string;
  items: Array<{
    name: string;
    quantity: number;
    price: number;
    subtotal: number;
  }>;
  subtotal: number;
  discountAmount?: number;
  taxAmount?: number;
  total: number;
  paymentMethod: string;
  amountPaid?: number;
  change?: number;
  footerText?: string;
  barcode?: string; // Receipt barcode or QR code
  // Optional field to specify a custom template to use
  customTemplateId?: string;
}

/**
 * Thermal Printer Service
 * 
 * This service provides an interface for interacting with thermal printers
 * using the Web Serial API, ESC/POS commands, and various printer libraries.
 * 
 * It supports direct printing to USB, Bluetooth, and network printers.
 */
export class ThermalPrinterService {
  private selectedPrinter: PrinterDevice | null = null;
  private defaultOptions: PrintOptions = {
    copies: 1,
    width: 58, // Standard 58mm receipt paper
    characterSet: 'PC437_USA', // Standard US charset
    silent: false
  };
  private port: any = null; // Serial port object
  
  constructor() {
    this.initService();
    // Initialize analytics service
    printerAnalytics.initialize();
  }
  
  private initService() {
    // Check if Web Serial API is available
    if (typeof navigator !== 'undefined' && navigator.serial) {
      logger.info(`[${SERVICE_NAME}] Web Serial API is available`);
    } else {
      logger.warn(`[${SERVICE_NAME}] Web Serial API is not available. Falling back to alternative methods.`);
    }
    
    // Try to load previously connected printer from localStorage
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        const savedPrinter = localStorage.getItem('selectedPrinter');
        if (savedPrinter) {
          this.selectedPrinter = JSON.parse(savedPrinter);
          logger.info(`[${SERVICE_NAME}] Loaded saved printer`, { printer: this.selectedPrinter?.name });
        }
      } catch (error) {
        logger.error(`[${SERVICE_NAME}] Failed to load saved printer`, { error });
      }
    }
  }
  
  /**
   * Get available printers
   * Uses Web Serial API, Web Bluetooth API, or network discovery
   */
  async getAvailablePrinters(): Promise<PrinterDevice[]> {
    const printers: PrinterDevice[] = [];
    
    try {
      // USB printers via Web Serial API
      if (navigator.serial) {
        const ports = await navigator.serial.getPorts();
        for (let i = 0; i < ports.length; i++) {
          const port = ports[i];
          const info = port.getInfo();
          
          printers.push({
            deviceId: `usb-${info.usbVendorId}-${info.usbProductId}`,
            name: `USB Printer ${i + 1}`,
            connected: true,
            type: `usb`
          });
        }
      }
      
      // Bluetooth printers
      // This is a simplified version - actual implementation would use Web Bluetooth API
      // which requires user permission to scan for devices
      
      // Network printers (simplified simulation)
      // In a real implementation, this would use network discovery protocols
      
      // Add some mock printers for testing
      if (printers.length === 0) {
        printers.push(
          {
            deviceId: `mock-usb-1`,
            name: `Mock USB Printer`,
            connected: true,
            type: `usb`
          },
          {
            deviceId: `mock-bt-1`,
            name: `Mock Bluetooth Printer`,
            connected: false,
            type: `bluetooth`
          },
          {
            deviceId: `mock-net-1`,
            name: `Mock Network Printer`,
            connected: true,
            type: `network`,
            address: `192.168.1.100`
          }
        );
      }
      
      // Track discovery event
      printerAnalytics.trackDiscovery(printers.length, {
        methodUsed: navigator.serial ? `webserial` : `mock`,
        browserType: typeof navigator !== `undefined` ? navigator.userAgent : `unknown`
      });
      
      logger.info(`[${SERVICE_NAME}] Found ${printers.length} printers`);
      return printers;
    } catch (error) {
      logger.error(`[${SERVICE_NAME}] Failed to get available printers`, { error });
      return [];
    }
  }
  
  /**
   * Select a printer to use
   */
  async selectPrinter(printer: PrinterDevice): Promise<boolean> {
    try {
      this.selectedPrinter = printer;
      
      // Save to localStorage for future use
      if (typeof window !== 'undefined' && window.localStorage) {
        localStorage.setItem('selectedPrinter', JSON.stringify(printer));
      }
      
      // Try to connect to the printer
      const connected = await this.connectToPrinter(printer);
      
      // Track connection event
      printerAnalytics.trackConnection(
        connected,
        printer.deviceId,
        printer.name,
        printer.type,
        {
          storedInLocalStorage: true,
          connectionMethod: printer.type
        }
      );
      
      logger.info(`[${SERVICE_NAME}] Printer selected successfully`, { printer: printer.name });
      return connected;
    } catch (error) {
      logger.error(`[${SERVICE_NAME}] Failed to select printer`, { error, printer: printer.name });
      
      // Track connection error
      printerAnalytics.trackConnection(
        false,
        printer.deviceId,
        printer.name,
        printer.type,
        {
          errorMessage: error instanceof Error ? error.message : `Unknown error`,
          connectionMethod: printer.type
        }
      );
      
      return false;
    }
  }
  
  /**
   * Connect to the selected printer
   */
  private async connectToPrinter(printer: PrinterDevice): Promise<boolean> {
    try {
      if (printer.type === 'usb' && navigator.serial) {
        // For real devices, we would filter by vendor and product ID
        // Request port access from user
        this.port = await navigator.serial.requestPort();
        await this.port.open({ baudRate: 9600 });
        logger.info(`[${SERVICE_NAME}] Connected to USB printer`);
        return true;
      } else if (printer.type === 'bluetooth') {
        // Web Bluetooth API implementation would go here
        logger.info(`[${SERVICE_NAME}] Bluetooth printer connection simulated`);
        return true;
      } else if (printer.type === 'network') {
        // Network printer connection would go here
        logger.info(`[${SERVICE_NAME}] Network printer connection simulated`);
        return true;
      }
      
      // For mock printers, just simulate connection
      logger.info(`[${SERVICE_NAME}] Simulated connection to printer`, { printer: printer.name });
      return true;
    } catch (error) {
      logger.error(`[${SERVICE_NAME}] Failed to connect to printer`, { error, printer: printer.name });
      return false;
    }
  }
  
  /**
   * Print raw text to the selected printer
   */
  async printRawText(text: string, options?: PrintOptions): Promise<boolean> {
    const mergedOptions = { ...this.defaultOptions, ...options };
    let printJobId: string | undefined;
    const startTime = Date.now();
    
    try {
      if (!this.selectedPrinter) {
        const printers = await this.getAvailablePrinters();
        if (printers.length > 0) {
          await this.selectPrinter(printers[0]);
        } else {
          throw new Error('No printer available');
        }
      }
      
      logger.info(`[${SERVICE_NAME}] Printing raw text`, { 
        printer: this.selectedPrinter?.name,
        textLength: text.length,
        options: mergedOptions
      });
      
      // Track print start
      if (this.selectedPrinter) {
        printJobId = printerAnalytics.trackPrintStart(
          this.selectedPrinter.deviceId,
          this.selectedPrinter.name,
          `raw_text`,
          text.length,
          { options: mergedOptions }
        );
      }
      
      // For real implementation, we would send ESC/POS commands
      // Convert text to printer commands
      const commands = this.textToEscPosCommands(text);
      
      // Send to printer based on type
      if (this.selectedPrinter?.type === 'usb' && this.port) {
        const writer = this.port.writable.getWriter();
        await writer.write(commands);
        writer.releaseLock();
        
        logger.info(`[${SERVICE_NAME}] Text sent to USB printer successfully`);
        
        // Track successful print and duration
        if (this.selectedPrinter && printJobId) {
          const duration = Date.now() - startTime;
          printerAnalytics.trackPrintSuccess(
            printJobId,
            this.selectedPrinter.deviceId,
            this.selectedPrinter.name,
            duration,
            { method: `usb_direct`, contentSize: commands.length }
          );
        }
        
        return true;
      } else {
        // For mock or other printer types, simulate printing
        logger.info(`[${SERVICE_NAME}] Simulated printing raw text`, { printer: this.selectedPrinter?.name });
        
        // In development, show the text in console
        if (process.env.NODE_ENV !== 'production') {
          console.log('---- THERMAL PRINTER OUTPUT ----');
          console.log(text);
          console.log('------------------------------');
        }
        
        // Add a small delay to simulate actual printing
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // Track successful print
        if (this.selectedPrinter && printJobId) {
          const duration = Date.now() - startTime;
          printerAnalytics.trackPrintSuccess(
            printJobId,
            this.selectedPrinter.deviceId,
            this.selectedPrinter.name,
            duration,
            { method: `simulated`, contentType: `text/plain` }
          );
        }
        
        return true;
      }
    } catch (error) {
      logger.error(`[${SERVICE_NAME}] Failed to print raw text`, { error });
      
      // Track print error
      if (this.selectedPrinter && printJobId) {
        const errorMessage = error instanceof Error ? error.message : `Unknown error`;
        printerAnalytics.trackPrintError(
          printJobId,
          this.selectedPrinter.deviceId,
          this.selectedPrinter.name,
          error instanceof Error && error.name === `TimeoutError` 
            ? PrinterErrorType.TIMEOUT 
            : PrinterErrorType.UNKNOWN,
          errorMessage,
          { textLength: text.length }
        );
      }
      
      return false;
    }
  }
  
  /**
   * Get a printer width option from paper width
   * This handles converting mm to default print options
   */
  private getPrinterWidthOption(paperWidthMm: number): number {
    // Convert to standard width option
    if (paperWidthMm === 80) {
      return 48; // Characters per line for 80mm paper
    } else {
      return 32; // Default to 58mm width (32 chars)
    }
  }

  /**
   * Initialize the template service if needed
   */
  private ensureTemplateServiceInitialized(): void {
    // Make sure the receipt template service is initialized
    if (!receiptTemplateService) {
      logger.error(`[${SERVICE_NAME}] Receipt template service not available`);
      return;
    }

    // Initialize the service if it`s not already
    try {
      receiptTemplateService.initialize();
    } catch (error) {
      logger.error(`[${SERVICE_NAME}] Failed to initialize receipt template service`, { error });
    }
  }

  /**
   * Print a structured receipt based on receipt data and template
   */
  async printReceipt(receipt: ReceiptData, options?: PrintOptions): Promise<boolean> {
    let printJobId: string | undefined;
    const startTime = Date.now();
    
    try {
      // Initialize template service
      this.ensureTemplateServiceInitialized();
      
      // Use custom template if provided, otherwise use default template for paper width
      const paperWidth = options?.width || this.defaultOptions.width;
      let template: ReceiptTemplate | undefined;
      
      if (receipt.customTemplateId) {
        // Get the specified template
        template = receiptTemplateService.getTemplateById(receipt.customTemplateId);
        if (!template) {
          logger.warn(`[${SERVICE_NAME}] Custom template not found, using default`, { templateId: receipt.customTemplateId });
        }
      }
      
      // Fallback to default template if custom one is not found
      if (!template) {
        template = receiptTemplateService.getDefaultTemplate(paperWidth);
      }
      
      // Log which template is being used
      logger.info(`[${SERVICE_NAME}] Using receipt template`, { 
        templateId: template.id, 
        templateName: template.name,
        paperWidth: template.paperWidth 
      });

      // Set the paper width option based on the template
      const updatedOptions = {
        ...options,
        width: template.paperWidth,
        characterSet: template.characterSet || options?.characterSet || this.defaultOptions.characterSet
      };
      
      // Convert receipt template to formatted text using the selected template
      const formattedText = this.formatReceiptFromTemplate(receipt, template);
      
      // Track print start with receipt metadata if printer is selected
      if (this.selectedPrinter) {
        printJobId = printerAnalytics.trackPrintStart(
          this.selectedPrinter.deviceId,
          this.selectedPrinter.name,
          `receipt`,
          formattedText.length,
          { 
            receiptNumber: receipt.receiptNumber,
            totalAmount: receipt.total,
            paymentMethod: receipt.paymentMethod,
            itemCount: receipt.items.length,
            templateId: template.id,
            paperWidth: template.paperWidth,
            options: updatedOptions
          }
        );
      }
      
      // Print the formatted text
      return await this.printRawText(formattedText, updatedOptions);
    } catch (error) {
      logger.error(`[${SERVICE_NAME}] Failed to print receipt`, { error });
      
      // Track receipt print error
      if (this.selectedPrinter && printJobId) {
        const errorMessage = error instanceof Error ? error.message : `Unknown error`;
        printerAnalytics.trackPrintError(
          printJobId,
          this.selectedPrinter.deviceId,
          this.selectedPrinter.name,
          PrinterErrorType.UNKNOWN,
          errorMessage,
          { receiptNumber: receipt.receiptNumber }
        );
      }
      
      return false;
    }
  }
  
  /**
   * Format receipt template to text (legacy format - for backwards compatibility)
   */
  formatReceiptText(receipt: ReceiptData): string {
    let text = '';
    
    // Store header
    text += this.centerText(receipt.storeName.toUpperCase()) + `\n`;
    text += this.centerText(receipt.storeAddress) + `\n`;
    if (receipt.storePhone) {
      text += this.centerText(receipt.storePhone) + `\n`;
    }
    text += this.divider() + `\n`;
    
    // Receipt details
    text += this.centerText(receipt.receiptTitle.toUpperCase()) + `\n`;
    text += `No: ${receipt.receiptNumber}\n`;
    text += `Tanggal: ${receipt.date}\n`;
    text += `Kasir: ${receipt.cashier}\n`;
    text += this.divider() + `\n`;
    
    // Items
    receipt.items.forEach(item => {
      text += `${item.name}\n`;
      text += `${item.quantity} x ${this.formatCurrency(item.price)}`;
      text += this.alignRight(this.formatCurrency(item.subtotal)) + `\n`;
    });
    
    text += this.divider() + `\n`;
    
    // Totals
    text += `Subtotal:${this.alignRight(this.formatCurrency(receipt.subtotal))}\n`;
    
    if (receipt.discountAmount && receipt.discountAmount > 0) {
      text += `Diskon:${this.alignRight(this.formatCurrency(receipt.discountAmount))}\n`;
    }
    
    if (receipt.taxAmount && receipt.taxAmount > 0) {
      text += `Pajak:${this.alignRight(this.formatCurrency(receipt.taxAmount))}\n`;
    }
    
    text += `TOTAL:${this.alignRight(this.formatCurrency(receipt.total))}\n`;
    text += this.divider() + `\n`;
    
    // Payment details
    text += `Pembayaran: ${receipt.paymentMethod}\n`;
    
    if (receipt.paymentMethod.toLowerCase().includes(`tunai`) && receipt.amountPaid) {
      text += `Dibayar:${this.alignRight(this.formatCurrency(receipt.amountPaid))}\n`;
      text += `Kembali:${this.alignRight(this.formatCurrency(receipt.change || 0))}\n`;
    }
    
    text += this.divider() + `\n`;
    
    // Footer
    if (receipt.footerText) {
      text += this.centerText(receipt.footerText) + `\n`;
    }
    
    text += this.centerText(`Terima Kasih`) + `\n`;
    
    return text;
  }

  /**
   * Format receipt using a custom template
   * @param receipt The receipt data
   * @param template The custom template to use
   */
  formatReceiptFromTemplate(receipt: ReceiptData, template: ReceiptTemplate): string {
    let text = '';
    const lineWidth = this.getPrinterWidthOption(template.paperWidth);
    
    // Get ordered visible sections
    const orderedSections = template.sections
      .filter((section: TemplateSection) => section.visible)
      .sort((a: TemplateSection, b: TemplateSection) => a.order - b.order);
    
    // Process each section according to its type and settings
    for (const section of orderedSections) {
      // Add padding (top)
      if (section.padding?.top) {
        text += '\n'.repeat(section.padding.top);
      }
      
      switch (section.type) {
        case TemplateSectionType.HEADER:
          text += this.formatSectionWithAlignment(
            receipt.storeName.toUpperCase(),
            section.alignment || TemplateAlignment.CENTER,
            section.fontSize || TemplateFontSize.LARGE,
            section.fontStyle || TemplateFontStyle.BOLD,
            lineWidth
          ) + '\n';
          break;
          
        case TemplateSectionType.LOGO:
          // Logo would require image processing, which is simplified here
          if (receipt.headerImage) {
            text += '[LOGO IMAGE]\n';
          }
          break;
          
        case TemplateSectionType.STORE_INFO:
          text += this.formatSectionWithAlignment(
            receipt.storeAddress,
            section.alignment || TemplateAlignment.CENTER,
            section.fontSize || TemplateFontSize.NORMAL,
            section.fontStyle || TemplateFontStyle.NORMAL,
            lineWidth
          ) + '\n';
          
          if (receipt.storePhone) {
            text += this.formatSectionWithAlignment(
              receipt.storePhone,
              section.alignment || TemplateAlignment.CENTER,
              section.fontSize || TemplateFontSize.NORMAL,
              section.fontStyle || TemplateFontStyle.NORMAL,
              lineWidth
            ) + '\n';
          }
          break;
          
        case TemplateSectionType.TRANSACTION_INFO:
          text += this.formatSectionWithAlignment(
            receipt.receiptTitle.toUpperCase(),
            TemplateAlignment.CENTER,
            section.fontSize || TemplateFontSize.NORMAL,
            section.fontStyle || TemplateFontStyle.BOLD,
            lineWidth
          ) + '\n';
          
          text += 'No: ' + receipt.receiptNumber + '\n';
          text += 'Tanggal: ' + receipt.date + '\n';
          text += 'Kasir: ' + receipt.cashier + '\n';
          break;
          
        case TemplateSectionType.ITEMS_TABLE:
          // Items list
          for (const item of receipt.items) {
            text += item.name + '\n';
            text += item.quantity + ' x ' + this.formatCurrency(item.price);
            text += this.alignRight(this.formatCurrency(item.subtotal), lineWidth) + '\n';
          }
          break;
          
        case TemplateSectionType.SUBTOTALS:
          // Totals section
          text += 'Subtotal:' + this.alignRight(this.formatCurrency(receipt.subtotal), lineWidth) + '\n';
          
          if (receipt.discountAmount && receipt.discountAmount > 0) {
            text += 'Diskon:' + this.alignRight(this.formatCurrency(receipt.discountAmount), lineWidth) + '\n';
          }
          
          if (receipt.taxAmount && receipt.taxAmount > 0) {
            text += 'Pajak:' + this.alignRight(this.formatCurrency(receipt.taxAmount), lineWidth) + '\n';
          }
          
          text += 'TOTAL:' + this.alignRight(this.formatCurrency(receipt.total), lineWidth) + '\n';
          break;
          
        case TemplateSectionType.PAYMENT_INFO:
          // Payment details
          text += 'Pembayaran: ' + receipt.paymentMethod + '\n';
          
          if (receipt.paymentMethod.toLowerCase().includes('tunai') && receipt.amountPaid) {
            text += 'Dibayar:' + this.alignRight(this.formatCurrency(receipt.amountPaid), lineWidth) + '\n';
            text += 'Kembali:' + this.alignRight(this.formatCurrency(receipt.change || 0), lineWidth) + '\n';
          }
          break;
          
        case TemplateSectionType.FOOTER:
          // Footer text
          const footerText = section.content || receipt.footerText || 'Terima Kasih';
          text += this.formatSectionWithAlignment(
            footerText,
            section.alignment || TemplateAlignment.CENTER,
            section.fontSize || TemplateFontSize.NORMAL,
            section.fontStyle || TemplateFontStyle.NORMAL,
            lineWidth
          ) + '\n';
          break;
          
        case TemplateSectionType.DIVIDER:
          // Divider line
          text += this.divider(lineWidth) + '\n';
          break;
          
        case TemplateSectionType.BARCODE:
          // Barcode would be handled with special commands for real printers
          if (receipt.barcode) {
            text += this.formatSectionWithAlignment(
              '[BARCODE: ' + receipt.barcode + ']',
              section.alignment || TemplateAlignment.CENTER,
              section.fontSize || TemplateFontSize.NORMAL,
              section.fontStyle || TemplateFontStyle.NORMAL,
              lineWidth
            ) + '\n';
          }
          break;
          
        case TemplateSectionType.CUSTOM_TEXT:
          // Custom text from the template
          if (section.content) {
            text += this.formatSectionWithAlignment(
              section.content,
              section.alignment || TemplateAlignment.LEFT,
              section.fontSize || TemplateFontSize.NORMAL,
              section.fontStyle || TemplateFontStyle.NORMAL,
              lineWidth
            ) + '\n';
          }
          break;
          
        case TemplateSectionType.CUSTOM_IMAGE:
          // Custom image (simplified representation)
          if (section.imageUrl) {
            text += this.formatSectionWithAlignment(
              '[CUSTOM IMAGE: ' + section.imageUrl + ']',
              section.alignment || TemplateAlignment.CENTER,
              section.fontSize || TemplateFontSize.NORMAL,
              section.fontStyle || TemplateFontStyle.NORMAL,
              lineWidth
            ) + '\n';
          }
          break;
      }
      
      // Add padding (bottom)
      if (section.padding?.bottom) {
        text += '\n'.repeat(section.padding.bottom);
      }
    }
    
    return text;
  }
  
  /**
   * Format text according to alignment, font size and style
   */
  private formatSectionWithAlignment(
    text: string,
    alignment: TemplateAlignment,
    fontSize: TemplateFontSize,
    fontStyle: TemplateFontStyle,
    lineWidth: number
  ): string {
    // In a real implementation, we would add ESC/POS commands for styling
    // For now, we just handle the alignment
    switch (alignment) {
      case TemplateAlignment.CENTER:
        return this.centerText(text, lineWidth);
      case TemplateAlignment.RIGHT:
        return this.alignRight(text, lineWidth);
      default:
        return text;
    }
  }
  
  /**
   * Convert text to ESC/POS commands
   * This is a simplified implementation that would need to be expanded
   * with actual ESC/POS command sequences for a real printer
   */
  private textToEscPosCommands(text: string): Uint8Array {
    // In a real implementation, this would convert text to printer commands
    // For now, we just return the text as a UTF-8 encoded array
    const encoder = new TextEncoder();
    return encoder.encode(text);
  }
  
  /**
   * Format currency for display
   */
  private formatCurrency(amount: number): string {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  }
  
  /**
   * Create a divider line
   * @param customWidth Optional custom width for the divider, defaults to printer width
   */
  divider(customWidth?: number): string {
    const width = customWidth || this.defaultOptions.width || 32;
    return '-'.repeat(width);
  }
  
  /**
   * Center text within the receipt width
   * @param text The text to center
   * @param customWidth Optional custom width for centering, defaults to printer width
   */
  centerText(text: string, customWidth?: number): string {
    const lineWidth = customWidth || this.defaultOptions.width || 32;
    const padding = Math.max(0, Math.floor((lineWidth - text.length) / 2));
    return ' '.repeat(padding) + text;
  }
  
  /**
   * Right-align text
   * @param text The text to right-align
   * @param customWidth Optional custom width for aligning, defaults to printer width
   */
  alignRight(text: string, customWidth?: number): string {
    const lineWidth = customWidth || this.defaultOptions.width || 32;
    const padding = Math.max(0, lineWidth - text.length);
    return ' '.repeat(padding) + text;
  }
}

// Create and export a singleton instance
export const thermalPrinterService = new ThermalPrinterService();

export default thermalPrinterService;
