// Simple toast hook implementation
// Biasanya ini menggunakan library seperti react-hot-toast atau react-toastify

import { useCallback } from 'react';
import hotToast from 'react-hot-toast';

interface ToastProps {
  message: string;
  type?: 'success' | 'error' | 'warning' | 'info';
  duration?: number;
}

export function useToast() {
  const toast = useCallback(
    ({ message, type = 'info', duration = 3000 }: ToastProps) => {
      switch (type) {
        case 'success':
          hotToast.success(message, { duration });
          break;
        case 'error':
          hotToast.error(message, { duration });
          break;
        case 'warning':
        case 'info':
        default:
          hotToast(message, { duration });
          break;
      }
    },
    []
  );

  return {
    toast: {
      success: (message: string, duration?: number) =>
        toast({ message, type: 'success', duration }),
      error: (message: string, duration?: number) =>
        toast({ message, type: 'error', duration }),
      warning: (message: string, duration?: number) =>
        toast({ message, type: 'warning', duration }),
      info: (message: string, duration?: number) =>
        toast({ message, type: 'info', duration }),
    },
  };
}

export default useToast;
