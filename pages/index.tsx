// Farmanesia Landing Page with Burger Menu - Inspired by Harizma Template
import React, { useEffect, useState } from 'react';
import { NextPage } from 'next';
import Head from 'next/head';
import { motion, AnimatePresence } from 'framer-motion';

// Import custom components
import BurgerMenu from '../components/landing/BurgerMenu';
import Hero from '../components/landing/Hero';
import Services from '../components/landing/Services';
import Features from '../components/landing/Features';
import Footer from '../components/landing/Footer';

const Home: NextPage = () => {
  const [isLoading, setIsLoading] = useState(true);

  // Simulate loading effect for smoother animations
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <>
      <Head>
        <title>FARMANESIA - Sistem Manajemen Apotek Terpadu</title>
        <meta name="description" content="FARMANESIA - Sistem Manajemen Apotek Terpadu yang efisien" />
      </Head>

      {/* Loading screen with animation */}
      <AnimatePresence>
        {isLoading && (
          <motion.div 
            className="fixed inset-0 bg-gradient-to-br from-red-600 to-orange-500 flex items-center justify-center z-50"
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-white text-4xl font-bold"
            >
              FARMANESIA
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main content */}
      <div className="min-h-screen w-full flex flex-col overflow-hidden">
        {/* Burger Menu */}
        <BurgerMenu />
        
        {/* Hero Section with Full-height */}
        <Hero />
        
        {/* Services Section */}
        <Services />
        
        {/* Features Section */}
        <Features />
        
        {/* Custom Video Section */}
        <section className="py-20 bg-gradient-to-br from-red-600 to-orange-500 text-white relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.05)_0%,rgba(0,0,0,0.1)_100%)]"></div>
          <div className="container mx-auto px-4 text-center relative z-10">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              viewport={{ once: true }}
            >
              <h2 className="text-4xl font-bold mb-8">Cara Kami Bekerja</h2>
              <p className="text-xl mb-12 max-w-3xl mx-auto">
                Sistem yang terintegrasi, mudah digunakan, dan memberi Anda kendali penuh atas bisnis apotek Anda.
              </p>
              
              <div className="relative mx-auto w-full max-w-4xl aspect-video bg-gradient-to-br from-black/20 to-black/40 rounded-xl shadow-2xl overflow-hidden">
                {/* Placeholder for video preview - would be replaced with actual video player */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <motion.div
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                    className="w-20 h-20 rounded-full bg-white flex items-center justify-center cursor-pointer"
                  >
                    <div className="w-0 h-0 border-t-8 border-b-8 border-l-16 border-transparent border-l-red-600 ml-2"></div>
                  </motion.div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>
        
        {/* Footer */}
        <Footer />
      </div>
    </>
  );
};

export default Home;