import React, { useState } from 'react';
import {
  Box,
  Button,
  Container,
  Divider,
  Flex,
  Heading,
  Tab,
  TabList,
  TabPanel,
  TabPanels,
  Tabs,
  Text,
  useToast,
  VStack
} from '@chakra-ui/react';
import { Printer, FileText } from 'react-feather';

import PrinterConfigPanel from '../../../components/pos/PrinterConfigPanel';
import PrinterStatusIndicator from '../../../components/pos/PrinterStatusIndicator';
import POSPrinterIntegration from '../../../components/pos/POSPrinterIntegration';
import { PrinterDevice, thermalPrinterService } from '../../../services/pos/thermal-printer-service';
import { useReceiptTemplate } from '../../../hooks/pos/use-receipt-template';
import { printerConnectionManager } from '../../../services/pos/printer-connection-manager';
import usePrinterErrorHandler from '../../../hooks/pos/use-printer-error-handler';

const PrinterManagementPage: React.FC = () => {
  const [selectedPrinter, setSelectedPrinter] = useState<PrinterDevice | null>(null);
  const { currentTemplate } = useReceiptTemplate();
  const toast = useToast();
  const { isConnected } = usePrinterErrorHandler();

  // Handle printer selection
  const handlePrinterSelected = (printer: PrinterDevice) => {
    setSelectedPrinter(printer);
    
    toast({
      title: 'Printer Selected',
      description: `Connected to ${printer.name}`,
      status: 'success',
      duration: 3000,
      isClosable: true
    });
  };

  // Print a sample receipt
  const printSampleReceipt = async () => {
    if (!selectedPrinter || !isConnected) {
      toast({
        title: 'No printer connected',
        description: 'Please connect a printer first.',
        status: 'warning',
        duration: 3000,
        isClosable: true
      });
      return;
    }
    
    try {
      const sampleReceiptData = {
        businessName: 'FARMANESIA PHARMACY',
        businessAddress: '123 Health Street, Medical District',
        transactionId: 'INV-2023-12345',
        date: new Date().toLocaleDateString(),
        time: new Date().toLocaleTimeString(),
        cashierName: 'Admin User',
        items: [
          { name: 'Paracetamol 500mg', qty: 2, price: 15000, total: 30000 },
          { name: 'Vitamin C 1000mg', qty: 1, price: 25000, total: 25000 },
          { name: 'Antacid Tablets', qty: 1, price: 18500, total: 18500 }
        ],
        subtotal: 73500,
        tax: 7350,
        discount: 5000,
        total: 75850,
        paymentMethod: 'Cash',
        amountPaid: 80000,
        change: 4150,
        footerText: 'Thank you for your purchase!',
        additionalInfo: 'Keep medication away from children and direct sunlight.'
      };
      
      if (currentTemplate) {
        await thermalPrinterService.printWithTemplate(selectedPrinter, sampleReceiptData, currentTemplate);
      } else {
        await thermalPrinterService.printReceipt(selectedPrinter, sampleReceiptData);
      }
      
      toast({
        title: 'Sample receipt printed',
        status: 'success',
        duration: 3000,
        isClosable: true
      });
    } catch (error) {
      toast({
        title: 'Print error',
        description: error instanceof Error ? error.message : 'Unknown error occurred',
        status: 'error',
        duration: 5000,
        isClosable: true
      });
    }
  };
  
  // Print a test page
  const printTestPage = async () => {
    if (!selectedPrinter || !isConnected) {
      toast({
        title: 'No printer connected',
        description: 'Please connect a printer first.',
        status: 'warning',
        duration: 3000,
        isClosable: true
      });
      return;
    }
    
    try {
      await thermalPrinterService.printTestPage(selectedPrinter);
      
      toast({
        title: 'Test page printed',
        status: 'success',
        duration: 3000,
        isClosable: true
      });
    } catch (error) {
      toast({
        title: 'Print error',
        description: error instanceof Error ? error.message : 'Unknown error occurred',
        status: 'error',
        duration: 5000,
        isClosable: true
      });
    }
  };

  return (
    <Container maxW="container.lg" py={8}>
      <Heading mb={6}>Printer Management</Heading>
      
      <Tabs colorScheme="blue" variant="enclosed">
        <TabList>
          <Tab>Configuration</Tab>
          <Tab>Testing</Tab>
          <Tab>POS Integration</Tab>
        </TabList>
        
        <TabPanels>
          {/* Configuration Tab */}
          <TabPanel>
            <VStack spacing={6} align="stretch">
              <Box p={4} borderWidth="1px" borderRadius="md" bg="white">
                <Heading size="md" mb={4}>Printer Status</Heading>
                <PrinterStatusIndicator />
              </Box>
              
              <Box p={4} borderWidth="1px" borderRadius="md" bg="white">
                <PrinterConfigPanel onPrinterSelected={handlePrinterSelected} />
              </Box>
            </VStack>
          </TabPanel>
          
          {/* Testing Tab */}
          <TabPanel>
            <VStack spacing={6} align="stretch">
              <Box p={4} borderWidth="1px" borderRadius="md" bg="white">
                <Heading size="md" mb={4}>Print Testing</Heading>
                <PrinterStatusIndicator />
                
                <Divider my={4} />
                
                <Text mb={4}>
                  Test your printer configuration by printing sample documents.
                </Text>
                
                <Flex gap={4}>
                  <Button 
                    leftIcon={<Printer />} 
                    colorScheme="blue"
                    onClick={printTestPage}
                    isDisabled={!isConnected}
                  >
                    Print Test Page
                  </Button>
                  
                  <Button 
                    leftIcon={<FileText />} 
                    colorScheme="green"
                    onClick={printSampleReceipt}
                    isDisabled={!isConnected}
                  >
                    Print Sample Receipt
                  </Button>
                </Flex>
              </Box>
              
              <Box p={4} borderWidth="1px" borderRadius="md" bg="white">
                <Heading size="md" mb={4}>Troubleshooting</Heading>
                
                <Text mb={3}>Common printer issues:</Text>
                
                <VStack align="flex-start" spacing={2} pl={4}>
                  <Text>• If the printer is not connecting, ensure it's powered on and has paper.</Text>
                  <Text>• For Bluetooth printers, check that the device is in pairing mode and within range.</Text>
                  <Text>• Try refreshing the printer list if your device is not shown.</Text>
                  <Text>• Some mobile browsers may have limited support for the Web Bluetooth API.</Text>
                  <Text>• If text is missing or printing incorrectly, check the character encoding settings.</Text>
                </VStack>
                
                <Button 
                  mt={4}
                  colorScheme="blue" 
                  variant="outline"
                  onClick={() => {
                    printerConnectionManager.triggerReconnect();
                    toast({
                      title: 'Reconnection initiated',
                      description: 'Attempting to reconnect to the printer...',
                      status: 'info',
                      duration: 3000,
                      isClosable: true
                    });
                  }}
                >
                  Attempt Reconnection
                </Button>
              </Box>
            </VStack>
          </TabPanel>
          
          {/* POS Integration Tab */}
          <TabPanel>
            <VStack spacing={6} align="stretch">
              <Box p={4} borderWidth="1px" borderRadius="md" bg="white">
                <Heading size="md" mb={4}>POS Printer Integration</Heading>
                
                <Text mb={4}>
                  This demonstrates how the printer integration appears in the POS interface.
                </Text>
                
                <Box p={4} borderWidth="1px" borderRadius="md" bg="gray.50">
                  <POSPrinterIntegration 
                    onPrinterSelected={handlePrinterSelected}
                    onPrintComplete={(success, error) => {
                      if (success) {
                        toast({
                          title: 'Receipt printed successfully',
                          status: 'success',
                          duration: 2000,
                          isClosable: true
                        });
                      } else {
                        toast({
                          title: 'Print failed',
                          description: error?.message || 'Unknown error',
                          status: 'error',
                          duration: 5000,
                          isClosable: true
                        });
                      }
                    }}
                  />
                </Box>
                
                <Divider my={6} />
                
                <Text mb={2} fontWeight="medium">Integration Features:</Text>
                <VStack align="flex-start" spacing={2} pl={4} mb={4}>
                  <Text>• Auto-discovery of available printers</Text>
                  <Text>• Mobile Bluetooth printer support</Text>
                  <Text>• Error recovery and reconnection</Text>
                  <Text>• Offline printing with synchronization</Text>
                  <Text>• User-friendly error messages with recovery steps</Text>
                  <Text>• Template-based receipt printing</Text>
                </VStack>
              </Box>
            </VStack>
          </TabPanel>
        </TabPanels>
      </Tabs>
    </Container>
  );
};

export default PrinterManagementPage;
