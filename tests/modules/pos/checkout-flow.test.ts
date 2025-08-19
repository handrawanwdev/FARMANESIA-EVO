/**
 * POS Module Checkout Flow Tests
 * 
 * This test suite covers the complete checkout flow in the POS module,
 * including payment processing, receipt generation, printing, and offline operations.
 */

import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import '@testing-library/jest-dom';
import userEvent from '@testing-library/user-event';
import { rest } from 'msw';
import { setupServer } from 'msw/node';

// Mock components and hooks
jest.mock('@/components/pos/premium/ReceiptPreview', () => ({
  __esModule: true,
  default: jest.fn(() => <div data-testid="receipt-preview">Receipt Preview Mock</div>),
}));

jest.mock('@/hooks/use-payment-processor', () => ({
  __esModule: true,
  usePaymentProcessor: jest.fn(() => ({
    processPayment: jest.fn().mockImplementation(async (paymentData) => {
      // Simulate successful payment processing
      return {
        success: true,
        transactionId: 'mock-transaction-123',
        paymentReference: 'PAYMENT-REF-123',
        status: 'PAID',
        receiptUrl: 'https://mock-receipt-url.com/receipt',
      };
    }),
    isProcessing: false,
    error: null,
  })),
}));

// Mock the thermal printer service
jest.mock('@/services/pos/thermal-printer-service', () => ({
  __esModule: true,
  thermalPrinterService: {
    getAvailablePrinters: jest.fn().mockResolvedValue([
      { deviceId: 'printer-1', name: 'Test Printer 1', type: 'usb', connected: false },
      { deviceId: 'printer-2', name: 'Test Printer 2', type: 'bluetooth', connected: false },
    ]),
    selectPrinter: jest.fn().mockResolvedValue(true),
    printReceipt: jest.fn().mockResolvedValue(true),
    printRawText: jest.fn().mockResolvedValue(true),
  },
}));

// Mock receipt settings hook
jest.mock('@/hooks/use-receipt-settings', () => ({
  __esModule: true,
  useReceiptSettings: jest.fn(() => ({
    receiptSettings: {
      headerText: 'Test Store',
      storeAddress: 'Test Address',
      footerText: 'Thank you for shopping!',
      includeLogo: true,
      showStoreAddress: true,
      fontSize: 'normal',
      paperWidth: 80,
    },
    updateReceiptSettings: jest.fn(),
  })),
}));

// Mock the POS offline hook
jest.mock('@/hooks/use-pos-offline', () => ({
  __esModule: true,
  usePOSOffline: jest.fn(() => ({
    isOnline: true,
    isOfflineMode: false,
    queueOfflineTransaction: jest.fn().mockImplementation(async (transaction) => {
      return 'offline-transaction-123';
    }),
    syncPendingTransactions: jest.fn().mockResolvedValue({
      success: true,
      synced: 1,
      failed: 0,
      remaining: 0,
    }),
    initializeCache: jest.fn().mockResolvedValue(undefined),
    cacheStats: {
      productCount: 100,
      customerCount: 50,
      transactionCount: 25,
      pendingSync: 0,
      lastSync: Date.now(),
      lastUpdated: Date.now(),
      offlineCapable: true,
    },
    isLoading: false,
  })),
}));

// Mock the PaymentModal component
import PaymentModal from '@/components/pos/premium/PaymentModal';
import { ReceiptPrintButton } from '@/components/pos/premium/ReceiptPrintButton';
import { thermalPrinterService } from '@/services/pos/thermal-printer-service';
import { usePaymentProcessor } from '@/hooks/use-payment-processor';
import { usePOSOffline } from '@/hooks/use-pos-offline';

// Setup mock server for API requests
const server = setupServer(
  // Mock payment endpoint
  rest.post('/api/pos/transactions', (req, res, ctx) => {
    return res(
      ctx.json({
        success: true,
        data: {
          id: 'transaction-123',
          status: 'completed',
          total: 100000,
          items: [
            { id: 'item-1', name: 'Product 1', price: 50000, quantity: 1 },
            { id: 'item-2', name: 'Product 2', price: 50000, quantity: 1 },
          ],
        },
      })
    );
  }),
  
  // Mock printer discovery endpoint
  rest.get('/api/pos/printers', (req, res, ctx) => {
    return res(
      ctx.json({
        success: true,
        data: [
          { id: 'printer-1', name: 'Test Printer 1', type: 'USB' },
          { id: 'printer-2', name: 'Test Printer 2', type: 'BLUETOOTH' },
        ],
      })
    );
  })
);

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

