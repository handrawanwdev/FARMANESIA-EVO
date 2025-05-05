/**
 * Script untuk menguji integrasi pembayaran Billing dengan sistem Finance
 * Script ini mensimulasikan pencatatan pembayaran faktur di sistem keuangan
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

// Fungsi untuk mencatat pembayaran faktur di sistem keuangan
async function recordPaymentToFinance(token) {
  // Data pembayaran faktur dummy untuk pengujian
  const paymentData = {
    paymentId: 'PAYMENT-' + Date.now().toString().slice(-6),
    invoiceId: 'INV-TEST-' + Date.now().toString().slice(-6),
    invoiceNumber: 'INV/2025/' + Math.floor(Math.random() * 10000).toString().padStart(5, '0'),
    amount: Math.floor(Math.random() * 5000000) + 500000, // Random amount between 500k-5.5M
    paymentDate: new Date().toISOString(),
    paymentMethod: 'bank_transfer',
    customerName: 'PT Apotek Sehat Sentosa',
    description: 'Pembayaran faktur obat-obatan batch April 2025',
    bankAccount: 'BCA-Main',
    receiptNumber: 'RCPT-' + Math.floor(Math.random() * 10000).toString().padStart(5, '0')
  };

  try {
    const response = await axios.post(
      'http://localhost:7072/api/finance/billing/integrate-payment',
      paymentData,
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    console.log('Pembayaran berhasil diintegrasikan dengan sistem keuangan:');
    console.log(JSON.stringify(response.data, null, 2));
    return response.data;
  } catch (error) {
    console.error('Error recording payment to finance:', error.response?.data || error.message);
    throw error;
  }
}

// Fungsi untuk mengecek notifikasi yang dibuat
async function checkNotifications(token) {
  try {
    const response = await axios.get(
      'http://localhost:7072/api/notifications',
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    console.log('Daftar notifikasi terbaru:');
    console.log(JSON.stringify(response.data.notifications.slice(0, 3), null, 2));
    return response.data;
  } catch (error) {
    console.error('Error checking notifications:', error.response?.data || error.message);
    throw error;
  }
}

// Fungsi utama untuk menjalankan pengujian
async function runTest() {
  console.log('Memulai pengujian integrasi pembayaran Billing dengan Finance...');
  
  try {
    // Dapatkan token autentikasi
    const token = await getAuthToken();
    console.log('Berhasil mendapatkan token autentikasi');
    
    // Catat pembayaran di sistem keuangan
    console.log('\n==== Pengujian Pencatatan Pembayaran di Sistem Keuangan ====');
    await recordPaymentToFinance(token);
    
    // Berikan waktu singkat untuk sistem memproses notifikasi
    console.log('\nMenunggu sistem memproses notifikasi...');
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Cek notifikasi yang dibuat
    console.log('\n==== Memeriksa Notifikasi yang Dibuat ====');
    await checkNotifications(token);
    
    console.log('\nPengujian selesai dengan sukses! Silakan periksa transaksi di halaman Finance dan NotificationDropdown di aplikasi web');
  } catch (error) {
    console.error('Pengujian gagal:', error);
  }
}

// Jalankan pengujian
runTest();
