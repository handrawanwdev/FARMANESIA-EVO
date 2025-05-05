/**
 * Redis Cache utility untuk Schedules service
 * Farmanesia-EVO
 */

const Redis = require('ioredis');
const { logger } = require('./logger');

// Konfigurasi Redis
const REDIS_URL = process.env.REDIS_URL || 'redis://redis:6379';
const CACHE_TTL = process.env.CACHE_TTL || 3600; // Default 1 jam dalam detik

let redisClient;

/**
 * Inisialisasi koneksi Redis
 */
function initRedis() {
  try {
    redisClient = new Redis(REDIS_URL, {
      connectTimeout: 10000,
      maxRetriesPerRequest: 3,
      retryStrategy(times) {
        const delay = Math.min(times * 100, 2000);
        return delay;
      }
    });

    redisClient.on('connect', () => {
      logger.info('Redis cache connected successfully');
    });

    redisClient.on('error', (error) => {
      logger.error(`Redis connection error: ${error.message}`, { error });
    });

    return redisClient;
  } catch (error) {
    logger.error(`Failed to initialize Redis: ${error.message}`, { error });
    return null;
  }
}

/**
 * Mendapatkan data dari cache
 * @param {string} key - Cache key
 * @returns {Promise<object|null>} - Cached data atau null jika tidak ada
 */
async function getCache(key) {
  if (!redisClient) {
    return null;
  }

  try {
    const cachedData = await redisClient.get(key);
    if (cachedData) {
      return JSON.parse(cachedData);
    }
    return null;
  } catch (error) {
    logger.error(`Error getting cache for key ${key}: ${error.message}`, { error });
    return null;
  }
}

/**
 * Menyimpan data ke cache
 * @param {string} key - Cache key
 * @param {object} data - Data yang akan di-cache
 * @param {number} ttl - Time to live dalam detik (opsional)
 * @returns {Promise<boolean>} - true jika berhasil, false jika gagal
 */
async function setCache(key, data, ttl = CACHE_TTL) {
  if (!redisClient) {
    return false;
  }

  try {
    const dataString = JSON.stringify(data);
    if (ttl) {
      await redisClient.setex(key, ttl, dataString);
    } else {
      await redisClient.set(key, dataString);
    }
    return true;
  } catch (error) {
    logger.error(`Error setting cache for key ${key}: ${error.message}`, { error });
    return false;
  }
}

/**
 * Menghapus data dari cache
 * @param {string} key - Cache key
 * @returns {Promise<boolean>} - true jika berhasil, false jika gagal
 */
async function deleteCache(key) {
  if (!redisClient) {
    return false;
  }

  try {
    await redisClient.del(key);
    return true;
  } catch (error) {
    logger.error(`Error deleting cache for key ${key}: ${error.message}`, { error });
    return false;
  }
}

/**
 * Menghapus semua cache dengan pattern tertentu
 * @param {string} pattern - Pattern untuk key yang akan dihapus (e.g., 'schedules:*')
 * @returns {Promise<boolean>} - true jika berhasil, false jika gagal
 */
async function deletePattern(pattern) {
  if (!redisClient) {
    return false;
  }

  try {
    const keys = await redisClient.keys(pattern);
    if (keys.length > 0) {
      await redisClient.del(...keys);
    }
    return true;
  } catch (error) {
    logger.error(`Error deleting cache with pattern ${pattern}: ${error.message}`, { error });
    return false;
  }
}

// Inisialisasi Redis saat module di-import
initRedis();

module.exports = {
  getCache,
  setCache,
  deleteCache,
  deletePattern,
  initRedis
};
