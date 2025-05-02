import React, { useState, useEffect, useRef } from 'react';
import LoadingSpinner from '../../../components/LoadingSpinner';

// Contoh data mock untuk ICD-9-CM
const mockProcedures = [
  { code: '03.31', description: 'Spinal tap' },
  { code: '03.91', description: 'Injection of anesthetic into spinal canal for analgesia' },
  { code: '03.92', description: 'Injection of other agent into spinal canal' },
  { code: '11.21', description: 'Scraping of cornea for smear or culture' },
  { code: '11.22', description: 'Biopsy of cornea' },
  { code: '12.14', description: 'Other biopsy of iris' },
  { code: '13.41', description: 'Phacoemulsification and aspiration of cataract' },
  { code: '13.59', description: 'Other cataract extraction' },
  { code: '33.22', description: 'Fiber-optic bronchoscopy' },
  { code: '33.24', description: 'Closed [endoscopic] biopsy of bronchus' },
  { code: '34.04', description: 'Insertion of intercostal catheter for drainage' },
  { code: '37.21', description: 'Right heart cardiac catheterization' },
  { code: '37.22', description: 'Left heart cardiac catheterization' },
  { code: '38.93', description: 'Venipuncture for venography' },
  { code: '38.98', description: 'Other puncture of artery' },
  { code: '39.95', description: 'Hemodialysis' },
  { code: '45.16', description: 'Esophagogastroduodenoscopy [EGD] with closed biopsy' },
  { code: '45.23', description: 'Colonoscopy' },
  { code: '45.24', description: 'Flexible sigmoidoscopy' },
  { code: '45.42', description: 'Endoscopic polypectomy of large intestine' },
  { code: '87.03', description: 'Computerized axial tomography of head' },
  { code: '88.01', description: 'Computerized axial tomography of abdomen' },
  { code: '88.38', description: 'Other computerized axial tomography' },
  { code: '88.72', description: 'Diagnostic ultrasound of heart' },
  { code: '93.39', description: 'Other physical therapy' },
  { code: '93.57', description: 'Application of other wound dressing' },
  { code: '93.94', description: 'Respiratory medication administered by nebulizer' },
  { code: '96.04', description: 'Insertion of endotracheal tube' },
  { code: '96.07', description: 'Insertion of other (naso-)gastric tube' },
  { code: '99.04', description: 'Transfusion of packed cells' },
  { code: '99.23', description: 'Injection of steroid' },
  { code: '99.29', description: 'Injection or infusion of other therapeutic or prophylactic substance' }
];

interface ProcedureSearchProps {
  onSelect: (procedure: { code: string, description: string }) => void;
}

const ProcedureSearch: React.FC<ProcedureSearchProps> = ({ onSelect }) => {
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

  // Fungsi pencarian prosedur
  const searchProcedure = async (query: string) => {
    if (!query.trim()) {
      setResults([]);
      return;
    }

    setIsSearching(true);

    try {
      // Gunakan ICD-9-CM API jika tersedia
      const response = await fetch(`/api/clinic/icd/procedures?query=${encodeURIComponent(query)}`);
      
      if (response.ok) {
        const data = await response.json();
        setResults(data.results || []);
      } else {
        // Fallback ke mock data
        const filteredResults = mockProcedures.filter(procedure => 
          procedure.code.toLowerCase().includes(query.toLowerCase()) || 
          procedure.description.toLowerCase().includes(query.toLowerCase())
        ).slice(0, 10);
        
        setResults(filteredResults);
      }
    } catch (error) {
      console.error('Error searching procedures:', error);
      
      // Fallback ke mock data
      const filteredResults = mockProcedures.filter(procedure => 
        procedure.code.toLowerCase().includes(query.toLowerCase()) || 
        procedure.description.toLowerCase().includes(query.toLowerCase())
      ).slice(0, 10);
      
      setResults(filteredResults);
    } finally {
      setIsSearching(false);
    }
  };

  // Debounce pencarian
  useEffect(() => {
    const delaySearch = setTimeout(() => {
      if (searchTerm) {
        searchProcedure(searchTerm);
      } else {
        setResults([]);
      }
    }, 300);

    return () => clearTimeout(delaySearch);
  }, [searchTerm]);

  // Handler untuk perubahan input
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    setShowResults(true);
  };

  // Handler untuk memilih prosedur
  const handleSelectProcedure = (procedure: { code: string, description: string }) => {
    onSelect(procedure);
    setSearchTerm(''); // Reset search field after selection
    setShowResults(false);
  };

  return (
    <div className="relative" ref={searchRef}>
      <div className="flex">
        <input
          type="text"
          className="shadow-sm focus:ring-orange-500 focus:border-orange-500 block w-full sm:text-sm border-gray-300 rounded-md"
          placeholder="Cari tindakan/prosedur berdasarkan kode ICD-9-CM atau deskripsi..."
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
              {results.map((procedure, index) => (
                <li
                  key={index}
                  className="px-4 py-2 hover:bg-orange-50 cursor-pointer"
                  onClick={() => handleSelectProcedure(procedure)}
                >
                  <div className="font-medium">{procedure.code}</div>
                  <div className="text-sm text-gray-600">{procedure.description}</div>
                </li>
              ))}
            </ul>
          ) : searchTerm ? (
            <div className="p-4 text-center text-gray-500">
              Tidak ditemukan prosedur yang sesuai
            </div>
          ) : (
            <div className="p-4 text-center text-gray-500">
              Mulai mengetik untuk mencari prosedur
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ProcedureSearch;
