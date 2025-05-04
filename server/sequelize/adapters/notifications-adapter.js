/**
 * Adapter untuk Notifications menggunakan Sequelize ORM
 * Menyediakan fungsi-fungsi untuk operasi CRUD pada notifikasi, kategori, dan preferensi
 */

const { sequelize, Sequelize } = require('../config/database');
const { Op } = Sequelize;
const Notification = require('../models/notification');
const NotificationCategory = require('../models/notification-category');
const NotificationPreference = require('../models/notification-preference');

// Set up associations
Notification.belongsTo(NotificationCategory, { foreignKey: 'categoryId', as: 'category' });
NotificationCategory.hasMany(Notification, { foreignKey: 'categoryId', as: 'notifications' });

/**
 * Mendapatkan daftar notifikasi dengan paginasi dan filter
 * @param {string} userId - ID pengguna
 * @param {string} tenantId - ID tenant
 * @param {Object} filter - Filter (isRead, type, categoryId)
 * @param {number} page - Nomor halaman
 * @param {number} pageSize - Jumlah item per halaman
 * @returns {Promise<Object>} - Objek yang berisi data notifikasi dan informasi paginasi
 */
async function getNotifications(userId, tenantId, filter = {}, page = 1, pageSize = 20) {
  try {
    const where = { userId, tenantId };
    
    // Tambahkan filter
    if (filter.isRead !== undefined) where.isRead = filter.isRead === true || filter.isRead === 'true';
    if (filter.type) where.type = filter.type;
    if (filter.categoryId) where.categoryId = filter.categoryId;
    
    // Filter berdasarkan tanggal kadaluarsa
    where.expiresAt = {
      [Op.or]: [
        { [Op.gt]: new Date() }, // Belum kadaluarsa
        { [Op.eq]: null }        // Tidak memiliki tanggal kadaluarsa
      ]
    };

    // Hitung total untuk paginasi
    const total = await Notification.count({ where });

    // Dapatkan notifikasi dengan paginasi
    const notifications = await Notification.findAll({
      where,
      order: [
        ['createdAt', 'DESC']
      ],
      include: [
        {
          model: NotificationCategory,
          as: 'category',
          attributes: ['id', 'name', 'icon', 'color']
        }
      ],
      offset: (page - 1) * pageSize,
      limit: pageSize
    });

    return {
      data: notifications.map(notification => notification.get({ plain: true })),
      pagination: {
        total,
        page,
        pageSize,
        totalPages: Math.ceil(total / pageSize),
        hasMore: page < Math.ceil(total / pageSize)
      },
      unreadCount: await Notification.count({
        where: {
          userId,
          tenantId,
          isRead: false,
          expiresAt: {
            [Op.or]: [
              { [Op.gt]: new Date() },
              { [Op.eq]: null }
            ]
          }
        }
      })
    };
  } catch (error) {
    console.error('Error in getNotifications:', error);
    throw error;
  }
}

/**
 * Mendapatkan notifikasi berdasarkan ID
 * @param {string} id - ID notifikasi
 * @param {string} userId - ID pengguna
 * @param {string} tenantId - ID tenant
 * @returns {Promise<Object>} - Data notifikasi
 */
async function getNotificationById(id, userId, tenantId) {
  try {
    const notification = await Notification.findOne({
      where: { id, userId, tenantId },
      include: [
        {
          model: NotificationCategory,
          as: 'category',
          attributes: ['id', 'name', 'icon', 'color']
        }
      ]
    });

    if (!notification) return null;
    return notification.get({ plain: true });
  } catch (error) {
    console.error('Error in getNotificationById:', error);
    throw error;
  }
}

/**
 * Membuat notifikasi baru
 * @param {Object} data - Data notifikasi (userId, title, message, type, link, sourceType, sourceId, categoryId, metadata, tenantId)
 * @returns {Promise<Object>} - Data notifikasi yang baru dibuat
 */
