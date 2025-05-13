import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Loader2, Stethoscope, AlertCircle } from 'lucide-react';
import { FaRobot, FaPlus } from 'react-icons/fa';

interface AIProcedureRecommendationProps {
  diagnoses: Array<{
    code: string;
    description: string;
    type: string;
  }>;
  chiefComplaint?: string;
  isOpen?: boolean;
  onSelect?: (procedure: { name: string; description: string }) => void;
}

interface ProcedureRecommendation {
  name: string;
  description: string;
  relevance: number;
  category: 'diagnostic' | 'therapeutic' | 'monitoring';
}

// Mock procedure recommendations based on ICD-10 codes
const getProcedureRecommendations = (
  diagnoses: Array<{code: string; description: string; type: string}>,
  chiefComplaint?: string
): ProcedureRecommendation[] => {
  const allRecommendations: ProcedureRecommendation[] = [];
  
  // Base recommendations on primary diagnosis code prefixes
  diagnoses.forEach(diagnosis => {
    const code = diagnosis.code;
    const isPrimary = diagnosis.type === 'primary';
    const relevanceBase = isPrimary ? 80 : 60;
    
    // G codes - Neurological conditions
    if (code.startsWith('G')) {
      if (code.startsWith('G43') || code.startsWith('G44')) { // Migraines and headaches
        allRecommendations.push(
          {
            name: 'Pemeriksaan Neurologis',
            description: 'Evaluasi fungsi neurologis, termasuk refleks, kekuatan motorik, dan sensasi',
            relevance: relevanceBase,
            category: 'diagnostic'
          },
          {
            name: 'Evaluasi Pemicu Sakit Kepala',
            description: 'Dokumentasi faktor pemicu seperti makanan, stres, dan pola tidur',
            relevance: relevanceBase - 10,
            category: 'diagnostic'
          },
          {
            name: 'Terapi Relaksasi',
            description: 'Teknik pernapasan dan relaksasi otot untuk mengurangi ketegangan',
            relevance: relevanceBase - 20,
            category: 'therapeutic'
          }
        );
      }
    }
    
    // J codes - Respiratory conditions
    else if (code.startsWith('J')) {
      if (code === 'J45.9') { // Asthma
        allRecommendations.push(
          {
            name: 'Spirometri',
            description: 'Pengukuran fungsi paru untuk mengevaluasi kapasitas pernapasan',
            relevance: relevanceBase,
            category: 'diagnostic'
          },
          {
            name: 'Nebulisasi',
            description: 'Pemberian obat bronkodilator melalui nebulizer untuk melegakan pernapasan',
            relevance: relevanceBase - 5,
            category: 'therapeutic'
          },
          {
            name: 'Edukasi Penggunaan Inhaler',
            description: 'Instruksi penggunaan inhaler yang benar dan pemantauan gejala',
            relevance: relevanceBase - 10,
            category: 'monitoring'
          }
        );
      }
      else if (code.startsWith('J0')) { // URI, common cold
        allRecommendations.push(
          {
            name: 'Pemeriksaan Tenggorokan',
            description: 'Evaluasi visual mukosa tenggorokan dan tonsil',
            relevance: relevanceBase,
            category: 'diagnostic'
          },
          {
            name: 'Terapi Inhalasi Uap',
            description: 'Menghirup uap air hangat untuk meredakan hidung tersumbat',
            relevance: relevanceBase - 15,
            category: 'therapeutic'
          }
        );
      }
    }
    
    // K codes - Digestive conditions
    else if (code.startsWith('K')) {
      if (code.startsWith('K29') || code.startsWith('K30')) { // Gastritis, dyspepsia
        allRecommendations.push(
          {
            name: 'Rapid Test H. Pylori',
            description: 'Tes cepat untuk deteksi infeksi H. pylori',
            relevance: relevanceBase,
            category: 'diagnostic'
          },
          {
            name: 'Konseling Nutrisi',
            description: 'Edukasi pola makan untuk kondisi gastrointestinal',
            relevance: relevanceBase - 15,
            category: 'monitoring'
          }
        );
      }
      else if (code.startsWith('K21')) { // GERD
        allRecommendations.push(
          {
            name: 'Konseling Perubahan Gaya Hidup GERD',
            description: 'Edukasi mengenai posisi tidur, pola makan, dan manajemen gejala GERD',
            relevance: relevanceBase,
            category: 'therapeutic'
          }
        );
      }
    }
    
    // Default recommendations
    allRecommendations.push(
      {
        name: 'Pemeriksaan Tanda Vital',
        description: 'Pengukuran tekanan darah, nadi, suhu, dan respirasi',
        relevance: 70,
        category: 'monitoring'
      },
      {
        name: 'Edukasi Pasien',
        description: 'Penjelasan mengenai kondisi, pengobatan, dan tindak lanjut',
        relevance: 65,
        category: 'monitoring'
      }
    );
  });
  
  // Additional context-based recommendations from chief complaint
  if (chiefComplaint) {
    const complaint = chiefComplaint.toLowerCase();
    
    if (complaint.includes('nyeri') || complaint.includes('sakit')) {
      allRecommendations.push({
        name: 'Evaluasi Skala Nyeri',
        description: 'Penilaian intensitas nyeri menggunakan skala numerik atau visual',
        relevance: 75,
        category: 'diagnostic'
      });
    }
    
    if (complaint.includes('demam')) {
      allRecommendations.push({
        name: 'Pemeriksaan Darah Lengkap',
        description: 'Hitung darah lengkap untuk mengevaluasi infeksi atau kondisi lain',
        relevance: 75,
        category: 'diagnostic'
      });
    }
  }
  
  // Remove duplicates and sort by relevance
  const uniqueRecommendations = allRecommendations.filter((rec, index, self) =>
    index === self.findIndex(r => r.name === rec.name)
  );
  
  return uniqueRecommendations.sort((a, b) => b.relevance - a.relevance);
};

