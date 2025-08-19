/**
 * Receipt Template Service
 * 
 * Handles management of customizable receipt templates for thermal printers
 * Includes functionality for creating, updating, and managing receipt templates
 */

import { getLogger } from '@/lib/logging';
import { v4 as uuidv4 } from 'uuid';

const logger = getLogger('receipt-template-service');

// Define template section types
export enum TemplateSectionType {
  HEADER = 'header',
  LOGO = 'logo',
  STORE_INFO = 'store_info',
  TRANSACTION_INFO = 'transaction_info',
  ITEMS_TABLE = 'items_table',
  SUBTOTALS = 'subtotals',
  PAYMENT_INFO = 'payment_info',
  FOOTER = 'footer',
  BARCODE = 'barcode',
  CUSTOM_TEXT = 'custom_text',
  CUSTOM_IMAGE = 'custom_image',
  DIVIDER = 'divider',
}

// Section alignment options
export enum TemplateAlignment {
  LEFT = 'left',
  CENTER = 'center',
  RIGHT = 'right',
}

// Font size options
export enum TemplateFontSize {
  SMALL = 'small',
  NORMAL = 'normal', 
  LARGE = 'large',
}

// Font style options
export enum TemplateFontStyle {
  NORMAL = 'normal',
  BOLD = 'bold',
  ITALIC = 'italic',
  UNDERLINE = 'underline',
}

// Template section interface
export interface TemplateSection {
  id: string;
  type: TemplateSectionType;
  order: number;
  visible: boolean;
  alignment?: TemplateAlignment;
  fontSize?: TemplateFontSize;
  fontStyle?: TemplateFontStyle;
  content?: string;
  imageUrl?: string;
  padding?: {
    top: number;
    right: number;
    bottom: number;
    left: number;
  };
}

// Template model interface
export interface ReceiptTemplate {
  id: string;
  name: string;
  description?: string;
  isDefault: boolean;
  storeId?: string;
  paperWidth: number; // in mm (e.g. 58mm, 80mm)
  paperAutocut: boolean;
  characterSet: string;
  openCashDrawer: boolean;
  sections: TemplateSection[];
  createdAt: number;
  updatedAt: number;
  createdBy?: string;
}

// Template export/import interface
export interface TemplateExport {
  version: string;
  template: ReceiptTemplate;
}

// Default template configurations
const DEFAULT_TEMPLATE_58MM: ReceiptTemplate = {
  id: 'default-58mm',
  name: 'Default 58mm Template',
  description: 'Default template for 58mm thermal printers',
  isDefault: true,
  paperWidth: 58,
  paperAutocut: true,
  characterSet: 'PC437_USA',
  openCashDrawer: false,
  sections: [
    {
      id: uuidv4(),
      type: TemplateSectionType.LOGO,
      order: 10,
      visible: false,
      alignment: TemplateAlignment.CENTER,
    },
    {
      id: uuidv4(),
      type: TemplateSectionType.HEADER,
      order: 20,
      visible: true,
      alignment: TemplateAlignment.CENTER,
      fontSize: TemplateFontSize.LARGE,
      fontStyle: TemplateFontStyle.BOLD,
      padding: { top: 0, right: 0, bottom: 1, left: 0 }
    },
    {
      id: uuidv4(),
      type: TemplateSectionType.STORE_INFO,
      order: 30,
      visible: true,
      alignment: TemplateAlignment.CENTER,
      fontSize: TemplateFontSize.NORMAL,
      padding: { top: 0, right: 0, bottom: 1, left: 0 }
    },
    {
      id: uuidv4(),
      type: TemplateSectionType.DIVIDER,
      order: 40,
      visible: true,
    },
    {
      id: uuidv4(),
      type: TemplateSectionType.TRANSACTION_INFO,
      order: 50,
      visible: true,
      alignment: TemplateAlignment.LEFT,
      fontSize: TemplateFontSize.NORMAL,
      padding: { top: 1, right: 0, bottom: 1, left: 0 }
    },
    {
      id: uuidv4(),
      type: TemplateSectionType.DIVIDER,
      order: 60,
      visible: true,
    },
    {
      id: uuidv4(),
      type: TemplateSectionType.ITEMS_TABLE,
      order: 70,
      visible: true,
      fontSize: TemplateFontSize.NORMAL,
      padding: { top: 1, right: 0, bottom: 1, left: 0 }
    },
    {
      id: uuidv4(),
      type: TemplateSectionType.DIVIDER,
      order: 80,
      visible: true,
    },
    {
      id: uuidv4(),
      type: TemplateSectionType.SUBTOTALS,
      order: 90,
      visible: true,
      alignment: TemplateAlignment.RIGHT,
      fontSize: TemplateFontSize.NORMAL,
      padding: { top: 1, right: 0, bottom: 1, left: 0 }
    },
    {
      id: uuidv4(),
      type: TemplateSectionType.DIVIDER,
      order: 100,
      visible: true,
    },
    {
      id: uuidv4(),
      type: TemplateSectionType.PAYMENT_INFO,
      order: 110,
      visible: true,
      alignment: TemplateAlignment.LEFT,
      fontSize: TemplateFontSize.NORMAL,
      padding: { top: 1, right: 0, bottom: 1, left: 0 }
    },
    {
      id: uuidv4(),
      type: TemplateSectionType.DIVIDER,
      order: 120,
      visible: true,
    },
    {
      id: uuidv4(),
      type: TemplateSectionType.FOOTER,
      order: 130,
      visible: true,
      alignment: TemplateAlignment.CENTER,
      fontSize: TemplateFontSize.NORMAL,
      content: 'Terima Kasih',
      padding: { top: 1, right: 0, bottom: 2, left: 0 }
    },
    {
      id: uuidv4(),
      type: TemplateSectionType.BARCODE,
      order: 140,
      visible: false,
      alignment: TemplateAlignment.CENTER,
      padding: { top: 1, right: 0, bottom: 1, left: 0 }
    }
  ],
  createdAt: Date.now(),
  updatedAt: Date.now()
};

