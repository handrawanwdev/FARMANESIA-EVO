import React, { useState, useEffect, useRef } from 'react';
import { 
  FaCheckCircle, FaExclamationTriangle, FaInfoCircle, 
  FaTimesCircle, FaTimes, FaClock
} from 'react-icons/fa';
import { Transition } from '@headlessui/react';
import { createPortal } from 'react-dom';

// Notification type definition
export type NotificationType = 'success' | 'error' | 'warning' | 'info';

// Notification interface
export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  duration?: number; // Duration in milliseconds, undefined for persistent
  action?: {
    label: string;
    onClick: () => void;
  };
  createdAt: Date;
}

// Context to manage notifications
interface NotificationContextType {
  notifications: Notification[];
  addNotification: (notification: Omit<Notification, 'id' | 'createdAt'>) => string;
  removeNotification: (id: string) => void;
  clearNotifications: () => void;
}

const defaultDurations = {
  success: 5000,
  info: 8000,
  warning: 10000,
  error: 0, // 0 means persistent until manually closed
};

// Create context with default values
export const NotificationContext = React.createContext<NotificationContextType>({
  notifications: [],
  addNotification: () => '',
  removeNotification: () => {},
  clearNotifications: () => {},
});

// Icons for different notification types
const notificationIcons = {
  success: <FaCheckCircle className="h-6 w-6 text-green-500" />,
  error: <FaTimesCircle className="h-6 w-6 text-red-500" />,
  warning: <FaExclamationTriangle className="h-6 w-6 text-amber-500" />,
  info: <FaInfoCircle className="h-6 w-6 text-blue-500" />,
};

// Background colors for different notification types
const notificationColors = {
  success: 'bg-green-50 border-green-200',
  error: 'bg-red-50 border-red-200',
  warning: 'bg-amber-50 border-amber-200',
  info: 'bg-blue-50 border-blue-200',
};

// Title colors for different notification types
const titleColors = {
  success: 'text-green-800',
  error: 'text-red-800',
  warning: 'text-amber-800',
  info: 'text-blue-800',
};

// Message colors for different notification types
const messageColors = {
  success: 'text-green-700',
  error: 'text-red-700',
  warning: 'text-amber-700',
  info: 'text-blue-700',
};

