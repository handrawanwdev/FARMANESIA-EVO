import React from 'react';
import { motion } from 'framer-motion';
import { FadeIn } from './AnimatedElements';

const Features = () => {
  return (
    <section className="py-20 relative overflow-hidden">
      {/* Decorative element */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_30%,rgba(253,186,116,0.05)_0%,rgba(239,68,68,0.05)_100%)]" />
      
      <div className="container mx-auto px-4 relative z-10">
        <div className="flex flex-col md:flex-row gap-12 items-center">
          {/* Left Content */}
          <div className="w-full md:w-1/2 lg:pr-12">
            <FadeIn direction="right">
              <h2 className="text-4xl font-bold mb-6 text-gray-800">
                <span className="bg-clip-text text-transparent bg-gradient-to-r from-red-600 to-orange-500">
                  Desain yang Intuitif
                </span>
              </h2>
              <div className="h-1 w-24 bg-gradient-to-r from-red-500 to-orange-400 mb-8" />
              
              <p className="text-xl text-gray-600 mb-6">
                Antarmuka pengguna yang dirancang dengan fokus pada pengalaman pengguna, memastikan kemudahan penggunaan dan efisiensi.
              </p>
              
              <div className="space-y-6">
                {[
                  'Desain responsif untuk semua perangkat',
                  'Navigasi intuitif dan mudah digunakan',
                  'Fitur pencarian yang powerful',
                  'Tampilan yang dapat disesuaikan'
                ].map((item, index) => (
                  <div key={index} className="flex items-start">
                    <div className="mt-1 h-5 w-5 rounded-full bg-gradient-to-br from-red-500 to-orange-400 flex-shrink-0" />
                    <p className="ml-4 text-gray-600">{item}</p>
                  </div>
                ))}
              </div>
            </FadeIn>
          </div>
          
          {/* Right Image/Animation */}
          <div className="w-full md:w-1/2">
            <FadeIn direction="left">
              <div className="relative">
                {/* Main feature visual */}
                <div className="w-full aspect-square bg-gradient-to-br from-red-50 to-orange-50 rounded-2xl p-6 md:p-8 shadow-lg border border-red-100 overflow-hidden">
                  {/* Inner content - Simulate UI */}
                  <div className="bg-white h-full w-full rounded-lg shadow-sm p-4 relative">
                    {/* Simulated header */}
                    <div className="h-12 bg-gradient-to-r from-red-500 to-orange-400 rounded-md mb-4 flex items-center px-4">
                      <div className="w-24 h-5 bg-white/20 rounded-md" />
                    </div>
                    
                    {/* Simulated content */}
                    <div className="flex flex-col h-[calc(100%-3rem)] gap-3">
                      <div className="flex gap-3 h-24">
                        <div className="w-1/3 bg-red-50 rounded-md"></div>
                        <div className="w-2/3 bg-orange-50 rounded-md"></div>
                      </div>
                      <div className="flex gap-3 flex-1">
                        <div className="w-2/3 bg-red-50 rounded-md"></div>
                        <div className="w-1/3 bg-orange-50 rounded-md"></div>
                      </div>
                      <div className="h-16 bg-gradient-to-r from-red-100 to-orange-100 rounded-md"></div>
                    </div>
                    
                    {/* Animated elements */}
                    <motion.div 
                      className="absolute top-20 right-12 w-8 h-8 rounded-full bg-red-500 opacity-10"
                      animate={{ 
                        y: [0, 10, 0], 
                        opacity: [0.1, 0.3, 0.1]
                      }}
                      transition={{ 
                        duration: 3, 
                        repeat: Infinity, 
                        ease: "easeInOut" 
                      }}
                    />
                    <motion.div 
                      className="absolute bottom-16 left-10 w-12 h-12 rounded-full bg-orange-500 opacity-10"
                      animate={{ 
                        y: [0, -15, 0], 
                        opacity: [0.1, 0.2, 0.1]
                      }}
                      transition={{ 
                        duration: 4, 
                        repeat: Infinity, 
                        ease: "easeInOut",
                        delay: 1
                      }}
                    />
                  </div>
                </div>
                
                {/* Decorative elements */}
                <div className="absolute -top-10 -right-10 w-28 h-28 rounded-full border border-red-200 opacity-40" />
                <div className="absolute -bottom-6 -left-6 w-20 h-20 rounded-full border border-orange-200 opacity-40" />
                
                {/* Animated circles */}
                <motion.div 
                  className="absolute -top-4 -left-4 w-16 h-16 rounded-full bg-gradient-to-br from-red-500 to-orange-400 opacity-20 blur-md"
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ 
                    duration: 4, 
                    repeat: Infinity,
                    repeatType: "reverse",
                    ease: "easeInOut"
                  }}
                />
                <motion.div 
                  className="absolute -bottom-4 -right-4 w-16 h-16 rounded-full bg-gradient-to-tl from-red-500 to-orange-400 opacity-20 blur-md"
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ 
                    duration: 5, 
                    repeat: Infinity,
                    repeatType: "reverse",
                    ease: "easeInOut",
                    delay: 0.5
                  }}
                />
              </div>
            </FadeIn>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Features;
