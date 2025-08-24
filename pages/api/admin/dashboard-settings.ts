import { NextApiRequest, NextApiResponse } from 'next';
import fs from 'fs';
import path from 'path';
import { getSession } from 'next-auth/react';

// Type definitions for dashboard settings
interface AlertConfig {
  enabled: boolean;
  responseTimeThreshold: number;
  errorRateAlertThreshold: number;
  requestVolumeThreshold: number;
  alertRecipients: string[];
}

interface DashboardSettings {
  id: string; // Usually the user ID
  refreshInterval: number;
  errorRateThreshold: number;
  defaultSortColumn: string;
  defaultSortDirection: 'asc' | 'desc';
  alertConfig: AlertConfig;
  lastModified: string;
}

// Path for storing dashboard settings
const DATA_DIR = path.join(process.cwd(), 'data');
const SETTINGS_FILE = path.join(DATA_DIR, 'migration-dashboard-settings.json');

// Initialize data directory if it doesn't exist
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Helper to read settings data
const readSettingsData = (): Record<string, DashboardSettings> => {
  if (!fs.existsSync(SETTINGS_FILE)) {
    return {};
  }
  
  try {
    const data = fs.readFileSync(SETTINGS_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading dashboard settings data:', error);
    return {};
  }
};

// Helper to write settings data
const writeSettingsData = (data: Record<string, DashboardSettings>): void => {
  try {
    fs.writeFileSync(SETTINGS_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (error) {
    console.error('Error writing dashboard settings data:', error);
  }
};

// Default settings if none exist
const getDefaultSettings = (userId: string): DashboardSettings => {
  return {
    id: userId,
    refreshInterval: 60,
    errorRateThreshold: 5,
    defaultSortColumn: 'errorRate',
    defaultSortDirection: 'desc',
    alertConfig: {
      enabled: false,
      responseTimeThreshold: 500,
      errorRateAlertThreshold: 10,
      requestVolumeThreshold: 1000,
      alertRecipients: []
    },
    lastModified: new Date().toISOString()
  };
};

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // Verify authentication and admin role
  const session = await getSession({ req });
  if (!session || !session.user || session.user.role !== 'ADMIN') {
    return res.status(401).json({ success: false, message: 'Unauthorized' });
  }
  
  const userId = session.user.id || session.user.email;
  
  if (!userId) {
    return res.status(400).json({ success: false, message: 'User ID not available' });
  }
  
  try {
    switch (req.method) {
      case 'GET':
        // Get user settings or return defaults
        const allSettings = readSettingsData();
        const userSettings = allSettings[userId] || getDefaultSettings(userId);
        
        return res.status(200).json({
          success: true,
          data: userSettings
        });
        
      case 'POST':
        // Save new settings
        const { settings } = req.body;
        
        if (!settings) {
          return res.status(400).json({
            success: false,
            message: 'Invalid request body. Settings required.'
          });
        }
        
        // Update settings with current timestamp
        const updatedSettings: DashboardSettings = {
          ...settings,
          id: userId,
          lastModified: new Date().toISOString()
        };
        
        // Save to storage
        const allStoredSettings = readSettingsData();
        allStoredSettings[userId] = updatedSettings;
        writeSettingsData(allStoredSettings);
        
        return res.status(200).json({
          success: true,
          data: updatedSettings
        });
        
      default:
        return res.status(405).json({
          success: false,
          message: 'Method not allowed'
        });
    }
  } catch (error) {
    console.error('Error in dashboard-settings API:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
}