// Provider component
export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [portalContainer, setPortalContainer] = useState<HTMLElement | null>(null);

  useEffect(() => {
    // Create portal container when component mounts
    const container = document.createElement('div');
    container.id = 'notification-portal';
    document.body.appendChild(container);
    setPortalContainer(container);

    // Clean up on unmount
    return () => {
      document.body.removeChild(container);
    };
  }, []);

  const addNotification = (notification: Omit<Notification, 'id' | 'createdAt'>) => {
    const id = `notification-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const newNotification = {
      ...notification,
      id,
      createdAt: new Date(),
      duration: notification.duration ?? defaultDurations[notification.type],
    };

    setNotifications((prevNotifications) => [...prevNotifications, newNotification]);
    return id;
  };

  const removeNotification = (id: string) => {
    setNotifications((prevNotifications) => 
      prevNotifications.filter((notification) => notification.id !== id)
    );
  };

  const clearNotifications = () => {
    setNotifications([]);
  };

  // Sort notifications by creation time (newest first)
  const sortedNotifications = [...notifications].sort(
    (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
  );

  const contextValue = {
    notifications,
    addNotification,
    removeNotification,
    clearNotifications,
  };

  return (
    <NotificationContext.Provider value={contextValue}>
      {children}
      {portalContainer && createPortal(
        <div className="fixed top-0 right-0 z-50 p-4 space-y-4 w-full max-w-md">
          {sortedNotifications.map((notification) => (
            <NotificationItem
              key={notification.id}
              notification={notification}
              onClose={() => removeNotification(notification.id)}
            />
          ))}
        </div>,
        portalContainer
      )}
    </NotificationContext.Provider>
  );
};

// Use notifications hook
export const useNotifications = () => {
  const context = React.useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
};

// Helper functions for common notifications
export const useEnhancedNotifications = () => {
  const { addNotification } = useNotifications();

  return {
    success: (title: string, message: string, options?: { duration?: number, action?: { label: string, onClick: () => void } }) => {
      return addNotification({
        type: 'success',
        title,
        message,
        ...options,
      });
    },
    error: (title: string, message: string, options?: { duration?: number, action?: { label: string, onClick: () => void } }) => {
      return addNotification({
        type: 'error',
        title,
        message,
        ...options,
      });
    },
    warning: (title: string, message: string, options?: { duration?: number, action?: { label: string, onClick: () => void } }) => {
      return addNotification({
        type: 'warning',
        title,
        message,
        ...options,
      });
    },
    info: (title: string, message: string, options?: { duration?: number, action?: { label: string, onClick: () => void } }) => {
      return addNotification({
        type: 'info',
        title,
        message,
        ...options,
      });
    },
  };
};

// Individual notification component
const NotificationItem = ({ 
  notification, 
  onClose 
}: { 
  notification: Notification, 
  onClose: () => void 
}) => {
  const [isVisible, setIsVisible] = useState(true);
  const [isPaused, setIsPaused] = useState(false);
  const [remainingTime, setRemainingTime] = useState(notification.duration || 0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const startTimeRef = useRef<number>(Date.now());
  const pausedTimeRef = useRef<number | null>(null);

  // Setup auto-close timer if duration is provided
  useEffect(() => {
    if (notification.duration && notification.duration > 0 && !isPaused) {
      const start = Date.now();
      startTimeRef.current = start;
      
      timerRef.current = setTimeout(() => {
        setIsVisible(false);
        // Allow time for exit animation
        setTimeout(onClose, 300);
      }, remainingTime);
    }

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [notification.duration, onClose, isPaused, remainingTime]);

  // Handle pause/resume of auto-close timer
  const handleMouseEnter = () => {
    if (notification.duration && notification.duration > 0) {
      setIsPaused(true);
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      pausedTimeRef.current = Date.now();
      const elapsed = pausedTimeRef.current - startTimeRef.current;
      setRemainingTime(Math.max(0, (notification.duration || 0) - elapsed));
    }
  };

  const handleMouseLeave = () => {
    if (notification.duration && notification.duration > 0) {
      setIsPaused(false);
      startTimeRef.current = Date.now();
    }
  };

  // Handle manual close
  const handleClose = () => {
    setIsVisible(false);
    setTimeout(onClose, 300);
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  return (
    <Transition
      show={isVisible}
      enter="transform transition ease-in-out duration-300"
      enterFrom="translate-x-full opacity-0"
      enterTo="translate-x-0 opacity-100"
      leave="transform transition ease-in-out duration-300"
      leaveFrom="translate-x-0 opacity-100"
      leaveTo="translate-x-full opacity-0"
      className="overflow-hidden"
    >
      <div
        className={`rounded-lg border shadow-lg ${notificationColors[notification.type]} overflow-hidden`}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        <div className="relative p-4">
          {/* Progress bar */}
          {notification.duration && notification.duration > 0 && (
            <div className="absolute bottom-0 left-0 h-1 bg-gradient-to-r from-red-500 to-orange-500">
              {!isPaused && (
                <div 
                  className="h-full w-full bg-gradient-to-r from-red-500 to-orange-500"
                  style={{ 
                    animation: `shrink ${notification.duration}ms linear forwards`,
                    animationPlayState: isPaused ? 'paused' : 'running',
                    animationDelay: `-${notification.duration - remainingTime}ms`
                  }}
                />
              )}
            </div>
          )}

          {/* Duration indicator */}
          {notification.duration === 0 && (
            <div className="absolute top-4 right-10 flex items-center">
              <FaClock className="h-3 w-3 text-gray-400" />
            </div>
          )}
          
          {/* Close button */}
          <button
            className="absolute top-4 right-4 text-gray-500 hover:text-gray-700 transition-colors"
            onClick={handleClose}
          >
            <FaTimes className="h-4 w-4" />
          </button>

          <div className="flex gap-3">
            <div className="flex-shrink-0 mt-0.5">
              {notificationIcons[notification.type]}
            </div>
            <div className="flex-1 pr-6">
              <h3 className={`font-medium ${titleColors[notification.type]}`}>
                {notification.title}
              </h3>
              <p className={`mt-1 text-sm ${messageColors[notification.type]}`}>
                {notification.message}
              </p>
              {notification.action && (
                <div className="mt-2">
                  <button
                    className="inline-flex items-center px-3 py-1.5 text-sm font-medium rounded-md bg-red-600 hover:bg-red-700 text-white transition-colors"
                    onClick={() => {
                      notification.action?.onClick();
                      handleClose();
                    }}
                  >
                    {notification.action.label}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </Transition>
  );
};

// CSS for the progress bar animation
const NotificationStyles = () => (
  <style jsx global>{`
    @keyframes shrink {
      from {
        width: 100%;
      }
      to {
        width: 0%;
      }
    }
  `}</style>
);

// Export the styled notification provider
export const EnhancedNotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <>
    <NotificationStyles />
    <NotificationProvider>{children}</NotificationProvider>
  </>
);

export default EnhancedNotificationProvider;