async function createNotification(data) {
  try {
    // Validasi preferensi pengguna sebelum membuat notifikasi
    const userPrefers = await shouldSendNotification(data.userId, data.categoryId, 'inApp', data.tenantId);
    
    if (!userPrefers) {
      console.log(`User ${data.userId} has opted out of in-app notifications for category ${data.categoryId || 'all'}.`);
      return { skipped: true, reason: 'user-preference' };
    }
    
    const notification = await Notification.create({
      userId: data.userId,
      title: data.title,
      message: data.message,
      type: data.type || 'info',
      link: data.link,
      sourceType: data.sourceType,
      sourceId: data.sourceId,
      categoryId: data.categoryId,
      metadata: data.metadata || {},
      expiresAt: data.expiresAt,
      tenantId: data.tenantId,
      isRead: false
    });

    return notification.get({ plain: true });
  } catch (error) {
    console.error('Error in createNotification:', error);
    throw error;
  }
}

/**
 * Membuat notifikasi untuk beberapa pengguna sekaligus
 * @param {Array<string>} userIds - Array ID pengguna
 * @param {Object} data - Data notifikasi (title, message, type, link, sourceType, sourceId, categoryId, metadata, tenantId)
 * @returns {Promise<Object>} - Ringkasan hasil pembuatan notifikasi
 */
async function createNotificationBulk(userIds, data) {
  try {
    const results = {
      total: userIds.length,
      success: 0,
      skipped: 0
    };
    
    // Loop melalui setiap pengguna dan buat notifikasi
    for (const userId of userIds) {
      try {
        // Cek preferensi pengguna
        const userPrefers = await shouldSendNotification(userId, data.categoryId, 'inApp', data.tenantId);
        
        if (!userPrefers) {
          results.skipped++;
          continue;
        }
        
        await Notification.create({
          userId,
          title: data.title,
          message: data.message,
          type: data.type || 'info',
          link: data.link,
          sourceType: data.sourceType,
          sourceId: data.sourceId,
          categoryId: data.categoryId,
          metadata: data.metadata || {},
          expiresAt: data.expiresAt,
          tenantId: data.tenantId,
          isRead: false
        });
        
        results.success++;
      } catch (error) {
        console.error(`Error creating notification for user ${userId}:`, error);
        // Lanjutkan ke pengguna berikutnya meskipun ada error
      }
    }
    
    return results;
  } catch (error) {
    console.error('Error in createNotificationBulk:', error);
    throw error;
  }
}

/**
 * Menandai notifikasi sebagai sudah dibaca
 * @param {string} id - ID notifikasi
 * @param {string} userId - ID pengguna
 * @param {string} tenantId - ID tenant
 * @returns {Promise<boolean>} - Status keberhasilan
 */
async function markAsRead(id, userId, tenantId) {
  try {
    const [updated] = await Notification.update(
      { isRead: true },
      { where: { id, userId, tenantId } }
    );
    
    return updated > 0;
  } catch (error) {
    console.error('Error in markAsRead:', error);
    throw error;
  }
}

/**
 * Menandai semua notifikasi pengguna sebagai sudah dibaca
 * @param {string} userId - ID pengguna
 * @param {string} tenantId - ID tenant
 * @param {string} categoryId - ID kategori (opsional)
 * @returns {Promise<number>} - Jumlah notifikasi yang diperbarui
 */
async function markAllAsRead(userId, tenantId, categoryId = null) {
  try {
    const where = { userId, tenantId, isRead: false };
    if (categoryId) where.categoryId = categoryId;
    
    const [updated] = await Notification.update(
      { isRead: true },
      { where }
    );
    
    return updated;
  } catch (error) {
    console.error('Error in markAllAsRead:', error);
    throw error;
  }
}

/**
 * Menghapus notifikasi
 * @param {string} id - ID notifikasi
 * @param {string} userId - ID pengguna
 * @param {string} tenantId - ID tenant
 * @returns {Promise<boolean>} - Status keberhasilan
 */
async function deleteNotification(id, userId, tenantId) {
  try {
    const deleted = await Notification.destroy({
      where: { id, userId, tenantId }
    });
    
    return deleted > 0;
  } catch (error) {
    console.error('Error in deleteNotification:', error);
    throw error;
  }
}

/**
 * Menghapus semua notifikasi yang sudah dibaca
 * @param {string} userId - ID pengguna
 * @param {string} tenantId - ID tenant
 * @returns {Promise<number>} - Jumlah notifikasi yang dihapus
 */
async function deleteReadNotifications(userId, tenantId) {
  try {
    const deleted = await Notification.destroy({
      where: { userId, tenantId, isRead: true }
    });
    
    return deleted;
  } catch (error) {
    console.error('Error in deleteReadNotifications:', error);
    throw error;
  }
}

