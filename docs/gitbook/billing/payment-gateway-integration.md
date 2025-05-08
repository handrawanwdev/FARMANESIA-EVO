# Panduan Integrasi Payment Gateway

## 1. Pendahuluan

Modul Billing FARMANESIA-EVO mengintegrasikan payment gateway untuk memproses pembayaran invoice secara otomatis. Dokumentasi ini menjelaskan proses integrasi dengan payment gateway Midtrans sebagai penyedia utama dan alternatif fallback.

## 2. Midtrans Integration

### 2.1 Konfigurasi Environment Variables

```
# Midtrans Configuration
MIDTRANS_CLIENT_KEY=your-midtrans-client-key
MIDTRANS_SERVER_KEY=your-midtrans-server-key
MIDTRANS_ENVIRONMENT=sandbox # atau production
```

### 2.2 Instalasi dan Setup

```bash
# Instalasi package
npm install midtrans-client

# Verifikasi instalasi
npm list midtrans-client
```

### 2.3 Inisialisasi Client

```javascript
// lib/midtrans.js
import { CoreApi } from 'midtrans-client';

// Inisialisasi client
const createMidtransClient = () => {
  const isProduction = process.env.MIDTRANS_ENVIRONMENT === 'production';
  
  return new CoreApi({
    isProduction,
    serverKey: process.env.MIDTRANS_SERVER_KEY,
    clientKey: process.env.MIDTRANS_CLIENT_KEY
  });
};

export default createMidtransClient;
```

## 3. Implementasi Charge API

### 3.1 Endpoint untuk Memproses Pembayaran

```javascript
// pages/api/billing/payment/charge.js
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/pages/api/auth/[...nextauth]";
import createMidtransClient from "@/lib/midtrans";
import { Invoice, Partner } from "@/server/sequelize/models";
import { v4 as uuidv4 } from 'uuid';

export default async function handler(req, res) {
  const session = await getServerSession(req, res, authOptions);
  
  if (!session) {
    return res.status(401).json({ error: "Not authenticated" });
  }
  
  if (req.method !== 'POST') {
    return res.status(405).json({ error: "Method not allowed" });
  }
  
  const { invoiceId, paymentMethod } = req.body;
  
  if (!invoiceId || !paymentMethod) {
    return res.status(400).json({ error: "Invoice ID and payment method are required" });
  }
  
  try {
    // 1. Ambil data invoice
    const invoice = await Invoice.findByPk(invoiceId);
    if (!invoice) {
      return res.status(404).json({ error: "Invoice not found" });
    }
    
    // 2. Verifikasi invoice masih pending
    if (invoice.status !== 'pending') {
      return res.status(400).json({ error: `Cannot process payment for invoice with status: ${invoice.status}` });
    }
    
    // 3. Ambil data partner
    const partner = await Partner.findByPk(invoice.partnerId);
    if (!partner) {
      return res.status(404).json({ error: "Partner not found" });
    }
    
    // 4. Prepare transaction detail
    const transactionDetails = {
      transaction_details: {
        order_id: `INV-${uuidv4().split('-')[0]}`,
        gross_amount: invoice.amount
      },
      item_details: [
        {
          id: invoice.id,
          price: invoice.amount,
          quantity: 1,
          name: `${invoice.subscriptionPackage} Subscription - ${invoice.period}`
        }
      ],
      customer_details: {
        first_name: partner.name.split(' ')[0],
        last_name: partner.name.split(' ').slice(1).join(' '),
        email: partner.email,
        phone: partner.phone
      }
    };
    
    // 5. Add payment details based on method
    let paymentDetails = {};
    
    switch(paymentMethod) {
      case 'credit_card':
        paymentDetails = {
          credit_card: {
            secure: true,
            authentication: true
          }
        };
        break;
        
      case 'bank_transfer':
        paymentDetails = {
          bank_transfer: {
            bank: req.body.bank || 'bca'
          }
        };
        break;
        
      case 'qris':
        paymentDetails = {
          qris: {
            acquirer: 'gopay'
          }
        };
        break;
        
      default:
        return res.status(400).json({ error: "Unsupported payment method" });
    }
    
    // 6. Combine payment details with transaction details
    const chargeParams = {
      ...transactionDetails,
      ...paymentDetails
    };
    
    // 7. Charge to Midtrans
    const midtransClient = createMidtransClient();
    const chargeResponse = await midtransClient.charge(chargeParams);
    
    // 8. Update invoice with transaction ID
    await invoice.update({
      externalTransactionId: chargeResponse.transaction_id,
      paymentMethod: paymentMethod,
      notes: `Payment processing with Midtrans. Status: ${chargeResponse.transaction_status}`
    });
    
    // 9. Return payment info to client
    return res.status(200).json({
      success: true,
      invoice: {
        id: invoice.id,
        invoiceNumber: invoice.invoiceNumber
      },
      payment: {
        transaction_id: chargeResponse.transaction_id,
        status: chargeResponse.transaction_status,
        payment_type: chargeResponse.payment_type,
        redirect_url: chargeResponse.redirect_url || null,
        expiry_time: chargeResponse.expiry_time || null
      }
    });
    
  } catch (error) {
    console.error("Payment processing error:", error);
    return res.status(500).json({ 
      error: "Failed to process payment",
      details: error.message
    });
  }
}
```

