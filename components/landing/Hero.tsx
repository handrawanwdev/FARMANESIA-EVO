import React from 'react';
import dynamic from "next/dynamic";
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { TextReveal, ScrollDownIndicator, AnimatedBackground } from './AnimatedElements';
const FuturisticOrnaments = dynamic(() => import("./FuturisticOrnaments"), { ssr: false });

const Hero = () => {
  return (
    <section className="relative h-screen flex items-center overflow-hidden">
      {/* Background Image */}
      <div className="absolute inset-0 w-full h-full z-0">
        <Image
          src="/images/farmanesia-jkt.jpg"
          alt="Farmanesia Jakarta"
          fill
          priority
          className="object-cover object-center"
        />
      </div>
      
      {/* Animated background elements */}
      <AnimatedBackground />
      
      {/* Futuristic digital ornaments */}
      <FuturisticOrnaments />
      
      {/* Elegant overlay with transparency */}
      <div className="absolute inset-0 bg-gradient-to-br from-red-600/80 via-red-500/75 to-orange-500/80" />
      
      {/* Content container */}
      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, ease: [0.215, 0.61, 0.355, 1] }}
            className="relative"
          >
            <div className="absolute -top-10 -left-10 w-32 h-32 rounded-full bg-white opacity-5 blur-lg"></div>
            <div className="flex items-center gap-4 mb-6">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8, delay: 0.3 }}
                className="w-16 h-16 md:w-24 md:h-24 relative"
              >
                <div className="absolute inset-0 w-full h-full overflow-hidden">
                  {/* Animated glowing ring */}
                  <motion.div 
                    className="absolute inset-0 rounded-full bg-gradient-to-r from-red-500/50 to-orange-400/50 blur-sm"
                    animate={{
                      scale: [1, 1.1, 1],
                      opacity: [0.6, 0.8, 0.6]
                    }}
                    transition={{
                      duration: 3,
                      repeat: Infinity,
                      ease: "easeInOut"
                    }}
                  />
                  
                  {/* Rotating shine effect */}
                  <motion.div 
                    className="absolute top-0 left-0 w-full h-full rounded-full bg-gradient-to-r from-white/0 via-white/30 to-white/0 overflow-hidden"
                    animate={{
                      rotate: [0, 360]
                    }}
                    transition={{
                      duration: 8,
                      repeat: Infinity,
                      ease: "linear"
                    }}
                  />
                </div>
                
                {/* The actual logo with pulse and hover animation */}
                <motion.div
                  className="relative w-full h-full"
                  animate={{
                    scale: [1, 1.03, 1]
                  }}
                  transition={{
                    duration: 3,
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                  whileHover={{ scale: 1.1, rotate: 5 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Image 
                    src="/images/farmanesia.png" 
                    alt="Farmanesia Logo" 
                    fill 
                    className="object-contain filter drop-shadow-lg z-10 relative"
                  />
                </motion.div>
                
                {/* Particle effects around logo */}
                <div className="absolute inset-0 w-full h-full">
                  {[...Array(6)].map((_, index) => (
                    <motion.div 
                      key={index}
                      className="absolute w-1.5 h-1.5 bg-orange-300 rounded-full"
                      style={{
                        top: `${20 + (index * 10)}%`,
                        left: `${index % 2 === 0 ? '-5%' : '105%'}`
                      }}
                      animate={{
                        x: index % 2 === 0 ? [0, 10, 0] : [0, -10, 0],
                        y: [0, -5, 0],
                        opacity: [0, 1, 0]
                      }}
                      transition={{
                        duration: 2 + index * 0.3,
                        repeat: Infinity,
                        delay: index * 0.2
                      }}
                    />
                  ))}
                </div>
              </motion.div>
              <TextReveal 
                text="FARMANESIA"
                className="text-6xl md:text-8xl font-extrabold text-white uppercase"
                delay={0.5}
              />
            </div>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 1.2 }}
          >
            <h2 className="text-2xl md:text-3xl font-light text-white/90 mb-8">
              Sistem Manajemen Apotek Terpadu <span className="font-medium">yang Efisien</span>
            </h2>
            
            <div className="h-1 w-40 bg-white/30 mb-8 rounded-full overflow-hidden">
              <motion.div 
                className="h-full bg-white rounded-full" 
                initial={{ width: 0 }}
                animate={{ width: '100%' }}
                transition={{ duration: 1, delay: 1.5 }}
              />
            </div>
            
            <p className="text-xl text-white/80 mb-12 max-w-2xl">
              Kelola apotek Anda dengan lebih efisien, pantau persediaan, dan tingkatkan penjualan dengan solusi terpadu kami.
            </p>
            
            <div className="flex flex-wrap gap-6">
              <Link href="/dashboard">
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.6, delay: 1.8 }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.98 }}
                  className="px-8 py-4 bg-white text-red-600 rounded-lg font-medium hover:bg-red-50 transition-colors duration-300 inline-block"
                >
                  Buka Dashboard
                </motion.div>
              </Link>
              
              <Link href="/register">
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.6, delay: 2 }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.98 }}
                  className="px-8 py-4 border border-white/70 text-white rounded-lg font-medium hover:bg-white/10 transition-all duration-300 inline-block"
                >
                  Daftar
                </motion.div>
              </Link>
            </div>
          </motion.div>
        </div>
      </div>
      
      {/* Scroll down indicator */}
      <div className="absolute bottom-10 left-1/2 transform -translate-x-1/2">
        <ScrollDownIndicator />
      </div>
    </section>
  );
};

export default Hero;