const DEFAULT_TEMPLATE_80MM: ReceiptTemplate = {
  id: 'default-80mm',
  name: 'Default 80mm Template',
  description: 'Default template for 80mm thermal printers',
  isDefault: true,
  paperWidth: 80,
  paperAutocut: true,
  characterSet: 'PC437_USA',
  openCashDrawer: false,
  sections: [
    // Similar structure as 58mm but with adjusted spacing
    // for the wider paper format
    {
      id: uuidv4(),
      type: TemplateSectionType.LOGO,
      order: 10,
      visible: true,
      alignment: TemplateAlignment.CENTER,
    },
    {
      id: uuidv4(),
      type: TemplateSectionType.HEADER,
      order: 20,
      visible: true,
      alignment: TemplateAlignment.CENTER,
      fontSize: TemplateFontSize.LARGE,
      fontStyle: TemplateFontStyle.BOLD,
      padding: { top: 0, right: 0, bottom: 1, left: 0 }
    },
    {
      id: uuidv4(),
      type: TemplateSectionType.STORE_INFO,
      order: 30,
      visible: true,
      alignment: TemplateAlignment.CENTER,
      fontSize: TemplateFontSize.NORMAL,
      padding: { top: 0, right: 0, bottom: 1, left: 0 }
    },
    {
      id: uuidv4(),
      type: TemplateSectionType.DIVIDER,
      order: 40,
      visible: true,
    },
    {
      id: uuidv4(),
      type: TemplateSectionType.TRANSACTION_INFO,
      order: 50,
      visible: true,
      alignment: TemplateAlignment.LEFT,
      fontSize: TemplateFontSize.NORMAL,
      padding: { top: 1, right: 0, bottom: 1, left: 0 }
    },
    {
      id: uuidv4(),
      type: TemplateSectionType.DIVIDER,
      order: 60,
      visible: true,
    },
    {
      id: uuidv4(),
      type: TemplateSectionType.ITEMS_TABLE,
      order: 70,
      visible: true,
      fontSize: TemplateFontSize.NORMAL,
      padding: { top: 1, right: 0, bottom: 1, left: 0 }
    },
    {
      id: uuidv4(),
      type: TemplateSectionType.DIVIDER,
      order: 80,
      visible: true,
    },
    {
      id: uuidv4(),
      type: TemplateSectionType.SUBTOTALS,
      order: 90,
      visible: true,
      alignment: TemplateAlignment.RIGHT,
      fontSize: TemplateFontSize.NORMAL,
      padding: { top: 1, right: 0, bottom: 1, left: 0 }
    },
    {
      id: uuidv4(),
      type: TemplateSectionType.DIVIDER,
      order: 100,
      visible: true,
    },
    {
      id: uuidv4(),
      type: TemplateSectionType.PAYMENT_INFO,
      order: 110,
      visible: true,
      alignment: TemplateAlignment.LEFT,
      fontSize: TemplateFontSize.NORMAL,
      padding: { top: 1, right: 0, bottom: 1, left: 0 }
    },
    {
      id: uuidv4(),
      type: TemplateSectionType.DIVIDER,
      order: 120,
      visible: true,
    },
    {
      id: uuidv4(),
      type: TemplateSectionType.CUSTOM_TEXT,
      order: 125,
      visible: true,
      alignment: TemplateAlignment.CENTER,
      fontSize: TemplateFontSize.NORMAL,
      content: 'Barang yang sudah dibeli tidak dapat dikembalikan',
      padding: { top: 1, right: 0, bottom: 1, left: 0 }
    },
    {
      id: uuidv4(),
      type: TemplateSectionType.FOOTER,
      order: 130,
      visible: true,
      alignment: TemplateAlignment.CENTER,
      fontSize: TemplateFontSize.NORMAL,
      content: 'Terima Kasih Atas Kunjungan Anda',
      padding: { top: 1, right: 0, bottom: 2, left: 0 }
    },
    {
      id: uuidv4(),
      type: TemplateSectionType.BARCODE,
      order: 140,
      visible: true,
      alignment: TemplateAlignment.CENTER,
      padding: { top: 1, right: 0, bottom: 1, left: 0 }
    }
  ],
  createdAt: Date.now(),
  updatedAt: Date.now()
};

