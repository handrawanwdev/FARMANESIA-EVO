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
        
        {/* Medical and pharmacy themed ornaments */}
        <div className="absolute right-10 top-10 opacity-10">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-24 w-24" fill="white" viewBox="0 0 24 24">
            <path d="M19 3H5C3.9 3 3 3.9 3 5V19C3 20.1 3.9 21 5 21H19C20.1 21 21 20.1 21 19V5C21 3.9 20.1 3 19 3ZM18 14H14V18H10V14H6V10H10V6H14V10H18V14Z" />
          </svg>
        </div>
        
        <div className="absolute right-40 bottom-8 opacity-10">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-14 w-14" fill="white" viewBox="0 0 24 24">
            <path d="M19 8h-3V3H8v5H5v11h14V8zM10 5h4v3h-4V5zm7 12H7v-7h2v2h6v-2h2v7z" />
          </svg>
        </div>
        
        <div className="absolute left-12 top-10 opacity-10">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16" fill="white" viewBox="0 0 24 24">
            <path d="M19 2l-5 4.5v11l5-4.5V2zM5 2l5 4.5v11L5 13V2zM12 22c3.31 0 6-1.79 6-4s-2.69-4-6-4-6 1.79-6 4 2.69 4 6 4z" />
          </svg>
        </div>
        
        <div className="absolute left-36 top-20 opacity-10">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" fill="white" viewBox="0 0 24 24">
            <path d="M12 2c-5.33 4.55-8 8.48-8 11.8 0 4.98 3.8 8.2 8 8.2s8-3.22 8-8.2c0-3.32-2.67-7.25-8-11.8zm-1 16.91c-.4-.33-.75-.7-1.05-1.1l2.05-2.05c.8.21 1.5.54 2.1.97-1.02.97-2.06 1.69-3.1 2.18z" />
            <path d="M13 7h-2v2h-2v2h2v2h2v-2h2V9h-2z" />
          </svg>
        </div>
        
        <div className="relative py-6 px-6 sm:px-8 z-10">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-4">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold text-white mb-1 font-sans flex items-center">
                {title !== 'Manajemen Produk' && (
                  <span className="bg-gradient-to-r from-red-600 to-orange-600 p-1.5 rounded-lg shadow-md mr-2 relative overflow-hidden group transition-all duration-300 hover:shadow-lg">
                    {/* Default inventory icon for all other pages */}
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7 relative z-10 transition-transform duration-300 group-hover:scale-110" viewBox="0 0 24 24" fill="none" stroke="white">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
                    </svg>
                    <div className="absolute top-0 -inset-full h-full w-1/2 z-5 block transform -skew-x-12 bg-gradient-to-r from-transparent to-white opacity-20 group-hover:animate-shine"></div>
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
