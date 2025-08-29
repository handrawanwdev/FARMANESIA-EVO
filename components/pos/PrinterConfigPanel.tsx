/**
 * Printer Configuration Panel
 * 
 * This component provides an interface for discovering, selecting, and configuring
 * printers, with special support for mobile Bluetooth printers, offline operations,
 * and error recovery.
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Button,
  Heading,
  Text,
  Flex,
  SimpleGrid,
  Card,
  CardHeader,
  CardBody,
  CardFooter,
  Divider,
  Stack,
  Badge,
  FormControl,
  FormLabel,
  Switch,
  Select,
  Spinner,
  useToast,
  IconButton,
  Tooltip,
  useDisclosure,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  ModalCloseButton,
  Tabs,
  TabList,
  TabPanels,
  Tab,
  TabPanel
} from '@chakra-ui/react';
import {
  Printer,
  RefreshCw,
  Bluetooth,
  Wifi,
  Usb,
  Settings,
  Info,
  Check,
  AlertCircle,
  Smartphone
} from 'react-feather';

import PrinterStatusIndicator from './PrinterStatusIndicator';
import { PrinterDevice } from '../../services/pos/thermal-printer-service';
import { thermalPrinterService } from '../../services/pos/thermal-printer-service';
import mobileBluetoothService from '../../services/pos/mobile-bluetooth-service';
import { printerConnectionManager } from '../../services/pos/printer-connection-manager';
import usePrinterErrorHandler from '../../hooks/pos/use-printer-error-handler';
import { offlineSyncQueue, SyncPriority } from '../../lib/pos/offline-sync-queue';

interface PrinterConfigPanelProps {
  onPrinterSelected?: (printer: PrinterDevice) => void;
  showStatusOnly?: boolean;
}

/**
 * PrinterConfigPanel component for selecting and configuring printers
 */