/**
 * Service for managing receipt templates
 */
export class ReceiptTemplateService {
  private static instance: ReceiptTemplateService;
  private LOCAL_STORAGE_KEY = 'farmanesia_receipt_templates';
  private templates: ReceiptTemplate[] = [];
  private isInitialized = false;
  
  private constructor() {
    // Private constructor to enforce singleton pattern
  }
  
  /**
   * Get singleton instance
   */
  public static getInstance(): ReceiptTemplateService {
    if (!ReceiptTemplateService.instance) {
      ReceiptTemplateService.instance = new ReceiptTemplateService();
    }
    return ReceiptTemplateService.instance;
  }
  
  /**
   * Initialize the service
   */
  public initialize(): void {
    if (this.isInitialized) return;
    
    try {
      // Load templates from local storage
      this.loadFromLocalStorage();
      
      // If no templates exist, create defaults
      if (this.templates.length === 0) {
        this.templates.push(DEFAULT_TEMPLATE_58MM, DEFAULT_TEMPLATE_80MM);
        this.saveToLocalStorage();
        logger.info('Created default receipt templates');
      }
      
      this.isInitialized = true;
      logger.info('Receipt template service initialized');
    } catch (error) {
      logger.error('Failed to initialize receipt template service', { error });
    }
  }
  
  /**
   * Get all templates
   */
  public getTemplates(): ReceiptTemplate[] {
    this.ensureInitialized();
    return [...this.templates];
  }
  
  /**
   * Get template by id
   */
  public getTemplateById(id: string): ReceiptTemplate | undefined {
    this.ensureInitialized();
    return this.templates.find(template => template.id === id);
  }
  
  /**
   * Get default template for paper width
   */
  public getDefaultTemplate(paperWidth: number = 58): ReceiptTemplate {
    this.ensureInitialized();
    
    // Find default template matching paper width
    const defaultTemplate = this.templates.find(
      template => template.isDefault && template.paperWidth === paperWidth
    );
    
    // If no matching template found, return closest match or 58mm default
    if (!defaultTemplate) {
      const closest = this.templates.find(template => template.isDefault);
      return closest || DEFAULT_TEMPLATE_58MM;
    }
    
    return defaultTemplate;
  }
  
  /**
   * Create new template
   */
  public createTemplate(template: Omit<ReceiptTemplate, 'id' | 'createdAt' | 'updatedAt'>): ReceiptTemplate {
    this.ensureInitialized();
    
    const now = Date.now();
    const newTemplate: ReceiptTemplate = {
      ...template,
      id: uuidv4(),
      createdAt: now,
      updatedAt: now
    };
    
    // If marked as default, update other templates of same width to non-default
    if (newTemplate.isDefault) {
      this.templates = this.templates.map(t => {
        if (t.paperWidth === newTemplate.paperWidth && t.id !== newTemplate.id) {
          return { ...t, isDefault: false };
        }
        return t;
      });
    }
    
    this.templates.push(newTemplate);
    this.saveToLocalStorage();
    
    logger.info('Created new receipt template', { id: newTemplate.id });
    return newTemplate;
  }
  
  /**
   * Update template
   */
  public updateTemplate(id: string, updates: Partial<Omit<ReceiptTemplate, 'id' | 'createdAt' | 'updatedAt'>>): ReceiptTemplate | undefined {
    this.ensureInitialized();
    
    const templateIndex = this.templates.findIndex(t => t.id === id);
    if (templateIndex === -1) {
      logger.warn('Template not found for update', { id });
      return undefined;
    }
    
    // Handle default status changes
    if (updates.isDefault === true) {
      // Update other templates of same width to non-default
      const paperWidth = updates.paperWidth || this.templates[templateIndex].paperWidth;
      this.templates = this.templates.map(t => {
        if (t.paperWidth === paperWidth && t.id !== id) {
          return { ...t, isDefault: false };
        }
        return t;
      });
    }
    
    // Update the template
    const updatedTemplate: ReceiptTemplate = {
      ...this.templates[templateIndex],
      ...updates,
      updatedAt: Date.now()
    };
    
    this.templates[templateIndex] = updatedTemplate;
    this.saveToLocalStorage();
    
    logger.info('Updated receipt template', { id });
    return updatedTemplate;
  }
  
