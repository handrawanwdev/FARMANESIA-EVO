import React, { useState, useEffect, useRef } from 'react';
import LoadingSpinner from '@/components/LoadingSpinner';

// Mock data untuk obat-obatan
const mockDrugs = [
  { 
    id: 'DRUG001', 
    name: 'Paracetamol 500mg', 
    category: 'Analgesik', 
    form: 'Tablet',
    stockAvailable: 100,
    price: 5000,
    requiresPrescription: false
  },
  { 
    id: 'DRUG002', 
    name: 'Amoxicillin 500mg', 
    category: 'Antibiotik', 
    form: 'Kapsul',
    stockAvailable: 85,
    price: 15000,
    requiresPrescription: true
  },
  { 
    id: 'DRUG003', 
    name: 'Omeprazole 20mg', 
    category: 'Antasida', 
    form: 'Kapsul',
    stockAvailable: 65,
    price: 20000,
    requiresPrescription: true
  },
  { 
    id: 'DRUG004', 
    name: 'Cetirizine 10mg', 
    category: 'Antihistamin', 
    form: 'Tablet',
    stockAvailable: 110,
    price: 8000,
    requiresPrescription: false
  },
  { 
    id: 'DRUG005', 
    name: 'Amlodipine 5mg', 
    category: 'Antihipertensi', 
    form: 'Tablet',
    stockAvailable: 75,
    price: 12000,
    requiresPrescription: true
  },
  { 
    id: 'DRUG006', 
    name: 'Metformin 500mg', 
    category: 'Antidiabetes', 
    form: 'Tablet',
    stockAvailable: 60,
    price: 14000,
    requiresPrescription: true
  },
  { 
    id: 'DRUG007', 
    name: 'Ibuprofen 400mg', 
    category: 'Analgesik', 
    form: 'Tablet',
    stockAvailable: 90,
    price: 7000,
    requiresPrescription: false
  },
  { 
    id: 'DRUG008', 
    name: 'Vitamin C 500mg', 
    category: 'Vitamin', 
    form: 'Tablet',
    stockAvailable: 200,
    price: 3000,
    requiresPrescription: false
  },
  { 
    id: 'DRUG009', 
    name: 'Paracetamol Syrup 120mg/5ml', 
    category: 'Analgesik', 
    form: 'Sirup',
    stockAvailable: 40,
    price: 25000,
    requiresPrescription: false
  },
  { 
    id: 'DRUG010', 
    name: 'Ambroxol 30mg', 
    category: 'Ekspektoran', 
    form: 'Tablet',
    stockAvailable: 55,
    price: 10000,
    requiresPrescription: false
  }
];

interface DrugSearchProps {
  onSelect: (drug: any) => void;
  prescriptionOnly?: boolean;
}

const DrugSearch: React.FC<DrugSearchProps> = ({ onSelect, prescriptionOnly = false }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [results, setResults] = useState<any[]>([]);
  const [showResults, setShowResults] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  // Effect untuk menangani klik di luar komponen
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowResults(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Fungsi pencarian obat
  const searchDrugs = async (query: string) => {
    if (!query.trim()) {
      setResults([]);
      return;
    }

    setIsSearching(true);

    try {
      // Gunakan API obat jika tersedia
      const response = await fetch(`/api/pharmacy/drugs/search?query=${encodeURIComponent(query)}`);
      
      if (response.ok) {
        const data = await response.json();
        let filteredResults = data.results || [];
        
        // Filter berdasarkan kebutuhan resep jika diperlukan
        if (prescriptionOnly) {
          filteredResults = filteredResults.filter((drug: any) => drug.requiresPrescription);
        }
        
        setResults(filteredResults);
      } else {
        // Fallback ke mock data
        let filteredResults = mockDrugs.filter(drug => 
          drug.name.toLowerCase().includes(query.toLowerCase()) || 
          drug.category.toLowerCase().includes(query.toLowerCase())
        );
        
        // Filter berdasarkan kebutuhan resep jika diperlukan
        if (prescriptionOnly) {
          filteredResults = filteredResults.filter(drug => drug.requiresPrescription);
        }
        
        setResults(filteredResults.slice(0, 10));
      }
    } catch (error) {
      console.error('Error searching drugs:', error);
      
      // Fallback ke mock data
      let filteredResults = mockDrugs.filter(drug => 
        drug.name.toLowerCase().includes(query.toLowerCase()) || 
        drug.category.toLowerCase().includes(query.toLowerCase())
      );
      
      // Filter berdasarkan kebutuhan resep jika diperlukan
      if (prescriptionOnly) {
        filteredResults = filteredResults.filter(drug => drug.requiresPrescription);
      }
      
      setResults(filteredResults.slice(0, 10));
    } finally {
      setIsSearching(false);
    }
  };

  // Debounce pencarian
  useEffect(() => {
    const delaySearch = setTimeout(() => {
      if (searchTerm) {
        searchDrugs(searchTerm);
      } else {
        setResults([]);
      }
    }, 300);

    return () => clearTimeout(delaySearch);
  }, [searchTerm, prescriptionOnly]);

  // Handler untuk perubahan input
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    setShowResults(true);
  };

  // Handler untuk memilih obat
  const handleSelectDrug = (drug: any) => {
    onSelect(drug);
    setSearchTerm('');
    setShowResults(false);
  };

  return (
    <div className="relative" ref={searchRef}>
      <div className="flex">
        <input
          type="text"
          className="shadow-sm focus:ring-orange-500 focus:border-orange-500 block w-full sm:text-sm border-gray-300 rounded-md"
          placeholder="Cari obat berdasarkan nama atau kategori..."
          value={searchTerm}
          onChange={handleInputChange}
          onFocus={() => setShowResults(true)}
        />
      </div>
      
      {showResults && (
        <div className="absolute z-10 mt-1 w-full bg-white shadow-lg rounded-md border border-gray-200 max-h-60 overflow-auto">
          {isSearching ? (
            <div className="p-4 flex justify-center">
              <LoadingSpinner size="small" />
            </div>
          ) : results.length > 0 ? (
            <ul className="py-1">
              {results.map((drug, index) => (
                <li
                  key={index}
                  className="px-4 py-2 hover:bg-orange-50 cursor-pointer"
                  onClick={() => handleSelectDrug(drug)}
                >
                  <div className="font-medium">{drug.name}</div>
                  <div className="flex text-sm text-gray-600 justify-between">
                    <span>{drug.category} • {drug.form}</span>
                    <span>Stok: {drug.stockAvailable}</span>
                  </div>
                </li>
              ))}
            </ul>
          ) : searchTerm ? (
            <div className="p-4 text-center text-gray-500">
              Tidak ditemukan obat yang sesuai
            </div>
          ) : (
            <div className="p-4 text-center text-gray-500">
              Mulai mengetik untuk mencari obat
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default DrugSearch;
