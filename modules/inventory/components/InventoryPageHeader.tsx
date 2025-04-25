import React from "react";
import { Button } from "@/components/ui/button";
import { FaPlus } from "react-icons/fa";

interface InventoryPageHeaderProps {
  title: string;
  subtitle: string;
  actionButtons?: React.ReactNode;
  onAddProduct?: () => void;
  gradient?: boolean;
}

const InventoryPageHeader: React.FC<InventoryPageHeaderProps> = ({
  title,
  subtitle,
  actionButtons,
  onAddProduct,
  gradient = true
}) => {
  if (gradient) {
    return (
      <div className="relative mb-6 overflow-hidden bg-gradient-to-r from-red-600 to-orange-500 rounded-xl shadow-lg border border-red-200">
        {/* Decorative circular elements with subtle blur effects */}
        <div className="absolute right-0 top-0 w-72 h-72 rounded-full bg-gradient-to-br from-orange-300 to-red-400 opacity-20 blur-2xl transform translate-x-16 -translate-y-16"></div>
        <div className="absolute left-0 bottom-0 w-48 h-48 rounded-full bg-gradient-to-tr from-red-400 to-orange-300 opacity-20 blur-xl transform -translate-x-8 translate-y-12"></div>
        
        <div className="relative py-6 px-6 sm:px-8 z-10">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-4">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold text-white mb-1 font-sans flex items-center">
                {title !== 'Manajemen Produk' && (
                  <span className="bg-white p-1.5 rounded-lg shadow-md text-transparent bg-clip-text bg-gradient-to-r from-red-600 to-orange-600 mr-2">
                    {/* Default inventory icon for all other pages */}
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
                    </svg>
                  </span>
                )}
                {title === 'Manajemen Produk' && (
                  <span className="bg-gradient-to-r from-red-600 to-orange-600 p-1.5 rounded-lg shadow-md mr-2 relative overflow-hidden group transition-all duration-300 hover:shadow-lg">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7 relative z-10 transition-transform duration-300 group-hover:scale-110" viewBox="0 0 24 24" fill="none" stroke="white">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M16 4h2a2 2 0 012 2v14a2 2 0 01-2 2H6a2 2 0 01-2-2V6a2 2 0 012-2h2"></path>
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M14 2H10a2 2 0 00-2 2v2h8V4a2 2 0 00-2-2z"></path>
                      <circle cx="12" cy="14" r="4" fill="white"></circle>
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 10v8" fill="none"></path>
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M8 14h8" fill="none"></path>
                    </svg>
                    <div className="absolute top-0 -inset-full h-full w-1/2 z-5 block transform -skew-x-12 bg-gradient-to-r from-transparent to-white opacity-20 group-hover:animate-shine"></div>
                  </span>
                )}
                {title}
              </h2>
              <p className="text-red-50 text-base max-w-lg font-sans leading-relaxed">
                {subtitle}
              </p>
            </div>
            {title === 'Manajemen Produk' && onAddProduct ? (
              <div>
                <Button 
                  className="text-sm bg-gradient-to-r from-orange-500 to-red-500 text-white hover:from-orange-600 hover:to-red-600 font-medium"
                  onClick={onAddProduct}
                >
                  <FaPlus className="mr-1.5 h-3.5 w-3.5" /> Tambah Produk
                </Button>
              </div>
            ) : actionButtons && (
              <div className="flex flex-wrap gap-2">
                {actionButtons}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mb-6">
      <h1 className="text-2xl md:text-3xl font-bold text-gray-800 mb-2 font-sans">{title}</h1>
      <p className="text-gray-600 text-base font-sans leading-relaxed">{subtitle}</p>
      {actionButtons && (
        <div className="flex flex-wrap gap-2 mt-4">
          {actionButtons}
        </div>
      )}
    </div>
  );
};

export default InventoryPageHeader;