const AIProcedureRecommendation: React.FC<AIProcedureRecommendationProps> = ({
  diagnoses,
  chiefComplaint,
  isOpen = true,
  onSelect,
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [recommendations, setRecommendations] = useState<ProcedureRecommendation[]>([]);

  useEffect(() => {
    if (!isOpen || !diagnoses || diagnoses.length === 0) {
      setRecommendations([]);
      return;
    }

    setIsLoading(true);
    
    // Simulate API call with delay
    setTimeout(() => {
      const procedureRecommendations = getProcedureRecommendations(diagnoses, chiefComplaint);
      setRecommendations(procedureRecommendations);
      setIsLoading(false);
    }, 800);
  }, [diagnoses, chiefComplaint, isOpen]);

  const handleSelect = (procedure: ProcedureRecommendation) => {
    if (onSelect) {
      onSelect({
        name: procedure.name,
        description: procedure.description
      });
    }
  };

  const getRelevanceBadge = (relevance: number) => {
    if (relevance >= 75) {
      return <Badge className="bg-green-500">Tinggi</Badge>;
    } else if (relevance >= 50) {
      return <Badge className="bg-amber-500">Sedang</Badge>;
    } else {
      return <Badge className="bg-gray-500">Rendah</Badge>;
    }
  };
  
  const getCategoryBadge = (category: string) => {
    switch(category) {
      case 'diagnostic':
        return <Badge className="bg-blue-500">Diagnostik</Badge>;
      case 'therapeutic':
        return <Badge className="bg-purple-500">Terapi</Badge>;
      case 'monitoring':
        return <Badge className="bg-teal-500">Monitoring</Badge>;
      default:
        return null;
    }
  };

  if (!isOpen || !diagnoses || diagnoses.length === 0) {
    return null;
  }

  return (
    <Card className="border-red-100 mb-4">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg font-bold text-gray-800 flex items-center">
          <FaRobot className="mr-2 text-red-500" />
          Tindakan yang Disarankan AI
          {isLoading && <Loader2 className="ml-2 h-4 w-4 animate-spin text-red-500" />}
        </CardTitle>
        <CardDescription>
          Rekomendasi tindakan medis berdasarkan diagnosis pasien
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-0">
        {isLoading ? (
          <div className="flex justify-center py-6">
            <Loader2 className="h-8 w-8 animate-spin text-red-500" />
          </div>
        ) : recommendations.length > 0 ? (
          <div className="space-y-2">
            {recommendations.map((recommendation, index) => (
              <div 
                key={index} 
                className="flex items-center justify-between p-3 border border-gray-200 rounded-md hover:bg-gray-50"
              >
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <div className="font-medium text-gray-900">{recommendation.name}</div>
                    <div className="flex space-x-2">
                      {getCategoryBadge(recommendation.category)}
                      {getRelevanceBadge(recommendation.relevance)}
                    </div>
                  </div>
                  <div className="text-sm text-gray-500 mt-1">
                    {recommendation.description}
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  className="ml-4 hover:bg-red-50 hover:text-red-600"
                  onClick={() => handleSelect(recommendation)}
                >
                  <FaPlus className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-6 text-center text-gray-500">
            Tidak ada rekomendasi tindakan yang tersedia
          </div>
        )}

        <div className="mt-4 pt-4 border-t border-gray-200 text-center">
          <p className="text-xs text-gray-500">
            Rekomendasi ini hanya sebagai alat bantu. Selalu gunakan penilaian klinis Anda dalam menentukan tindakan medis.
          </p>
        </div>
      </CardContent>
    </Card>
  );
};

export default AIProcedureRecommendation;
