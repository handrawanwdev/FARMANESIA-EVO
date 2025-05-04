/**
 * Adapter untuk Settings dan Integration menggunakan Sequelize ORM
 * Menyediakan fungsi-fungsi untuk operasi CRUD pada settings dan integrasi
 */

const { sequelize, Sequelize } = require('../config/database');
const { Op } = Sequelize;
const Integration = require('../models/integration');
const SyncLog = require('../models/sync-log');
const Setting = require('../models/setting');

/**
 * Mendapatkan daftar integrasi dengan paginasi dan filter
 * @param {string} tenantId - ID tenant
 * @param {Object} filter - Filter (type, isActive, name)
 * @param {number} page - Nomor halaman
 * @param {number} pageSize - Jumlah item per halaman
 * @returns {Promise<Object>} - Objek yang berisi data integrasi dan informasi paginasi
 */
async function getIntegrations(tenantId, filter = {}, page = 1, pageSize = 10) {
  try {
    const where = { tenantId };
    
    // Tambahkan filter
    if (filter.type) where.type = filter.type;
    if (filter.isActive !== undefined) where.isActive = filter.isActive === true || filter.isActive === 'true';
    if (filter.name) where.name = { [Op.iLike]: `%${filter.name}%` };

    // Hitung total untuk paginasi
    const total = await Integration.count({ where });

    // Dapatkan integrasi dengan paginasi
    const integrations = await Integration.findAll({
      where,
      order: [
        ['isActive', 'DESC'],
        ['name', 'ASC']
      ],
      offset: (page - 1) * pageSize,
      limit: pageSize,
      include: [{
        model: SyncLog,
        as: 'syncLogs',
        limit: 1,
        order: [['syncTime', 'DESC']]
      }]
    });

    // Hapus informasi sensitif (apiKey)
    const sanitizedIntegrations = integrations.map(integration => {
      const plainIntegration = integration.get({ plain: true });
      if (plainIntegration.apiKey) {
        plainIntegration.apiKey = '••••••••' + plainIntegration.apiKey.slice(-4);
      }
      return plainIntegration;
    });

    return {
      data: sanitizedIntegrations,
      pagination: {
        total,
        page,
        pageSize,
        totalPages: Math.ceil(total / pageSize)
      }
    };
  } catch (error) {
    console.error('Error in getIntegrations:', error);
    throw error;
  }
}

/**
 * Mendapatkan integrasi berdasarkan ID
 * @param {string} id - ID integrasi
 * @param {string} tenantId - ID tenant
 * @returns {Promise<Object>} - Data integrasi
 */
async function getIntegrationById(id, tenantId) {
  try {
    const integration = await Integration.findOne({
      where: { id, tenantId },
      include: [{
        model: SyncLog,
        as: 'syncLogs',
        limit: 5,
        order: [['syncTime', 'DESC']]
      }]
    });

    if (!integration) return null;

    const plainIntegration = integration.get({ plain: true });
    
    // Untuk keamanan, hanya tampilkan sebagian apiKey
    if (plainIntegration.apiKey) {
      plainIntegration.apiKey = '••••••••' + plainIntegration.apiKey.slice(-4);
    }

    return plainIntegration;
  } catch (error) {
    console.error('Error in getIntegrationById:', error);
    throw error;
  }
}

/**
 * Membuat integrasi baru
 * @param {Object} data - Data integrasi (name, type, description, apiEndpoint, apiKey, webhookUrl, isActive, config, tenantId)
 * @returns {Promise<Object>} - Data integrasi yang baru dibuat
 */
async function createIntegration(data) {
  try {
    const newIntegration = await Integration.create({
      name: data.name,
      type: data.type,
      description: data.description || '',
      apiEndpoint: data.apiEndpoint,
      apiKey: data.apiKey,
      webhookUrl: data.webhookUrl || null,
      isActive: data.isActive === undefined ? true : data.isActive,
      config: data.config || {},
      tenantId: data.tenantId,
      lastSyncStatus: null,
      lastSyncTime: null
    });

    return newIntegration.get({ plain: true });
  } catch (error) {
    console.error('Error in createIntegration:', error);
    throw error;
  }
}

/**
 * Memperbarui integrasi yang ada
 * @param {string} id - ID integrasi
 * @param {Object} data - Data yang akan diperbarui
 * @param {string} tenantId - ID tenant
 * @returns {Promise<Object>} - Data integrasi yang diperbarui
 */
async function updateIntegration(id, data, tenantId) {
  try {
    const [updated] = await Integration.update(data, {
      where: { id, tenantId },
      returning: true
    });

    if (updated === 0) return null;

    // Ambil data integrasi yang diperbarui
    const updatedIntegration = await getIntegrationById(id, tenantId);
    return updatedIntegration;
  } catch (error) {
    console.error('Error in updateIntegration:', error);
    throw error;
  }
}

/**
 * Mengubah status aktif integrasi
 * @param {string} id - ID integrasi
 * @param {boolean} isActive - Status aktif baru
 * @param {string} tenantId - ID tenant
 * @returns {Promise<Object>} - Data integrasi yang diperbarui
 */
