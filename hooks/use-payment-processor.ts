import { useState, useCallback } from 'react';
import { useToast } from '@/components/ui/use-toast';
import { 
  paymentGatewayService, 
  PaymentMethod, 
  PaymentRequest,
  PaymentResponse 
} from '@/services/payment/payment-gateway-service';

interface PaymentProcessorOptions {
  enableOfflineMode?: boolean;
}

export interface TransactionDetails {
  transactionId: string;
  customerId?: string;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  items: Array<{
    id: string;
    name: string;
    price: number;
    quantity: number;
  }>;
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
}

/**
 * Hook for processing payments through various payment gateways
 * Provides a unified interface for handling payments across different methods
 */
export function usePaymentProcessor(options: PaymentProcessorOptions = {}) {
  const { enableOfflineMode = false } = options;
  
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentResult, setPaymentResult] = useState<PaymentResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();
  
  // Process payment using the selected payment method
  const processPayment = useCallback(async (
    paymentMethod: PaymentMethod,
    transactionDetails: TransactionDetails,
    amountPaid?: number // For cash payments
  ): Promise<PaymentResponse> => {
    setIsProcessing(true);
    setError(null);
    
    try {
      // Prepare payment request
      const paymentRequest: PaymentRequest = {
        transactionId: transactionDetails.transactionId,
        amount: transactionDetails.total,
        paymentMethod,
        customerName: transactionDetails.customerName,
        customerEmail: transactionDetails.customerEmail,
        customerPhone: transactionDetails.customerPhone,
        items: transactionDetails.items,
        callbackUrl: `${window.location.origin}/pos/payment-callback`
      };
      
      // Use mock payment in offline mode
      let response: PaymentResponse;
      if (enableOfflineMode || !navigator.onLine) {
        console.log('Processing payment in offline mode');
        response = await paymentGatewayService.handleMockPayment(paymentRequest);
      } else {
        // For cash payments, always use mock payment
        if (paymentMethod === 'CASH') {
          response = await paymentGatewayService.handleMockPayment({
            ...paymentRequest,
            // Include the amount paid for calculating change
            amount: amountPaid || transactionDetails.total
          });
        } else {
          // For other payment methods, use the real payment gateway
          response = await paymentGatewayService.createPayment(paymentRequest);
        }
      }
      
      // Store the result
      setPaymentResult(response);
      
      // Show toast notification
      if (response.success) {
        toast({
          title: "Pembayaran Berhasil",
          description: `Metode: ${formatPaymentMethod(paymentMethod)}`,
          variant: "default"
        });
      } else {
        toast({
          title: "Pembayaran Gagal",
          description: response.message,
          variant: "destructive"
        });
      }
      
      return response;
    } catch (err: any) {
      // Handle errors
      const errorMessage = err.message || "Terjadi kesalahan saat memproses pembayaran";
      setError(errorMessage);
      
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive"
      });
      
      return {
        success: false,
        paymentId: '',
        status: 'failed',
        message: errorMessage
      };
    } finally {
      setIsProcessing(false);
    }
  }, [toast, enableOfflineMode]);
  
  // Check payment status
  const checkPaymentStatus = useCallback(async (paymentId: string): Promise<PaymentResponse> => {
    setIsProcessing(true);
    
    try {
      // Use mock status check in offline mode
      let response: PaymentResponse;
      if (enableOfflineMode || !navigator.onLine) {
        // In offline mode, assume payment is successful
        response = {
          success: true,
          paymentId,
          status: 'success',
          message: 'Pembayaran berhasil (offline mode)',
          gatewayReference: `MOCK-${paymentId}`
        };
      } else {
        // Check payment status from the gateway
        response = await paymentGatewayService.checkPaymentStatus(paymentId);
      }
      
      // Store the result
      setPaymentResult(response);
      return response;
    } catch (err: any) {
      // Handle errors
      const errorMessage = err.message || "Terjadi kesalahan saat memeriksa status pembayaran";
      setError(errorMessage);
      
      return {
        success: false,
        paymentId,
        status: 'failed',
        message: errorMessage
      };
    } finally {
      setIsProcessing(false);
    }
  }, [enableOfflineMode]);
  
  // Format payment method for display
  const formatPaymentMethod = (method: PaymentMethod): string => {
    switch (method) {
      case 'CASH':
        return 'Tunai';
      case 'CARD':
        return 'Kartu Kredit/Debit';
      case 'QRIS':
        return 'QRIS';
      case 'EWALLET':
        return 'E-Wallet';
      case 'BANK_TRANSFER':
        return 'Transfer Bank';
      default:
        return method;
    }
  };
  
  return {
    processPayment,
    checkPaymentStatus,
    isProcessing,
    paymentResult,
    error,
    resetPaymentState: () => {
      setPaymentResult(null);
      setError(null);
    }
  };
}

export default usePaymentProcessor;
