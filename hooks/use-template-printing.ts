/**
 * Template-based Receipt Printing Hook
 * 
 * React hook for using template-based receipt printing functionality
 * in components
 */

import { useState, useEffect, useCallback } from 'react';
import thermalPrinterService from '../services/pos/thermal-printer-service';
import receiptTemplateService from '../services/pos/receipt-template-service';
import templatePrinterTest from '../services/pos/template-printer-test';
import { useToast } from './use-toast';

interface UsePrintTemplateOptions {
  autoConnect?: boolean;
  defaultTemplateId?: string;
}

export const useTemplatePrinting = (options: UsePrintTemplateOptions = {}) => {
  const [printers, setPrinters] = useState<any[]>([]);
  const [selectedPrinter, setSelectedPrinter] = useState<any>(null);
  const [templates, setTemplates] = useState([]);
  const [selectedTemplate, setSelectedTemplate] = useState<any>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isPrinting, setIsPrinting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  // Initialize available printers
  const refreshPrinters = useCallback(async () => {
    try {
      setError(null);
      const availablePrinters = await thermalPrinterService.getAvailablePrinters();
      setPrinters(availablePrinters);
      return availablePrinters;
    } catch (err: any) {
      setError(err.message || 'Failed to get available printers');
      toast({
        title: 'Printer Error',
        description: 'Failed to find available printers',
        variant: 'destructive'
      });
      return [];
    }
  }, [toast]);

  // Initialize available templates
  const refreshTemplates = useCallback(() => {
    try {
      receiptTemplateService.initialize();
      const allTemplates = receiptTemplateService.getAllTemplates();
      setTemplates(allTemplates);
      
      // Select default template if specified
      if (options.defaultTemplateId) {
        const defaultTemplate = allTemplates.find((t: any) => t.id === options.defaultTemplateId);
        if (defaultTemplate) {
          setSelectedTemplate(defaultTemplate);
        } else if (allTemplates.length > 0) {
          setSelectedTemplate(allTemplates[0]);
        }
      } else if (allTemplates.length > 0) {
        setSelectedTemplate(allTemplates[0]);
      }
      
      return allTemplates;
    } catch (err: any) {
      setError(err.message || 'Failed to load receipt templates');
      toast({
        title: 'Template Error',
        description: 'Failed to load receipt templates',
        variant: 'destructive'
      });
      return [];
    }
  }, [options.defaultTemplateId, toast]);

  // Connect to a printer
  const connectPrinter = useCallback(async (printer: any) => {
    try {
      setIsConnecting(true);
      setError(null);
      await thermalPrinterService.selectPrinter(printer);
      setSelectedPrinter(printer);
      toast({
        title: 'Printer Connected',
        description: `Connected to ${printer.name || 'printer'} successfully`,
        variant: 'default'
      });
      return true;
    } catch (err: any) {
      setError(err.message || 'Failed to connect to printer');
      toast({
        title: 'Connection Error',
        description: `Failed to connect to printer: ${err.message || 'Unknown error'}`,
        variant: 'destructive'
      });
      return false;
    } finally {
      setIsConnecting(false);
    }
  }, [toast]);

  // Print receipt with selected template
  const printWithTemplate = useCallback(async (receipt: any, templateId?: string) => {
    try {
      if (!selectedPrinter) {
        throw new Error('No printer selected');
      }
      
      setIsPrinting(true);
      setError(null);
      
      // Use specified template or selected template
      const useTemplateId = templateId || (selectedTemplate ? selectedTemplate.id : undefined);
      
      // Add template ID to receipt data
      const receiptData = {
        ...receipt,
        customTemplateId: useTemplateId
      };
      
      // Print receipt
      const result = await thermalPrinterService.printReceipt(receiptData);
      
      if (result) {
        toast({
          title: 'Print Success',
          description: 'Receipt printed successfully',
          variant: 'default'
        });
      } else {
        throw new Error('Failed to print receipt');
      }
      
      return result;
    } catch (err: any) {
      setError(err.message || 'Failed to print receipt');
      toast({
        title: 'Print Error',
        description: `Failed to print receipt: ${err.message || 'Unknown error'}`,
        variant: 'destructive'
      });
      return false;
    } finally {
      setIsPrinting(false);
    }
  }, [selectedPrinter, selectedTemplate, toast]);

  // Generate and print a test receipt
  const printTestReceipt = useCallback(async (templateId?: string) => {
    try {
      if (!selectedPrinter) {
        throw new Error('No printer selected');
      }
      
      setIsPrinting(true);
      setError(null);
      
      // Generate sample receipt
      const sampleReceipt = templatePrinterTest.generateSampleReceipt();
      
      // Use specified template or selected template
      const useTemplateId = templateId || (selectedTemplate ? selectedTemplate.id : undefined);
      
      // Add template ID to receipt data
      const receiptData = {
        ...sampleReceipt,
        customTemplateId: useTemplateId
      };
      
      // Print receipt
      const result = await thermalPrinterService.printReceipt(receiptData);
      
      if (result) {
        toast({
          title: 'Test Print Success',
          description: 'Test receipt printed successfully',
          variant: 'default'
        });
      } else {
        throw new Error('Failed to print test receipt');
      }
      
      return result;
    } catch (err: any) {
      setError(err.message || 'Failed to print test receipt');
      toast({
        title: 'Print Error',
        description: `Failed to print test receipt: ${err.message || 'Unknown error'}`,
        variant: 'destructive'
      });
      return false;
    } finally {
      setIsPrinting(false);
    }
  }, [selectedPrinter, selectedTemplate, toast]);

  // Compare templates by printing sample receipts with different templates
  const compareTemplates = useCallback(async (templateIds: string[]) => {
    try {
      if (!selectedPrinter) {
        throw new Error('No printer selected');
      }
      
      setIsPrinting(true);
      setError(null);
      
      // Generate sample receipt
      const sampleReceipt = templatePrinterTest.generateSampleReceipt();
      
      // Print with each template
      for (const templateId of templateIds) {
        // Add template ID to receipt data
        const receiptData = {
          ...sampleReceipt,
          customTemplateId: templateId
        };
        
        // Print receipt
        await thermalPrinterService.printReceipt(receiptData);
        
        // Wait between prints
        await new Promise(resolve => setTimeout(resolve, 2000));
      }
      
      toast({
        title: 'Template Comparison',
        description: `Printed ${templateIds.length} templates for comparison`,
        variant: 'default'
      });
      
      return true;
    } catch (err: any) {
      setError(err.message || 'Failed to compare templates');
      toast({
        title: 'Print Error',
        description: `Failed to compare templates: ${err.message || 'Unknown error'}`,
        variant: 'destructive'
      });
      return false;
    } finally {
      setIsPrinting(false);
    }
  }, [selectedPrinter, toast]);

  // Initialize on mount
  useEffect(() => {
    refreshTemplates();
    
    // Auto-connect if enabled
    if (options.autoConnect) {
      (async () => {
        const availablePrinters = await refreshPrinters();
        if (availablePrinters.length > 0) {
          await connectPrinter(availablePrinters[0]);
        }
      })();
    }
  }, [options.autoConnect, refreshPrinters, refreshTemplates, connectPrinter]);

  return {
    printers,
    selectedPrinter,
    templates,
    selectedTemplate,
    isConnecting,
    isPrinting,
    error,
    refreshPrinters,
    refreshTemplates,
    connectPrinter,
    setSelectedTemplate,
    printWithTemplate,
    printTestReceipt,
    compareTemplates
  };
};

export default useTemplatePrinting;