  /**
   * Delete template
   */
  public deleteTemplate(id: string): boolean {
    this.ensureInitialized();
    
    const templateToDelete = this.templates.find(t => t.id === id);
    if (!templateToDelete) {
      logger.warn('Template not found for deletion', { id });
      return false;
    }
    
    // Don't allow deletion of the last default template for a paper width
    if (templateToDelete.isDefault) {
      const sameWidthTemplates = this.templates.filter(
        t => t.paperWidth === templateToDelete.paperWidth
      );
      
      if (sameWidthTemplates.length === 1) {
        logger.warn('Cannot delete the only default template for paper width', { 
          id, 
          paperWidth: templateToDelete.paperWidth 
        });
        return false;
      }
      
      // If this is a default template, assign default status to another template
      if (sameWidthTemplates.length > 1) {
        const newDefault = sameWidthTemplates.find(t => t.id !== id);
        if (newDefault) {
          this.updateTemplate(newDefault.id, { isDefault: true });
        }
      }
    }
    
    // Remove the template
    this.templates = this.templates.filter(t => t.id !== id);
    this.saveToLocalStorage();
    
    logger.info('Deleted receipt template', { id });
    return true;
  }
  
  /**
   * Duplicate template
   */
  public duplicateTemplate(id: string, newName?: string): ReceiptTemplate | undefined {
    this.ensureInitialized();
    
    const templateToDuplicate = this.templates.find(t => t.id === id);
    if (!templateToDuplicate) {
      logger.warn('Template not found for duplication', { id });
      return undefined;
    }
    
    // Create new template based on the existing one
    const { id: _, isDefault, ...templateData } = templateToDuplicate;
    const duplicatedTemplate = this.createTemplate({
      ...templateData,
      name: newName || `${templateToDuplicate.name} (Copy)`,
      isDefault: false // Never set duplicate as default
    });
    
    logger.info('Duplicated receipt template', { 
      originalId: id, 
      newId: duplicatedTemplate.id 
    });
    
    return duplicatedTemplate;
  }
  
  /**
   * Export template to JSON
   */
  public exportTemplate(id: string): string {
    this.ensureInitialized();
    
    const template = this.templates.find(t => t.id === id);
    if (!template) {
      logger.warn('Template not found for export', { id });
      throw new Error(`Template with ID ${id} not found`);
    }
    
    const exportData: TemplateExport = {
      version: '1.0',
      template
    };
    
    return JSON.stringify(exportData, null, 2);
  }
  
  /**
   * Import template from JSON
   */
  public importTemplate(json: string): ReceiptTemplate {
    this.ensureInitialized();
    
    try {
      // Parse JSON
      const importData = JSON.parse(json) as TemplateExport;
      
      // Validate version and structure
      if (!importData.version || !importData.template) {
        throw new Error('Invalid template format');
      }
      
      // Create new template from imported data
      const { id: _, isDefault, createdAt, updatedAt, ...templateData } = importData.template;
      
      const importedTemplate = this.createTemplate({
        ...templateData,
        isDefault: false, // Never set imported template as default automatically
        name: `${templateData.name} (Imported)`
      });
      
      logger.info('Imported receipt template', { id: importedTemplate.id });
      return importedTemplate;
    } catch (error) {
      logger.error('Failed to import receipt template', { error });
      throw new Error('Failed to import template: ' + (error instanceof Error ? error.message : 'Unknown error'));
    }
  }
  
  /**
   * Ensure the service is initialized
   */
  private ensureInitialized(): void {
    if (!this.isInitialized) {
      this.initialize();
    }
  }
  
  /**
   * Save templates to local storage
   */
  private saveToLocalStorage(): void {
    if (typeof window === 'undefined') return;
    
    try {
      localStorage.setItem(this.LOCAL_STORAGE_KEY, JSON.stringify(this.templates));
    } catch (error) {
      logger.error('Failed to save receipt templates to local storage', { error });
    }
  }
  
  /**
   * Load templates from local storage
   */
  private loadFromLocalStorage(): void {
    if (typeof window === 'undefined') return;
    
    try {
      const storedTemplates = localStorage.getItem(this.LOCAL_STORAGE_KEY);
      if (storedTemplates) {
        this.templates = JSON.parse(storedTemplates);
      }
    } catch (error) {
      logger.error('Failed to load receipt templates from local storage', { error });
      this.templates = [];
    }
  }
}

// Export singleton instance
export const receiptTemplateService = ReceiptTemplateService.getInstance();
export default receiptTemplateService;
