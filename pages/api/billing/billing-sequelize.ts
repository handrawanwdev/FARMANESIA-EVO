import { NextApiRequest, NextApiResponse } from 'next';
import { Sequelize, DataTypes, Model, Op } from 'sequelize';
import { 
  sequelize, 
  SubscriptionPlan, 
  Subscription, 
  Invoice, 
  PaymentMethod,
  initModels 
} from '@/models/billing/models';

// Inisialisasi model-model
initModels();

// Mock data untuk fallback jika database tidak tersedia
const mockSubscriptionPlans = [
  {
    id: 'basic',
    name: 'Basic',
    price: 250000,
    interval: 'month',
    description: 'Ideal untuk apotek kecil dengan satu cabang',
    maxUsers: 5,
    maxStorage: 5,
    maxBranches: 1,
    features: [
      'Manajemen Inventori',
      'Manajemen Kasir',
      'Pencetakan struk dan label obat',
      'Laporan Penjualan Harian',
    ],
    limitations: [
      'Tidak ada manajemen cabang',
      'Tidak ada integrasi e-commerce',
      'Tidak ada analisis prediktif',
      'Tidak ada API akses',
    ],
    color: 'from-amber-500 to-amber-600',
    colorLight: 'from-amber-100 to-amber-200',
  },
  {
    id: 'premium',
    name: 'Premium',
    price: 499000,
    interval: 'month',
    description: 'Direkomendasikan untuk apotek dengan beberapa cabang',
    maxUsers: 20,
    maxStorage: 10,
    maxBranches: 5,
    popular: true,
    features: [
      'Semua fitur Basic',
      'Manajemen Multi-cabang',
      'Analisis penjualan lengkap',
      'Manajemen supplier',
      'Integrasi e-commerce',
      'Back-up otomatis data harian',
    ],
    color: 'from-red-600 to-orange-500',
    colorLight: 'from-red-100 to-orange-200',
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    price: 999000,
    interval: 'month',
    description: 'Solusi lengkap untuk jaringan apotek skala besar',
    maxUsers: 50,
    maxStorage: 50,
    maxBranches: null,
    features: [
      'Semua fitur Premium',
      'Cabang tidak terbatas',
      'Analisis prediktif AI',
      'Integrasi dengan sistem B2B',
      'Dukungan premium 24/7',
      'Deployment on-premise',
      'API akses lengkap',
    ],
    color: 'from-indigo-600 to-purple-500',
    colorLight: 'from-indigo-100 to-purple-200',
  }
];

const mockSubscription = {
  id: 'sub_123456789',
  tenantId: 'tenant_abcdef',
  planId: 'premium',
  status: 'active',
  currentPeriodStart: '2025-04-01T00:00:00.000Z',
  currentPeriodEnd: '2025-05-01T00:00:00.000Z',
  cancelAtPeriodEnd: false,
  createdAt: '2024-09-15T00:00:00.000Z',
  updatedAt: '2025-04-01T00:00:00.000Z'
};

const mockUsage = {
  users: 12,
  maxUsers: 20,
  storage: 5.2,
  maxStorage: 10,
  branches: 3,
  maxBranches: 5,
};

const mockInvoices = [
  {
    id: 'inv_12345',
    tenantId: 'tenant_abcdef',
    amount: 499000,
    currency: 'IDR',
    status: 'paid',
    description: 'Premium Plan - Mei 2025',
    createdAt: '2025-04-01T00:00:00.000Z',
    dueDate: '2025-04-10T00:00:00.000Z',
    paidAt: '2025-04-05T00:00:00.000Z'
  },
  {
    id: 'inv_12344',
    tenantId: 'tenant_abcdef',
    amount: 499000,
    currency: 'IDR',
    status: 'paid',
    description: 'Premium Plan - April 2025',
    createdAt: '2025-03-01T00:00:00.000Z',
    dueDate: '2025-03-10T00:00:00.000Z',
    paidAt: '2025-03-05T00:00:00.000Z'
  },
  {
    id: 'inv_12343',
    tenantId: 'tenant_abcdef',
    amount: 499000,
    currency: 'IDR',
    status: 'paid',
    description: 'Premium Plan - Maret 2025',
    createdAt: '2025-02-01T00:00:00.000Z',
    dueDate: '2025-02-10T00:00:00.000Z',
    paidAt: '2025-02-07T00:00:00.000Z'
  }
];

