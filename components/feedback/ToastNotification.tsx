import { Toaster as HotToaster, toast as hotToast } from 'react-hot-toast';
import { CheckCircle2, AlertCircle, Loader2, X, Info } from 'lucide-react';

// Type untuk opsi toast kustom
type ToastType = 'success' | 'error' | 'loading' | 'blank' | 'warning';

interface ToastOptions {
  icon?: React.ReactNode;
  className?: string;
  duration?: number;
  position?: 'top-left' | 'top-center' | 'top-right' | 'bottom-left' | 'bottom-center' | 'bottom-right';
}

// Komponen untuk menampilkan toast notification
export function ToastNotification() {
  return (
    <HotToaster
      position="top-right"
      toastOptions={{
        duration: 3000,
        style: {
          padding: '0',
          background: 'transparent',
          boxShadow: 'none',
          maxWidth: '24rem',
        },
      }}
    >
      {(t) => {
        // Dapatkan tipe toast
        const toastType = (t.type === 'warning' ? 'error' : t.type || 'blank') as ToastType;
        
        // Tentukan ikon dan gaya berdasarkan tipe toast
        let icon: React.ReactNode;
        let className = 'rounded-lg p-4 border';

        switch (toastType) {
          case 'success':
            icon = <CheckCircle2 className="w-5 h-5 text-green-500" />;
            className += ' bg-green-50 border-green-200';
            break;
          case 'error':
            icon = <AlertCircle className="w-5 h-5 text-red-500" />;
            className += ' bg-red-50 border-red-200';
            break;
          case 'loading':
            icon = <Loader2 className="w-5 h-5 text-blue-500 animate-spin" />;
            className += ' bg-blue-50 border-blue-200';
            break;
          case 'blank':
          default:
            icon = <Info className="w-5 h-5 text-gray-500" />;
            className += ' bg-gray-50 border-gray-200';
        }

        // Tambahkan kelas kustom jika ada
        if (t.className) {
          className += ` ${t.className}`;
        }

        return (
          <div className={className}>
            <div className="flex items-start">
              <div className="flex-shrink-0 pt-0.5">
                {t.icon || icon}
              </div>
              <div className="ml-3 w-0 flex-1">
                <p className="text-sm font-medium text-gray-900">
                  {typeof t.message === 'string' ? t.message : ''}
                </p>
              </div>
              <div className="ml-4 flex-shrink-0 flex">
                <button
                  onClick={() => toast.dismiss(t.id)}
                  className="inline-flex text-gray-400 hover:text-gray-500 focus:outline-none"
                >
                  <span className="sr-only">Tutup</span>
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>
          </div>
        );
      }}
    </HotToaster>
  );
}

// Ekspor fungsi toast yang sudah dimodifikasi
export const toast = {
  success: (message: string, options?: ToastOptions) =>
    hotToast(message, { ...options, icon: options?.icon || <CheckCircle2 className="w-5 h-5 text-green-500" /> }),
    
  error: (message: string, options?: ToastOptions) =>
    hotToast(message, { ...options, icon: options?.icon || <AlertCircle className="w-5 h-5 text-red-500" /> }),
    
  warning: (message: string, options?: ToastOptions) =>
    hotToast(message, { 
      ...options, 
      icon: options?.icon || <AlertCircle className="w-5 h-5 text-yellow-500" />,
      className: `bg-yellow-50 border-yellow-200 ${options?.className || ''}`
    }),
    
  info: (message: string, options?: ToastOptions) =>
    hotToast(message, { 
      ...options, 
      icon: options?.icon || <Info className="w-5 h-5 text-blue-500" />,
      className: `bg-blue-50 border-blue-200 ${options?.className || ''}`
    }),
    
  loading: (message: string, options?: ToastOptions) =>
    hotToast(message, { 
      ...options, 
      icon: options?.icon || <Loader2 className="w-5 h-5 text-blue-500 animate-spin" />,
      className: `bg-blue-50 border-blue-200 ${options?.className || ''}`
    }),
    
  dismiss: (toastId?: string) => {
    if (typeof window !== 'undefined' && (window as any).toast) {
      (window as any).toast.dismiss(toastId);
    }
    return hotToast.dismiss(toastId);
  },
};

// Initialize toast in the window object
declare global {
  interface Window {
    toast: any;
  }
}

if (typeof window !== 'undefined') {
  window.toast = window.toast || customToast;
}
