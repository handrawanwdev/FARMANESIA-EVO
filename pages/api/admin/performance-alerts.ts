import { NextApiRequest, NextApiResponse } from 'next';
import fs from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { getSession } from 'next-auth/react';
import notificationService from '../../../services/api/notificationService';

// Type definitions for performance alerts
interface PerformanceViolation {
  endpoint: string;
  method: string;
  conditions: string[];
  stats: {
    totalRequests: number;
    errors: number;
    errorRate: string;
    avgResponseTime: string;
    requestsPerHour: string | number;
  };
}

interface PerformanceAlert {
  id: string;
  timestamp: string;
  notification: {
    type: string;
    title: string;
    message: string;
    important: boolean;
    data?: any;
  };
  violations: PerformanceViolation[];
  status: 'new' | 'acknowledged' | 'resolved';
  acknowledgedBy?: string;
  acknowledgedAt?: string;
  resolvedBy?: string;
  resolvedAt?: string;
}

// Path for storing alert data
const DATA_DIR = path.join(process.cwd(), 'data');
const ALERTS_FILE = path.join(DATA_DIR, 'performance-alerts.json');

// Initialize data directory if it doesn't exist
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Helper to read alerts data
const readAlertsData = (): PerformanceAlert[] => {
  if (!fs.existsSync(ALERTS_FILE)) {
    return [];
  }
  
  try {
    const data = fs.readFileSync(ALERTS_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading alerts data:', error);
    return [];
  }
};

// Helper to write alerts data
const writeAlertsData = (data: PerformanceAlert[]): void => {
  try {
    fs.writeFileSync(ALERTS_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (error) {
    console.error('Error writing alerts data:', error);
  }
};

// Helper to get admin user IDs
const getAdminUserIds = async (): Promise<string[]> => {
  try {
    // In a real implementation, this would query the database for all admin users
    // For this demo, we'll return a placeholder admin ID
    return ['admin1', 'admin2']; // Replace with actual admin user IDs in production
  } catch (error) {
    console.error('Error getting admin user IDs:', error);
    return [];
  }
};

// API route handler
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // Verify authentication and admin role
  const session = await getSession({ req });
  if (!session || !session.user || session.user.role !== 'ADMIN') {
    return res.status(401).json({ success: false, message: 'Unauthorized' });
  }
  
  // Generate request ID for tracking
  const requestId = uuidv4();
  console.log(`[${requestId}] Performance alerts API request: ${req.method}`);
  
  try {
    switch (req.method) {
      case 'GET':
        // Get all alerts or filter by status
        const { status } = req.query;
        const alerts = readAlertsData();
        
        const filteredAlerts = status 
          ? alerts.filter(alert => alert.status === status)
          : alerts;
        
        // Sort by newest first
        filteredAlerts.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
        
        return res.status(200).json({
          success: true,
          data: filteredAlerts,
          requestId
        });
        
      case 'POST':
        // Store new alert
        const { notification, violations } = req.body;
        
        if (!notification || !violations || !Array.isArray(violations)) {
          return res.status(400).json({
            success: false,
            message: 'Invalid request body. Notification and violations array required.',
            requestId
          });
        }
        
        // Create new alert
        const newAlert: PerformanceAlert = {
          id: uuidv4(),
          timestamp: new Date().toISOString(),
          notification,
          violations,
          status: 'new'
        };
        
        // Save to storage
        const existingAlerts = readAlertsData();
        existingAlerts.push(newAlert);
        writeAlertsData(existingAlerts);
        
        // Notify all admins
        const adminIds = await getAdminUserIds();
        for (const adminId of adminIds) {
          try {
            await notificationService.sendNotification(adminId, notification);
          } catch (error) {
            console.error(`Error sending notification to admin ${adminId}:`, error);
          }
        }
        
        return res.status(201).json({
          success: true,
          data: newAlert,
          requestId
        });
        
      case 'PATCH':
        // Update alert status (acknowledge or resolve)
        const { alertId, action } = req.body;
        
        if (!alertId || !action || !['acknowledge', 'resolve'].includes(action)) {
          return res.status(400).json({
            success: false,
            message: 'Invalid request body. alertId and action (acknowledge or resolve) required.',
            requestId
          });
        }
        
        const allAlerts = readAlertsData();
        const alertIndex = allAlerts.findIndex(a => a.id === alertId);
        
        if (alertIndex === -1) {
          return res.status(404).json({
            success: false,
            message: 'Alert not found',
            requestId
          });
        }
        
        // Update the alert status
        if (action === 'acknowledge') {
          allAlerts[alertIndex].status = 'acknowledged';
          allAlerts[alertIndex].acknowledgedBy = session.user?.email || 'Unknown';
          allAlerts[alertIndex].acknowledgedAt = new Date().toISOString();
        } else {
          allAlerts[alertIndex].status = 'resolved';
          allAlerts[alertIndex].resolvedBy = session.user?.email || 'Unknown';
          allAlerts[alertIndex].resolvedAt = new Date().toISOString();
        }
        
        writeAlertsData(allAlerts);
        
        return res.status(200).json({
          success: true,
          data: allAlerts[alertIndex],
          requestId
        });
        
      default:
        return res.status(405).json({
          success: false,
          message: 'Method not allowed',
          requestId
        });
    }
  } catch (error) {
    console.error(`[${requestId}] Error in performance-alerts API:`, error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error',
      requestId
    });
  }
}