// Mock transaction data for tests
const mockTransaction = {
  id: 'cart-123',
  items: [
    { id: 'product-1', name: 'Paracetamol 500mg', price: 15000, quantity: 2, total: 30000 },
    { id: 'product-2', name: 'Vitamin C 1000mg', price: 25000, quantity: 1, total: 25000 }
  ],
  customer: {
    id: 'customer-123',
    name: 'John Doe',
    phone: '08123456789'
  },
  subtotal: 55000,
  tax: 0,
  discount: 5000,
  total: 50000,
  cashier: 'Jane Doe',
};

describe('POS Checkout Flow', () => {
  // Setup component props for tests
  const defaultProps = {
    isOpen: true,
    onClose: jest.fn(),
    transaction: mockTransaction,
    onPaymentSuccess: jest.fn(),
    onPaymentError: jest.fn(),
  };

  describe('Payment Processing', () => {
    test('should process cash payment successfully', async () => {
      const user = userEvent.setup();
      
      // Render the PaymentModal
      render(<PaymentModal {...defaultProps} />);
      
      // Select cash payment method
      const cashButton = screen.getByRole('button', { name: /cash/i });
      await user.click(cashButton);
      
      // Enter cash amount
      const cashInput = screen.getByLabelText(/cash amount/i);
      await user.clear(cashInput);
      await user.type(cashInput, '100000');
      
      // Complete payment
      const payButton = screen.getByRole('button', { name: /complete payment/i });
      await user.click(payButton);
      
      // Verify payment success
      await waitFor(() => {
        expect(defaultProps.onPaymentSuccess).toHaveBeenCalled();
      });
      
      // Verify receipt is shown
      expect(screen.getByTestId('receipt-preview')).toBeInTheDocument();
    });
    
    test('should process non-cash payment using payment processor', async () => {
      const user = userEvent.setup();
      const processPaymentMock = jest.fn().mockResolvedValue({
        success: true,
        transactionId: 'gateway-tx-123',
        status: 'PAID',
      });
      
      // Mock payment processor hook
      (usePaymentProcessor as jest.Mock).mockReturnValue({
        processPayment: processPaymentMock,
        isProcessing: false,
        error: null,
      });
      
      // Render the PaymentModal
      render(<PaymentModal {...defaultProps} />);
      
      // Select non-cash payment method (e.g., card)
      const cardButton = screen.getByRole('button', { name: /card/i });
      await user.click(cardButton);
      
      // Complete payment
      const payButton = screen.getByRole('button', { name: /process payment/i });
      await user.click(payButton);
      
      // Verify payment processor was called
      await waitFor(() => {
        expect(processPaymentMock).toHaveBeenCalled();
        expect(defaultProps.onPaymentSuccess).toHaveBeenCalled();
      });
    });
    
    test('should handle payment errors gracefully', async () => {
      const user = userEvent.setup();
      const processPaymentMock = jest.fn().mockRejectedValue(new Error('Payment declined'));
      
      // Mock payment processor hook with error
      (usePaymentProcessor as jest.Mock).mockReturnValue({
        processPayment: processPaymentMock,
        isProcessing: false,
        error: null,
      });
      
      // Render the PaymentModal
      render(<PaymentModal {...defaultProps} />);
      
      // Select non-cash payment method (e.g., QRIS)
      const qrisButton = screen.getByRole('button', { name: /qris/i });
      await user.click(qrisButton);
      
      // Complete payment
      const payButton = screen.getByRole('button', { name: /process payment/i });
      await user.click(payButton);
      
      // Verify error handler was called
      await waitFor(() => {
        expect(processPaymentMock).toHaveBeenCalled();
        expect(defaultProps.onPaymentError).toHaveBeenCalled();
      });
    });
  });

  describe('Thermal Printer Integration', () => {
    test('should display thermal printer button when printer available', async () => {
      // Render the PaymentModal
      render(<PaymentModal {...defaultProps} />);
      
      // Check that the printer button is shown
      expect(screen.getByTestId('thermal-print-button')).toBeInTheDocument();
    });
    
    test('should connect to thermal printer and print receipt', async () => {
      const user = userEvent.setup();
      
      // Render the ReceiptPrintButton component directly
      render(
        <ReceiptPrintButton 
          receiptData={mockTransaction}
          onPrintSuccess={jest.fn()}
          onPrintError={jest.fn()}
        />
      );
      
      // Open printer selection dialog
      const printButton = screen.getByRole('button', { name: /print receipt/i });
      await user.click(printButton);
      
      // Check that printer list is shown
      expect(screen.getByText(/select printer/i)).toBeInTheDocument();
      
      // Select a printer
      const printerOption = screen.getByText(/test printer 1/i);
      await user.click(printerOption);
      
      // Confirm printer selection
      const confirmButton = screen.getByRole('button', { name: /connect/i });
      await user.click(confirmButton);
      
      // Verify printer service methods were called
      await waitFor(() => {
        expect(thermalPrinterService.selectPrinter).toHaveBeenCalled();
        expect(thermalPrinterService.printReceipt).toHaveBeenCalled();
      });
    });
    
    test('should handle printer errors gracefully', async () => {
      const user = userEvent.setup();
      const onPrintError = jest.fn();
      
      // Mock printer service with error
      (thermalPrinterService.printReceipt as jest.Mock).mockRejectedValue(
        new Error('Printer not responding')
      );
      
      // Render the ReceiptPrintButton component directly
      render(
        <ReceiptPrintButton 
          receiptData={mockTransaction}
          onPrintSuccess={jest.fn()}
          onPrintError={onPrintError}
        />
      );
      
      // Open printer selection dialog
      const printButton = screen.getByRole('button', { name: /print receipt/i });
      await user.click(printButton);
      
      // Select a printer
      const printerOption = screen.getByText(/test printer 1/i);
      await user.click(printerOption);
      
      // Confirm printer selection
      const confirmButton = screen.getByRole('button', { name: /connect/i });
      await user.click(confirmButton);
      
      // Verify error handler was called
      await waitFor(() => {
        expect(onPrintError).toHaveBeenCalled();
      });
    });
  });
  
  describe('Offline Mode', () => {
    test('should queue transactions for sync when offline', async () => {
      const user = userEvent.setup();
      const queueOfflineTransaction = jest.fn().mockResolvedValue('offline-tx-123');
      
      // Mock offline hook to simulate offline mode
      (usePOSOffline as jest.Mock).mockReturnValue({
        isOnline: false,
        isOfflineMode: true,
        queueOfflineTransaction,
        syncPendingTransactions: jest.fn(),
        cacheStats: {
          productCount: 100,
          customerCount: 50,
          transactionCount: 25,
          pendingSync: 5,
          lastSync: Date.now() - 3600000, // 1 hour ago
          lastUpdated: Date.now(),
          offlineCapable: true,
        },
        isLoading: false,
      });
      
      // Render the PaymentModal
      render(<PaymentModal {...defaultProps} />);
      
      // Should see offline indicator
      expect(screen.getByText(/offline mode/i)).toBeInTheDocument();
      
      // Select cash payment method
      const cashButton = screen.getByRole('button', { name: /cash/i });
      await user.click(cashButton);
      
      // Enter cash amount
      const cashInput = screen.getByLabelText(/cash amount/i);
      await user.clear(cashInput);
      await user.type(cashInput, '100000');
      
      // Complete payment
      const payButton = screen.getByRole('button', { name: /complete payment/i });
      await user.click(payButton);
      
      // Verify offline transaction was queued
      await waitFor(() => {
        expect(queueOfflineTransaction).toHaveBeenCalledWith(
          expect.objectContaining({
            transaction: mockTransaction,
            paymentMethod: 'CASH',
            amountPaid: 100000,
          })
        );
      });
      
      // Verify success callback was still triggered
      expect(defaultProps.onPaymentSuccess).toHaveBeenCalled();
    });
    
    test('should sync pending transactions when coming back online', async () => {
      const syncPendingTransactions = jest.fn().mockResolvedValue({
        success: true,
        synced: 5,
        failed: 0,
        remaining: 0,
      });
      
      // Initially offline
      (usePOSOffline as jest.Mock).mockReturnValue({
        isOnline: false,
        isOfflineMode: true,
        queueOfflineTransaction: jest.fn(),
        syncPendingTransactions,
        cacheStats: {
          pendingSync: 5,
          offlineCapable: true,
        },
        isLoading: false,
      });
      
      // Render the component
      const { rerender } = render(<PaymentModal {...defaultProps} />);
      
      // Now simulate coming back online
      (usePOSOffline as jest.Mock).mockReturnValue({
        isOnline: true,
        isOfflineMode: false,
        queueOfflineTransaction: jest.fn(),
        syncPendingTransactions,
        cacheStats: {
          pendingSync: 5,
          offlineCapable: true,
        },
        isLoading: false,
      });
      
      // Re-render with updated props
      rerender(<PaymentModal {...defaultProps} />);
      
      // Verify sync was attempted
      await waitFor(() => {
        expect(syncPendingTransactions).toHaveBeenCalled();
      });
    });
  });
});