/**
 * Mendapatkan daftar kategori notifikasi
 * @param {string} tenantId - ID tenant
 * @param {boolean} activeOnly - Hanya ambil kategori aktif
 * @returns {Promise<Array>} - Daftar kategori notifikasi
 */
async function getNotificationCategories(tenantId, activeOnly = true) {
  try {
    const where = { tenantId };
    if (activeOnly) where.isActive = true;
    
    const categories = await NotificationCategory.findAll({
      where,
      order: [
        ['priority', 'DESC'],
        ['name', 'ASC']
      ]
    });
    
    return categories.map(category => category.get({ plain: true }));
  } catch (error) {
    console.error('Error in getNotificationCategories:', error);
    throw error;
  }
}

/**
 * Mendapatkan kategori notifikasi berdasarkan ID
 * @param {string} id - ID kategori
 * @param {string} tenantId - ID tenant
 * @returns {Promise<Object>} - Data kategori
 */
async function getNotificationCategoryById(id, tenantId) {
  try {
    const category = await NotificationCategory.findOne({
      where: { id, tenantId }
    });
    
    if (!category) return null;
    return category.get({ plain: true });
  } catch (error) {
    console.error('Error in getNotificationCategoryById:', error);
    throw error;
  }
}

/**
 * Membuat kategori notifikasi baru
 * @param {Object} data - Data kategori (name, description, icon, color, priority, tenantId)
 * @returns {Promise<Object>} - Data kategori yang baru dibuat
 */
async function createNotificationCategory(data) {
  try {
    // Periksa apakah kategori dengan nama yang sama sudah ada
    const existingCategory = await NotificationCategory.findOne({
      where: {
        name: data.name,
        tenantId: data.tenantId
      }
    });
    
    if (existingCategory) {
      throw new Error('Category with this name already exists');
    }
    
    const category = await NotificationCategory.create({
      name: data.name,
      description: data.description,
      icon: data.icon,
      color: data.color || '#ef4444', // Default merah untuk warna merah-oranye
      isActive: data.isActive !== undefined ? data.isActive : true,
      priority: data.priority || 0,
      tenantId: data.tenantId
    });
    
    return category.get({ plain: true });
  } catch (error) {
    console.error('Error in createNotificationCategory:', error);
    throw error;
  }
}

/**
 * Memperbarui kategori notifikasi
 * @param {string} id - ID kategori
 * @param {Object} data - Data yang akan diperbarui
 * @param {string} tenantId - ID tenant
 * @returns {Promise<Object>} - Data kategori yang diperbarui
 */
async function updateNotificationCategory(id, data, tenantId) {
  try {
    // Periksa apakah kategori dengan nama yang sama sudah ada (kecuali kategori yang sedang diperbarui)
    if (data.name) {
      const existingCategory = await NotificationCategory.findOne({
        where: {
          name: data.name,
          tenantId: data.tenantId,
          id: { [Op.ne]: id }
        }
      });
      
      if (existingCategory) {
        throw new Error('Category with this name already exists');
      }
    }
    
    const [updated] = await NotificationCategory.update(data, {
      where: { id, tenantId }
    });
    
    if (updated === 0) return null;
    
    const category = await NotificationCategory.findOne({
      where: { id, tenantId }
    });
    
    return category.get({ plain: true });
  } catch (error) {
    console.error('Error in updateNotificationCategory:', error);
    throw error;
  }
}

/**
 * Menghapus kategori notifikasi
 * @param {string} id - ID kategori
 * @param {string} tenantId - ID tenant
 * @returns {Promise<boolean>} - Status keberhasilan
 */
async function deleteNotificationCategory(id, tenantId) {
  try {
    // Periksa apakah ada notifikasi yang menggunakan kategori ini
    const notificationCount = await Notification.count({
      where: { categoryId: id }
    });
    
    if (notificationCount > 0) {
      // Update notifikasi agar tidak lagi menggunakan kategori ini
      await Notification.update(
        { categoryId: null },
        { where: { categoryId: id } }
      );
    }
    
    // Hapus preferensi yang terkait dengan kategori ini
    await NotificationPreference.destroy({
      where: { categoryId: id }
    });
    
    // Hapus kategori
    const deleted = await NotificationCategory.destroy({
      where: { id, tenantId }
    });
    
    return deleted > 0;
  } catch (error) {
    console.error('Error in deleteNotificationCategory:', error);
    throw error;
  }
}

