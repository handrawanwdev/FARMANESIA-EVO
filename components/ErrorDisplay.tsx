import React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';

interface ErrorDisplayProps {
  message?: string;
  details?: string;
  onRetry?: () => void;
  showRetry?: boolean;
  className?: string;
}

const ErrorDisplay: React.FC<ErrorDisplayProps> = ({
  message = 'Terjadi kesalahan',
  details,
  onRetry,
  showRetry = true,
  className = ''
}) => {
  return (
    <div className={`flex flex-col items-center justify-center p-8 text-center ${className}`}>
      <div className="mb-4">
        <AlertCircle className="h-16 w-16 text-red-500 mx-auto" />
      </div>
      
      <h3 className="text-lg font-semibold text-gray-900 mb-2">
        {message}
      </h3>
      
      {details && (
        <p className="text-sm text-gray-600 mb-4 max-w-md">
          {details}
        </p>
      )}
      
      {showRetry && onRetry && (
        <button
          onClick={onRetry}
          className="inline-flex items-center px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 transition-colors"
        >
          <RefreshCw className="h-4 w-4 mr-2" />
          Coba Lagi
        </button>
      )}
    </div>
  );
};

export default ErrorDisplay;