export const PrinterConfigPanel: React.FC<PrinterConfigPanelProps> = ({
  onPrinterSelected,
  showStatusOnly = false
}) => {
  // State
  const [availablePrinters, setAvailablePrinters] = useState<PrinterDevice[]>([]);
  const [isDiscovering, setIsDiscovering] = useState(false);
  const [isMobileDevice, setIsMobileDevice] = useState(false);
  const [bluetoothAvailable, setBluetoothAvailable] = useState(false);
  
  // Settings state
  const [autoReconnect, setAutoReconnect] = useState(true);
  const [healthCheckEnabled, setHealthCheckEnabled] = useState(true);
  const [offlineMode, setOfflineMode] = useState(false);
  
  // UI state
  const { isOpen, onOpen, onClose } = useDisclosure();
  const toast = useToast();
  
  // Get error handling from hook
  const {
    connectionState,
    currentPrinter,
    isConnected,
    hasError,
    error,
    attemptRecovery
  } = usePrinterErrorHandler();
  
  // Check if running on mobile device
  useEffect(() => {
    const checkMobile = () => {
      const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
      setIsMobileDevice(isMobile);
      
      // Check if Web Bluetooth is available
      const hasWebBluetooth = 'bluetooth' in navigator;
      setBluetoothAvailable(hasWebBluetooth);
    };
    
    checkMobile();
  }, []);
  
  // Load available printers
  const discoverPrinters = useCallback(async () => {
    setIsDiscovering(true);
    
    try {
      let printers: PrinterDevice[] = [];
      
      // On mobile, prioritize Bluetooth discovery
      if (isMobileDevice && bluetoothAvailable) {
        try {
          const bluetoothPrinters = await mobileBluetoothService.discoverPrinters();
          printers = [...bluetoothPrinters];
        } catch (error) {
          console.error('Error discovering Bluetooth printers:', error);
        }
      }
      
      // Always try to discover regular printers as well
      try {
        const regularPrinters = await thermalPrinterService.getAvailablePrinters();
        
        // Merge and deduplicate printers by deviceId
        const existingIds = new Set(printers.map(p => p.deviceId));
        const uniqueRegularPrinters = regularPrinters.filter(p => !existingIds.has(p.deviceId));
        
        printers = [...printers, ...uniqueRegularPrinters];
      } catch (error) {
        console.error('Error discovering regular printers:', error);
      }
      
      if (printers.length === 0) {
        toast({
          title: 'No printers found',
          description: 'Make sure your printer is powered on and in range.',
          status: 'warning',
          duration: 5000,
          isClosable: true
        });
      } else {
        toast({
          title: `Found ${printers.length} printer${printers.length > 1 ? 's' : ''}`,
          status: 'success',
          duration: 3000,
          isClosable: true
        });
      }
      
      setAvailablePrinters(printers);
    } catch (error) {
      toast({
        title: 'Error discovering printers',
        description: error instanceof Error ? error.message : 'Unknown error',
        status: 'error',
        duration: 5000,
        isClosable: true
      });
    } finally {
      setIsDiscovering(false);
    }
  }, [toast, isMobileDevice, bluetoothAvailable]);
  
  // Select a printer
  const selectPrinter = useCallback(async (printer: PrinterDevice) => {
    try {
      const connected = await printerConnectionManager.connectPrinter(printer);
      
      if (connected) {
        toast({
          title: 'Printer connected',
          description: `Successfully connected to ${printer.name}`,
          status: 'success',
          duration: 3000,
          isClosable: true
        });
        
        // Call the callback if provided
        if (onPrinterSelected) {
          onPrinterSelected(printer);
        }
        
        // Close modal if open
        if (isOpen) {
          onClose();
        }
      } else {
        toast({
          title: 'Connection failed',
          description: 'Could not connect to the printer. See details in the status panel.',
          status: 'error',
          duration: 5000,
          isClosable: true
        });
      }
    } catch (error) {
      toast({
        title: 'Error selecting printer',
        description: error instanceof Error ? error.message : 'Unknown error',
        status: 'error',
        duration: 5000,
        isClosable: true
      });
    }
  }, [toast, onPrinterSelected, isOpen, onClose]);
  
  // Update connection manager settings
  const updateSettings = useCallback(() => {
    printerConnectionManager.configure({
      autoReconnect,
      healthCheckEnabled,
      debugMode: process.env.NODE_ENV === 'development'
    });
    
    // Update offline mode
    if (offlineMode) {
      // Configure sync queue for aggressive offline operation
      offlineSyncQueue.configure({
        maxRetries: 10,
        retryDelay: 30000, // 30 seconds between retries
        priorityBoost: true,
        periodicSyncInterval: 60000, // Check every minute
      });
      
      toast({
        title: 'Offline mode enabled',
        description: 'System will prioritize local operations and queue data for later sync.',
        status: 'info',
        duration: 3000,
        isClosable: true
      });
    } else {
      // Configure sync queue for standard operation
      offlineSyncQueue.configure({
        maxRetries: 5,
        retryDelay: 5000, // 5 seconds
        priorityBoost: false,
        periodicSyncInterval: 30000 // Check every 30 seconds
      });
    }
    
    toast({
      title: 'Settings updated',
      status: 'success',
      duration: 2000,
      isClosable: true
    });
  }, [autoReconnect, healthCheckEnabled, offlineMode, toast]);
  
  // If we're only showing status, render a compact version
  if (showStatusOnly) {
    return (
      <Box>
        <PrinterStatusIndicator 
          onSelectPrinter={onOpen} 
        />
        
        {/* Printer Selection Modal */}
        <Modal isOpen={isOpen} onClose={onClose} size="lg">
          <ModalOverlay />
          <ModalContent>
            <ModalHeader>Select Printer</ModalHeader>
            <ModalCloseButton />
            <ModalBody>
              <PrinterDeviceList 
                printers={availablePrinters}
                isDiscovering={isDiscovering}
                onRefresh={discoverPrinters}
                onSelect={selectPrinter}
                currentPrinter={currentPrinter}
              />
            </ModalBody>
            <ModalFooter>
              <Button colorScheme="blue" mr={3} onClick={onClose}>
                Close
              </Button>
            </ModalFooter>
          </ModalContent>
        </Modal>
      </Box>
    );
  }
  
  // Full configuration panel
  return (
    <Box>
      <Heading size="md" mb={4}>Printer Configuration</Heading>
      
      <PrinterStatusIndicator 
        onSelectPrinter={onOpen}
        showRecoverySteps={true}
      />
      
      <Tabs variant="enclosed" colorScheme="blue" mt={4}>
        <TabList>
          <Tab>Printers</Tab>
          <Tab>Settings</Tab>
          <Tab>Troubleshooting</Tab>
        </TabList>
        
        <TabPanels>
          {/* Printers Tab */}
          <TabPanel>
            <Flex justify="space-between" mb={4}>
              <Heading size="sm">Available Printers</Heading>
              <Button 
                leftIcon={<RefreshCw />} 
                colorScheme="blue" 
                size="sm"
                onClick={discoverPrinters}
                isLoading={isDiscovering}
                loadingText="Discovering"
              >
                Discover Printers
              </Button>
            </Flex>
            
            <div className="h-4 w-4 bg-gray-400 rounded" />
            
            <PrinterDeviceList 
              printers={availablePrinters}
              isDiscovering={isDiscovering}
              onRefresh={discoverPrinters}
              onSelect={selectPrinter}
              currentPrinter={currentPrinter}
            />
            
            {isMobileDevice && (
              <Box mt={6} p={4} bg="blue.50" borderRadius="md">
                <Flex align="center">
                  <Smartphone color="blue" size={20} />
                  <Text ml={2} fontWeight="medium">Mobile Device Detected</Text>
                </Flex>
                <Text mt={2} fontSize="sm">
                  {bluetoothAvailable ? 
                    "You can connect to Bluetooth thermal printers directly from your mobile device." :
                    "Your browser doesn't support Web Bluetooth. Try using Chrome for the best experience with Bluetooth printers."
                  }
                </Text>
                {bluetoothAvailable && (
                  <Button
                    mt={3}
                    leftIcon={<Bluetooth />}
                    colorScheme="blue"
                    size="sm"
                    onClick={async () => {
                      try {
                        const bluetoothPrinters = await mobileBluetoothService.discoverPrinters();
                        setAvailablePrinters(prev => {
                          // Merge and deduplicate
                          const existingIds = new Set(prev.map(p => p.deviceId));
                          const newPrinters = bluetoothPrinters.filter(p => !existingIds.has(p.deviceId));
                          return [...prev, ...newPrinters];
                        });
                      } catch (error) {
                        toast({
                          title: 'Bluetooth Error',
                          description: error instanceof Error ? error.message : 'Unknown error',
                          status: 'error',
                          duration: 5000,
                          isClosable: true
                        });
                      }
                    }}
                  >
                    Search for Bluetooth Printers
                  </Button>
                )}
              </Box>
            )}
          </TabPanel>
          
          {/* Settings Tab */}
          <TabPanel>
            <Card>
              <CardHeader>
                <Heading size="sm">Printer Connection Settings</Heading>
              </CardHeader>
              <CardBody>
                <Stack spacing={4}>
                  <FormControl display="flex" alignItems="center">
                    <FormLabel htmlFor="auto-reconnect" mb="0">
                      Auto-reconnect on errors
                    </FormLabel>
                    <Switch 
                      id="auto-reconnect" 
                      isChecked={autoReconnect}
                      onChange={(e) => setAutoReconnect(e.target.checked)}
                    />
                  </FormControl>
                  
                  <FormControl display="flex" alignItems="center">
                    <FormLabel htmlFor="health-check" mb="0">
                      Enable printer health monitoring
                    </FormLabel>
                    <Switch 
                      id="health-check" 
                      isChecked={healthCheckEnabled}
                      onChange={(e) => setHealthCheckEnabled(e.target.checked)}
                    />
                  </FormControl>
                  
                  <Divider />
                  
                  <FormControl display="flex" alignItems="center">
                    <FormLabel htmlFor="offline-mode" mb="0">
                      Offline Mode
                    </FormLabel>
                    <Switch 
                      id="offline-mode" 
                      colorScheme="orange"
                      isChecked={offlineMode}
                      onChange={(e) => setOfflineMode(e.target.checked)}
                    />
                  </FormControl>
                  
                  <Text fontSize="sm" color="gray.600">
                    Offline mode optimizes the system for environments with unreliable connectivity.
                    Transactions will be stored locally and synchronized when connection is available.
                  </Text>
                </Stack>
              </CardBody>
              <CardFooter>
                <Button 
                  colorScheme="blue"
                  onClick={updateSettings}
                >
                  Save Settings
                </Button>
              </CardFooter>
            </Card>
          </TabPanel>
          
          {/* Troubleshooting Tab */}
          <TabPanel>
            <Card mb={4}>
              <CardHeader>
                <Heading size="sm">Connection Troubleshooting</Heading>
              </CardHeader>
              <CardBody>
                <Stack spacing={3}>
                  <Text>
                    If you're having trouble connecting to your printer, try these steps:
                  </Text>
                  
                  <Box as="ol" pl={6}>
                    <Box as="li" mb={2}>
                      Make sure the printer is powered on and has paper.
                    </Box>
                    <Box as="li" mb={2}>
                      For Bluetooth printers, ensure it's in pairing mode and within range.
                    </Box>
                    <Box as="li" mb={2}>
                      For USB printers, check that it's properly connected to your device.
                    </Box>
                    <Box as="li" mb={2}>
                      Try refreshing the printer list using the 'Discover Printers' button.
                    </Box>
                    <Box as="li">
                      Restart the printer and try connecting again.
                    </Box>
                  </Box>
                </Stack>
              </CardBody>
              <CardFooter>
                <Button 
                  leftIcon={<RefreshCw />} 
                  colorScheme="blue"
                  onClick={() => attemptRecovery()}
                  isDisabled={!hasError}
                >
                  Attempt Recovery
                </Button>
              </CardFooter>
            </Card>
            
            <Card>
              <CardHeader>
                <Heading size="sm">Sync Status</Heading>
              </CardHeader>
              <CardBody>
                <Stack spacing={3}>
                  <Text fontSize="sm">
                    The sync system ensures your data is safely stored even during connectivity issues.
                  </Text>
                  
                  <SyncStatusDisplay />
                </Stack>
              </CardBody>
            </Card>
          </TabPanel>
        </TabPanels>
      </Tabs>
    </Box>
  );
};

