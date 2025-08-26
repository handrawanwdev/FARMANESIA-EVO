import React, { useEffect, useState } from 'react';

interface AttractiveSplashScreenProps {
  onComplete?: () => void;
  timeout?: number;
  logo?: string;
}

/**
 * Enhanced attractive splash screen with FARMANESIA branding and animations
 * Uses red-orange gradient and interactive animated elements
 */
const AttractiveSplashScreen: React.FC<AttractiveSplashScreenProps> = ({
  onComplete,
  timeout = 3000,
  logo = '/images/farmanesia-logo.svg'
}) => {
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(true);
  const [animationPhase, setAnimationPhase] = useState(0);

  useEffect(() => {
    let startTime = Date.now();
    let animationFrame: number | null = null;
    
    const animate = () => {
      const currentTime = Date.now();
      const elapsed = currentTime - startTime;
      const newProgress = Math.min(elapsed / timeout * 100, 100);
      
      setProgress(newProgress);
      
      // Update animation phase based on progress
      if (newProgress > 25 && animationPhase === 0) {
        setAnimationPhase(1);
      } else if (newProgress > 65 && animationPhase === 1) {
        setAnimationPhase(2);
      } else if (newProgress > 85 && animationPhase === 2) {
        setAnimationPhase(3);
      }
      
      if (newProgress < 100) {
        animationFrame = requestAnimationFrame(animate);
      } else {
        // When animation completes, show final state briefly before fading out
        setTimeout(() => {
          setVisible(false);
          
          // Call onComplete after animation finishes
          setTimeout(() => {
            if (onComplete) onComplete();
          }, 600);
        }, 800);
      }
    };
    
    // Start the animation
    animationFrame = requestAnimationFrame(animate);
    
    return () => {
      if (animationFrame !== null) {
        cancelAnimationFrame(animationFrame);
      }
    };
  }, [timeout, onComplete, animationPhase]);

  if (!visible) return null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-white overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden">
        {/* Top left blob */}
        <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-gradient-to-br from-red-600/20 to-orange-500/20 blur-3xl animate-pulse"></div>
        
        {/* Bottom right blob */}
        <div className="absolute -bottom-24 -right-24 w-80 h-80 rounded-full bg-gradient-to-tl from-red-600/30 to-orange-500/30 blur-3xl animate-pulse"></div>
        
        {/* Center blob */}
        <div className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 rounded-full bg-gradient-to-tr from-red-500/10 to-orange-400/10 blur-3xl transition-all duration-1000 ease-out ${
          animationPhase >= 1 ? 'scale-150 opacity-80' : 'scale-100 opacity-30'
        }`}></div>
        
        {/* Animated particles */}
        <div className="absolute inset-0">
          {Array.from({ length: 10 }).map((_, i) => (
            <div 
              key={i}
              className={`absolute w-1.5 h-1.5 rounded-full bg-gradient-to-r from-red-500 to-orange-400 transition-all duration-1000 ease-out ${
                animationPhase >= 2 ? 'opacity-100' : 'opacity-0'
              } animate-float`}
              style={{
                left: `${10 + Math.random() * 80}%`,
                top: `${10 + Math.random() * 80}%`,
                transform: `scale(${0.5 + Math.random()})`,
                animationDelay: `${i * 0.2}s`
              }}
            ></div>
          ))}
        </div>
      </div>
      
      {/* Logo container with animations */}
      <div className="relative z-10 mb-12 flex flex-col items-center">
        {/* Rotating rings around logo */}
        <div className={`absolute rounded-full border-2 border-dashed border-red-400/30 transition-all duration-1000 ${
          animationPhase >= 1 ? 'w-40 h-40 opacity-100' : 'w-20 h-20 opacity-0'
        } animate-spin-slow`}></div>
        
        <div className={`absolute rounded-full border-2 border-dashed border-orange-400/40 transition-all duration-1500 ${
          animationPhase >= 1 ? 'w-52 h-52 opacity-100' : 'w-20 h-20 opacity-0'
        } animate-spin-slow`}></div>
        
        {/* Logo */}
        <div className={`relative w-32 h-32 flex items-center justify-center transition-all duration-700 ${
          animationPhase >= 1 ? 'scale-100 opacity-100' : 'scale-75 opacity-0'
        }`}>
          <img 
            src={logo} 
            alt="FARMANESIA" 
            className="h-full w-auto object-contain"
          />
        </div>
        
        {/* Tagline text that appears after logo */}
        <div className={`mt-6 text-lg transition-all duration-500 delay-300 ${
          animationPhase >= 2 ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
        }`}>
          <span className="font-semibold bg-gradient-to-r from-red-600 to-orange-500 bg-clip-text text-transparent">
            Sistem Manajemen Apotek Terpadu
          </span>
        </div>
      </div>
      
      {/* Progress bar */}
      <div className="relative w-64 h-1 bg-gray-100 rounded-full overflow-hidden z-10">
        <div 
          className="h-full bg-gradient-to-r from-red-600 to-orange-500 rounded-full transition-all duration-300 ease-out"
          style={{ width: `${progress}%` }}
        ></div>
      </div>
      
      {/* Status text that changes with animation phases */}
      <div className={`mt-4 text-sm text-gray-500 transition-all duration-300 ${
        animationPhase >= 1 ? 'opacity-100' : 'opacity-0'
      }`}>
        {animationPhase === 0 && 'Memulai sistem...'}
        {animationPhase === 1 && 'Memuat data...'}
        {animationPhase === 2 && 'Menghubungkan ke server...'}
        {animationPhase === 3 && 'Mempersiapkan aplikasi...'}
      </div>
      
      {/* Version number */}
      <div className={`absolute bottom-6 text-xs text-gray-400 transition-all duration-500 ${
        animationPhase >= 2 ? 'opacity-100' : 'opacity-0'
      }`}>
        v1.5.0
      </div>
    </div>
  );
};

export default AttractiveSplashScreen;
