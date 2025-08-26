import React, { useEffect, useState } from 'react';

interface SplashScreenProps {
  onComplete?: () => void;
  timeout?: number;
  showProgressBar?: boolean;
  message?: string;
  logo?: string;
}

/**
 * Animated splash screen with FARMANESIA branding
 * Uses red-orange gradient and animated elements
 */
const SplashScreen: React.FC<SplashScreenProps> = ({
  onComplete,
  timeout = 2000,
  showProgressBar = true,
  message = 'Menyiapkan FARMANESIA EVO...',
  logo = '/images/farmanesia-logo.png',
}) => {
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    let startTime = Date.now();
    let timer: NodeJS.Timeout;
    let animationFrame: number;
    
    const animate = () => {
      const currentTime = Date.now();
      const elapsed = currentTime - startTime;
      const newProgress = Math.min(elapsed / timeout * 100, 100);
      
      setProgress(newProgress);
      
      if (newProgress < 100) {
        animationFrame = requestAnimationFrame(animate);
      } else {
        // When animation completes, fade out the splash screen
        setTimeout(() => {
          setVisible(false);
          
          // Call onComplete after animation finishes
          setTimeout(() => {
            if (onComplete) onComplete();
          }, 500);
        }, 200);
      }
    };
    
    // Start the animation
    animationFrame = requestAnimationFrame(animate);
    
    return () => {
      cancelAnimationFrame(animationFrame);
      clearTimeout(timer);
    };
  }, [timeout, onComplete]);

  if (!visible) return null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-white">
      {/* Background animated gradient elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-gradient-to-br from-red-600/20 to-orange-500/20 blur-3xl animate-pulse"></div>
        <div className="absolute top-1/2 -right-32 w-80 h-80 rounded-full bg-gradient-to-tl from-red-600/30 to-orange-500/30 blur-3xl animate-pulse"></div>
        <div className="absolute -bottom-32 left-1/3 w-64 h-64 rounded-full bg-gradient-to-tr from-red-500/20 to-orange-400/20 blur-3xl animate-pulse"></div>
      </div>
      
      {/* Logo with animation */}
      <div className="relative z-10 mb-8 animate-fadeIn">
        <div className="relative flex items-center justify-center">
          {logo ? (
            <img 
              src={logo} 
              alt="FARMANESIA" 
              className="h-24 w-auto object-contain animate-scaleIn"
            />
          ) : (
            <div className="text-4xl font-bold bg-gradient-to-r from-red-600 to-orange-500 bg-clip-text text-transparent animate-scaleIn">
              FARMANESIA EVO
            </div>
          )}
          <div className="absolute -inset-4 rounded-full border-t-2 border-r-2 border-red-500/50 animate-spin-slow"></div>
        </div>
      </div>
      
      {/* Message */}
      <div className="text-lg font-medium text-gray-700 mb-6 animate-fadeIn">
        {message}
      </div>
      
      {/* Progress bar */}
      {showProgressBar && (
        <div className="w-64 h-1.5 bg-gray-200 rounded-full overflow-hidden animate-fadeIn">
          <div 
            className="h-full bg-gradient-to-r from-red-600 to-orange-500 rounded-full transition-all duration-300 ease-out"
            style={{ width: `${progress}%` }}
          ></div>
        </div>
      )}
      
      {/* Animated Pills */}
      <div className="absolute bottom-10 flex space-x-3 animate-fadeIn">
        <div className="w-2 h-2 rounded-full bg-red-600 animate-bounce" style={{ animationDelay: '0ms' }}></div>
        <div className="w-2 h-2 rounded-full bg-red-500 animate-bounce" style={{ animationDelay: '150ms' }}></div>
        <div className="w-2 h-2 rounded-full bg-orange-500 animate-bounce" style={{ animationDelay: '300ms' }}></div>
      </div>
    </div>
  );
};

export default SplashScreen;