## 4. Implementasi Webhook Notification

### 4.1 Endpoint untuk Menerima Notifikasi

```javascript
// pages/api/billing/payment/notification.js
import createMidtransClient from "@/lib/midtrans";
import { Invoice, PartnerSubscription } from "@/server/sequelize/models";
import { sequelize } from "@/server/sequelize/models";

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).end();
  }
  
  try {
    const midtransClient = createMidtransClient();
    
    // 1. Verifikasi signature notifikasi dari Midtrans
    const notification = await midtransClient.transaction.notification(req.body);
    
    // 2. Ambil data dari notifikasi
    const {
      transaction_status,
      order_id,
      transaction_id,
      payment_type,
      fraud_status
    } = notification;
    
    console.log(`Notification received: ${transaction_status} for order ${order_id}`);
    
    // 3. Cari invoice berdasarkan external transaction ID
    const invoice = await Invoice.findOne({
      where: { externalTransactionId: transaction_id }
    });
    
    if (!invoice) {
      return res.status(404).json({ error: "Invoice not found" });
    }
    
    // 4. Handle berbagai status transaksi
    let invoiceStatus = invoice.status;
    let transaction;
    
    try {
      // Mulai transaction database untuk memastikan semua perubahan dilakukan secara atomic
      transaction = await sequelize.transaction();
      
      switch (transaction_status) {
        case 'capture':
        case 'settlement':
          // Pembayaran sukses
          if (fraud_status === 'accept' || !fraud_status) {
            invoiceStatus = 'paid';
            
            // Update subscription status jika invoice dibayar
            const subscription = await PartnerSubscription.findOne({
              where: { partnerId: invoice.partnerId },
              transaction
            });
            
            if (subscription) {
              // Perpanjang subscription
              const endDate = new Date(subscription.endDate);
              if (invoice.period === '1 Bulan') {
                endDate.setMonth(endDate.getMonth() + 1);
              } else if (invoice.period === '1 Tahun') {
                endDate.setFullYear(endDate.getFullYear() + 1);
              }
              
              await subscription.update({
                subscriptionPackageId: invoice.subscriptionPackageId,
                status: 'active',
                endDate: endDate
              }, { transaction });
            } else {
              // Buat subscription baru
              const startDate = new Date();
              let endDate = new Date();
              
              if (invoice.period === '1 Bulan') {
                endDate.setMonth(endDate.getMonth() + 1);
              } else if (invoice.period === '1 Tahun') {
                endDate.setFullYear(endDate.getFullYear() + 1);
              }
              
              await PartnerSubscription.create({
                partnerId: invoice.partnerId,
                subscriptionPackageId: invoice.subscriptionPackageId,
                startDate: startDate,
                endDate: endDate,
                status: 'active'
              }, { transaction });
            }
          }
          break;
          
        case 'cancel':
        case 'deny':
        case 'expire':
          // Pembayaran gagal atau expired
          invoiceStatus = 'pending'; // Tetap pending, bukan failed
          break;
          
        case 'pending':
          // Pembayaran masih dalam proses
          invoiceStatus = 'pending';
          break;
      }
      
      // Update invoice status
      await invoice.update({
        status: invoiceStatus,
        paidDate: invoiceStatus === 'paid' ? new Date() : null,
        notes: `${invoice.notes || ''}\nPayment ${transaction_status} via ${payment_type}`
      }, { transaction });
      
      // Commit transaction database
      await transaction.commit();
      
    } catch (error) {
      // Rollback transaction jika terjadi error
      if (transaction) await transaction.rollback();
      throw error;
    }
    
    return res.status(200).json({ success: true });
    
  } catch (error) {
    console.error("Webhook notification error:", error);
    return res.status(500).json({ error: "Failed to process notification" });
  }
}
```

