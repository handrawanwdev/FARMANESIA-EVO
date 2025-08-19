/**
 * Template Printer Test
 * 
 * This module provides testing functions for the template-based receipt printing
 */

import thermalPrinterService from './thermal-printer-service';
import receiptTemplateService, { 
  ReceiptTemplate, 
  TemplateSectionType, 
  TemplateAlignment, 
  TemplateFontSize,
  TemplateFontStyle
} from './receipt-template-service';
import logger from '../../lib/logger';

const SERVICE_NAME = 'template-printer-test';

/**
 * Generate a sample receipt with all fields populated
 */
export function generateSampleReceipt() {
  return {
    storeName: 'FARMANESIA APOTEK',
    storeAddress: 'Jl. Kemang Raya No. 123, Jakarta Selatan',
    storePhone: '021-12345678',
    receiptTitle: 'STRUK PEMBELIAN',
    receiptNumber: 'INV-' + new Date().getTime().toString().substring(5),
    date: new Date().toLocaleString('id-ID'),
    cashier: 'Admin',
    items: [
      {
        name: 'Paracetamol 500mg',
        quantity: 2,
        price: 10000,
        subtotal: 20000
      },
      {
        name: 'Vitamin C 1000mg',
        quantity: 1,
        price: 25000,
        subtotal: 25000
      },
      {
        name: 'Antiseptik 100ml',
        quantity: 1,
        price: 35000,
        subtotal: 35000
      }
    ],
    subtotal: 80000,
    discountAmount: 5000,
    taxAmount: 0,
    total: 75000,
    paymentMethod: 'Tunai',
    amountPaid: 100000,
    change: 25000,
    footerText: 'Semoga lekas sembuh',
    barcode: '123456789'
  };
}

/**
 * Test printing with a custom template
 */
export async function testTemplatePrinting() {
  logger.info(`[${SERVICE_NAME}] Starting template print test`);
  
  // Initialize the services
  receiptTemplateService.initialize();
  
  // Get available printers
  const printers = await thermalPrinterService.getAvailablePrinters();
  
  if (printers.length === 0) {
    logger.error(`[${SERVICE_NAME}] No printers found`);
    return false;
  }
  
  // Select the first printer
  await thermalPrinterService.selectPrinter(printers[0]);
  
  // Get a sample receipt data
  const receipt = generateSampleReceipt();
  
  // Get or create a test template
  let template = receiptTemplateService.getTemplateByName('Test Template');
  
  if (!template) {
    // Create a new test template if one doesn't exist
    template = receiptTemplateService.createTemplate({
      name: 'Test Template',
      description: 'A test template with all section types',
      paperWidth: 58,
      characterSet: 'PC437_USA',
      sections: [
        {
          id: 'header',
          type: TemplateSectionType.HEADER,
          order: 10,
          visible: true,
          alignment: TemplateAlignment.CENTER,
          fontSize: TemplateFontSize.LARGE,
          fontStyle: TemplateFontStyle.BOLD,
          padding: { top: 0, right: 0, bottom: 0, left: 0 }
        },
        {
          id: 'divider1',
          type: TemplateSectionType.DIVIDER,
          order: 20,
          visible: true,
          padding: { top: 0, right: 0, bottom: 0, left: 0 }
        },
        {
          id: 'store_info',
          type: TemplateSectionType.STORE_INFO,
          order: 30,
          visible: true,
          alignment: TemplateAlignment.CENTER,
          fontSize: TemplateFontSize.NORMAL,
          fontStyle: TemplateFontStyle.NORMAL,
          padding: { top: 0, right: 0, bottom: 0, left: 0 }
        },
        {
          id: 'transaction_info',
          type: TemplateSectionType.TRANSACTION_INFO,
          order: 40,
          visible: true,
          alignment: TemplateAlignment.LEFT,
          fontSize: TemplateFontSize.NORMAL,
          fontStyle: TemplateFontStyle.NORMAL,
          padding: { top: 1, right: 0, bottom: 1, left: 0 }
        },
        {
          id: 'divider2',
          type: TemplateSectionType.DIVIDER,
          order: 50,
          visible: true,
          padding: { top: 0, right: 0, bottom: 0, left: 0 }
        },
        {
          id: 'items',
          type: TemplateSectionType.ITEMS_TABLE,
          order: 60,
          visible: true,
          padding: { top: 0, right: 0, bottom: 0, left: 0 }
        },
        {
          id: 'subtotals',
          type: TemplateSectionType.SUBTOTALS,
          order: 70,
          visible: true,
          padding: { top: 0, right: 0, bottom: 0, left: 0 }
        },
        {
          id: 'divider3',
          type: TemplateSectionType.DIVIDER,
          order: 80,
          visible: true,
          padding: { top: 0, right: 0, bottom: 0, left: 0 }
        },
        {
          id: 'payment',
          type: TemplateSectionType.PAYMENT_INFO,
          order: 90,
          visible: true,
          padding: { top: 0, right: 0, bottom: 0, left: 0 }
        },
        {
          id: 'custom_text',
          type: TemplateSectionType.CUSTOM_TEXT,
          order: 100,
          visible: true,
          content: 'Barang yang sudah dibeli tidak dapat dikembalikan',
          alignment: TemplateAlignment.CENTER,
          fontSize: TemplateFontSize.SMALL,
          fontStyle: TemplateFontStyle.ITALIC,
          padding: { top: 1, right: 0, bottom: 1, left: 0 }
        },
        {
          id: 'barcode',
          type: TemplateSectionType.BARCODE,
          order: 110,
          visible: true,
          alignment: TemplateAlignment.CENTER,
          padding: { top: 1, right: 0, bottom: 0, left: 0 }
        },
        {
          id: 'footer',
          type: TemplateSectionType.FOOTER,
          order: 120,
          visible: true,
          alignment: TemplateAlignment.CENTER,
          fontSize: TemplateFontSize.NORMAL,
          fontStyle: TemplateFontStyle.NORMAL,
          padding: { top: 1, right: 0, bottom: 2, left: 0 }
        }
      ]
    });
  }
  
  // Print with the template
  logger.info(`[${SERVICE_NAME}] Printing receipt with template: ${template.name}`);
  
  // Add the template ID to the receipt
  const receiptWithTemplate = {
    ...receipt,
    customTemplateId: template.id
  };
  
  // Print using the thermal printer service
  const result = await thermalPrinterService.printReceipt(receiptWithTemplate);
  
  if (result) {
    logger.info(`[${SERVICE_NAME}] Template print test completed successfully`);
  } else {
    logger.error(`[${SERVICE_NAME}] Template print test failed`);
  }
  
  return result;
}

