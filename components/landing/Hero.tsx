import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { TextReveal, ScrollDownIndicator, AnimatedBackground } from './AnimatedElements';
import FuturisticOrnaments from './FuturisticOrnaments';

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
                <Image 
                  src="/logo-farmanesia.svg" 
                  alt="Farmanesia Logo" 
                  fill 
                  className="object-contain filter drop-shadow-lg"
                />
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
              
              <Link href="/pos/kasir">
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.6, delay: 2 }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.98 }}
                  className="px-8 py-4 border border-white/70 text-white rounded-lg font-medium hover:bg-white/10 transition-all duration-300 inline-block"
                >
                  Akses POS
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
