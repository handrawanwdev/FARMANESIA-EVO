/**
 * Test Script untuk Pharmacy Credit Rating API
 * 
 * Penggunaan:
 * 1. Pastikan server development berjalan (npm run dev)
 * 2. Jalankan script ini dengan: node scripts/test-credit-rating-api.js
 */

const fetch = require('node-fetch');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

// Base URL API
const API_BASE_URL = 'http://localhost:3000/api/partner-admin';

// Function untuk mendapatkan cookie session dari CLI
const getSessionCookie = () => {
  return new Promise((resolve) => {
    rl.question('Masukkan session cookie dari browser (next-auth.session-token=xxx): ', (cookie) => {
      resolve(cookie);
    });
  });
};

// Function untuk mendapatkan pharmacy ID dari CLI
const getPharmacyId = () => {
  return new Promise((resolve) => {
    rl.question('Masukkan ID apotek yang ingin diuji: ', (id) => {
      resolve(id);
    });
  });
};

// GET request untuk mengambil data credit rating
const getCreditRating = async (pharmacyId, cookie) => {
  console.log(`\n🔍 Mengambil credit rating untuk apotek ID: ${pharmacyId}`);
  
  try {
    const response = await fetch(`${API_BASE_URL}/pharmacy-credit-rating?pharmacyId=${pharmacyId}`, {
      method: 'GET',
      headers: {
        'Cookie': cookie
      }
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      console.error('❌ Error:', data.error || 'Unknown error');
      return null;
    }
    
    console.log('✅ Berhasil mengambil data credit rating:');
    console.log('-------------------------------------------');
    console.log(`Score: ${data.data.overallScore} (Grade: ${data.data.grade})`);
    console.log(`Risk Level: ${data.data.riskLevel}`);
    console.log(`Max Loan: Rp ${Number(data.data.maxLoanAmount).toLocaleString('id-ID')}`);
    console.log(`Interest Rate: ${data.data.interestRateRange}`);
    
    // Tampilkan metrik detail
    if (data.data.metrics && data.data.metrics.length > 0) {
      console.log('\nDetail Metrics:');
      console.log('-------------------------------------------');
      data.data.metrics.forEach(metric => {
        console.log(`${metric.name}: ${metric.value} (Score: ${metric.score}/${metric.maxScore})`);
      });
    }
    
    return data;
  } catch (error) {
    console.error('❌ Error:', error.message);
    return null;
  }
};

// POST request untuk memaksa recalculate credit rating
const recalculateCreditRating = async (pharmacyId, cookie) => {
  console.log(`\n🔄 Menghitung ulang credit rating untuk apotek ID: ${pharmacyId}`);
  
  try {
    const response = await fetch(`${API_BASE_URL}/pharmacy-credit-rating?pharmacyId=${pharmacyId}`, {
      method: 'POST',
      headers: {
        'Cookie': cookie,
        'Content-Type': 'application/json'
      }
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      console.error('❌ Error:', data.error || 'Unknown error');
      return null;
    }
    
    console.log('✅ Berhasil menghitung ulang credit rating:');
    console.log('-------------------------------------------');
    console.log(`Score: ${data.data.overallScore} (Grade: ${data.data.grade})`);
    console.log(`Risk Level: ${data.data.riskLevel}`);
    console.log(`Max Loan: Rp ${Number(data.data.maxLoanAmount).toLocaleString('id-ID')}`);
    console.log(`Interest Rate: ${data.data.interestRateMin}% - ${data.data.interestRateMax}%`);
    console.log(`Message: ${data.message}`);
    
    return data;
  } catch (error) {
    console.error('❌ Error:', error.message);
    return null;
  }
};

// Main function yang menjalankan test
const runTest = async () => {
  try {
    console.log('===========================================');
    console.log('📊 PHARMACY CREDIT RATING API TEST');
    console.log('===========================================');
    
    // Dapatkan session cookie
    const cookie = await getSessionCookie();
    
    // Dapatkan pharmacy ID
    const pharmacyId = await getPharmacyId();
    
    // 1. Test GET endpoint
    await getCreditRating(pharmacyId, cookie);
    
    // Tanya user apakah ingin menjalankan recalculate
    rl.question('\nApakah Anda ingin menghitung ulang credit rating? (y/n): ', async (answer) => {
      if (answer.toLowerCase() === 'y') {
        // 2. Test POST endpoint
        await recalculateCreditRating(pharmacyId, cookie);
        
        // 3. Test GET endpoint lagi untuk memverifikasi perubahan
        console.log('\nMemverifikasi perubahan dengan GET request baru...');
        await getCreditRating(pharmacyId, cookie);
      }
      
      console.log('\n===========================================');
      console.log('🏁 Test selesai!');
      console.log('===========================================');
      
      rl.close();
    });
  } catch (error) {
    console.error('❌ Error:', error.message);
    rl.close();
  }
};

// Jalankan test
runTest();