/**
 * Compare printing with different templates
 */
export async function compareTemplates() {
  logger.info(`[${SERVICE_NAME}] Starting template comparison test`);
  
  // Initialize the services
  receiptTemplateService.initialize();
  
  // Get available printers
  const printers = await thermalPrinterService.getAvailablePrinters();
  
  if (printers.length === 0) {
    logger.error(`[${SERVICE_NAME}] No printers found`);
    return false;
  }
  
  // Select the first printer
  await thermalPrinterService.selectPrinter(printers[0]);
  
  // Get a sample receipt data
  const receipt = generateSampleReceipt();
  
  // Get all templates
  const templates = receiptTemplateService.getAllTemplates();
  
  if (templates.length < 2) {
    logger.warn(`[${SERVICE_NAME}] Not enough templates for comparison, creating a compact template`);
    
    // Create a compact template for comparison
    receiptTemplateService.createTemplate({
      name: 'Compact Template',
      description: 'A compact receipt template for comparison',
      paperWidth: 58,
      characterSet: 'PC437_USA',
      sections: [
        {
          id: 'header',
          type: TemplateSectionType.HEADER,
          order: 10,
          visible: true,
          alignment: TemplateAlignment.CENTER,
          fontSize: TemplateFontSize.NORMAL,
          fontStyle: TemplateFontStyle.BOLD,
          padding: { top: 0, right: 0, bottom: 0, left: 0 }
        },
        {
          id: 'store_info',
          type: TemplateSectionType.STORE_INFO,
          order: 20,
          visible: true,
          alignment: TemplateAlignment.CENTER,
          fontSize: TemplateFontSize.SMALL,
          fontStyle: TemplateFontStyle.NORMAL,
          padding: { top: 0, right: 0, bottom: 0, left: 0 }
        },
        {
          id: 'transaction_info',
          type: TemplateSectionType.TRANSACTION_INFO,
          order: 30,
          visible: true,
          alignment: TemplateAlignment.LEFT,
          fontSize: TemplateFontSize.SMALL,
          fontStyle: TemplateFontStyle.NORMAL,
          padding: { top: 0, right: 0, bottom: 0, left: 0 }
        },
        {
          id: 'items',
          type: TemplateSectionType.ITEMS_TABLE,
          order: 40,
          visible: true,
          padding: { top: 0, right: 0, bottom: 0, left: 0 }
        },
        {
          id: 'subtotals',
          type: TemplateSectionType.SUBTOTALS,
          order: 50,
          visible: true,
          padding: { top: 0, right: 0, bottom: 0, left: 0 }
        },
        {
          id: 'payment',
          type: TemplateSectionType.PAYMENT_INFO,
          order: 60,
          visible: true,
          padding: { top: 0, right: 0, bottom: 0, left: 0 }
        },
        {
          id: 'footer',
          type: TemplateSectionType.FOOTER,
          order: 70,
          visible: true,
          alignment: TemplateAlignment.CENTER,
          fontSize: TemplateFontSize.SMALL,
          fontStyle: TemplateFontStyle.NORMAL,
          padding: { top: 0, right: 0, bottom: 1, left: 0 }
        }
      ]
    });
  }
  
  // Get the updated templates list
  const updatedTemplates = receiptTemplateService.getAllTemplates();
  
  // Print with each template
  for (const template of updatedTemplates.slice(0, 2)) {
    logger.info(`[${SERVICE_NAME}] Printing receipt with template: ${template.name}`);
    
    // Add the template ID to the receipt
    const receiptWithTemplate = {
      ...receipt,
      customTemplateId: template.id
    };
    
    // Print using the thermal printer service
    await thermalPrinterService.printReceipt(receiptWithTemplate);
    
    // Wait between prints
    await new Promise(resolve => setTimeout(resolve, 2000));
  }
  
  logger.info(`[${SERVICE_NAME}] Template comparison test completed`);
  return true;
}

// Export functions for use in the app
export default {
  testTemplatePrinting,
  compareTemplates,
  generateSampleReceipt
};
