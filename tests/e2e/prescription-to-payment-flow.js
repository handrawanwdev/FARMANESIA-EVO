/**
 * End-to-End Test Script untuk Alur Lengkap dari Pembuatan Resep hingga Pembayaran
 * 
 * Script ini menguji integrasi antara:
 * 1. Pembuatan Rekam Medis
 * 2. Pembuatan Resep
 * 3. Proses Peracikan (Inventory)
 * 4. Pembuatan Invoice
 * 5. Pengiriman Notifikasi WhatsApp
 * 6. Proses Pembayaran
 * 
 * Jalankan dengan:
 * node tests/e2e/prescription-to-payment-flow.js
 */

const fetch = require('node-fetch');

// Konfigurasi
const BASE_URL = 'http://localhost:3000/api';
const AUTH_TOKEN = 'DUMMY_AUTH_TOKEN'; // Ganti dengan token yang valid

// Utility functions
async function fetchWithAuth(url, options = {}) {
  const defaultOptions = {
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${AUTH_TOKEN}`
    }
  };
  
  const mergedOptions = {
    ...defaultOptions,
    ...options,
    headers: {
      ...defaultOptions.headers,
      ...options.headers
    }
  };
  
  return fetch(url, mergedOptions);
}

async function logStep(step, message) {
  console.log(`\n--- STEP ${step}: ${message} ---`);
}

async function logResponse(response, data) {
  console.log(`Status: ${response.status} ${response.statusText}`);
  console.log('Response data:', JSON.stringify(data, null, 2));
}

async function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Data untuk testing
const testPatient = {
  id: 'PAT123',
  name: 'Budi Santoso',
  gender: 'MALE',
  dateOfBirth: '1985-05-15',
  phoneNumber: '+6281234567890'
};

// Main test function
async function runE2ETest() {
  console.log('Starting End-to-End Test: Prescription to Payment Flow');
  console.log('====================================================');
  
  try {
    // ===============================
    // STEP 1: Buat Rekam Medis
    // ===============================
    await logStep(1, 'Membuat Rekam Medis');
    
    const medicalRecordPayload = {
      patientId: testPatient.id,
      doctorId: 'DOC456',
      complaints: 'Demam, batuk, pilek selama 3 hari',
      vitalSigns: {
        temperature: 38.5,
        bloodPressure: '120/80',
        heartRate: 88,
        respiratoryRate: 18,
        height: 170,
        weight: 65
      },
      diagnoses: [
        { code: 'J06.9', name: 'Acute upper respiratory infection, unspecified' }
      ],
      procedures: [],
      notes: 'Pasien menunjukkan gejala ISPA, diresepkan antibiotik dan antipiretik',
      createPrescription: true
    };
    
    const mrResponse = await fetchWithAuth(`${BASE_URL}/clinic/medical-records`, {
      method: 'POST',
      body: JSON.stringify(medicalRecordPayload)
    });
    
    const medicalRecord = await mrResponse.json();
    await logResponse(mrResponse, medicalRecord);
    
    if (!mrResponse.ok) {
      throw new Error('Failed to create medical record');
    }
    
    const medicalRecordId = medicalRecord.id;
    console.log(`✅ Medical Record created with ID: ${medicalRecordId}`);
    
    // ===============================
    // STEP 2: Buat Resep
    // ===============================
    await logStep(2, 'Membuat Resep Obat');
    
    const prescriptionPayload = {
      patientId: testPatient.id,
      medicalRecordId: medicalRecordId,
      doctorId: 'DOC456',
      items: [
        {
          drugId: 'DRUG001',
          drugName: 'Paracetamol 500mg',
          dosage: '3x1 tablet',
          quantity: 10,
          instruction: 'Setelah makan'
        },
        {
          drugId: 'DRUG002',
          drugName: 'Amoxicillin 500mg',
          dosage: '3x1 kapsul',
          quantity: 15,
          instruction: 'Setelah makan'
        }
      ],
      notes: 'Minum obat secara teratur. Kembali kontrol jika keluhan tidak membaik.'
    };
    
    const prescResponse = await fetchWithAuth(`${BASE_URL}/clinic/prescriptions`, {
      method: 'POST',
      body: JSON.stringify(prescriptionPayload)
    });
    
    const prescription = await prescResponse.json();
    await logResponse(prescResponse, prescription);
    
    if (!prescResponse.ok) {
      throw new Error('Failed to create prescription');
    }
    
    const prescriptionId = prescription.id;
    console.log(`✅ Prescription created with ID: ${prescriptionId}`);
    
    // Delay untuk simulasi
    await delay(1000);
    
    // ===============================
    // STEP 3: Proses Peracikan (Reserve Inventory)
    // ===============================
    await logStep(3, 'Memulai Proses Peracikan (Reserve Inventory)');
    
    const reservePayload = {
      prescriptionId: prescriptionId,
      action: 'RESERVE'
    };
    
    const reserveResponse = await fetchWithAuth(`${BASE_URL}/inventory/transactions/prescription-processing`, {
      method: 'POST',
      body: JSON.stringify(reservePayload)
    });
    
    const reserveResult = await reserveResponse.json();
    await logResponse(reserveResponse, reserveResult);
    
    if (!reserveResponse.ok) {
      throw new Error('Failed to reserve inventory for prescription');
    }
    
    console.log(`✅ Inventory successfully reserved for prescription`);
    
    // Delay untuk simulasi proses peracikan
    await delay(2000);
    
    // ===============================
    // STEP 4: Selesai Peracikan (Commit Inventory)
    // ===============================
    await logStep(4, 'Menyelesaikan Proses Peracikan (Commit Inventory)');
    
    const commitPayload = {
      prescriptionId: prescriptionId,
      action: 'COMMIT'
    };
    
    const commitResponse = await fetchWithAuth(`${BASE_URL}/inventory/transactions/prescription-processing`, {
      method: 'POST',
      body: JSON.stringify(commitPayload)
    });
    
    const commitResult = await commitResponse.json();
    await logResponse(commitResponse, commitResult);
    
    if (!commitResponse.ok) {
      throw new Error('Failed to commit inventory for prescription');
    }
    
    console.log(`✅ Inventory successfully committed for prescription`);
    
    // ===============================
    // STEP 5: Buat Invoice
    // ===============================
    await logStep(5, 'Membuat Invoice');
    
    const invoicePayload = {
      prescriptionId: prescriptionId
    };
    
    const invoiceResponse = await fetchWithAuth(`${BASE_URL}/pos/transactions/prescription-invoice`, {
      method: 'POST',
      body: JSON.stringify(invoicePayload)
    });
    
    const invoice = await invoiceResponse.json();
    await logResponse(invoiceResponse, invoice);
    
    if (!invoiceResponse.ok) {
      throw new Error('Failed to create invoice');
    }
    
    const invoiceId = invoice.id;
    console.log(`✅ Invoice created with ID: ${invoiceId}`);
    
    // ===============================
    // STEP 6: Kirim Notifikasi WhatsApp
    // ===============================
    await logStep(6, 'Mengirim Notifikasi WhatsApp');
    
    const notificationPayload = {
      prescriptionId: prescriptionId,
      phoneNumber: testPatient.phoneNumber,
      message: 'Resep obat Anda telah selesai diracik dan siap diambil. Silakan lakukan pembayaran di kasir.'
    };
    
    const notifResponse = await fetchWithAuth(`${BASE_URL}/notifications/whatsapp/prescription-ready`, {
      method: 'POST',
      body: JSON.stringify(notificationPayload)
    });
    
    const notifResult = await notifResponse.json();
    await logResponse(notifResponse, notifResult);
    
    if (!notifResponse.ok) {
      throw new Error('Failed to send WhatsApp notification');
    }
    
    console.log(`✅ WhatsApp notification sent successfully`);
    
    // ===============================
    // STEP 7: Proses Pembayaran
    // ===============================
    await logStep(7, 'Memproses Pembayaran');
    
    const paymentPayload = {
      paymentMethod: 'CASH',
      amountPaid: invoice.grandTotal
    };
    
    const paymentResponse = await fetchWithAuth(`${BASE_URL}/pos/invoices/${invoiceId}_payment`, {
      method: 'POST',
      body: JSON.stringify(paymentPayload)
    });
    
    const paymentResult = await paymentResponse.json();
    await logResponse(paymentResponse, paymentResult);
    
    if (!paymentResponse.ok) {
      throw new Error('Failed to process payment');
    }
    
    console.log(`✅ Payment processed successfully`);
    
    // ===============================
    // End of Test
    // ===============================
    console.log('\n====================================================');
    console.log('✅ End-to-End Test Completed Successfully');
    console.log('====================================================');
    
  } catch (error) {
    console.error('\n❌ TEST FAILED:', error.message);
    process.exit(1);
  }
}

// Run the test
runE2ETest().catch(err => {
  console.error('Unhandled error in E2E test:', err);
  process.exit(1);
});
