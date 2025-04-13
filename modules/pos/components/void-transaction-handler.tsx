import React, { useState } from 'react';
import { FaExclamationTriangle, FaTimes, FaSpinner, FaUndo } from 'react-icons/fa';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { TextArea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { ModalFocusManager } from './modal-focus-manager';
import { useEnhancedNotifications } from './enhanced-notifications';
import { TransactionService } from '../services/pos-service';
import { ProductService } from '@/modules/inventory/services/inventory-service';

interface VoidTransactionHandlerProps {
  transactionId: string;
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  transactionDetails?: {
    id: string;
    number?: string;
    total: number;
    items: {
      id: string;
      productId: string;
      quantity: number;
      batchId?: string;
    }[];
  };
}

/**
 * Enhanced component for handling void transactions
 * Ensures proper inventory adjustments and provides detailed error messages
 */
const VoidTransactionHandler: React.FC<VoidTransactionHandlerProps> = ({
  transactionId,
  isOpen,
  onClose,
  onSuccess,
  transactionDetails,
}) => {
  // State
  const [voidReason, setVoidReason] = useState('');
  const [selectedReason, setSelectedReason] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [handleInventory, setHandleInventory] = useState(true);
  const [step, setStep] = useState(1);
  const [inventoryResults, setInventoryResults] = useState<{
    successful: {id: string, name: string, quantity: number}[];
    failed: {id: string, name: string, quantity: number, error: string}[];
  }>({
    successful: [],
    failed: [],
  });

  // Notifications
  const { success, error, warning } = useEnhancedNotifications();

  // Predefined reasons for voiding
  const voidReasons = [
    { value: 'error', label: 'Kesalahan Input' },
    { value: 'customer_request', label: 'Permintaan Pelanggan' },
    { value: 'inventory_issue', label: 'Masalah Stok' },
    { value: 'payment_issue', label: 'Masalah Pembayaran' },
    { value: 'other', label: 'Lainnya' },
  ];

  // Handler for void selection
  const handleReasonChange = (value: string) => {
    setSelectedReason(value);
  };

  // Reset form when modal is opened/closed
  React.useEffect(() => {
    if (isOpen) {
      setVoidReason('');
      setSelectedReason('');
      setHandleInventory(true);
      setStep(1);
      setInventoryResults({ successful: [], failed: [] });
    }
  }, [isOpen]);

  // Void transaction handler
  const handleVoidTransaction = async () => {
    if (!selectedReason) {
      warning('Perhatian', 'Silakan pilih alasan pembatalan transaksi.');
      return;
    }

    setIsLoading(true);

    try {
      // Step 1: Void the transaction in the system
      await TransactionService.updateTransactionStatus(
        transactionId, 
        'VOID', 
        `${voidReasons.find(r => r.value === selectedReason)?.label}: ${voidReason}`
      );

      // Step 2: If handling inventory is enabled, update inventory levels
      if (handleInventory && transactionDetails?.items) {
        setStep(2);
        
        // Track successful and failed inventory updates
        const successful: {id: string, name: string, quantity: number}[] = [];
        const failed: {id: string, name: string, quantity: number, error: string}[] = [];

        // Process each item sequentially to ensure proper error handling
        for (const item of transactionDetails.items) {
          try {
            // Get product name for better error messages
            const productDetails = await ProductService.getProductById(item.productId);
            
            if (item.batchId) {
              // Return to specific batch if batch ID is available
              await ProductService.adjustBatchStock(
                item.batchId,
                item.quantity,
                `Pengembalian stok dari transaksi dibatalkan #${transactionDetails.number || transactionId}`
              );
            } else {
              // Return to general stock if no batch ID
              await ProductService.adjustProductStock(
                item.productId,
                item.quantity,
                `Pengembalian stok dari transaksi dibatalkan #${transactionDetails.number || transactionId}`
              );
            }
            
            successful.push({
              id: item.productId,
              name: productDetails?.name || `Produk ${item.productId}`,
              quantity: item.quantity
            });
          } catch (e) {
            // Capture error details for reporting
            const errorMessage = e instanceof Error ? e.message : 'Unknown error occurred';
            failed.push({
              id: item.productId,
              name: `Produk ${item.productId}`,
              quantity: item.quantity,
              error: errorMessage
            });
          }
        }

        // Update inventory results for display
        setInventoryResults({ successful, failed });
      }

      // Finalize void process
      if (onSuccess) {
        onSuccess();
      }

      // Show appropriate notification based on results
      if (handleInventory && inventoryResults.failed.length > 0) {
        warning(
          'Transaksi Dibatalkan dengan Peringatan', 
          `Transaksi telah dibatalkan, tetapi terdapat ${inventoryResults.failed.length} item yang gagal dikembalikan ke stok.`,
          {
            duration: 10000,
            action: {
              label: 'Lihat Detail',
              onClick: () => setStep(2) // Show inventory results
            }
          }
        );
      } else {
        success(
          'Transaksi Berhasil Dibatalkan', 
          'Transaksi telah dibatalkan dan semua stok telah dikembalikan ke inventaris.',
          { duration: 5000 }
        );
      }

      // Once completed, check for inventory failures and stay on that step if needed
      if (!handleInventory || inventoryResults.failed.length === 0) {
        onClose();
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Terjadi kesalahan pada sistem';
      error('Gagal Membatalkan Transaksi', `Error: ${errorMessage}`, { duration: 0 }); // Persistent error
      setIsLoading(false);
    } finally {
      if (step === 1) {
        setIsLoading(false);
      }
    }
  };

  // Try again for failed inventory adjustments
  const handleRetryInventoryUpdate = async () => {
    if (inventoryResults.failed.length === 0) {
      return;
    }

    setIsLoading(true);

    try {
      const failedItems = [...inventoryResults.failed];
      const newSuccessful = [...inventoryResults.successful];
      const newFailed: typeof inventoryResults.failed = [];

      // Try each failed item again
      for (const item of failedItems) {
        try {
          await ProductService.adjustProductStock(
            item.id,
            item.quantity,
            `Retry: Pengembalian stok dari transaksi dibatalkan #${transactionDetails?.number || transactionId}`
          );
          
          newSuccessful.push(item);
        } catch (e) {
          const errorMessage = e instanceof Error ? e.message : 'Unknown error occurred';
          newFailed.push({...item, error: errorMessage});
        }
      }

      setInventoryResults({
        successful: newSuccessful,
        failed: newFailed
      });

      if (newFailed.length === 0) {
        success('Stok Berhasil Diperbarui', 'Semua stok telah berhasil dikembalikan ke inventaris.');
        onClose();
      } else {
        warning(`${newFailed.length} Item Masih Gagal`, 'Beberapa item masih gagal dikembalikan ke stok. Anda dapat mencoba lagi atau menyelesaikan secara manual.');
      }
    } catch (err) {
      error('Gagal Memperbarui Stok', 'Terjadi kesalahan saat mencoba memperbarui stok. Silakan coba lagi nanti.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <ModalFocusManager isOpen={isOpen} onClose={onClose}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center">
              {step === 1 ? (
                <>
                  <FaExclamationTriangle className="h-5 w-5 text-amber-500 mr-2" />
                  Batalkan Transaksi
                </>
              ) : (
                <>
                  <FaUndo className="h-5 w-5 text-amber-500 mr-2" />
                  Status Pengembalian Stok
                </>
              )}
            </DialogTitle>
          </DialogHeader>

          {step === 1 ? (
            <div className="space-y-4">
              <div className="bg-amber-50 text-amber-800 p-3 rounded-md text-sm">
                <p>
                  <strong>Perhatian:</strong> Membatalkan transaksi akan mengembalikan pembayaran dan mengupdate stok produk.
                  Tindakan ini tidak dapat dibatalkan.
                </p>
              </div>

              <div className="space-y-3">
                <div className="space-y-1">
                  <Label htmlFor="reason">Alasan Pembatalan</Label>
                  <Select
                    value={selectedReason}
                    onValueChange={handleReasonChange}
                  >
                    <SelectTrigger id="reason" className="w-full">
                      <SelectValue placeholder="Pilih alasan pembatalan" />
                    </SelectTrigger>
                    <SelectContent>
                      {voidReasons.map((reason) => (
                        <SelectItem key={reason.value} value={reason.value}>
                          {reason.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1">
                  <Label htmlFor="details">Keterangan Detail</Label>
                  <TextArea
                    id="details"
                    placeholder="Tambahkan detail keterangan pembatalan"
                    value={voidReason}
                    onChange={(e) => setVoidReason(e.target.value)}
                    rows={3}
                  />
                </div>

                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="inventory-update"
                    className="rounded border-gray-300 text-orange-500 focus:ring-orange-500"
                    checked={handleInventory}
                    onChange={(e) => setHandleInventory(e.target.checked)}
                  />
                  <Label htmlFor="inventory-update" className="text-sm cursor-pointer">
                    Kembalikan stok produk ke inventaris
                  </Label>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4 max-h-[60vh] overflow-y-auto">
              {/* Successful updates */}
              {inventoryResults.successful.length > 0 && (
                <div className="space-y-2">
                  <h3 className="font-medium text-green-700 flex items-center">
                    <span className="h-2 w-2 bg-green-500 rounded-full mr-1.5"></span>
                    Stok Berhasil Dikembalikan ({inventoryResults.successful.length})
                  </h3>
                  <div className="bg-green-50 rounded-md divide-y divide-green-100">
                    {inventoryResults.successful.map((item, index) => (
                      <div key={`success-${index}`} className="p-2 text-sm flex justify-between">
                        <span className="font-medium">{item.name}</span>
                        <span className="text-green-700">+{item.quantity}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Failed updates */}
              {inventoryResults.failed.length > 0 && (
                <div className="space-y-2">
                  <h3 className="font-medium text-red-700 flex items-center">
                    <span className="h-2 w-2 bg-red-500 rounded-full mr-1.5"></span>
                    Stok Gagal Dikembalikan ({inventoryResults.failed.length})
                  </h3>
                  <div className="bg-red-50 rounded-md divide-y divide-red-100">
                    {inventoryResults.failed.map((item, index) => (
                      <div key={`failed-${index}`} className="p-2 text-sm">
                        <div className="flex justify-between">
                          <span className="font-medium">{item.name}</span>
                          <span className="text-red-700">+{item.quantity}</span>
                        </div>
                        <p className="text-xs text-red-600 mt-1">{item.error}</p>
                      </div>
                    ))}
                  </div>
                  
                  <div className="bg-amber-50 border border-amber-200 p-3 rounded-md text-sm text-amber-800">
                    <p>
                      Beberapa produk gagal dikembalikan ke inventaris. 
                      Anda dapat mencoba lagi atau menyelesaikannya secara manual di modul Inventory.
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              variant="outline"
              onClick={onClose}
              disabled={isLoading}
              className="w-full sm:w-auto"
            >
              {step === 1 ? 'Batal' : 'Tutup'}
            </Button>
            
            {step === 1 ? (
              <Button
                variant="destructive"
                onClick={handleVoidTransaction}
                disabled={isLoading || !selectedReason}
                className="w-full sm:w-auto"
              >
                {isLoading ? (
                  <>
                    <FaSpinner className="animate-spin mr-2" />
                    Memproses...
                  </>
                ) : (
                  <>
                    <FaTimes className="mr-2" />
                    Batalkan Transaksi
                  </>
                )}
              </Button>
            ) : inventoryResults.failed.length > 0 ? (
              <Button
                onClick={handleRetryInventoryUpdate}
                disabled={isLoading}
                className="w-full sm:w-auto bg-orange-500 hover:bg-orange-600 text-white"
              >
                {isLoading ? (
                  <>
                    <FaSpinner className="animate-spin mr-2" />
                    Mencoba Kembali...
                  </>
                ) : (
                  <>
                    <FaUndo className="mr-2" />
                    Coba Lagi
                  </>
                )}
              </Button>
            ) : null}
          </DialogFooter>
        </DialogContent>
      </ModalFocusManager>
    </Dialog>
  );
};

export default VoidTransactionHandler;
