import React, { createContext, useContext, ReactNode } from 'react';
import { useStocktake } from '../hooks/useStocktake';
import { StocktakeItem, StocktakeSession } from '../services/stocktake-service';
import { Product } from '../components/AutocompleteDropdown';

// Interface untuk StocktakeContext value
interface StocktakeContextValue {
  session: StocktakeSession;
  updateSessionProperty: (key: keyof StocktakeSession, value: any) => void;
  filteredItems: StocktakeItem[];
  statistics: {
    totalItems: number;
    itemsWithVariance: number;
    totalVariance: number;
  };
  isLoading: boolean;
  isSaving: boolean;
  activeFilter: string;
  setActiveFilter: (filter: string) => void;
  showOnlyVariance: boolean;
  setShowOnlyVariance: (show: boolean) => void;
  attachedFile: File | null;
  handleFileAttachment: (file: File | null) => void;
  addItem: (productData: {
    productId: string;
    productName: string;
    sku: string;
    unit: string;
    locationId: string;
    systemStock: number;
    physicalStock: number;
    batchNumber?: string;
    expiryDate?: Date;
    notes?: string;
  }) => void;
  updateItem: (
    itemId: string,
    physicalStock: number,
    reason?: string,
    notes?: string
  ) => void;
  removeItem: (itemId: string) => void;
  searchProducts: (query: string) => Promise<Product[]>;
  getProductStock: (productId: string) => number;
  saveSession: () => Promise<void>;
}

// Membuat context dengan nilai default null
const StocktakeContext = createContext<StocktakeContextValue | null>(null);

// Hook untuk menggunakan StocktakeContext
export const useStocktakeContext = () => {
  const context = useContext(StocktakeContext);
  if (!context) {
    throw new Error('useStocktakeContext must be used within a StocktakeProvider');
  }
  return context;
};

// Props untuk StocktakeProvider
interface StocktakeProviderProps {
  children: ReactNode;
}

// Provider component untuk StocktakeContext
export const StocktakeProvider: React.FC<StocktakeProviderProps> = ({ children }) => {
  const stocktake = useStocktake();
  
  return (
    <StocktakeContext.Provider value={stocktake}>
      {children}
    </StocktakeContext.Provider>
  );
};
