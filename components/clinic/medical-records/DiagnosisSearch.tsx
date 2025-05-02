import React, { useState, useEffect, useRef } from 'react';
import LoadingSpinner from '../../../components/LoadingSpinner';

// Contoh data mock untuk ICD-10
const mockDiagnoses = [
  { code: 'A00.0', description: 'Cholera due to Vibrio cholerae 01, biovar cholerae' },
  { code: 'A00.1', description: 'Cholera due to Vibrio cholerae 01, biovar eltor' },
  { code: 'A00.9', description: 'Cholera, unspecified' },
  { code: 'A01.0', description: 'Typhoid fever' },
  { code: 'A01.1', description: 'Paratyphoid fever A' },
  { code: 'A01.2', description: 'Paratyphoid fever B' },
  { code: 'A01.3', description: 'Paratyphoid fever C' },
  { code: 'A01.4', description: 'Paratyphoid fever, unspecified' },
  { code: 'E10.9', description: 'Type 1 diabetes mellitus without complications' },
  { code: 'E11.9', description: 'Type 2 diabetes mellitus without complications' },
  { code: 'I10', description: 'Essential (primary) hypertension' },
  { code: 'I11.0', description: 'Hypertensive heart disease with heart failure' },
  { code: 'I11.9', description: 'Hypertensive heart disease without heart failure' },
  { code: 'J00', description: 'Acute nasopharyngitis [common cold]' },
  { code: 'J01.0', description: 'Acute maxillary sinusitis' },
  { code: 'J02.0', description: 'Streptococcal pharyngitis' },
  { code: 'J02.9', description: 'Acute pharyngitis, unspecified' },
  { code: 'J03.0', description: 'Streptococcal tonsillitis' },
  { code: 'J03.9', description: 'Acute tonsillitis, unspecified' },
  { code: 'K29.7', description: 'Gastritis, unspecified' },
  { code: 'K30', description: 'Functional dyspepsia' },
];

interface DiagnosisSearchProps {
  onSelect: (diagnosis: { code: string, description: string }) => void;
}

const DiagnosisSearch: React.FC<DiagnosisSearchProps> = ({ onSelect }) => {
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

  // Fungsi pencarian diagnosis
  const searchDiagnosis = async (query: string) => {
    if (!query.trim()) {
      setResults([]);
      return;
    }

    setIsSearching(true);

    try {
      // Gunakan ICD-10 API jika tersedia
      const response = await fetch(`/api/clinic/icd/diagnoses?query=${encodeURIComponent(query)}`);
      
      if (response.ok) {
        const data = await response.json();
        setResults(data.results || []);
      } else {
        // Fallback ke mock data
        const filteredResults = mockDiagnoses.filter(diagnosis => 
          diagnosis.code.toLowerCase().includes(query.toLowerCase()) || 
          diagnosis.description.toLowerCase().includes(query.toLowerCase())
        ).slice(0, 10);
        
        setResults(filteredResults);
      }
    } catch (error) {
      console.error('Error searching diagnoses:', error);
      
      // Fallback ke mock data
      const filteredResults = mockDiagnoses.filter(diagnosis => 
        diagnosis.code.toLowerCase().includes(query.toLowerCase()) || 
        diagnosis.description.toLowerCase().includes(query.toLowerCase())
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
        searchDiagnosis(searchTerm);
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

  // Handler untuk memilih diagnosis
  const handleSelectDiagnosis = (diagnosis: { code: string, description: string }) => {
    onSelect(diagnosis);
    setSearchTerm(`${diagnosis.code} - ${diagnosis.description}`);
    setShowResults(false);
  };

  return (
    <div className="relative" ref={searchRef}>
      <div className="flex">
        <input
          type="text"
          className="shadow-sm focus:ring-orange-500 focus:border-orange-500 block w-full sm:text-sm border-gray-300 rounded-md"
          placeholder="Cari diagnosis berdasarkan kode ICD-10 atau deskripsi..."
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
              {results.map((diagnosis, index) => (
                <li
                  key={index}
                  className="px-4 py-2 hover:bg-orange-50 cursor-pointer"
                  onClick={() => handleSelectDiagnosis(diagnosis)}
                >
                  <div className="font-medium">{diagnosis.code}</div>
                  <div className="text-sm text-gray-600">{diagnosis.description}</div>
                </li>
              ))}
            </ul>
          ) : searchTerm ? (
            <div className="p-4 text-center text-gray-500">
              Tidak ditemukan diagnosis yang sesuai
            </div>
          ) : (
            <div className="p-4 text-center text-gray-500">
              Mulai mengetik untuk mencari diagnosis
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default DiagnosisSearch;