async function toggleIntegration(id, isActive, tenantId) {
  try {
    const [updated] = await Integration.update(
      { isActive },
      { where: { id, tenantId }, returning: true }
    );

    if (updated === 0) return null;

    // Ambil data integrasi yang diperbarui
    const updatedIntegration = await getIntegrationById(id, tenantId);
    return updatedIntegration;
  } catch (error) {
    console.error('Error in toggleIntegration:', error);
    throw error;
  }
}

/**
 * Menghapus integrasi
 * @param {string} id - ID integrasi
 * @param {string} tenantId - ID tenant
 * @returns {Promise<boolean>} - Status keberhasilan
 */
async function deleteIntegration(id, tenantId) {
  try {
    const deleted = await Integration.destroy({
      where: { id, tenantId }
    });

    return deleted > 0;
  } catch (error) {
    console.error('Error in deleteIntegration:', error);
    throw error;
  }
}

/**
 * Mencatat log sinkronisasi
 * @param {string} integrationId - ID integrasi
 * @param {string} status - Status sinkronisasi ('success', 'error', 'partial')
 * @param {Object} details - Detail sinkronisasi
 * @param {string} tenantId - ID tenant
 * @returns {Promise<Object>} - Data log sinkronisasi
 */
async function logSync(integrationId, status, details, tenantId) {
  try {
    // Buat log sinkronisasi
    const syncLog = await SyncLog.create({
      integrationId,
      status,
      details,
      syncTime: new Date(),
      tenantId
    });

    // Perbarui status dan waktu sinkronisasi terakhir di integrasi
    await Integration.update(
      { 
        lastSyncStatus: status,
        lastSyncTime: new Date()
      },
      { where: { id: integrationId, tenantId } }
    );

    return syncLog.get({ plain: true });
  } catch (error) {
    console.error('Error in logSync:', error);
    throw error;
  }
}

/**
 * Mendapatkan daftar pengaturan dengan filter
 * @param {string} tenantId - ID tenant
 * @param {Object} filter - Filter (category, key)
 * @returns {Promise<Array>} - Daftar pengaturan
 */
async function getSettings(tenantId, filter = {}) {
  try {
    const where = { tenantId };
    
    // Tambahkan filter
    if (filter.category) where.category = filter.category;
    if (filter.key) where.key = filter.key;

    const settings = await Setting.findAll({
      where,
      order: [
        ['category', 'ASC'],
        ['key', 'ASC']
      ]
    });

    return settings.map(setting => setting.get({ plain: true }));
  } catch (error) {
    console.error('Error in getSettings:', error);
    throw error;
  }
}

/**
 * Mendapatkan pengaturan berdasarkan ID
 * @param {string} id - ID pengaturan
 * @param {string} tenantId - ID tenant
 * @returns {Promise<Object>} - Data pengaturan
 */
async function getSettingById(id, tenantId) {
  try {
    const setting = await Setting.findOne({
      where: { id, tenantId }
    });

    if (!setting) return null;
    return setting.get({ plain: true });
  } catch (error) {
    console.error('Error in getSettingById:', error);
    throw error;
  }
}

/**
 * Mendapatkan pengaturan berdasarkan kunci dan kategori
 * @param {string} key - Kunci pengaturan
 * @param {string} category - Kategori pengaturan
 * @param {string} tenantId - ID tenant
 * @returns {Promise<Object>} - Data pengaturan
 */
async function getSettingByKey(key, category, tenantId) {
  try {
    const setting = await Setting.findOne({
      where: { key, category, tenantId }
    });

    if (!setting) return null;
    return setting.get({ plain: true });
  } catch (error) {
    console.error('Error in getSettingByKey:', error);
    throw error;
  }
}

/**
 * Menyimpan atau memperbarui pengaturan
 * @param {Object} data - Data pengaturan (key, category, value, description, tenantId)
 * @returns {Promise<Object>} - Data pengaturan yang disimpan atau diperbarui
 */
async function updateSetting(data) {
  try {
    const [setting, created] = await Setting.findOrCreate({
      where: {
        key: data.key,
        category: data.category,
        tenantId: data.tenantId
      },
      defaults: {
        value: data.value,
        description: data.description || '',
        tenantId: data.tenantId
      }
    });

    if (!created) {
      // Jika sudah ada, perbarui
      await setting.update({
        value: data.value,
        description: data.description || setting.description
      });
    }

    return setting.get({ plain: true });
  } catch (error) {
    console.error('Error in updateSetting:', error);
    throw error;
  }
}

/**
 * Menghapus pengaturan
 * @param {string} id - ID pengaturan
 * @param {string} tenantId - ID tenant
 * @returns {Promise<boolean>} - Status keberhasilan
 */
async function deleteSetting(id, tenantId) {
  try {
    const deleted = await Setting.destroy({
      where: { id, tenantId }
    });

    return deleted > 0;
  } catch (error) {
    console.error('Error in deleteSetting:', error);
    throw error;
  }
}

module.exports = {
  // Fungsi untuk integrasi
  getIntegrations,
  getIntegrationById,
  createIntegration,
  updateIntegration,
  toggleIntegration,
  deleteIntegration,
  logSync,
  
  // Fungsi untuk pengaturan
  getSettings,
  getSettingById,
  getSettingByKey,
  updateSetting,
  deleteSetting
};
