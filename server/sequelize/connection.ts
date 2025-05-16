import { Sequelize } from 'sequelize';
import logger from '../../lib/logger';

// Map untuk menyimpan koneksi aktif
const connectionMap = new Map<string, Sequelize>();

/**
 * Mendapatkan koneksi Sequelize untuk tenant tertentu
 * @param tenantId - ID tenant untuk multi-tenant support
 * @returns Instance Sequelize connection
 */
export async function getSequelizeConnection(tenantId: string): Promise<Sequelize | null> {
  try {
    // Jika koneksi sudah ada di map, gunakan yang sudah ada
    if (connectionMap.has(tenantId)) {
      return connectionMap.get(tenantId) || null;
    }

    // Untuk development, gunakan konfigurasi default
    // Dalam production, harus mengambil konfigurasi dari environment atau service lain
    const dbConfig = getDbConfig(tenantId);
    
    // Buat koneksi Sequelize baru
    const sequelize = new Sequelize(
      dbConfig.database,
      dbConfig.username,
      dbConfig.password,
      {
        host: dbConfig.host,
        port: dbConfig.port,
        dialect: 'postgres',
        logging: (msg) => logger.debug(`[Sequelize] ${msg}`),
        pool: {
          max: 5,
          min: 0,
          acquire: 30000,
          idle: 10000
        }
      }
    );

    // Test koneksi
    await sequelize.authenticate();
    logger.info(`[DB] Koneksi berhasil dibuat untuk tenant ${tenantId}`);
    
    // Simpan koneksi di map untuk penggunaan berikutnya
    connectionMap.set(tenantId, sequelize);
    
    return sequelize;
  } catch (error) {
    logger.error(`[DB] Gagal membuat koneksi untuk tenant ${tenantId}: ${error}`);
    return null;
  }
}

/**
 * Mendapatkan konfigurasi database berdasarkan tenant ID
 * Dalam production, informasi ini harus diambil dari layanan konfigurasi terpusat
 */
function getDbConfig(tenantId: string) {
  // Default config untuk development
  const defaultConfig = {
    database: process.env.DB_NAME || 'farmanesia_db',
    username: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 5432
  };
  
  // Untuk implementasi multi-tenant, kita bisa menambahkan logika untuk
  // mendapatkan konfigurasi spesifik untuk setiap tenant
  
  // return tenant-specific config...
  return defaultConfig;
}

/**
 * Menutup semua koneksi database
 * Berguna untuk menangani shutdown dengan benar
 */
export async function closeAllConnections() {
  const closingPromises = [];
  
  for (const [tenantId, sequelize] of connectionMap.entries()) {
    logger.info(`[DB] Menutup koneksi untuk tenant ${tenantId}`);
    closingPromises.push(sequelize.close());
  }
  
  await Promise.all(closingPromises);
  connectionMap.clear();
  
  logger.info('[DB] Semua koneksi database berhasil ditutup');
}
