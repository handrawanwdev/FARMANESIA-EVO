import { Model, ModelStatic } from 'sequelize';
import db from '../../../models';
import logger from '../../monitoring';

// Types
interface FinanceSetting extends Model {
  id: string;
  key: string;
  value: string;
  tenantId: string;
  createdAt: Date;
  updatedAt: Date;
}

// Model instance
const FinanceSetting = db.FinanceSetting as unknown as ModelStatic<FinanceSetting>;

interface FinanceSettingsResult {
  settings: Record<string, any>;
  isMock: boolean;
}

/**
 * Mendapatkan pengaturan keuangan
 */
export const getFinanceSettings = async (tenantId: string): Promise<FinanceSettingsResult> => {
  try {
    const settings = await FinanceSetting.findAll({
      where: { tenantId }
    });

    const settingsMap = settings.reduce((acc, setting) => {
      try {
        acc[setting.key] = JSON.parse(setting.value);
      } catch (e) {
        acc[setting.key] = setting.value;
      }
      return acc;
    }, {} as Record<string, any>);

    return {
      settings: settingsMap,
      isMock: false
    };
  } catch (error) {
    logger.error('Error in getFinanceSettings:', error);
    return {
      settings: {},
      isMock: true
    };
  }
};

/**
 * Menyimpan pengaturan keuangan
 */
export const saveFinanceSettings = async (
  tenantId: string,
  settings: Record<string, any>,
  userId: string
): Promise<{ success: boolean; error?: string }> => {
  const transaction = await db.sequelize.transaction();
  
  try {
    const settingEntries = Object.entries(settings);
    
    await Promise.all(settingEntries.map(async ([key, value]) => {
      const stringValue = typeof value === 'string' ? value : JSON.stringify(value);
      
      await FinanceSetting.upsert({
        key,
        value: stringValue,
        tenantId,
        updatedBy: userId
      }, { transaction });
    }));
    
    await transaction.commit();
    return { success: true };
  } catch (error) {
    await transaction.rollback();
    logger.error('Error in saveFinanceSettings:', error);
    return { 
      success: false, 
      error: 'Gagal menyimpan pengaturan keuangan' 
    };
  }
};

export default {
  getFinanceSettings,
  saveFinanceSettings
};