/**
 * PrinterDeviceList component for displaying and selecting printer devices
 */
interface PrinterDeviceListProps {
  printers: PrinterDevice[];
  isDiscovering: boolean;
  onRefresh: () => void;
  onSelect: (printer: PrinterDevice) => void;
  currentPrinter: PrinterDevice | null;
}

const PrinterDeviceList: React.FC<PrinterDeviceListProps> = ({
  printers,
  isDiscovering,
  onRefresh,
  onSelect,
  currentPrinter
}) => {
  const getPrinterIcon = (type: string) => {
    switch (type) {
      case 'bluetooth':
        return <Bluetooth color="#3182CE" size={20} />;
      case 'network':
        return <Wifi color="#3182CE" size={20} />;
      case 'usb':
      default:
        return <Usb color="#3182CE" size={20} />;
    }
  };
  
  const getConnectionStatusBadge = (printer: PrinterDevice) => {
    if (currentPrinter && currentPrinter.deviceId === printer.deviceId) {
      return (
        <Badge colorScheme="green" variant="solid" px={2}>
          Connected
        </Badge>
      );
    }
    
    return (
      <Badge colorScheme={printer.connected ? "blue" : "gray"} variant="outline" px={2}>
        {printer.connected ? "Available" : "Disconnected"}
      </Badge>
    );
  };
  
  if (printers.length === 0) {
    return (
      <Box textAlign="center" py={8}>
        {isDiscovering ? (
          <Flex direction="column" align="center">
            <Spinner size="lg" color="blue.500" mb={4} />
            <Text color="gray.600">Discovering printers...</Text>
          </Flex>
        ) : (
          <Flex direction="column" align="center">
            <div className="w-10 h-10 bg-gray-400 rounded" />
            <Text mt={4} color="gray.600">No printers found</Text>
            <Button mt={4} onClick={onRefresh} size="sm">
              Refresh
            </Button>
          </Flex>
        )}
      </Box>
    );
  }
  
  return (
    <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4}>
      {printers.map((printer) => (
        <Card key={printer.deviceId} variant="outline">
          <CardHeader pb={0}>
            <Flex justify="space-between" align="center">
              <Flex align="center">
                {getPrinterIcon(printer.type)}
                <Text ml={2} fontWeight="medium">{printer.name}</Text>
              </Flex>
              {getConnectionStatusBadge(printer)}
            </Flex>
          </CardHeader>
          <CardBody>
            <Flex direction="column">
              <Text fontSize="sm" color="gray.600">
                Type: {printer.type.charAt(0).toUpperCase() + printer.type.slice(1)}
              </Text>
              {printer.address && (
                <Text fontSize="sm" color="gray.600">
                  Address: {printer.address}
                </Text>
              )}
            </Flex>
          </CardBody>
          <CardFooter pt={0}>
            <Button 
              size="sm" 
              colorScheme="blue" 
              width="full"
              isDisabled={currentPrinter?.deviceId === printer.deviceId}
              onClick={() => onSelect(printer)}
            >
              {currentPrinter?.deviceId === printer.deviceId ? (
                <Flex align="center">
                  <Check size={16} />
                  <Text ml={1}>Selected</Text>
                </Flex>
              ) : 'Connect'}
            </Button>
          </CardFooter>
        </Card>
      ))}
    </SimpleGrid>
  );
};

