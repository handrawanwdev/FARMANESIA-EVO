'use client';

import React, { useRef } from 'react';
import Image from 'next/image';
// import { motion } from 'framer-motion';
// import FuturisticOrnaments from '../landing/FuturisticOrnaments';
import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const LoginSlider = () => {
  const [current, setCurrent] = useState(0);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const images = [
    '/images/farmanesia-slide-1.png',
    '/images/farmanesia-slide-2.png',
    '/images/farmanesia-slide-3.png',
  ];

  const nextSlide = () => {
    setCurrent((prev) => (prev + 1) % images.length);
  };

  const prevSlide = () => {
    setCurrent((prev) => (prev - 1 + images.length) % images.length);
  };

  const startAutoSlide = () => {
    stopAutoSlide(); // pastikan tidak ada interval ganda
    intervalRef.current = setInterval(nextSlide, 5000);
  };

  const stopAutoSlide = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  useEffect(() => {
    startAutoSlide();
    return () => stopAutoSlide();
  }, []);

  return (
    <div className="relative hidden h-full flex-col bg-muted text-white lg:flex overflow-hidden">
      {/* Background image */}
      <div className="relative w-full h-full" onMouseEnter={stopAutoSlide} onMouseLeave={startAutoSlide}>
        {images.map((src, index) => (
          <div
            key={index}
            className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${index === current ? 'opacity-100 z-10' : 'opacity-0 z-0'
              }`}
          >
            <Image
              src={src}
              alt={`Slide ${index + 1}`}
              fill
              priority
              className="object-cover object-center"
            />
          </div>
        ))}

        {/* Navigasi kiri-kanan */}
        <button
          onClick={prevSlide}
          className="absolute top-1/2 left-4 transform -translate-y-1/2 bg-black/40 hover:bg-black/60 text-white p-2 rounded-full z-10"
        >
          <ChevronLeft />
        </button>
        <button
          onClick={nextSlide}
          className="absolute top-1/2 right-4 transform -translate-y-1/2 bg-black/40 hover:bg-black/60 text-white p-2 rounded-full z-10"
        >
          <ChevronRight />
        </button>

        {/* Indicator bulatan */}
        <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-2 z-10">
          {images.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrent(index)}
              className={`w-3 h-3 rounded-full ${current === index ? 'bg-white' : 'bg-white/50'
                }`}
            />
          ))}
        </div>
      </div>
      {/* <div className="absolute inset-0">
        <Image
          src="/images/farmanesia-slide.png"
          alt="Farmanesia"
          fill
          priority
          className="object-cover object-center"
        />
      </div> */}

      {/* Animated ornaments */}
      {/* <FuturisticOrnaments /> */}

      {/* Red-orange gradient overlay */}
      {/* <div className="absolute inset-0 bg-gradient-to-br from-red-600/80 via-red-500/75 to-orange-500/80" /> */}

      {/* Content */}
      {/* <div className="relative z-20 flex items-center text-lg font-medium">
        <div className="flex items-center gap-3">
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8 }}
            className="relative w-10 h-10"
          >
            <div className="absolute inset-0 rounded-full bg-gradient-to-br from-red-400/30 to-orange-400/30 blur-sm animate-pulse" />
            <Image
              src="/images/farmanesia.png"
              alt="Farmanesia Logo"
              fill
              className="object-contain drop-shadow-lg"
            />
          </motion.div>
          <motion.span
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="font-bold text-xl"
          >
            FARMANESIA
          </motion.span>
        </div>
      </div> */}

      {/* Middle content - Animated card */}
      {/* <div className="relative z-20 mt-10 flex-1 flex flex-col items-center justify-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.5 }}
          className="w-full max-w-sm"
        >
          <div className="bg-white/10 backdrop-blur-sm p-6 rounded-lg border border-white/20 shadow-xl">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-xl font-bold">Login Information</h3>
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
                className="w-6 h-6 relative"
              >
                <div className="w-full h-full rounded-full border-2 border-t-white/80 border-r-white/40 border-b-white/20 border-l-white/60" />
              </motion.div>
            </div>

            <ul className="space-y-3 text-sm">
              <li className="flex items-center gap-2">
                <div className="w-2 h-2 bg-orange-300 rounded-full" />
                <span>Super Admin: access to all modules</span>
              </li>
              <li className="flex items-center gap-2">
                <div className="w-2 h-2 bg-orange-300 rounded-full" />
                <span>Manager: view reports and manage staff</span>
              </li>
              <li className="flex items-center gap-2">
                <div className="w-2 h-2 bg-orange-300 rounded-full" />
                <span>Pharmacist: inventory management</span>
              </li>
              <li className="flex items-center gap-2">
                <div className="w-2 h-2 bg-orange-300 rounded-full" />
                <span>Cashier: point of sale operations</span>
              </li>
            </ul>

            <div className="h-0.5 w-full bg-gradient-to-r from-red-400/20 via-orange-300/30 to-red-400/20 my-5" />

            <div className="flex justify-between items-center text-xs text-white/80">
              <span>Role-based access control</span>
              <span>Secure login</span>
            </div>
          </div>
        </motion.div>
      </div> */}

      {/* Bottom quote */}
      {/* <div className="relative z-20 mt-auto">
        <motion.blockquote
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.8 }}
          className="space-y-2"
        >
          <p className="text-lg relative pl-4">
            <span className="absolute left-0 top-0 text-2xl opacity-60">"</span>
            Kelola apotek Anda dengan lebih efisien, pantau persediaan, dan tingkatkan penjualan.
            <span className="absolute text-2xl opacity-60">"</span>
          </p>
          <footer className="text-sm font-medium text-orange-200">FARMANESIA</footer>
        </motion.blockquote>
      </div> */}

      {/* Decorative elements */}
      {/* <motion.div
        className="absolute bottom-10 right-10 w-32 h-32 rounded-full border border-white/20"
        animate={{
          rotate: 360,
          scale: [1, 1.05, 1]
        }}
        transition={{
          rotate: { duration: 20, repeat: Infinity, ease: "linear" },
          scale: { duration: 5, repeat: Infinity, repeatType: "reverse", ease: "easeInOut" }
        }}
      />

      <div className="absolute top-[40%] right-0 h-40 w-1 overflow-hidden">
        <motion.div
          className="w-full bg-gradient-to-b from-transparent via-orange-300/60 to-transparent h-10"
          animate={{ y: [-40, 60] }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
        />
      </div> */}
    </div>
  );
};

export default LoginSlider;
