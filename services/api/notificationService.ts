import axios from 'axios';

// Base API URL - would come from environment variables in production
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'https://api.farmanesia-evo.com/v1';

// Axios instance with common configurations
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add request interceptor to attach auth token
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Types for notifications
export interface Notification {
  id: string;
  type: 'follow_up' | 'appointment' | 'medication' | 'task' | 'system' | 'message';
  title: string;
  message: string;
  read: boolean;
  important: boolean;
  createdAt: string;
  expireAt?: string;
  data?: {
    patientId?: string;
    patientName?: string;
    mrNumber?: string;
    appointmentId?: string;
    appointmentDate?: string;
    appointmentTime?: string;
    referenceId?: string;
    referenceType?: string;
    actionUrl?: string;
    [key: string]: any;
  };
}

// Types for notification preferences
export interface NotificationPreferences {
  email: boolean;
  push: boolean;
  sms: boolean;
  whatsapp: boolean;
  followUpReminder: boolean;
  appointmentReminder: boolean;
  medicationReminder: boolean;
  systemUpdates: boolean;
}

// Notification service
const notificationService = {
  // Get all notifications
  getNotifications: async (unreadOnly = false, limit = 20, skip = 0) => {
    try {
      const response = await apiClient.get('/notifications', {
        params: { unreadOnly, limit, skip }
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching notifications:', error);
      throw error;
    }
  },
  
  // Get notification count
  getNotificationCount: async (unreadOnly = true) => {
    try {
      const response = await apiClient.get('/notifications/count', {
        params: { unreadOnly }
      });
      return response.data.count;
    } catch (error) {
      console.error('Error fetching notification count:', error);
      throw error;
    }
  },
  
  // Mark notification as read
  markAsRead: async (notificationId: string) => {
    try {
      const response = await apiClient.put(`/notifications/${notificationId}/read`);
      return response.data;
    } catch (error) {
      console.error('Error marking notification as read:', error);
      throw error;
    }
  },
  
  // Mark all notifications as read
  markAllAsRead: async () => {
    try {
      const response = await apiClient.put('/notifications/read-all');
      return response.data;
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
      throw error;
    }
  },
  
  // Delete notification
  deleteNotification: async (notificationId: string) => {
    try {
      const response = await apiClient.delete(`/notifications/${notificationId}`);
      return response.data;
    } catch (error) {
      console.error('Error deleting notification:', error);
      throw error;
    }
  },
  
  // Get follow-up reminders for today
  getTodayFollowUps: async () => {
    try {
      const response = await apiClient.get('/notifications/follow-ups/today');
      return response.data;
    } catch (error) {
      console.error('Error fetching today follow-ups:', error);
      throw error;
    }
  },
  
  // Get upcoming follow-ups for the next X days
  getUpcomingFollowUps: async (days = 7) => {
    try {
      const response = await apiClient.get('/notifications/follow-ups/upcoming', {
        params: { days }
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching upcoming follow-ups:', error);
      throw error;
    }
  },
  
  // Send notification to a specific user
  sendNotification: async (userId: string, notification: Omit<Notification, 'id' | 'createdAt' | 'read'>) => {
    try {
      const response = await apiClient.post(`/notifications/send/${userId}`, notification);
      return response.data;
    } catch (error) {
      console.error('Error sending notification:', error);
      throw error;
    }
  },
  
  // Get user notification preferences
  getNotificationPreferences: async () => {
    try {
      const response = await apiClient.get('/notifications/preferences');
      return response.data;
    } catch (error) {
      console.error('Error fetching notification preferences:', error);
      throw error;
    }
  },
  
  // Update user notification preferences
  updateNotificationPreferences: async (preferences: Partial<NotificationPreferences>) => {
    try {
      const response = await apiClient.put('/notifications/preferences', preferences);
      return response.data;
    } catch (error) {
      console.error('Error updating notification preferences:', error);
      throw error;
    }
  },
  
  // Register device for push notifications
  registerDevice: async (deviceToken: string, deviceType: 'ios' | 'android' | 'web') => {
    try {
      const response = await apiClient.post('/notifications/devices', {
        deviceToken,
        deviceType
      });
      return response.data;
    } catch (error) {
      console.error('Error registering device:', error);
      throw error;
    }
  },
  
  // Unregister device from push notifications
  unregisterDevice: async (deviceToken: string) => {
    try {
      const response = await apiClient.delete('/notifications/devices', {
        data: { deviceToken }
      });
      return response.data;
    } catch (error) {
      console.error('Error unregistering device:', error);
      throw error;
    }
  }
};

export default notificationService;
