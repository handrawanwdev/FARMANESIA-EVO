import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { FaPills, FaInfoCircle, FaPlusCircle, FaCheck } from 'react-icons/fa';
import { Product } from '@/modules/inventory/types';

interface AIDrugRecommendationProps {
  diagnoses: Array<{
    id: string;
    code: string;
    name: string;
    type: string;
  }>;
  chiefComplaint?: string;
  onAddMedication: (medication: {
    name: string;
    dose: string;
    route: string;
    frequency: string;
    quantity: number;
    instructions: string;
  }) => void;
}

interface DrugRecommendation {
  name: string;
  confidence: number;
  dosage: string;
  frequency: string;
  route: string;
  quantity: number;
  instructions: string;
  reason: string;
  contraindications?: string;
  stockInfo?: {
    inStock: boolean;
    quantity: number;
    alternatives?: Array<{
      name: string;
      inStock: boolean;
      quantity: number;
    }>;
  };
}

const MOCK_STOCK_INFO: Record<string, { inStock: boolean; quantity: number }> = {
  'Paracetamol 500mg': { inStock: true, quantity: 230 },
  'Ibuprofen 400mg': { inStock: true, quantity: 142 },
  'Amoxicillin 500mg': { inStock: true, quantity: 86 },
  'Cetirizine 10mg': { inStock: true, quantity: 53 },
  'Omeprazole 20mg': { inStock: true, quantity: 75 },
  'Metformin 500mg': { inStock: true, quantity: 120 },
  'Captopril 25mg': { inStock: false, quantity: 0 },
  'Amlodipine 5mg': { inStock: true, quantity: 45 },
  'Simvastatin 20mg': { inStock: true, quantity: 67 },
  'Allopurinol 100mg': { inStock: true, quantity: 38 },
  'Azithromycin 500mg': { inStock: true, quantity: 25 },
  'Dexamethasone 0.5mg': { inStock: true, quantity: 62 },
  'Loratadine 10mg': { inStock: true, quantity: 47 },
  'Metronidazole 500mg': { inStock: true, quantity: 34 },
  'Ciprofloxacin 500mg': { inStock: true, quantity: 28 },
  'Losartan 50mg': { inStock: false, quantity: 0 },
  'Atorvastatin 10mg': { inStock: true, quantity: 56 },
  'Lansoprazole 30mg': { inStock: true, quantity: 43 },
  'Ranitidine 150mg': { inStock: false, quantity: 0 },
  'Clobazam 10mg': { inStock: true, quantity: 32 },
};