## 5. UI Komponen Pembayaran

### 5.1 Payment Modal Component

```tsx
// components/billing/PaymentModal.tsx
import { useState, useEffect } from 'react';
import { Dialog } from '@headlessui/react';
import { CreditCardIcon, QrcodeIcon, CashIcon } from '@heroicons/react/outline';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  invoice: {
    id: string;
    invoiceNumber: string;
    amount: number;
  };
  onPaymentComplete: (transactionId: string) => void;
}

const PaymentModal: React.FC<PaymentModalProps> = ({
  isOpen,
  onClose,
  invoice,
  onPaymentComplete
}) => {
  const [selectedMethod, setSelectedMethod] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [paymentResult, setPaymentResult] = useState<any>(null);
  
  const handlePayment = async () => {
    if (!selectedMethod) {
      setError('Silakan pilih metode pembayaran');
      return;
    }
    
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch('/api/billing/payment/charge', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          invoiceId: invoice.id,
          paymentMethod: selectedMethod,
          // Additional data for bank transfer if needed
          bank: selectedMethod === 'bank_transfer' ? 'bca' : undefined
        })
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to process payment');
      }
      
      setPaymentResult(data.payment);
      
      // Jika perlu redirect, arahkan user
      if (data.payment.redirect_url) {
        window.open(data.payment.redirect_url, '_blank');
      }
      
    } catch (error: any) {
      setError(error.message || 'Terjadi kesalahan saat memproses pembayaran');
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <Dialog
      open={isOpen}
      onClose={() => !loading && onClose()}
      className="relative z-50"
    >
      <div className="fixed inset-0 bg-black/30" aria-hidden="true" />
      
      <div className="fixed inset-0 flex items-center justify-center p-4">
        <Dialog.Panel className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
          <Dialog.Title className="text-xl font-semibold text-gray-800 mb-4">
            Pembayaran Invoice
          </Dialog.Title>
          
          <div className="mb-4">
            <p className="text-sm text-gray-600">Invoice Number</p>
            <p className="font-medium">{invoice.invoiceNumber}</p>
          </div>
          
          <div className="mb-6">
            <p className="text-sm text-gray-600">Total Pembayaran</p>
            <p className="text-2xl font-bold text-red-600">
              {new Intl.NumberFormat('id-ID', {
                style: 'currency',
                currency: 'IDR',
                minimumFractionDigits: 0
              }).format(invoice.amount)}
            </p>
          </div>
          
          {!paymentResult ? (
            <>
              <div className="mb-6">
                <p className="font-medium text-gray-700 mb-3">Pilih Metode Pembayaran</p>
                
                <div className="grid grid-cols-3 gap-3">
                  <button
                    onClick={() => setSelectedMethod('credit_card')}
                    className={`flex flex-col items-center justify-center p-3 rounded-lg border ${
                      selectedMethod === 'credit_card'
                        ? 'border-red-500 bg-red-50'
                        : 'border-gray-200 hover:bg-red-50'
                    }`}
                  >
                    <CreditCardIcon className="h-8 w-8 text-gray-600" />
                    <span className="mt-2 text-sm font-medium">Kartu Kredit</span>
                  </button>
                  
                  <button
                    onClick={() => setSelectedMethod('bank_transfer')}
                    className={`flex flex-col items-center justify-center p-3 rounded-lg border ${
                      selectedMethod === 'bank_transfer'
                        ? 'border-red-500 bg-red-50'
                        : 'border-gray-200 hover:bg-red-50'
                    }`}
                  >
                    <CashIcon className="h-8 w-8 text-gray-600" />
                    <span className="mt-2 text-sm font-medium">Transfer Bank</span>
                  </button>
                  
                  <button
                    onClick={() => setSelectedMethod('qris')}
                    className={`flex flex-col items-center justify-center p-3 rounded-lg border ${
                      selectedMethod === 'qris'
                        ? 'border-red-500 bg-red-50'
                        : 'border-gray-200 hover:bg-red-50'
                    }`}
                  >
                    <QrcodeIcon className="h-8 w-8 text-gray-600" />
                    <span className="mt-2 text-sm font-medium">QRIS</span>
                  </button>
                </div>
              </div>
              
              {error && (
                <div className="mb-4 p-3 bg-red-50 text-red-600 text-sm rounded-md">
                  {error}
                </div>
              )}
              
              <div className="flex justify-end space-x-3">
                <button
                  onClick={onClose}
                  disabled={loading}
                  className="px-4 py-2 text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50"
                >
                  Batal
                </button>
                
                <button
                  onClick={handlePayment}
                  disabled={loading || !selectedMethod}
                  className={`px-4 py-2 text-white rounded-md ${
                    loading || !selectedMethod
                      ? 'bg-gray-400 cursor-not-allowed'
                      : 'bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600'
                  }`}
                >
                  {loading ? 'Memproses...' : 'Bayar Sekarang'}
                </button>
              </div>
            </>
          ) : (
            <div>
              <div className="p-4 bg-green-50 rounded-lg mb-4">
                <h3 className="font-medium text-green-800">Pembayaran Diproses</h3>
                <p className="text-sm text-green-600 mt-1">
                  {paymentResult.status === 'pending'
                    ? 'Transaksi sedang diproses. Silakan selesaikan pembayaran.'
                    : 'Pembayaran berhasil. Invoice Anda telah diperbarui.'}
                </p>
              </div>
              
              <div className="mb-4">
                <p className="text-sm text-gray-600">Transaction ID</p>
                <p className="font-medium">{paymentResult.transaction_id}</p>
              </div>
              
              <div className="mb-4">
                <p className="text-sm text-gray-600">Status</p>
                <p className="font-medium capitalize">{paymentResult.status}</p>
              </div>
              
              {paymentResult.expiry_time && (
                <div className="mb-4">
                  <p className="text-sm text-gray-600">Expiry Time</p>
                  <p className="font-medium">
                    {new Date(paymentResult.expiry_time).toLocaleString('id-ID')}
                  </p>
                </div>
              )}
              
              <div className="flex justify-end">
                {paymentResult.redirect_url ? (
                  <button
                    onClick={() => window.open(paymentResult.redirect_url, '_blank')}
                    className="px-4 py-2 text-white bg-gradient-to-r from-red-600 to-orange-500 rounded-md"
                  >
                    Lanjutkan Pembayaran
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      onPaymentComplete(paymentResult.transaction_id);
                      onClose();
                    }}
                    className="px-4 py-2 text-white bg-gradient-to-r from-red-600 to-orange-500 rounded-md"
                  >
                    Tutup
                  </button>
                )}
              </div>
            </div>
          )}
        </Dialog.Panel>
      </div>
    </Dialog>
  );
};

export default PaymentModal;
```

