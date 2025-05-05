/**
 * Script untuk mendeteksi duplikat file di proyek FARMANESIA-EVO
 * Dapat dijalankan sebagai bagian dari CI/CD pipeline atau pra-commit hook
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const colors = require('colors');

// Direktori yang akan diperiksa
const baseDirs = [
  './pages/api',
  './models',
  './services'
];

// Ekstensi file yang akan dianalisis
const extensions = ['.ts', '.tsx', '.js', '.jsx'];

// Direktori yang diabaikan
const ignoreDirs = [
  'node_modules',
  '.next',
  '.git',
  'dist',
  'build'
];

// Nama file yang diabaikan (regex pattern)
const ignoreFilePatterns = [
  /\.test\./,
  /\.spec\./,
  /\.stories\./,
  /\.d\.ts$/
];

// Penyimpanan untuk file yang mungkin duplikat
const filesByHash = {};
const filesByName = {};

/**
 * Menghasilkan hash dari konten file untuk perbandingan
 */
function getFileHash(content) {
  return crypto.createHash('sha256').update(content).digest('hex');
}

/**
 * Memeriksa apakah file harus diabaikan
 */
function shouldIgnoreFile(filePath) {
  const fileName = path.basename(filePath);
  
  return ignoreFilePatterns.some(pattern => pattern.test(fileName));
}

/**
 * Memeriksa apakah direktori harus diabaikan
 */
function shouldIgnoreDir(dirPath) {
  return ignoreDirs.some(dir => dirPath.includes(dir));
}

/**
 * Mencari semua file dengan ekstensi yang ditentukan di direktori dan subdirektori
 */
function findFiles(dirPath, allFiles = []) {
  if (shouldIgnoreDir(dirPath)) return allFiles;
  
  const files = fs.readdirSync(dirPath);
  
  files.forEach(file => {
    const filePath = path.join(dirPath, file);
    const stat = fs.statSync(filePath);
    
    if (stat.isDirectory()) {
      findFiles(filePath, allFiles);
    } else if (extensions.includes(path.extname(file)) && !shouldIgnoreFile(filePath)) {
      allFiles.push(filePath);
    }
  });
  
  return allFiles;
}

/**
 * Mencari file dengan nama yang sama
 */
function findDuplicateNames(files) {
  files.forEach(file => {
    const fileName = path.basename(file);
    
    if (!filesByName[fileName]) {
      filesByName[fileName] = [];
    }
    
    filesByName[fileName].push(file);
  });
  
  return Object.entries(filesByName)
    .filter(([_, files]) => files.length > 1)
    .map(([name, files]) => ({ name, files }));
}

/**
 * Mencari file dengan konten yang sama atau sangat mirip
 */
function findDuplicateContent(files) {
  files.forEach(file => {
    try {
      const content = fs.readFileSync(file, 'utf8');
      const hash = getFileHash(content);
      
      if (!filesByHash[hash]) {
        filesByHash[hash] = [];
      }
      
      filesByHash[hash].push(file);
    } catch (error) {
      console.error(`Tidak dapat membaca file ${file}:`, error.message);
    }
  });
  
  return Object.entries(filesByHash)
    .filter(([_, files]) => files.length > 1)
    .map(([hash, files]) => ({ hash, files }));
}

/**
 * Fungsi utama untuk mendeteksi duplikat
 */
function detectDuplicates() {
  console.log(colors.cyan('🔍 Mencari duplikat file di proyek FARMANESIA-EVO...'));
  
  // Kumpulkan semua file
  let allFiles = [];
  baseDirs.forEach(dir => {
    try {
      const fullDir = path.resolve(dir);
      if (fs.existsSync(fullDir)) {
        allFiles = allFiles.concat(findFiles(fullDir));
      }
    } catch (error) {
      console.error(`Error saat membaca direktori ${dir}:`, error.message);
    }
  });
  
  console.log(colors.gray(`Total file diperiksa: ${allFiles.length}`));
  
  // Cari file dengan nama yang sama
  const duplicateNames = findDuplicateNames(allFiles);
  
  if (duplicateNames.length > 0) {
    console.log(colors.yellow(`\n⚠️ ${duplicateNames.length} kelompok file dengan nama yang sama ditemukan:`));
    
    duplicateNames.forEach(({ name, files }) => {
      console.log(colors.yellow(`\n📄 ${name}:`));
      files.forEach(file => {
        console.log(colors.gray(`   - ${path.relative('.', file)}`));
      });
    });
  } else {
    console.log(colors.green('\n✅ Tidak ada file dengan nama yang sama'));
  }
  
  // Cari file dengan konten yang sama atau mirip
  const duplicateContent = findDuplicateContent(allFiles);
  
  if (duplicateContent.length > 0) {
    console.log(colors.red(`\n⚠️ ${duplicateContent.length} kelompok file dengan konten yang sama ditemukan:`));
    
    duplicateContent.forEach(({ files }) => {
      console.log(colors.red('\n📑 File dengan konten identik:'));
      files.forEach(file => {
        console.log(colors.gray(`   - ${path.relative('.', file)}`));
      });
    });
    
    // Berikan saran untuk mengurangi duplikasi
    console.log(colors.cyan('\n💡 Saran untuk mengurangi duplikasi:'));
    console.log(colors.cyan('1. Gunakan pattern redirect/wrapper untuk API endpoints'));
    console.log(colors.cyan('2. Refaktor logic yang sama ke dalam shared utility functions'));
    console.log(colors.cyan('3. Pindahkan mock data ke direktori khusus dan import dari sana'));
    
    return duplicateContent.length; // Return jumlah kelompok duplikat
  } else {
    console.log(colors.green('\n✅ Tidak ada file dengan konten yang sama'));
    return 0;
  }
}

// Jalankan deteksi
const duplicateCount = detectDuplicates();

// Exit dengan kode error jika ditemukan duplikat
if (duplicateCount > 0) {
  console.log(colors.yellow('\n⚠️ Ditemukan potensi duplikasi kode. Silakan tinjau dan perbaiki.'));
  process.exit(1);
} else {
  console.log(colors.green('\n🎉 Tidak ada duplikasi terdeteksi!'));
  process.exit(0);
}
