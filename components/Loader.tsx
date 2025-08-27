import React from 'react';

interface LoaderProps {
  size?: 'sm' | 'md' | 'lg';
  color?: 'primary' | 'secondary' | 'white';
  text?: string;
  fullPage?: boolean;
  className?: string;
}

/**
 * Loader component that follows the red-orange theme consistent with FARMANESIA-EVO
 */
const Loader: React.FC<LoaderProps> = ({
  size = 'md',
  color = 'primary',
  text = 'Memuat data...',
  fullPage = false,
  className = '',
}) => {
  // Size configuration
  const sizeClasses = {
    sm: 'h-4 w-4',
    md: 'h-8 w-8',
    lg: 'h-12 w-12'
  };

  // Color configuration (red-orange theme)
  const colorClasses = {
    primary: 'text-red-600',
    secondary: 'text-orange-500',
    white: 'text-white'
  };

  // Loader spinner component
  const spinner = (
    <div className={`flex flex-col items-center justify-center ${className}`}>
      <div className={`rounded-full border-t-4 border-r-4 border-r-transparent animate-spin ${sizeClasses[size]} ${colorClasses[color]}`}></div>
      {text && (
        <p className={`mt-4 text-sm font-medium ${colorClasses[color]}`}>{text}</p>
      )}
    </div>
  );

  // If fullPage is true, center in the full page/screen
  if (fullPage) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-white bg-opacity-80 z-50">
        {spinner}
      </div>
    );
  }

  return spinner;
};

export default Loader;
