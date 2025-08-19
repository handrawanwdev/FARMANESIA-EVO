/**
 * Printer Status Indicator Component
 * 
 * This component displays the current printer status, connection state,
 * and any errors. It also provides recovery options for common printer issues.
 */

import React, { useState } from 'react';
import { 
  Box, 
  Button, 
  Flex, 
  Text, 
  Badge, 
  Alert, 
  AlertIcon, 
  AlertTitle, 
  AlertDescription, 
  Spinner, 
  Collapse,
  Tooltip,
  List,
  ListItem,
  ListIcon,
  useDisclosure
} from '@chakra-ui/react';
import { 
  Printer, 
  PrinterOff, 
  AlertTriangle, 
  CheckCircle, 
  RefreshCw,
  ChevronDown,
  ChevronUp,
  AlertCircle
} from 'react-feather';

import usePrinterErrorHandler from '../../hooks/pos/use-printer-error-handler';
import { ConnectionState, PrinterErrorCategory } from '../../services/pos/printer-connection-manager';

interface PrinterStatusIndicatorProps {
  compact?: boolean;
  showRecoverySteps?: boolean;
  onSelectPrinter?: () => void;
}

/**
 * PrinterStatusIndicator displays the current printer connection status
 * and provides error recovery options
 */
export const PrinterStatusIndicator: React.FC<PrinterStatusIndicatorProps> = ({
  compact = false,
  showRecoverySteps = true,
  onSelectPrinter
}) => {
  const { 
    isOpen: isDetailsOpen, 
    onToggle: toggleDetails 
  } = useDisclosure();
  
  const {
    connectionState,
    currentPrinter,
    isConnected,
    isConnecting,
    hasError,
    error,
    dismissError,
    attemptRecovery,
    getConnectionStateText,
    getConnectionStatusColor
  } = usePrinterErrorHandler();
  
  // Get the appropriate icon based on state
  const getPrinterIcon = () => {
    if (isConnecting) {
      return <Spinner size="sm" />;
    }
    
    if (hasError) {
      return <PrinterOff color="red" size={18} />;
    }
    
    if (isConnected) {
      return <Printer color="green" size={18} />;
    }
    
    return <PrinterOff color="gray" size={18} />;
  };
  
  // Get alert status based on error category
  const getAlertStatus = () => {
    if (!error) return 'info';
    
    switch (error.category) {
      case PrinterErrorCategory.CONNECTION:
      case PrinterErrorCategory.PERMISSION:
        return 'warning';
        
      case PrinterErrorCategory.HARDWARE:
      case PrinterErrorCategory.PAPER:
        return 'error';
        
      default:
        return 'info';
    }
  };
  
  // If in compact mode, just show an icon with status
  if (compact) {
    return (
      <Tooltip label={getConnectionStateText()}>
        <Box>
          {getPrinterIcon()}
        </Box>
      </Tooltip>
    );
  }
  
  return (
    <Box borderWidth="1px" borderRadius="md" p={3} mb={4}>
      <Flex justify="space-between" align="center">
        <Flex align="center">
          {getPrinterIcon()}
          <Text ml={2} fontWeight="medium">
            {currentPrinter ? currentPrinter.name : 'No Printer Selected'}
          </Text>
          <Badge 
            ml={2} 
            colorScheme={getConnectionStatusColor()}
          >
            {connectionState === ConnectionState.CONNECTING ? 'Connecting...' : connectionState}
          </Badge>
        </Flex>
        
        <Flex>
          {isConnected ? (
            <Tooltip label="Printer connected">
              <CheckCircle color="green" size={18} />
            </Tooltip>
          ) : (
            <Button 
              size="sm" 
              leftIcon={<Printer />} 
              colorScheme="blue"
              onClick={onSelectPrinter}
            >
              Select Printer
            </Button>
          )}
        </Flex>
      </Flex>
      
      {/* Error Alert */}
      {hasError && error && (
        <Alert 
          status={getAlertStatus()} 
          variant="left-accent"
          mt={3}
          borderRadius="md"
        >
          <AlertIcon />
          <Box flex="1">
            <AlertTitle>{error.message}</AlertTitle>
            
            <Flex justify="space-between" align="center" width="100%">
              <Button 
                size="sm" 
                variant="ghost"
                onClick={toggleDetails}
                rightIcon={isDetailsOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              >
                {isDetailsOpen ? 'Hide Details' : 'Show Details'}
              </Button>
              
              <Flex>
                {error.canRecover && (
                  <Button 
                    size="sm" 
                    leftIcon={<RefreshCw />} 
                    colorScheme="green"
                    mr={2}
                    onClick={attemptRecovery}
                  >
                    Try Again
                  </Button>
                )}
                
                <Button 
                  size="sm" 
                  variant="ghost" 
                  colorScheme="gray"
                  onClick={dismissError}
                >
                  Dismiss
                </Button>
              </Flex>
            </Flex>
            
            {/* Recovery Steps and Details */}
            <Collapse in={isDetailsOpen} animateOpacity>
              <Box mt={3} p={3} bg="gray.50" borderRadius="md">
                {showRecoverySteps && error.recoverySteps && error.recoverySteps.length > 0 && (
                  <>
                    <Text fontWeight="bold" mb={2}>Recovery Steps:</Text>
                    <List spacing={1}>
                      {error.recoverySteps.map((step, index) => (
                        <ListItem key={index} display="flex" alignItems="flex-start">
                          <ListIcon as={AlertCircle} color="blue.500" mt={1} />
                          <Text>{step}</Text>
                        </ListItem>
                      ))}
                    </List>
                  </>
                )}
                
                {error.technicalDetails && (
                  <Box mt={2}>
                    <Text fontWeight="bold" mb={1}>Technical Details:</Text>
                    <Text fontSize="sm" fontFamily="mono">{error.technicalDetails}</Text>
                  </Box>
                )}
              </Box>
            </Collapse>
          </Box>
        </Alert>
      )}
    </Box>
  );
};

export default PrinterStatusIndicator;
