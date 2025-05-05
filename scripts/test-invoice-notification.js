/**
 * Script untuk menguji pembuatan notifikasi faktur jatuh tempo
 * Script ini mensimulasikan faktur yang akan jatuh tempo dan mengirimkan notifikasi
 */
const axios = require('axios');
const dotenv = require('dotenv');
dotenv.config();

// Fungsi untuk mendapatkan bearer token dari login
async function getAuthToken() {
  try {
    const response = await axios.post('http://localhost:7072/api/auth/login', {
      email: process.env.TEST_USER_EMAIL || 'admin@farmanesia.com',
      password: process.env.TEST_USER_PASSWORD || 'password123'
    });
    
    return response.data.token;
  } catch (error) {
    console.error('Error getting auth token:', error.message);
    throw error;
  }
}

// Fungsi untuk membuat notifikasi faktur jatuh tempo
async function createInvoiceDueNotification(token) {
  // Data faktur dummy untuk pengujian
  const invoiceData = {
    type: 'invoice_due',
    invoiceId: 'INV-TEST-' + Date.now().toString().slice(-6),
    invoiceNumber: 'INV/2025/' + Math.floor(Math.random() * 10000).toString().padStart(5, '0'),
    amount: Math.floor(Math.random() * 10000000) + 500000, // Random amount between 500k-10.5M
    dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(), // 3 days from now
    customerName: 'PT Apotek Sehat Sentosa',
    daysUntilDue: 3,
    notifyFinance: true
  };

  try {
    const response = await axios.post(
      'http://localhost:7072/api/finance/billing/invoice-notifications',
      invoiceData,
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    console.log('Notifikasi faktur jatuh tempo berhasil dibuat:');
    console.log(JSON.stringify(response.data, null, 2));
    return response.data;
  } catch (error) {
    console.error('Error creating invoice due notification:', error.response?.data || error.message);
    throw error;
  }
}

// Fungsi untuk membuat notifikasi faktur sudah jatuh tempo (overdue)
async function createInvoiceOverdueNotification(token) {
  // Data faktur dummy untuk pengujian
  const invoiceData = {
    type: 'invoice_overdue',
    invoiceId: 'INV-TEST-' + Date.now().toString().slice(-6),
    invoiceNumber: 'INV/2025/' + Math.floor(Math.random() * 10000).toString().padStart(5, '0'),
    amount: Math.floor(Math.random() * 10000000) + 500000, // Random amount between 500k-10.5M
    dueDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(), // 5 days ago
    customerName: 'PT Apotek Sehat Sentosa',
    daysOverdue: 5,
    notifyFinance: true
  };

  try {
    const response = await axios.post(
      'http://localhost:7072/api/finance/billing/invoice-notifications',
      invoiceData,
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    console.log('Notifikasi faktur sudah jatuh tempo berhasil dibuat:');
    console.log(JSON.stringify(response.data, null, 2));
    return response.data;
  } catch (error) {
    console.error('Error creating invoice overdue notification:', error.response?.data || error.message);
    throw error;
  }
}

// Fungsi utama untuk menjalankan pengujian
async function runTest() {
  console.log('Memulai pengujian notifikasi faktur jatuh tempo...');
  
  try {
    // Dapatkan token autentikasi
    const token = await getAuthToken();
    console.log('Berhasil mendapatkan token autentikasi');
    
    // Buat notifikasi faktur jatuh tempo
    console.log('\n==== Pengujian Notifikasi Faktur Akan Jatuh Tempo ====');
    await createInvoiceDueNotification(token);
    
    // Buat notifikasi faktur sudah jatuh tempo
    console.log('\n==== Pengujian Notifikasi Faktur Sudah Jatuh Tempo ====');
    await createInvoiceOverdueNotification(token);
    
    console.log('\nPengujian selesai dengan sukses! Silakan periksa NotificationDropdown di aplikasi web');
  } catch (error) {
    console.error('Pengujian gagal:', error);
  }
}

// Jalankan pengujian
runTest();