## 6. Implementasi Fallback Manual Payment

### 6.1 Endpoint untuk Proses Manual

```javascript
// pages/api/billing/payment/manual.js
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/pages/api/auth/[...nextauth]";
import { Invoice, PartnerSubscription } from "@/server/sequelize/models";
import { sequelize } from "@/server/sequelize/models";

export default async function handler(req, res) {
  const session = await getServerSession(req, res, authOptions);
  
  if (!session) {
    return res.status(401).json({ error: "Not authenticated" });
  }
  
  // Pastikan user memiliki role ADMIN atau FINANCE_MANAGER
  if (!session.user.roles.some(role => ['ADMIN', 'FINANCE_MANAGER'].includes(role))) {
    return res.status(403).json({ error: "Not authorized to process manual payments" });
  }
  
  if (req.method !== 'POST') {
    return res.status(405).json({ error: "Method not allowed" });
  }
  
  const { invoiceId, paymentMethod, notes } = req.body;
  
  if (!invoiceId || !paymentMethod) {
    return res.status(400).json({ error: "Invoice ID and payment method are required" });
  }
  
  let transaction;
  
  try {
    // Start a transaction
    transaction = await sequelize.transaction();
    
    // Find the invoice
    const invoice = await Invoice.findByPk(invoiceId, { transaction });
    
    if (!invoice) {
      await transaction.rollback();
      return res.status(404).json({ error: "Invoice not found" });
    }
    
    // Check if the invoice is in a valid state for payment
    if (invoice.status !== 'pending' && invoice.status !== 'overdue') {
      await transaction.rollback();
      return res.status(400).json({ 
        error: `Cannot process payment for invoice with status: ${invoice.status}` 
      });
    }
    
    // Update the invoice
    await invoice.update({
      status: 'paid',
      paymentMethod,
      paidDate: new Date(),
      notes: notes || `Manual payment processed by ${session.user.email}`
    }, { transaction });
    
    // Update or create a subscription
    const subscription = await PartnerSubscription.findOne({
      where: { partnerId: invoice.partnerId },
      transaction
    });
    
    const startDate = new Date();
    let endDate = new Date();
    
    if (invoice.period === '1 Bulan') {
      endDate.setMonth(endDate.getMonth() + 1);
    } else if (invoice.period === '1 Tahun') {
      endDate.setFullYear(endDate.getFullYear() + 1);
    }
    
    if (subscription) {
      // Update existing subscription
      await subscription.update({
        subscriptionPackageId: invoice.subscriptionPackageId,
        status: 'active',
        endDate
      }, { transaction });
    } else {
      // Create new subscription
      await PartnerSubscription.create({
        partnerId: invoice.partnerId,
        subscriptionPackageId: invoice.subscriptionPackageId,
        startDate,
        endDate,
        status: 'active'
      }, { transaction });
    }
    
    // Commit the transaction
    await transaction.commit();
    
    return res.status(200).json({
      success: true,
      message: "Manual payment processed successfully",
      invoice: {
        id: invoice.id,
        invoiceNumber: invoice.invoiceNumber,
        status: 'paid',
        paidDate: new Date()
      }
    });
    
  } catch (error) {
    // Rollback transaction on error
    if (transaction) await transaction.rollback();
    
    console.error("Error processing manual payment:", error);
    return res.status(500).json({ error: "Failed to process manual payment" });
  }
}
```

