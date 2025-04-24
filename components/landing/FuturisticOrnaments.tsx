import React from 'react';
import { motion } from 'framer-motion';

const FuturisticOrnaments = () => {
  return (
    <div className="absolute inset-0 w-full h-full overflow-hidden pointer-events-none z-10">
      {/* Digital circles with pulse animation */}
      <motion.div
        className="absolute top-16 right-20 w-32 h-32 rounded-full border border-white/20"
        animate={{
          scale: [1, 1.1, 1],
          opacity: [0.3, 0.6, 0.3],
          boxShadow: [
            '0 0 0 0 rgba(255,255,255,0.1)',
            '0 0 0 10px rgba(255,255,255,0.05)',
            '0 0 0 0 rgba(255,255,255,0.1)'
          ]
        }}
        transition={{
          duration: 4,
          repeat: Infinity,
          ease: "easeInOut"
        }}
      />
      
      {/* Pulsing dot */}
      <motion.div
        className="absolute top-24 right-36 w-3 h-3 bg-red-300 rounded-full"
        animate={{
          scale: [1, 1.5, 1],
          opacity: [0.7, 1, 0.7],
          boxShadow: [
            '0 0 0 0 rgba(248,113,113,0.4)',
            '0 0 0 10px rgba(248,113,113,0.1)',
            '0 0 0 0 rgba(248,113,113,0.4)'
          ]
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
          ease: "easeInOut"
        }}
      />
      
      {/* Radar circle */}
      <div className="absolute top-32 left-48 w-40 h-40 flex items-center justify-center">
        <motion.div
          className="absolute w-full h-full rounded-full border border-orange-200/20"
          animate={{
            scale: [1, 1.8],
            opacity: [0.5, 0]
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "linear"
          }}
        />
        <motion.div
          className="absolute w-[80%] h-[80%] rounded-full border border-orange-200/30"
          animate={{
            scale: [1, 1.8],
            opacity: [0.6, 0]
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "linear",
            delay: 0.3
          }}
        />
        <motion.div
          className="absolute w-[60%] h-[60%] rounded-full border border-orange-200/40"
          animate={{
            scale: [1, 1.8],
            opacity: [0.7, 0]
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "linear",
            delay: 0.6
          }}
        />
        <div className="w-2 h-2 rounded-full bg-orange-300" />
      </div>
      
      {/* Digital scanning line */}
      <motion.div
        className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-red-400 to-transparent"
        animate={{
          y: [0, 800]
        }}
        transition={{
          duration: 8,
          repeat: Infinity,
          ease: "linear"
        }}
      />
      
      {/* Futuristic binary particles */}
      <div className="absolute top-0 left-0 w-full h-full">
        {[...Array(30)].map((_, index) => (
          <motion.div
            key={index}
            className="absolute text-[8px] text-white/20 font-mono"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`
            }}
            initial={{ opacity: 0 }}
            animate={{ 
              opacity: [0, 0.8, 0],
              y: [0, -30]
            }}
            transition={{
              duration: 3,
              repeat: Infinity,
              delay: Math.random() * 5,
              repeatDelay: Math.random() * 5
            }}
          >
            {Math.random() > 0.5 ? '1' : '0'}
          </motion.div>
        ))}
      </div>
      
      {/* Digital connection lines */}
      <svg className="absolute inset-0 w-full h-full">
        <motion.line
          x1="20%"
          y1="20%"
          x2="30%"
          y2="35%"
          stroke="rgba(255,255,255,0.1)"
          strokeWidth="1"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{
            duration: 2,
            repeat: Infinity,
            repeatType: "loop",
            ease: "linear"
          }}
        />
        <motion.line
          x1="70%"
          y1="20%"
          x2="60%"
          y2="35%"
          stroke="rgba(255,255,255,0.1)"
          strokeWidth="1"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{
            duration: 2,
            repeat: Infinity,
            repeatType: "loop",
            ease: "linear",
            delay: 1
          }}
        />
        <motion.line
          x1="30%"
          y1="80%"
          x2="40%"
          y2="65%"
          stroke="rgba(255,255,255,0.1)"
          strokeWidth="1"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{
            duration: 2,
            repeat: Infinity,
            repeatType: "loop",
            ease: "linear",
            delay: 0.5
          }}
        />
        <motion.line
          x1="80%"
          y1="80%"
          x2="70%"
          y2="65%"
          stroke="rgba(255,255,255,0.1)"
          strokeWidth="1"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{
            duration: 2,
            repeat: Infinity,
            repeatType: "loop",
            ease: "linear",
            delay: 1.5
          }}
        />
      </svg>
      
      {/* Digital circuit pattern */}
      <div className="absolute bottom-0 right-0 w-64 h-64">
        <svg width="100%" height="100%" viewBox="0 0 100 100" fill="none">
          <motion.path
            d="M10,10 L30,10 L30,30 L50,30 L50,50 L70,50 L70,70 L90,70"
            stroke="rgba(255,100,50,0.2)"
            strokeWidth="1"
            fill="none"
            initial={{ pathLength: 0, pathOffset: 1 }}
            animate={{ pathLength: 1, pathOffset: 0 }}
            transition={{
              duration: 3,
              repeat: Infinity,
              ease: "linear"
            }}
          />
          <motion.path
            d="M10,90 L30,90 L30,70 L50,70 L50,50 L70,50 L70,30 L90,30"
            stroke="rgba(255,100,50,0.2)"
            strokeWidth="1"
            fill="none"
            initial={{ pathLength: 0, pathOffset: 1 }}
            animate={{ pathLength: 1, pathOffset: 0 }}
            transition={{
              duration: 3,
              repeat: Infinity,
              ease: "linear",
              delay: 1.5
            }}
          />
        </svg>
      </div>
      
      {/* Futuristic hexagonal grid pattern */}
      <div className="absolute top-0 left-0 w-64 h-64 opacity-20">
        <svg width="100%" height="100%" viewBox="0 0 100 100">
          <defs>
            <pattern id="hexagrid" width="10" height="10" patternUnits="userSpaceOnUse">
              <path d="M5,0 L10,5 L5,10 L0,5 Z" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="0.5" />
            </pattern>
          </defs>
          <motion.rect
            width="100"
            height="100"
            fill="url(#hexagrid)"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.4, 0] }}
            transition={{
              duration: 5,
              repeat: Infinity,
              repeatType: "reverse"
            }}
          />
        </svg>
      </div>
      
      {/* Data flow lines */}
      <div className="absolute right-16 top-1/3 h-32 w-1 overflow-hidden">
        <motion.div
          className="w-full bg-gradient-to-b from-transparent via-red-400 to-transparent h-10"
          animate={{
            y: [-40, 60]
          }}
          transition={{
            duration: 1.5,
            repeat: Infinity,
            ease: "linear"
          }}
        />
      </div>
      <div className="absolute right-24 top-1/3 h-48 w-1 overflow-hidden">
        <motion.div
          className="w-full bg-gradient-to-b from-transparent via-orange-400 to-transparent h-10"
          animate={{
            y: [-40, 80]
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "linear",
            delay: 0.4
          }}
        />
      </div>
      <div className="absolute left-24 top-1/3 h-40 w-1 overflow-hidden">
        <motion.div
          className="w-full bg-gradient-to-b from-transparent via-orange-400 to-transparent h-10"
          animate={{
            y: [-40, 70]
          }}
          transition={{
            duration: 1.8,
            repeat: Infinity,
            ease: "linear",
            delay: 0.2
          }}
        />
      </div>
      
      {/* Glowing points */}
      {[...Array(12)].map((_, index) => {
        const x = 10 + (index % 6) * 16;
        const y = 10 + Math.floor(index / 6) * 70;
        
        return (
          <motion.div
            key={index}
            className="absolute w-1.5 h-1.5 rounded-full bg-red-300"
            style={{ left: `${x}%`, top: `${y}%` }}
            animate={{ 
              opacity: [0.3, 1, 0.3],
              boxShadow: [
                '0 0 2px rgba(248,113,113,0.5)',
                '0 0 8px rgba(248,113,113,0.8)',
                '0 0 2px rgba(248,113,113,0.5)'
              ]
            }}
            transition={{
              duration: 2 + Math.random(),
              repeat: Infinity,
              delay: Math.random() * 2
            }}
          />
        );
      })}
    </div>
  );
};

export default FuturisticOrnaments;
