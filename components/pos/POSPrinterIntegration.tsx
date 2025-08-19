/**
 * POS Printer Integration Component
 * 
 * This component integrates the printer status, configuration,
 * and receipt printing into the POS interface. It handles automatic
 * printer discovery, error handling, and provides a seamless printing
 * experience for POS operators.
 */

import React, { useState, useEffect } from 'react';
import {
  Box,
  Button,
  Drawer,
  DrawerBody,
  DrawerCloseButton,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerOverlay,
  Flex,
  IconButton,
  Tooltip,
  useDisclosure,
  useToast
} from '@chakra-ui/react';
import { Printer, Settings } from 'react-feather';

import PrinterStatusIndicator from './PrinterStatusIndicator';
import PrinterConfigPanel from './PrinterConfigPanel';
import usePrinterErrorHandler from '../../hooks/pos/use-printer-error-handler';
import { printerConnectionManager } from '../../services/pos/printer-connection-manager';
import { PrinterDevice, thermalPrinterService } from '../../services/pos/thermal-printer-service';
import mobileBluetoothService from '../../services/pos/mobile-bluetooth-service';
import { useReceiptTemplate } from '../../hooks/pos/use-receipt-template';
import { ReceiptData } from '../../types/pos';

interface POSPrinterIntegrationProps {
  onPrinterSelected?: (printer: PrinterDevice) => void;
  onPrintComplete?: (success: boolean, error?: Error) => void;
  autoDiscover?: boolean;
  position?: 'top' | 'bottom';
}

/**
 * POSPrinterIntegration component for the POS interface
 */
