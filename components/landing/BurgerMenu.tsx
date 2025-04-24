import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { FaBoxes, FaDesktop, FaChartLine, FaUsers, FaShoppingCart, FaColumns } from 'react-icons/fa';

interface MenuLink {
  name: string;
  href: string;
  icon?: React.ReactNode;
}

const mainLinks: MenuLink[] = [
  { name: 'Dashboard', href: '/dashboard', icon: <FaColumns className="h-5 w-5" /> },
  { name: 'POS', href: '/pos/kasir', icon: <FaDesktop className="h-5 w-5" /> },
  { name: 'Inventory', href: '/inventory', icon: <FaBoxes className="h-5 w-5" /> },
  { name: 'Purchasing', href: '/purchasing', icon: <FaShoppingCart className="h-5 w-5" /> },
  { name: 'Reports', href: '/reports', icon: <FaChartLine className="h-5 w-5" /> },
  { name: 'Users', href: '/staff', icon: <FaUsers className="h-5 w-5" /> },
];

const BurgerMenu = () => {
  const [isOpen, setIsOpen] = useState(false);
  
  // Lock scroll when menu is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  const toggleMenu = () => setIsOpen(!isOpen);

  const menuVariants = {
    closed: {
      x: "100%",
      transition: {
        type: "spring",
        stiffness: 400,
        damping: 40
      }
    },
    open: {
      x: 0,
      transition: {
        type: "spring",
        stiffness: 300,
        damping: 30,
        staggerChildren: 0.1,
        delayChildren: 0.2
      }
    }
  };

  const linkVariants = {
    closed: { x: 20, opacity: 0 },
    open: { x: 0, opacity: 1 }
  };

  const logoVariants = {
    closed: { scale: 1 },
    open: { scale: 1.1 }
  };

  return (
    <>
      {/* Burger Button */}
      <button 
        onClick={toggleMenu} 
        className="fixed top-8 right-8 z-50 flex flex-col items-center justify-center w-12 h-12 bg-white rounded-full shadow-lg group hover:scale-110 transition-all duration-300"
        aria-label="Menu"
      >
        <div className="relative w-6 h-6">
          <span 
            className={`absolute top-1/2 left-0 w-full h-0.5 bg-gradient-to-r from-red-500 to-orange-500 transform transition-all duration-500 ease-in-out ${isOpen ? 'rotate-45' : '-translate-y-1.5'}`}
          />
          <span 
            className={`absolute top-1/2 left-0 w-full h-0.5 bg-gradient-to-r from-red-500 to-orange-500 transform transition-all duration-300 ease-in-out ${isOpen ? 'opacity-0' : 'opacity-100'}`}
          />
          <span 
            className={`absolute top-1/2 left-0 w-full h-0.5 bg-gradient-to-r from-red-500 to-orange-500 transform transition-all duration-500 ease-in-out ${isOpen ? '-rotate-45' : 'translate-y-1.5'}`}
          />
        </div>
      </button>

      {/* Fullscreen Menu */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Overlay */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm z-40"
              onClick={toggleMenu}
            />
            
            {/* Menu content */}
            <motion.div 
              className="fixed inset-y-0 right-0 w-full md:w-2/3 lg:w-1/2 bg-gradient-to-br from-red-600 to-orange-400 text-white p-8 md:p-12 flex flex-col z-50 overflow-y-auto"
              variants={menuVariants}
              initial="closed"
              animate="open"
              exit="closed"
            >
              <div className="flex justify-between items-start mb-12">
                <motion.div 
                  className="text-white" 
                  variants={logoVariants}
                  whileHover={{ scale: 1.05 }}
                >
                  <h2 className="text-3xl md:text-4xl font-extrabold relative">
                    <span className="bg-clip-text text-transparent bg-gradient-to-r from-white to-red-100">FARMANESIA</span>
                    <div className="h-1 w-20 bg-white mt-2 rounded-full"></div>
                  </h2>
                  <p className="mt-2 text-red-100">Sistem Manajemen Apotek Terpadu</p>
                </motion.div>
              </div>

              <nav className="flex-1">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                  {mainLinks.map((link, index) => (
                    <motion.div 
                      key={link.name} 
                      variants={linkVariants}
                      whileHover={{ x: 10 }}
                      className="group"
                    >
                      <Link 
                        href={link.href}
                        className="flex items-center space-x-4 py-4 border-b border-red-400 border-opacity-40 group-hover:border-white transition-all duration-300"
                        onClick={toggleMenu}
                      >
                        <div className="w-10 h-10 rounded-full bg-red-500 bg-opacity-30 flex items-center justify-center group-hover:bg-white group-hover:bg-opacity-20 transition-all duration-300">
                          {link.icon}
                        </div>
                        <span className="text-xl md:text-2xl font-medium">{link.name}</span>
                      </Link>
                    </motion.div>
                  ))}
                </div>
              </nav>
              
              <div className="mt-12">
                <motion.div
                  variants={linkVariants}
                  className="flex space-x-4"
                >
                  <Link 
                    href="/login"
                    className="px-8 py-3 bg-white text-red-600 rounded-lg font-medium hover:bg-red-100 transition-all duration-300"
                    onClick={toggleMenu}
                  >
                    Login
                  </Link>
                  <Link 
                    href="/dashboard"
                    className="px-8 py-3 border border-white rounded-lg font-medium hover:bg-white hover:bg-opacity-10 transition-all duration-300"
                    onClick={toggleMenu}
                  >
                    Dashboard
                  </Link>
                </motion.div>
                <motion.p variants={linkVariants} className="mt-8 text-red-100">
                  &copy; {new Date().getFullYear()} FARMANESIA. All rights reserved.
                </motion.p>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export default BurgerMenu;