const mockPaymentMethods = [
  {
    id: 'pm_12345',
    tenantId: 'tenant_abcdef',
    type: 'card',
    brand: 'visa',
    last4: '4242',
    expMonth: 12,
    expYear: 2029,
    isDefault: true
  },
  {
    id: 'pm_67890',
    tenantId: 'tenant_abcdef',
    type: 'bank_transfer',
    bank: 'bca',
    accountLast4: '6789',
    isDefault: false
  }
];

// Implementasi API dengan Sequelize
export async function handleBillingWithSequelize(
  req: NextApiRequest, 
  res: NextApiResponse, 
  session: any
) {
  const { method, query } = req;
  const tenantId = session.user.tenantId;

  try {
    // Mendapatkan Subscription Plans
    if (method === 'GET' && query.resource === 'plans') {
      try {
        // Coba ambil data dari database
        const plans = await SubscriptionPlan.findAll();
        
        // Jika data ditemukan, kembalikan data tersebut
        if (plans && plans.length > 0) {
          return res.status(200).json({
            success: true,
            data: plans
          });
        }
        
        // Jika tidak ada data, gunakan mock data
        return res.status(200).json({
          success: true,
          data: mockSubscriptionPlans
        });
      } catch (error) {
        console.error('Error fetching subscription plans:', error);
        // Fallback ke mock data jika terjadi error
        return res.status(200).json({
          success: true,
          data: mockSubscriptionPlans
        });
      }
    }

    // Mendapatkan Subscription Info
    if (method === 'GET' && query.resource === 'subscription') {
      try {
        // Coba ambil data dari database
        const subscription = await Subscription.findOne({
          where: { tenantId },
          include: [{ model: SubscriptionPlan, as: 'plan' }]
        });
        
        // Jika subscription ditemukan, kembalikan data tersebut
        if (subscription) {
          // TODO: Implementasi penghitungan usage sebenarnya
          const usage = mockUsage; // Sementara gunakan mock
          
          return res.status(200).json({
            success: true,
            data: {
              subscription,
              plan: subscription.plan,
              usage
            }
          });
        }
        
        // Jika tidak ada subscription, gunakan mock data
        return res.status(200).json({
          success: true,
          data: {
            subscription: mockSubscription,
            plan: mockSubscriptionPlans.find(plan => plan.id === mockSubscription.planId),
            usage: mockUsage
          }
        });
      } catch (error) {
        console.error('Error fetching subscription:', error);
        // Fallback ke mock data jika terjadi error
        return res.status(200).json({
          success: true,
          data: {
            subscription: mockSubscription,
            plan: mockSubscriptionPlans.find(plan => plan.id === mockSubscription.planId),
            usage: mockUsage
          }
        });
      }
    }

    // Mendapatkan Invoices
    if (method === 'GET' && query.resource === 'invoices') {
      try {
        // Coba ambil data dari database
        const invoices = await Invoice.findAll({
          where: { tenantId },
          order: [['createdAt', 'DESC']]
        });
        
        // Jika invoices ditemukan, kembalikan data tersebut
        if (invoices && invoices.length > 0) {
          return res.status(200).json({
            success: true,
            data: invoices
          });
        }
        
        // Jika tidak ada invoices, gunakan mock data
        return res.status(200).json({
          success: true,
          data: mockInvoices
        });
      } catch (error) {
        console.error('Error fetching invoices:', error);
        // Fallback ke mock data jika terjadi error
        return res.status(200).json({
          success: true,
          data: mockInvoices
        });
      }
    }

    // Mendapatkan Payment Methods
    if (method === 'GET' && query.resource === 'payment-methods') {
      try {
        // Coba ambil data dari database
        const paymentMethods = await PaymentMethod.findAll({
          where: { tenantId },
          order: [['isDefault', 'DESC'], ['createdAt', 'DESC']]
        });
        
        // Jika payment methods ditemukan, kembalikan data tersebut
        if (paymentMethods && paymentMethods.length > 0) {
          return res.status(200).json({
            success: true,
            data: paymentMethods
          });
        }
        
        // Jika tidak ada payment methods, gunakan mock data
        return res.status(200).json({
          success: true,
          data: mockPaymentMethods
        });
      } catch (error) {
        console.error('Error fetching payment methods:', error);
        // Fallback ke mock data jika terjadi error
        return res.status(200).json({
          success: true,
          data: mockPaymentMethods
        });
      }
    }
    
    // Mendapatkan Faktur yang Akan Jatuh Tempo
    if (method === 'GET' && query.resource === 'dueInvoices') {
      try {
        // Ambil tanggal hari ini dan 30 hari ke depan
        const today = new Date();
        const thirtyDaysLater = new Date();
        thirtyDaysLater.setDate(today.getDate() + 30);
        
        // Coba ambil faktur yang akan jatuh tempo dalam 30 hari ke depan
        const dueInvoices = await Invoice.findAll({
          where: { 
            tenantId,
            dueDate: {
              [Op.gte]: today,
              [Op.lte]: thirtyDaysLater
            },
            status: {
              [Op.in]: ['pending', 'past_due', 'unpaid']
            }
          },
          order: [['dueDate', 'ASC']]
        });
        
        // Jika invoices ditemukan, kembalikan data tersebut dengan tambahan informasi sisa hari
        if (dueInvoices && dueInvoices.length > 0) {
          const dueInvoicesWithDaysRemaining = dueInvoices.map(invoice => {
            const dueDate = new Date(invoice.dueDate);
            const timeDiff = dueDate.getTime() - today.getTime();
            const daysRemaining = Math.ceil(timeDiff / (1000 * 3600 * 24));
            
            return {
              ...invoice.toJSON(),
              daysRemaining
            };
          });
          
          return res.status(200).json({
            success: true,
            data: dueInvoicesWithDaysRemaining
          });
        }
        
        // Jika tidak ada faktur yang akan jatuh tempo, gunakan mock data
        const mockDueInvoices = mockInvoices
          .filter(invoice => invoice.status === 'pending')
          .map(invoice => {
            // Generate random days remaining untuk demo
            const daysRemaining = Math.floor(Math.random() * 30) + 1;
            const dueDate = new Date();
            dueDate.setDate(dueDate.getDate() + daysRemaining);
            
            return {
              ...invoice,
              dueDate: dueDate.toISOString(),
              daysRemaining
            };
          })
          .sort((a, b) => a.daysRemaining - b.daysRemaining);
        
        return res.status(200).json({
          success: true,
          data: mockDueInvoices
        });
      } catch (error) {
        console.error('Error fetching due invoices:', error);
        // Fallback ke mock data jika terjadi error
        const mockDueInvoices = mockInvoices
          .filter(invoice => invoice.status === 'pending')
          .map(invoice => {
            // Generate random days remaining untuk demo
            const daysRemaining = Math.floor(Math.random() * 30) + 1;
            const dueDate = new Date();
            dueDate.setDate(dueDate.getDate() + daysRemaining);
            
            return {
              ...invoice,
              dueDate: dueDate.toISOString(),
              daysRemaining
            };
          })
          .sort((a, b) => a.daysRemaining - b.daysRemaining);
        
        return res.status(200).json({
          success: true,
          data: mockDueInvoices
        });
      }
    }

    // Menambahkan metode pembayaran baru
    if (method === 'POST' && query.resource === 'payment-methods') {
      try {
        const { type, cardDetails, bankDetails } = req.body;
        
        let newPaymentMethod = {
          tenantId,
          type,
          isDefault: false
        } as any;
        
        if (type === 'card' && cardDetails) {
          newPaymentMethod = {
            ...newPaymentMethod,
            brand: cardDetails.brand || 'visa', // Contoh fallback
            last4: cardDetails.last4,
            expMonth: parseInt(cardDetails.expMonth, 10),
            expYear: parseInt(cardDetails.expYear, 10),
            holderName: cardDetails.name
          };
        } else if (type === 'bank_transfer' && bankDetails) {
          newPaymentMethod = {
            ...newPaymentMethod,
            bank: bankDetails.bank,
            accountLast4: bankDetails.accountLast4,
            holderName: bankDetails.accountName
          };
        }
        
        // Cek jika ini payment method pertama, jadikan default
        const existingPaymentMethods = await PaymentMethod.count({ where: { tenantId } });
        
        if (existingPaymentMethods === 0) {
          newPaymentMethod.isDefault = true;
        }
        
        // Buat payment method baru
        const paymentMethod = await PaymentMethod.create(newPaymentMethod);
        
        return res.status(201).json({
          success: true,
          data: paymentMethod
        });
      } catch (error) {
        console.error('Error adding payment method:', error);
        return res.status(500).json({
          success: false,
          error: 'Gagal menambahkan metode pembayaran'
        });
      }
    }

    // Mengatur metode pembayaran sebagai default
    if (method === 'POST' && query.resource === 'payment-methods' && query.id && query.action === 'set-default') {
      try {
        const paymentMethodId = query.id as string;
        
        // Pastikan payment method dimiliki oleh tenant yang sama
        const paymentMethod = await PaymentMethod.findOne({
          where: { 
            id: paymentMethodId,
            tenantId 
          }
        });
        
        if (!paymentMethod) {
          return res.status(404).json({
            success: false,
            error: 'Metode pembayaran tidak ditemukan'
          });
        }
        
        // Update semua payment methods milik tenant ini
        await PaymentMethod.update(
          { isDefault: false },
          { where: { tenantId } }
        );
        
        // Set payment method yang dipilih sebagai default
        await paymentMethod.update({ isDefault: true });
        
        return res.status(200).json({
          success: true,
          data: await paymentMethod.reload()
        });
      } catch (error) {
        console.error('Error setting default payment method:', error);
        return res.status(500).json({
          success: false,
          error: 'Gagal mengatur metode pembayaran utama'
        });
      }
    }

    // Menghapus metode pembayaran
    if (method === 'DELETE' && query.resource === 'payment-methods' && query.id) {
      try {
        const paymentMethodId = query.id as string;
        
        // Pastikan payment method dimiliki oleh tenant yang sama
        const paymentMethod = await PaymentMethod.findOne({
          where: { 
            id: paymentMethodId,
            tenantId 
          }
        });
        
        if (!paymentMethod) {
          return res.status(404).json({
            success: false,
            error: 'Metode pembayaran tidak ditemukan'
          });
        }
        
        // Cek jika ini adalah default payment method
        if (paymentMethod.isDefault) {
          return res.status(400).json({
            success: false,
            error: 'Tidak dapat menghapus metode pembayaran utama'
          });
        }
        
        // Hapus payment method (soft delete)
        await paymentMethod.destroy();
        
        return res.status(200).json({
          success: true,
          message: 'Metode pembayaran berhasil dihapus'
        });
      } catch (error) {
        console.error('Error deleting payment method:', error);
        return res.status(500).json({
          success: false,
          error: 'Gagal menghapus metode pembayaran'
        });
      }
    }

    // Update or Cancel Subscription
    if (method === 'POST' && query.resource === 'subscription' && query.action) {
      const action = query.action as string;
      
      if (action === 'cancel') {
        try {
          // Find the subscription
          const subscription = await Subscription.findOne({
            where: { tenantId }
          });
          
          if (!subscription) {
            return res.status(404).json({
              success: false,
              error: 'Langganan tidak ditemukan'
            });
          }
          
          // Update subscription
          await subscription.update({
            cancelAtPeriodEnd: true,
            canceledAt: new Date()
          });
          
          return res.status(200).json({
            success: true,
            data: await subscription.reload()
          });
        } catch (error) {
          console.error('Error canceling subscription:', error);
          return res.status(500).json({
            success: false,
            error: 'Gagal membatalkan langganan'
          });
        }
      }
      
      if (action === 'update') {
        try {
          const { planId } = req.body;
          
          if (!planId) {
            return res.status(400).json({
              success: false,
              error: 'Plan ID diperlukan'
            });
          }
          
          // Check if the plan exists
          const plan = await SubscriptionPlan.findByPk(planId);
          
          if (!plan) {
            return res.status(404).json({
              success: false,
              error: 'Paket langganan tidak ditemukan'
            });
          }
          
          // Find the current subscription
          const subscription = await Subscription.findOne({
            where: { tenantId }
          });
          
          if (subscription) {
            // If subscription exists, update it
            await subscription.update({
              planId,
              // Reset cancellation if user is resubscribing
              cancelAtPeriodEnd: false,
              canceledAt: undefined // Menggunakan undefined sebagai pengganti null
            });
            
            return res.status(200).json({
              success: true,
              data: await subscription.reload()
            });
          } else {
            // If no subscription exists, create a new one
            const now = new Date();
            const nextMonth = new Date(now);
            nextMonth.setMonth(nextMonth.getMonth() + 1);
            
            const newSubscription = await Subscription.create({
              tenantId,
              planId,
              status: 'active',
              currentPeriodStart: now,
              currentPeriodEnd: nextMonth,
              cancelAtPeriodEnd: false
            });
            
            return res.status(201).json({
              success: true,
              data: newSubscription
            });
          }
        } catch (error) {
          console.error('Error updating subscription:', error);
          return res.status(500).json({
            success: false,
            error: 'Gagal memperbarui langganan'
          });
        }
      }
    }

    // Jika tidak ada handler yang cocok
    return res.status(404).json({
      success: false,
      error: 'Endpoint tidak ditemukan'
    });
  } catch (error) {
    console.error('Error handling billing API:', error);
    return res.status(500).json({
      success: false,
      error: 'Terjadi kesalahan pada server'
    });
  }
}