/**
 * SyncStatusDisplay component for showing offline sync queue status
 */
const SyncStatusDisplay: React.FC = () => {
  const [syncStatus, setSyncStatus] = useState({
    queueLength: 0,
    inProgressCount: 0,
    isOnline: true,
    pendingHighPriority: 0
  });
  
  useEffect(() => {
    // Get initial status
    setSyncStatus(offlineSyncQueue.getStatus());
    
    // Set up interval to update status
    const interval = setInterval(() => {
      setSyncStatus(offlineSyncQueue.getStatus());
    }, 5000);
    
    return () => clearInterval(interval);
  }, []);
  
  const getStatusColor = () => {
    if (!syncStatus.isOnline) return "red";
    if (syncStatus.queueLength > 10) return "orange";
    if (syncStatus.queueLength > 0) return "yellow";
    return "green";
  };
  
  return (
    <Box p={4} borderWidth="1px" borderRadius="md" bg="gray.50">
      <Flex justify="space-between" mb={3}>
        <Text fontWeight="medium">Sync Status</Text>
        <Badge colorScheme={getStatusColor()}>
          {syncStatus.isOnline ? "Online" : "Offline"}
        </Badge>
      </Flex>
      
      <Stack spacing={1}>
        <Flex justify="space-between">
          <Text fontSize="sm">Pending operations:</Text>
          <Text fontSize="sm" fontWeight="medium">{syncStatus.queueLength}</Text>
        </Flex>
        
        <Flex justify="space-between">
          <Text fontSize="sm">In progress:</Text>
          <Text fontSize="sm" fontWeight="medium">{syncStatus.inProgressCount}</Text>
        </Flex>
        
        <Flex justify="space-between">
          <Text fontSize="sm">High priority items:</Text>
          <Text fontSize="sm" fontWeight="medium">{syncStatus.pendingHighPriority}</Text>
        </Flex>
      </Stack>
      
      {syncStatus.queueLength > 0 && (
        <Button 
          mt={3}
          size="sm"
          width="full"
          leftIcon={<RefreshCw size={14} />}
          colorScheme="blue"
          onClick={() => {
            // Force processing of queue
            offlineSyncQueue.processQueue();
          }}
        >
          Process Queue Now
        </Button>
      )}
    </Box>
  );
};

export default PrinterConfigPanel;
