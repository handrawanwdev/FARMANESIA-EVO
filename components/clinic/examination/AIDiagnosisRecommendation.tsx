import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Loader2, Brain, AlertCircle } from 'lucide-react';
import { FaRobot, FaPlus } from 'react-icons/fa';

// Define interfaces for the API response
interface ConditionResponse {
  name: string;
  probability: number;
  description: string;
  symptoms: string[];
  recommendedTests: string[];
  references: Array<{
    title: string;
    source: string;
    url?: string;
  }>;
}

// ICD-10 mapping data for common conditions (simplified for demo)
const icdMappings: Record<string, { code: string; description: string }> = {
  'Migrain': { code: 'G43.9', description: 'Migrain, tidak spesifik' },
  'Tension Headache': { code: 'G44.2', description: 'Sakit kepala tipe tegang' },
  'Gastritis': { code: 'K29.7', description: 'Gastritis, tidak spesifik' },
  'Faringitis': { code: 'J02.9', description: 'Faringitis akut, tidak spesifik' },
  'Asma': { code: 'J45.9', description: 'Asma, tidak spesifik' },
  'Diabetes Mellitus': { code: 'E11.9', description: 'Diabetes melitus tipe 2 tanpa komplikasi' },
  'Hipertensi': { code: 'I10', description: 'Hipertensi esensial (primer)' },
  'GERD': { code: 'K21.9', description: 'Penyakit refluks gastroesofagus tanpa esofagitis' },
  'Common Cold': { code: 'J00', description: 'Nasofaringitis akut [common cold]' },
  'Influenza': { code: 'J11.1', description: 'Influenza dengan manifestasi respiratori lain, virus tidak teridentifikasi' },
  'Bronkitis': { code: 'J40', description: 'Bronkitis, tidak spesifik sebagai akut atau kronis' },
  'Osteoarthritis': { code: 'M19.9', description: 'Osteoartritis, tidak spesifik' },
  'Vertigo': { code: 'H81.1', description: 'Vertigo paroksismal jinak' },
  'Diare': { code: 'A09', description: 'Diare dan gastroenteritis yang diduga karena infeksi' },
};

interface AIDiagnosisRecommendationProps {
  chiefComplaint: string;
  presentIllnessHistory?: string;
  isOpen?: boolean;
  onSelect?: (diagnosis: { code: string; description: string }) => void;
}

interface DiagnosisSuggestion {
  name: string;
  probability: number;
  code: string;
  description: string;
}

const AIDiagnosisRecommendation: React.FC<AIDiagnosisRecommendationProps> = ({
  chiefComplaint,
  presentIllnessHistory,
  isOpen = true,
  onSelect,
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<DiagnosisSuggestion[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen || !chiefComplaint || chiefComplaint.length < 5) {
      setSuggestions([]);
      return;
    }

    const fetchDiagnosisSuggestions = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const response = await fetch('/api/klinik/ai-analysis', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            chiefComplaint,
            presentIllnessHistory,
          }),
        });

        if (!response.ok) {
          throw new Error('Gagal mendapatkan analisis diagnosa');
        }

        const data = await response.json();
        
        // Process and map to ICD codes
        const diagnosisSuggestions = data.analysis?.possibleConditions?.map((condition: ConditionResponse) => {
          // Safely access icdMappings with type checking
          const icdMap = (condition.name && icdMappings[condition.name as keyof typeof icdMappings]) || { 
            code: 'R69', 
            description: 'Sebab morbiditas tidak diketahui dan tidak spesifik' 
          };
          
          return {
            name: condition.name,
            probability: condition.probability,
            code: icdMap.code,
            description: icdMap.description,
          };
        }) || [];
        
        setSuggestions(diagnosisSuggestions);
      } catch (error) {
        console.error('Error fetching diagnosis suggestions:', error);
        setError('Gagal mendapatkan rekomendasi diagnosa. Silakan coba lagi.');
        
        // Fallback to mock data
        const mockSuggestions = [
          {
            name: 'Migrain',
            probability: 75,
            code: 'G43.9',
            description: 'Migrain, tidak spesifik'
          },
          {
            name: 'Tension Headache',
            probability: 60,
            code: 'G44.2',
            description: 'Sakit kepala tipe tegang'
          },
          {
            name: 'Gastritis',
            probability: 45,
            code: 'K29.7',
            description: 'Gastritis, tidak spesifik'
          }
        ];
        
        setSuggestions(mockSuggestions);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDiagnosisSuggestions();
  }, [chiefComplaint, presentIllnessHistory, isOpen]);

  const handleSelect = (suggestion: DiagnosisSuggestion) => {
    if (onSelect) {
      onSelect({
        code: suggestion.code,
        description: suggestion.description
      });
    }
  };

  const getConfidenceBadge = (probability: number) => {
    if (probability >= 70) {
      return <Badge className="bg-green-500">Tinggi ({probability}%)</Badge>;
    } else if (probability >= 50) {
      return <Badge className="bg-amber-500">Sedang ({probability}%)</Badge>;
    } else {
      return <Badge className="bg-gray-500">Rendah ({probability}%)</Badge>;
    }
  };

  if (!isOpen || !chiefComplaint || chiefComplaint.length < 5) {
    return null;
  }

  return (
    <Card className="border-red-100 mb-4">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg font-bold text-gray-800 flex items-center">
          <FaRobot className="mr-2 text-red-500" />
          Diagnosa yang Disarankan AI
          {isLoading && <Loader2 className="ml-2 h-4 w-4 animate-spin text-red-500" />}
        </CardTitle>
        <CardDescription>
          Rekomendasi diagnosa berdasarkan analisis keluhan pasien
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-0">
        {error && (
          <div className="flex items-center p-3 mb-3 bg-amber-50 border border-amber-200 rounded-md">
            <AlertCircle className="h-4 w-4 text-amber-500 mr-2" />
            <p className="text-sm text-amber-700">{error}</p>
          </div>
        )}

        {isLoading ? (
          <div className="flex justify-center py-6">
            <Loader2 className="h-8 w-8 animate-spin text-red-500" />
          </div>
        ) : suggestions.length > 0 ? (
          <div className="space-y-2">
            {suggestions.map((suggestion, index) => (
              <div 
                key={index} 
                className="flex items-center justify-between p-3 border border-gray-200 rounded-md hover:bg-gray-50"
              >
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <div className="font-medium text-gray-900">{suggestion.name}</div>
                    {getConfidenceBadge(suggestion.probability)}
                  </div>
                  <div className="text-sm text-gray-500 mt-1">
                    {suggestion.code} - {suggestion.description}
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  className="ml-4 hover:bg-red-50 hover:text-red-600"
                  onClick={() => handleSelect(suggestion)}
                >
                  <FaPlus className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-6 text-center text-gray-500">
            Tidak ada rekomendasi diagnosa yang tersedia
          </div>
        )}

        <div className="mt-4 pt-4 border-t border-gray-200 text-center">
          <p className="text-xs text-gray-500">
            Rekomendasi ini hanya sebagai alat bantu. Selalu gunakan penilaian klinis Anda dalam mendiagnosis pasien.
          </p>
        </div>
      </CardContent>
    </Card>
  );
};

export default AIDiagnosisRecommendation;