/**
 * Mendapatkan preferensi notifikasi pengguna
 * @param {string} userId - ID pengguna
 * @param {string} tenantId - ID tenant
 * @returns {Promise<Object>} - Preferensi notifikasi
 */
async function getNotificationPreferences(userId, tenantId) {
  try {
    // Dapatkan preferensi global
    const globalPreference = await NotificationPreference.findOne({
      where: {
        userId,
        categoryId: null,
        tenantId
      }
    });
    
    // Dapatkan preferensi per kategori
    const categoryPreferences = await NotificationPreference.findAll({
      where: {
        userId,
        categoryId: { [Op.ne]: null },
        tenantId
      },
      include: [
        {
          model: NotificationCategory,
          as: 'category',
          attributes: ['id', 'name', 'icon', 'color']
        }
      ]
    });
    
    // Dapatkan semua kategori untuk melengkapi data
    const allCategories = await NotificationCategory.findAll({
      where: {
        tenantId,
        isActive: true
      }
    });
    
    // Buat map dari preferensi kategori
    const prefMap = {};
    categoryPreferences.forEach(pref => {
      prefMap[pref.categoryId] = pref;
    });
    
    // Buat preferensi default jika tidak ada preferensi global
    const defaultGlobal = {
      email: true,
      push: true,
      inApp: true,
      sms: false
    };
    
    // Gabungkan data
    return {
      global: globalPreference ? globalPreference.get({ plain: true }) : {
        ...defaultGlobal,
        userId,
        tenantId,
        categoryId: null
      },
      categories: allCategories.map(category => {
        const catData = category.get({ plain: true });
        const pref = prefMap[category.id];
        
        if (pref) {
          return {
            ...pref.get({ plain: true }),
            category: catData
          };
        } else {
          // Gunakan global jika tidak ada preferensi spesifik
          return {
            userId,
            tenantId,
            categoryId: category.id,
            email: globalPreference ? globalPreference.email : defaultGlobal.email,
            push: globalPreference ? globalPreference.push : defaultGlobal.push,
            inApp: globalPreference ? globalPreference.inApp : defaultGlobal.inApp,
            sms: globalPreference ? globalPreference.sms : defaultGlobal.sms,
            category: catData
          };
        }
      })
    };
  } catch (error) {
    console.error('Error in getNotificationPreferences:', error);
    throw error;
  }
}

/**
 * Memperbarui preferensi notifikasi pengguna
 * @param {string} userId - ID pengguna
 * @param {string} tenantId - ID tenant
 * @param {Object} preferences - Preferensi notifikasi
 * @returns {Promise<Object>} - Preferensi yang diperbarui
 */
async function updateNotificationPreferences(userId, tenantId, preferences) {
  try {
    const results = {
      global: null,
      categories: []
    };
    
    // Perbarui preferensi global
    if (preferences.global) {
      const [globalPref, created] = await NotificationPreference.findOrCreate({
        where: {
          userId,
          categoryId: null,
          tenantId
        },
        defaults: {
          ...preferences.global,
          userId,
          tenantId,
          categoryId: null
        }
      });
      
      if (!created) {
        await globalPref.update(preferences.global);
      }
      
      results.global = globalPref.get({ plain: true });
    }
    
    // Perbarui preferensi per kategori
    if (preferences.categories && Array.isArray(preferences.categories)) {
      for (const catPref of preferences.categories) {
        if (!catPref.categoryId) continue;
        
        // Periksa apakah kategori ada
        const category = await NotificationCategory.findOne({
          where: {
            id: catPref.categoryId,
            tenantId
          }
        });
        
        if (!category) continue;
        
        const [pref, created] = await NotificationPreference.findOrCreate({
          where: {
            userId,
            categoryId: catPref.categoryId,
            tenantId
          },
          defaults: {
            email: catPref.email,
            push: catPref.push,
            inApp: catPref.inApp,
            sms: catPref.sms,
            userId,
            tenantId,
            categoryId: catPref.categoryId
          }
        });
        
        if (!created) {
          await pref.update({
            email: catPref.email,
            push: catPref.push,
            inApp: catPref.inApp,
            sms: catPref.sms
          });
        }
        
        results.categories.push({
          ...pref.get({ plain: true }),
          category: category.get({ plain: true })
        });
      }
    }
    
    return results;
  } catch (error) {
    console.error('Error in updateNotificationPreferences:', error);
    throw error;
  }
}