export const POSPrinterIntegration: React.FC<POSPrinterIntegrationProps> = ({
  onPrinterSelected,
  onPrintComplete,
  autoDiscover = true,
  position = 'bottom'
}) => {
  // State
  const [isDiscovering, setIsDiscovering] = useState(false);
  const [lastPrintTime, setLastPrintTime] = useState<Date | null>(null);
  
  // Hooks
  const { isOpen, onOpen, onClose } = useDisclosure();
  const toast = useToast();
  const { currentTemplate } = useReceiptTemplate();
  
  // Get printer error handling
  const {
    connectionState,
    currentPrinter,
    isConnected,
    hasError,
    error
  } = usePrinterErrorHandler();
  
  // Auto-discover printers on component mount
  useEffect(() => {
    if (autoDiscover && !currentPrinter) {
      discoverPrinters();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoDiscover]);
  
  // Discover available printers
  const discoverPrinters = async () => {
    if (isDiscovering) return;
    
    setIsDiscovering(true);
    
    try {
      const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
      const hasWebBluetooth = 'bluetooth' in navigator;
      
      let printers: PrinterDevice[] = [];
      
      // On mobile, try Bluetooth first
      if (isMobile && hasWebBluetooth) {
        try {
          const bluetoothPrinters = await mobileBluetoothService.discoverPrinters();
          
          if (bluetoothPrinters.length > 0) {
            printers = bluetoothPrinters;
            
            // Auto-connect to the first available printer if needed
            if (!currentPrinter && autoDiscover) {
              await printerConnectionManager.connectPrinter(bluetoothPrinters[0]);
              
              if (onPrinterSelected) {
                onPrinterSelected(bluetoothPrinters[0]);
              }
            }
          }
        } catch (error) {
          console.error('Error discovering Bluetooth printers:', error);
          // Continue to try regular printers
        }
      }
      
      // If no Bluetooth printers found or not on mobile, try regular printers
      if (printers.length === 0) {
        const regularPrinters = await thermalPrinterService.getAvailablePrinters();
        
        if (regularPrinters.length > 0) {
          printers = regularPrinters;
          
          // Auto-connect to the first available printer if needed
          if (!currentPrinter && autoDiscover) {
            await printerConnectionManager.connectPrinter(regularPrinters[0]);
            
            if (onPrinterSelected) {
              onPrinterSelected(regularPrinters[0]);
            }
          }
        }
      }
      
      if (printers.length === 0 && !currentPrinter) {
        toast({
          title: 'No printers found',
          description: 'Connect a printer or check your settings.',
          status: 'warning',
          duration: 5000,
          isClosable: true
        });
      }
    } catch (error) {
      console.error('Error during printer discovery:', error);
    } finally {
      setIsDiscovering(false);
    }
  };
  
  /**
   * Print a receipt with the given data
   */
  const printReceipt = async (receiptData: ReceiptData) => {
    if (!isConnected || !currentPrinter) {
      toast({
        title: 'Printer not connected',
        description: 'Please connect a printer first.',
        status: 'warning',
        duration: 3000,
        isClosable: true
      });
      
      if (onPrintComplete) {
        onPrintComplete(false, new Error('Printer not connected'));
      }
      
      return false;
    }
    
    try {
      // Use template if available, otherwise use default formatting
      if (currentTemplate) {
        await thermalPrinterService.printWithTemplate(currentPrinter, receiptData, currentTemplate);
      } else {
        await thermalPrinterService.printReceipt(currentPrinter, receiptData);
      }
      
      setLastPrintTime(new Date());
      
      toast({
        title: 'Receipt printed',
        status: 'success',
        duration: 2000,
        isClosable: true
      });
      
      if (onPrintComplete) {
        onPrintComplete(true);
      }
      
      return true;
    } catch (error) {
      console.error('Error printing receipt:', error);
      
      toast({
        title: 'Print error',
        description: error instanceof Error ? error.message : 'Failed to print receipt',
        status: 'error',
        duration: 5000,
        isClosable: true
      });
      
      if (onPrintComplete) {
        onPrintComplete(false, error instanceof Error ? error : new Error('Unknown print error'));
      }
      
      return false;
    }
  };
  
  /**
   * Print a test page to verify printer functionality
   */
  const printTestPage = async () => {
    if (!isConnected || !currentPrinter) {
      toast({
        title: 'Printer not connected',
        description: 'Please connect a printer first.',
        status: 'warning',
        duration: 3000,
        isClosable: true
      });
      return;
    }
    
    try {
      await thermalPrinterService.printTestPage(currentPrinter);
      
      setLastPrintTime(new Date());
      
      toast({
        title: 'Test page printed',
        status: 'success',
        duration: 2000,
        isClosable: true
      });
    } catch (error) {
      console.error('Error printing test page:', error);
      
      toast({
        title: 'Print error',
        description: error instanceof Error ? error.message : 'Failed to print test page',
        status: 'error',
        duration: 5000,
        isClosable: true
      });
    }
  };
  
  return (
    <>
      {/* Compact Printer Status Display */}
      <Flex 
        align="center" 
        bg="white" 
        p={2} 
        borderWidth="1px" 
        borderRadius="md" 
        shadow="sm"
        position="relative"
      >
        <PrinterStatusIndicator compact />
        
        <Box mx={2}>
          {isConnected ? (
            <Tooltip label={`Connected to ${currentPrinter?.name}`}>
              <Button size="sm" colorScheme="blue" onClick={printTestPage} ml={1}>
                Print Test
              </Button>
            </Tooltip>
          ) : (
            <Tooltip label="Connect a printer">
              <Button 
                size="sm" 
                colorScheme="blue" 
                onClick={discoverPrinters}
                isLoading={isDiscovering}
              >
                Connect
              </Button>
            </Tooltip>
          )}
        </Box>
        
        <Tooltip label="Printer settings">
          <IconButton
            aria-label="Printer settings"
            icon={<Settings size={18} />}
            size="sm"
            variant="outline"
            onClick={onOpen}
          />
        </Tooltip>
      </Flex>
      
      {/* Printer Configuration Drawer */}
      <Drawer 
        isOpen={isOpen} 
        placement={position} 
        onClose={onClose} 
        size="lg"
      >
        <DrawerOverlay />
        <DrawerContent>
          <DrawerCloseButton />
          <DrawerHeader>Printer Configuration</DrawerHeader>
          
          <DrawerBody>
            <PrinterConfigPanel 
              onPrinterSelected={(printer) => {
                if (onPrinterSelected) {
                  onPrinterSelected(printer);
                }
              }}
            />
          </DrawerBody>
          
          <DrawerFooter>
            <Button variant="outline" mr={3} onClick={onClose}>
              Close
            </Button>
            <Button 
              colorScheme="blue"
              onClick={printTestPage}
              isDisabled={!isConnected}
            >
              Print Test Page
            </Button>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </>
  );
};

export default POSPrinterIntegration;