## 7. Testing Payment Integration

### 7.1 Midtrans Sandbox Testing

Untuk testing di environment sandbox, gunakan kartu kredit berikut:

| Kartu | Nomor | Expired | CVV | OTP |
|-------|-------|---------|-----|-----|
| Visa | 4811 1111 1111 1114 | 01/25 | 123 | 112233 |
| Mastercard | 5211 1111 1111 1117 | 01/25 | 123 | 112233 |

### 7.2 Testing Webhook Locally

Untuk testing webhook di environment lokal, gunakan ngrok:

```bash
# Install ngrok
npm install -g ngrok

# Start ngrok on your Next.js port
ngrok http 3000

# Ngrok will provide a public URL, copy it
# Contoh: https://1a2b3c4d5e6f.ngrok.io

# Configure this URL in Midtrans dashboard:
# https://1a2b3c4d5e6f.ngrok.io/api/billing/payment/notification
```

## 8. Security Considerations

### 8.1 Server Key Security

Server key Midtrans tidak boleh diekspos ke client-side. Selalu gunakan server key hanya pada API endpoint server-side.

### 8.2 Signature Verification

Selalu verifikasi signature notifikasi dari Midtrans untuk mencegah notifikasi palsu.

### 8.3 HTTPS

Pastikan semua endpoint API menggunakan HTTPS, terutama endpoint yang menangani data pembayaran.

### 8.4 Data Logging

Log semua transaksi pembayaran, tetapi jangan menyimpan data sensitif seperti nomor kartu kredit lengkap.

## 9. Troubleshooting

### 9.1 Payment Gateway Timeout

Jika terjadi timeout saat menghubungi Midtrans:

```javascript
try {
  // Set timeout yang lebih lama
  const chargeResponse = await Promise.race([
    midtransClient.charge(chargeParams),
    new Promise((_, reject) => 
      setTimeout(() => reject(new Error('Gateway timeout')), 10000)
    )
  ]);
} catch (error) {
  if (error.message === 'Gateway timeout') {
    // Handle timeout
    return res.status(504).json({ error: "Payment gateway timeout" });
  }
  // Handle other errors
}
```

### 9.2 Invalid Response

Jika menerima respons tidak valid dari Midtrans:

```javascript
try {
  const chargeResponse = await midtransClient.charge(chargeParams);
  
  // Validasi respons
  if (!chargeResponse || !chargeResponse.transaction_id) {
    throw new Error('Invalid gateway response');
  }
} catch (error) {
  // Handle error
}
```