const AIDrugRecommendation: React.FC<AIDrugRecommendationProps> = ({
  diagnoses,
  chiefComplaint = '',
  onAddMedication,
}) => {
  const [loading, setLoading] = useState<boolean>(true);
  const [drugRecommendations, setDrugRecommendations] = useState<DrugRecommendation[]>([]);
  const [selectedRecommendations, setSelectedRecommendations] = useState<string[]>([]);
  const [inventory, setInventory] = useState<Product[]>([]);

  // Function to fetch drug recommendations based on diagnoses
  const fetchDrugRecommendations = async () => {
    setLoading(true);
    
    try {
      // In a real implementation, we would call a real API endpoint
      // Here we'll use a mock implementation for demonstration
      
      if (diagnoses.length === 0) {
        setDrugRecommendations([]);
        setLoading(false);
        return;
      }
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Generate recommendations based on diagnoses
      const recommendations: DrugRecommendation[] = [];
      
      // Map common diagnoses to drug recommendations
      diagnoses.forEach(diagnosis => {
        const diagnosisRecommendations = getMedicationForDiagnosis(diagnosis.code, diagnosis.name);
        recommendations.push(...diagnosisRecommendations);
      });
      
      // Add stock information to each recommendation
      const recommendationsWithStock = recommendations.map(rec => {
        const stockInfo = MOCK_STOCK_INFO[rec.name] || { inStock: false, quantity: 0 };
        
        // If the primary medication is not in stock, suggest alternatives
        let alternativeMeds: Array<{ name: string; inStock: boolean; quantity: number }> = [];
        
        if (!stockInfo.inStock) {
          alternativeMeds = getSimilarMedications(rec.name)
            .filter(med => MOCK_STOCK_INFO[med]?.inStock)
            .map(med => ({ 
              name: med, 
              inStock: true, 
              quantity: MOCK_STOCK_INFO[med]?.quantity || 0 
            }));
        }
        
        return {
          ...rec,
          stockInfo: {
            ...stockInfo,
            alternatives: alternativeMeds.length > 0 ? alternativeMeds : undefined
          }
        };
      });
      
      // Sort recommendations by confidence and stock availability
      const sortedRecommendations = recommendationsWithStock.sort((a, b) => {
        // First sort by in-stock status
        if (a.stockInfo?.inStock && !b.stockInfo?.inStock) return -1;
        if (!a.stockInfo?.inStock && b.stockInfo?.inStock) return 1;
        
        // Then by confidence
        return b.confidence - a.confidence;
      });
      
      setDrugRecommendations(sortedRecommendations);
    } catch (error) {
      console.error('Error fetching drug recommendations:', error);
      // Fallback to empty recommendations
      setDrugRecommendations([]);
    } finally {
      setLoading(false);
    }
  };

  // Function to fetch inventory data
  const fetchInventory = async () => {
    try {
      // In a real implementation, we would call the inventory API
      // Here we'll use mock data
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // For now, we're using the mock stock info directly
      // In a real implementation, you would fetch from the actual inventory API
    } catch (error) {
      console.error('Error fetching inventory:', error);
    }
  };

  useEffect(() => {
    fetchInventory();
  }, []);

  useEffect(() => {
    if (diagnoses.length > 0) {
      fetchDrugRecommendations();
    } else {
      setDrugRecommendations([]);
      setLoading(false);
    }
  }, [diagnoses]);

  // Handle adding a medication to the prescription
  const handleAddMedication = (recommendation: DrugRecommendation) => {
    onAddMedication({
      name: recommendation.name,
      dose: recommendation.dosage,
      route: recommendation.route,
      frequency: recommendation.frequency,
      quantity: recommendation.quantity,
      instructions: recommendation.instructions,
    });

    // Mark the recommendation as selected
    setSelectedRecommendations([...selectedRecommendations, recommendation.name]);
  };

  // Helper functions to generate mock responses
  const getMedicationForDiagnosis = (code: string, diagnosisName: string): DrugRecommendation[] => {
    // Standard mapping of ICD-10 codes to medication recommendations
    const medicationMappings: Record<string, DrugRecommendation[]> = {
      // Common Cold / URTI
      'J00': [
        {
          name: 'Paracetamol 500mg',
          confidence: 0.95,
          dosage: '500mg',
          frequency: '3x1',
          route: 'oral',
          quantity: 10,
          instructions: 'Diminum setelah makan',
          reason: 'Mengurangi demam dan nyeri pada pasien dengan common cold',
        },
        {
          name: 'Cetirizine 10mg',
          confidence: 0.85,
          dosage: '10mg',
          frequency: '1x1',
          route: 'oral',
          quantity: 5,
          instructions: 'Diminum sebelum tidur',
          reason: 'Mengurangi gejala alergi seperti hidung tersumbat dan bersin',
        }
      ],
      
      // Acute Pharyngitis
      'J02': [
        {
          name: 'Amoxicillin 500mg',
          confidence: 0.85,
          dosage: '500mg',
          frequency: '3x1',
          route: 'oral',
          quantity: 15,
          instructions: 'Diminum setelah makan, habiskan seluruh resep',
          reason: 'Antibiotik untuk infeksi bakteri pada tenggorokan',
        },
        {
          name: 'Ibuprofen 400mg',
          confidence: 0.9,
          dosage: '400mg',
          frequency: '3x1',
          route: 'oral',
          quantity: 10,
          instructions: 'Diminum setelah makan jika nyeri',
          reason: 'Mengurangi nyeri dan peradangan pada tenggorokan',
        }
      ],
      
      // Gastroenteritis
      'A09': [
        {
          name: 'Loperamide 2mg',
          confidence: 0.8,
          dosage: '2mg',
          frequency: '2x1',
          route: 'oral',
          quantity: 6,
          instructions: 'Diminum setelah setiap diare, maksimal 4 tablet per hari',
          reason: 'Mengurangi frekuensi diare',
        },
        {
          name: 'Metronidazole 500mg',
          confidence: 0.75,
          dosage: '500mg',
          frequency: '3x1',
          route: 'oral',
          quantity: 15,
          instructions: 'Diminum setelah makan, habiskan seluruh resep',
          reason: 'Antibiotik untuk kemungkinan infeksi protozoa atau bakteri anaerob',
        }
      ],
      
      // Hypertension
      'I10': [
        {
          name: 'Amlodipine 5mg',
          confidence: 0.9,
          dosage: '5mg',
          frequency: '1x1',
          route: 'oral',
          quantity: 30,
          instructions: 'Diminum pada waktu yang sama setiap hari',
          reason: 'Calcium-channel blocker untuk menurunkan tekanan darah',
        },
        {
          name: 'Captopril 25mg',
          confidence: 0.85,
          dosage: '25mg',
          frequency: '2x1',
          route: 'oral',
          quantity: 30,
          instructions: 'Diminum 1 jam sebelum makan',
          reason: 'ACE-inhibitor untuk menurunkan tekanan darah',
          contraindications: 'Tidak direkomendasikan untuk pasien hamil',
        }
      ],
      
      // Type 2 Diabetes
      'E11': [
        {
          name: 'Metformin 500mg',
          confidence: 0.95,
          dosage: '500mg',
          frequency: '2x1',
          route: 'oral',
          quantity: 60,
          instructions: 'Diminum dengan makanan untuk mengurangi efek samping GI',
          reason: 'Obat lini pertama untuk diabetes tipe 2',
        }
      ],
      
      // Gastritis
      'K29': [
        {
          name: 'Omeprazole 20mg',
          confidence: 0.9,
          dosage: '20mg',
          frequency: '1x1',
          route: 'oral',
          quantity: 14,
          instructions: 'Diminum 30 menit sebelum makan pagi',
          reason: 'Pump proton inhibitor untuk mengurangi produksi asam lambung',
        }
      ],
      
      // Asthma
      'J45': [
        {
          name: 'Salbutamol Inhaler',
          confidence: 0.95,
          dosage: '100mcg',
          frequency: 'prn',
          route: 'inhalation',
          quantity: 1,
          instructions: '1-2 semprotan saat terjadi sesak napas',
          reason: 'Bronkodilator untuk meredakan gejala asma akut',
        },
        {
          name: 'Prednisone 5mg',
          confidence: 0.8,
          dosage: '5mg',
          frequency: '1x1',
          route: 'oral',
          quantity: 10,
          instructions: 'Diminum di pagi hari setelah makan',
          reason: 'Untuk mengurangi peradangan pada saluran napas',
        }
      ],
      
      // Default for other diagnoses
      'default': [
        {
          name: 'Paracetamol 500mg',
          confidence: 0.75,
          dosage: '500mg',
          frequency: '3x1',
          route: 'oral',
          quantity: 10,
          instructions: 'Diminum setelah makan jika nyeri',
          reason: 'Analgesik dan antipiretik umum',
        }
      ]
    };
    
    // Check if we have specific recommendations for this ICD-10 code
    if (medicationMappings[code]) {
      return medicationMappings[code];
    }
    
    // If no specific recommendation, try to match based on diagnosis name
    if (diagnosisName.toLowerCase().includes('hipertensi')) {
      return medicationMappings['I10'];
    } else if (diagnosisName.toLowerCase().includes('diabetes')) {
      return medicationMappings['E11'];
    } else if (diagnosisName.toLowerCase().includes('asma')) {
      return medicationMappings['J45'];
    } else if (diagnosisName.toLowerCase().includes('gastritis')) {
      return medicationMappings['K29'];
    } else if (diagnosisName.toLowerCase().includes('flu') || diagnosisName.toLowerCase().includes('cold')) {
      return medicationMappings['J00'];
    } else if (diagnosisName.toLowerCase().includes('faringitis')) {
      return medicationMappings['J02'];
    } else if (diagnosisName.toLowerCase().includes('diare') || diagnosisName.toLowerCase().includes('gastroenteritis')) {
      return medicationMappings['A09'];
    }
    
    // Fallback to default recommendation
    return medicationMappings['default'];
  };

  // Get similar medications for alternatives
  const getSimilarMedications = (medicationName: string): string[] => {
    const similarMedications: Record<string, string[]> = {
      'Paracetamol 500mg': ['Ibuprofen 400mg', 'Aspirin 500mg'],
      'Ibuprofen 400mg': ['Paracetamol 500mg', 'Naproxen 250mg'],
      'Amoxicillin 500mg': ['Azithromycin 500mg', 'Cefixime 200mg'],
      'Captopril 25mg': ['Amlodipine 5mg', 'Losartan 50mg'],
      'Losartan 50mg': ['Amlodipine 5mg', 'Captopril 25mg', 'Valsartan 80mg'],
      'Amlodipine 5mg': ['Captopril 25mg', 'Losartan 50mg'],
      'Metformin 500mg': ['Glimepiride 2mg', 'Gliclazide 80mg'],
      'Omeprazole 20mg': ['Lansoprazole 30mg', 'Pantoprazole 40mg'],
      'Ranitidine 150mg': ['Famotidine 40mg', 'Omeprazole 20mg'],
    };
    
    return similarMedications[medicationName] || [];
  };

  // Generate confidence badge based on confidence level
  const getConfidenceBadge = (confidence: number) => {
    if (confidence >= 0.9) {
      return <Badge className="bg-green-600 hover:bg-green-700">Sangat Sesuai</Badge>;
    } else if (confidence >= 0.7) {
      return <Badge className="bg-blue-600 hover:bg-blue-700">Sesuai</Badge>;
    } else {
      return <Badge className="bg-orange-500 hover:bg-orange-600">Mungkin Sesuai</Badge>;
    }
  };

  // Generate stock status badge
  const getStockBadge = (stockInfo?: { inStock: boolean; quantity: number }) => {
    if (!stockInfo) return null;
    
    if (stockInfo.inStock) {
      if (stockInfo.quantity > 50) {
        return <Badge className="bg-green-600 hover:bg-green-700">Stok Tersedia ({stockInfo.quantity})</Badge>;
      } else if (stockInfo.quantity > 10) {
        return <Badge className="bg-blue-600 hover:bg-blue-700">Stok Cukup ({stockInfo.quantity})</Badge>;
      } else {
        return <Badge className="bg-yellow-500 hover:bg-yellow-600">Stok Terbatas ({stockInfo.quantity})</Badge>;
      }
    } else {
      return <Badge className="bg-red-600 hover:bg-red-700">Stok Kosong</Badge>;
    }
  };

  return (
    <Card className="border-red-100 mt-4">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg font-bold text-gray-800 flex items-center space-x-2">
          <FaPills className="text-red-500" />
          <span>Rekomendasi Obat dari AI</span>
        </CardTitle>
        <CardDescription>
          Rekomendasi obat berdasarkan diagnosis pasien dan stok yang tersedia
        </CardDescription>
      </CardHeader>

      <CardContent>
        {loading ? (
          <div className="space-y-4">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        ) : diagnoses.length === 0 ? (
          <div className="p-4 text-center text-gray-500 border border-dashed border-gray-200 rounded-lg">
            Silahkan tambahkan diagnosis untuk mendapatkan rekomendasi obat
          </div>
        ) : drugRecommendations.length === 0 ? (
          <div className="p-4 text-center text-gray-500 border border-dashed border-gray-200 rounded-lg">
            Tidak ada rekomendasi obat untuk diagnosis yang diberikan
          </div>
        ) : (
          <div className="space-y-4">
            {drugRecommendations.map((recommendation, index) => (
              <div 
                key={`${recommendation.name}-${index}`} 
                className={`p-4 border rounded-lg transition-colors ${
                  recommendation.stockInfo?.inStock 
                    ? 'bg-white border-gray-200 hover:border-red-200' 
                    : 'bg-gray-50 border-gray-200'
                }`}
              >
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h4 className="font-medium text-gray-900 flex items-center">
                      {recommendation.name}
                      {recommendation.contraindications && (
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <span>
                                <FaInfoCircle className="ml-2 text-yellow-500" size={14} />
                              </span>
                            </TooltipTrigger>
                            <TooltipContent className="max-w-xs">
                              <p className="text-xs">{recommendation.contraindications}</p>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      )}
                    </h4>
                    <div className="text-sm text-gray-500 mt-1">
                      {recommendation.dosage}, {recommendation.frequency}, {recommendation.route}
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <div className="flex gap-2">
                      {getConfidenceBadge(recommendation.confidence)}
                      {getStockBadge(recommendation.stockInfo)}
                    </div>
                  </div>
                </div>
                
                <div className="mt-2 text-sm text-gray-600">
                  <div><strong>Alasan:</strong> {recommendation.reason}</div>
                  <div><strong>Instruksi:</strong> {recommendation.instructions}</div>
                </div>

                {!recommendation.stockInfo?.inStock && recommendation.stockInfo?.alternatives && recommendation.stockInfo.alternatives.length > 0 && (
                  <div className="mt-2 p-2 bg-blue-50 rounded border border-blue-100">
                    <h5 className="text-sm font-medium text-blue-800">Alternatif yang tersedia:</h5>
                    <div className="mt-1 space-y-1">
                      {recommendation.stockInfo.alternatives.map((alt, idx) => (
                        <div key={idx} className="flex justify-between items-center">
                          <span className="text-sm text-gray-800">{alt.name}</span>
                          <Badge className="bg-green-600 hover:bg-green-700">Stok: {alt.quantity}</Badge>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="mt-3 flex justify-end">
                  {selectedRecommendations.includes(recommendation.name) ? (
                    <Button
                      disabled
                      variant="outline"
                      className="text-green-600 border-green-600"
                    >
                      <FaCheck className="mr-1" size={14} /> Sudah Ditambahkan
                    </Button>
                  ) : (
                    <Button
                      onClick={() => handleAddMedication(recommendation)}
                      disabled={!recommendation.stockInfo?.inStock}
                      className={
                        recommendation.stockInfo?.inStock 
                          ? "bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 text-white" 
                          : "bg-gray-300 text-gray-600 cursor-not-allowed"
                      }
                    >
                      <FaPlusCircle className="mr-1" size={14} />
                      Tambahkan ke Resep
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default AIDrugRecommendation;