/**
 * Memeriksa apakah notifikasi harus dikirim ke pengguna berdasarkan preferensi
 * @param {string} userId - ID pengguna
 * @param {string} categoryId - ID kategori
 * @param {string} channel - Channel notifikasi (email, push, inApp, sms)
 * @param {string} tenantId - ID tenant
 * @returns {Promise<boolean>} - Apakah notifikasi harus dikirim
 */
async function shouldSendNotification(userId, categoryId, channel, tenantId) {
  try {
    // Periksa preferensi khusus kategori
    if (categoryId) {
      const categoryPref = await NotificationPreference.findOne({
        where: {
          userId,
          categoryId,
          tenantId
        }
      });
      
      if (categoryPref && categoryPref[channel] !== undefined) {
        return categoryPref[channel];
      }
    }
    
    // Periksa preferensi global
    const globalPref = await NotificationPreference.findOne({
      where: {
        userId,
        categoryId: null,
        tenantId
      }
    });
    
    if (globalPref && globalPref[channel] !== undefined) {
      return globalPref[channel];
    }
    
    // Default: true untuk inApp dan push, true untuk email, false untuk SMS
    if (channel === 'sms') return false;
    return true;
  } catch (error) {
    console.error('Error in shouldSendNotification:', error);
    // Default ke true jika terjadi error
    return true;
  }
}

/**
 * Mendapatkan jumlah notifikasi yang belum dibaca
 * @param {string} userId - ID pengguna
 * @param {string} tenantId - ID tenant
 * @returns {Promise<number>} - Jumlah notifikasi yang belum dibaca
 */
async function getUnreadCount(userId, tenantId) {
  try {
    const count = await Notification.count({
      where: {
        userId,
        tenantId,
        isRead: false,
        expiresAt: {
          [Op.or]: [
            { [Op.gt]: new Date() }, // Belum kadaluarsa
            { [Op.eq]: null }        // Tidak memiliki tanggal kadaluarsa
          ]
        }
      }
    });
    
    return count;
  } catch (error) {
    console.error('Error in getUnreadCount:', error);
    throw error;
  }
}

/**
 * Membuat kategori notifikasi default jika belum ada
 * @param {string} tenantId - ID tenant
 * @returns {Promise<Array>} - Daftar kategori yang dibuat
 */
async function createDefaultCategories(tenantId) {
  try {
    const defaultCategories = [
      {
        name: 'System',
        description: 'System notifications and updates',
        icon: 'bell',
        color: '#ef4444', // Merah
        priority: 100,
        isActive: true
      },
      {
        name: 'Transactions',
        description: 'Transaction notifications and receipts',
        icon: 'shopping-cart',
        color: '#f97316', // Oranye
        priority: 90,
        isActive: true
      },
      {
        name: 'Inventory',
        description: 'Inventory alerts and stock updates',
        icon: 'package',
        color: '#f59e0b', // Amber
        priority: 80,
        isActive: true
      },
      {
        name: 'Finance',
        description: 'Financial alerts and reports',
        icon: 'dollar-sign',
        color: '#ea580c', // Oranye tua
        priority: 70,
        isActive: true
      },
      {
        name: 'Appointments',
        description: 'Appointment reminders and updates',
        icon: 'calendar',
        color: '#dc2626', // Merah tua
        priority: 60,
        isActive: true
      }
    ];
    
    const createdCategories = [];
    
    for (const cat of defaultCategories) {
      const [category, created] = await NotificationCategory.findOrCreate({
        where: {
          name: cat.name,
          tenantId
        },
        defaults: {
          ...cat,
          tenantId
        }
      });
      
      if (created) {
        createdCategories.push(category.get({ plain: true }));
      }
    }
    
    return createdCategories;
  } catch (error) {
    console.error('Error in createDefaultCategories:', error);
    throw error;
  }
}

module.exports = {
  // Notifikasi
  getNotifications,
  getNotificationById,
  createNotification,
  createNotificationBulk,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  deleteReadNotifications,
  getUnreadCount,
  
  // Kategori
  getNotificationCategories,
  getNotificationCategoryById,
  createNotificationCategory,
  updateNotificationCategory,
  deleteNotificationCategory,
  createDefaultCategories,
  
  // Preferensi
  getNotificationPreferences,
  updateNotificationPreferences,
  shouldSendNotification
};
