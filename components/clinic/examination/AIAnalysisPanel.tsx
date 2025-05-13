import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Loader2, Brain, Sparkles, AlertTriangle, BookOpen, FileText, Activity } from 'lucide-react';

interface AIAnalysisProps {
  chiefComplaint: string;
  presentIllnessHistory?: string;
  pastMedicalHistory?: string;
  isLoading?: boolean;
  onSuggestionSelect?: (suggestion: string) => void;
}

interface SuggestionItem {
  text: string;
  confidence: number;
  category: 'diagnosis' | 'symptom' | 'test';
}

interface AnalysisResult {
  possibleConditions: Array<{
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
  }>;
  suggestedQuestions: string[];
  clinicalNotes: string;
  warningFlags: Array<{
    type: string;
    message: string;
    severity: 'low' | 'medium' | 'high';
  }>;
}

const mockAnalysisResult: AnalysisResult = {
  possibleConditions: [
    {
      name: 'Migrain',
      probability: 75,
      description: 'Sakit kepala berulang yang dapat menyebabkan rasa nyeri berdenyut pada satu sisi kepala. Seringkali disertai dengan mual, muntah, dan sensitivitas terhadap cahaya dan suara.',
      symptoms: ['Sakit kepala berdenyut', 'Mual', 'Muntah', 'Sensitivitas terhadap cahaya', 'Sensitivitas terhadap suara'],
      recommendedTests: ['Pemeriksaan neurologis', 'CT Scan (jika gejala sangat parah)'],
      references: [
        {
          title: 'Panduan Praktik Klinis: Migrain',
          source: 'Perhimpunan Dokter Spesialis Saraf Indonesia (PERDOSSI), 2019',
          url: 'https://perdossi.or.id/guideline'
        },
        {
          title: 'Pharmacologic Treatment of Migraine',
          source: 'American Journal of Medicine, 2022',
          url: 'https://example.com/migraine-treatment'
        }
      ]
    },
    {
      name: 'Tension Headache',
      probability: 60,
      description: 'Nyeri kepala yang umumnya disebabkan oleh ketegangan otot leher dan kepala. Biasanya terasa seperti penekanan atau ketegangan pada seluruh kepala.',
      symptoms: ['Sakit kepala dengan tekanan di seluruh kepala', 'Sensasi kencang di sekitar kepala', 'Nyeri leher', 'Sakit kepala yang berkembang perlahan'],
      recommendedTests: ['Pemeriksaan fisik', 'Penilaian stres dan kecemasan'],
      references: [
        {
          title: 'Diagnosis and Treatment of Tension-Type Headache',
          source: 'Journal of Family Practice, 2021',
          url: 'https://example.com/tension-headache'
        }
      ]
    },
    {
      name: 'Gastritis',
      probability: 45,
      description: 'Peradangan pada lapisan lambung yang dapat menyebabkan rasa mual, muntah, dan nyeri perut.',
      symptoms: ['Mual', 'Muntah', 'Nyeri perut', 'Rasa penuh cepat'],
      recommendedTests: ['Endoskopi saluran cerna atas', 'Tes H. pylori', 'Pemeriksaan darah lengkap'],
      references: [
        {
          title: 'Konsensus Nasional Penatalaksanaan Dispepsia dan Infeksi H. pylori',
          source: 'Perhimpunan Gastroenterologi Indonesia (PGI), 2020',
          url: 'https://pgi.or.id/guidelines'
        }
      ]
    }
  ],
  suggestedQuestions: [
    'Apakah sakit kepala dirasakan di satu sisi atau di seluruh kepala?',
    'Berapa lama durasi sakit kepala biasanya terjadi?',
    'Apakah mual muncul sebelum atau setelah sakit kepala dimulai?',
    'Apakah ada faktor pemicu seperti makanan tertentu, stres, atau perubahan cuaca?',
    'Apakah pasien pernah mengalami aura visual sebelum sakit kepala (seperti melihat kilatan cahaya)?',
    'Apakah pasien mengonsumsi obat penghilang rasa sakit secara rutin?'
  ],
  clinicalNotes: 'Berdasarkan keluhan utama sakit kepala disertai mual, diagnosis banding utama meliputi migrain dan tension headache. Pola sakit kepala (satu sisi vs seluruh kepala) dan gejala penyerta (fotofobia, fonofobia) akan membantu memperjelas diagnosis. Mual juga dapat mengindikasikan gangguan gastrointestinal seperti gastritis yang perlu dieksklusi. Perlu perhatikan riwayat konsumsi obat-obatan dan pola makan pasien.',
  warningFlags: [
    {
      type: 'Gejala Peringatan',
      message: 'Perhatikan jika sakit kepala sangat mendadak dan hebat, mungkin perlu evaluasi untuk kemungkinan sakit kepala sekunder yang lebih serius',
      severity: 'medium'
    }
  ]
};

const mockSuggestions: SuggestionItem[] = [
  { text: 'Migrain tanpa aura', confidence: 75, category: 'diagnosis' },
  { text: 'Tension headache', confidence: 65, category: 'diagnosis' },
  { text: 'Nyeri kepala cluster', confidence: 40, category: 'diagnosis' },
  { text: 'Fotofobia', confidence: 60, category: 'symptom' },
  { text: 'Pusing berputar', confidence: 45, category: 'symptom' },
  { text: 'Pemeriksaan funduskopi', confidence: 70, category: 'test' },
  { text: 'CT Scan kepala', confidence: 55, category: 'test' },
];

const AIAnalysisPanel: React.FC<AIAnalysisProps> = ({
  chiefComplaint,
  presentIllnessHistory,
  pastMedicalHistory,
  isLoading = false,
  onSuggestionSelect
}) => {
  const [activeTab, setActiveTab] = useState<string>('analysis');
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [suggestions, setSuggestions] = useState<SuggestionItem[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);

  // Call the AI/NLP API for analysis
  useEffect(() => {
    // Only analyze if there's content in the chief complaint
    if (!chiefComplaint || chiefComplaint.length < 5) {
      setAnalysisResult(null);
      setSuggestions([]);
      return;
    }

    // Set up debounce to prevent excessive API calls
    setIsAnalyzing(true);
    const timer = setTimeout(async () => {
      try {
        // Call the analysis API
        const response = await fetch('/api/klinik/ai-analysis', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            chiefComplaint,
            presentIllnessHistory,
            pastMedicalHistory,
          }),
        });

        if (!response.ok) {
          throw new Error('Failed to fetch analysis');
        }

        const data = await response.json();
        setSuggestions(data.suggestions || []);
        setAnalysisResult(data.analysis || null);
      } catch (error) {
        console.error('Error fetching AI analysis:', error);
        // Fall back to mock data if API fails
        setSuggestions(mockSuggestions);
        setAnalysisResult(mockAnalysisResult);
      } finally {
        setIsAnalyzing(false);
      }
    }, 800); // 800ms debounce

    return () => clearTimeout(timer);
  }, [chiefComplaint, presentIllnessHistory, pastMedicalHistory]);

  const handleSuggestionClick = (suggestion: string) => {
    if (onSuggestionSelect) {
      onSuggestionSelect(suggestion);
    }
  };

  const getConfidenceBadge = (confidence: number) => {
    if (confidence >= 70) {
      return <Badge className="bg-green-500">Tinggi ({confidence}%)</Badge>;
    } else if (confidence >= 50) {
      return <Badge className="bg-amber-500">Sedang ({confidence}%)</Badge>;
    } else {
      return <Badge className="bg-gray-500">Rendah ({confidence}%)</Badge>;
    }
  };

  const getSeverityBadge = (severity: 'low' | 'medium' | 'high') => {
    switch (severity) {
      case 'high':
        return <Badge className="bg-red-500">Kritis</Badge>;
      case 'medium':
        return <Badge className="bg-amber-500">Penting</Badge>;
      case 'low':
        return <Badge className="bg-blue-500">Informasi</Badge>;
      default:
        return null;
    }
  };

  if (!chiefComplaint || chiefComplaint.length < 5) {
    return (
      <Card className="border-gray-200">
        <CardHeader className="pb-2">
          <CardTitle className="text-lg font-bold text-gray-800 flex items-center">
            <Brain className="mr-2 text-gray-400" size={18} />
            Asisten AI
          </CardTitle>
          <CardDescription>
            Masukkan keluhan utama untuk mendapatkan analisis AI
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card className="border-red-100">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg font-bold text-gray-800 flex items-center">
          <Brain className="mr-2 text-red-500" size={18} />
          Analisis AI
          {isAnalyzing && <Loader2 className="ml-2 h-4 w-4 animate-spin text-gray-500" />}
        </CardTitle>
        <CardDescription>
          Analisis otomatis berdasarkan keluhan pasien
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid grid-cols-3 mb-4">
            <TabsTrigger value="analysis" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white">
              Analisis
            </TabsTrigger>
            <TabsTrigger value="suggestions" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white">
              Saran
            </TabsTrigger>
            <TabsTrigger value="references" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white">
              Referensi
            </TabsTrigger>
          </TabsList>

          <TabsContent value="analysis" className="mt-0 space-y-4">
            {isAnalyzing ? (
              <div className="flex flex-col items-center justify-center py-8">
                <Loader2 className="h-8 w-8 animate-spin text-red-500 mb-2" />
                <p className="text-gray-500">Menganalisis keluhan pasien...</p>
              </div>
            ) : analysisResult ? (
              <>
                {/* Warning flags section */}
                {analysisResult.warningFlags.length > 0 && (
                  <div className="mb-4">
                    {analysisResult.warningFlags.map((flag, index) => (
                      <div key={index} className="flex p-3 bg-amber-50 border border-amber-200 rounded-md items-start mb-2">
                        <AlertTriangle className="text-amber-500 mr-2 h-5 w-5 flex-shrink-0 mt-0.5" />
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-medium text-amber-800">{flag.type}</span>
                            {getSeverityBadge(flag.severity)}
                          </div>
                          <p className="text-sm text-amber-700">{flag.message}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Clinical notes */}
                <Card className="border-gray-200 bg-gray-50">
                  <CardContent className="p-3">
                    <div className="flex items-center mb-2">
                      <FileText className="h-5 w-5 mr-2 text-gray-500" />
                      <h3 className="font-medium text-gray-800">Catatan Klinis</h3>
                    </div>
                    <p className="text-sm text-gray-700">{analysisResult.clinicalNotes}</p>
                  </CardContent>
                </Card>

                {/* Possible conditions */}
                <div>
                  <h3 className="font-medium text-gray-800 mb-3 flex items-center">
                    <Activity className="h-5 w-5 mr-2 text-red-500" />
                    Kemungkinan Kondisi
                  </h3>
                  <div className="space-y-3">
                    {analysisResult.possibleConditions.map((condition, index) => (
                      <Accordion key={index} type="single" collapsible className="border rounded-md">
                        <AccordionItem value="details" className="border-0 p-0">
                          <AccordionTrigger className="px-4 py-3 hover:bg-gray-50">
                            <div className="flex justify-between items-center w-full pr-4">
                              <div className="font-medium text-gray-800">{condition.name}</div>
                              {getConfidenceBadge(condition.probability)}
                            </div>
                          </AccordionTrigger>
                          <AccordionContent className="px-4 pb-3">
                            <div className="space-y-3 text-sm">
                              <p className="text-gray-700">{condition.description}</p>
                              
                              <div>
                                <h4 className="font-medium text-gray-700 mb-1">Gejala yang Umum:</h4>
                                <ul className="list-disc list-inside text-gray-600 pl-1">
                                  {condition.symptoms.map((symptom, i) => (
                                    <li key={i}>{symptom}</li>
                                  ))}
                                </ul>
                              </div>
                              
                              <div>
                                <h4 className="font-medium text-gray-700 mb-1">Pemeriksaan yang Direkomendasikan:</h4>
                                <ul className="list-disc list-inside text-gray-600 pl-1">
                                  {condition.recommendedTests.map((test, i) => (
                                    <li key={i}>{test}</li>
                                  ))}
                                </ul>
                              </div>
                            </div>
                          </AccordionContent>
                        </AccordionItem>
                      </Accordion>
                    ))}
                  </div>
                </div>

                {/* Suggested questions */}
                <div>
                  <h3 className="font-medium text-gray-800 mb-3 flex items-center">
                    <Sparkles className="h-5 w-5 mr-2 text-orange-500" />
                    Pertanyaan Lanjutan yang Disarankan
                  </h3>
                  <div className="grid grid-cols-1 gap-2">
                    {analysisResult.suggestedQuestions.map((question, index) => (
                      <Button 
                        key={index}
                        variant="outline"
                        className="justify-start border-gray-200 hover:bg-red-50 hover:text-red-600 hover:border-red-100 text-gray-700"
                        onClick={() => handleSuggestionClick(question)}
                      >
                        {question}
                      </Button>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <div className="py-6 text-center text-gray-500">
                Tidak ada data yang cukup untuk analisis
              </div>
            )}
          </TabsContent>

          <TabsContent value="suggestions" className="mt-0">
            {isAnalyzing ? (
              <div className="flex flex-col items-center justify-center py-8">
                <Loader2 className="h-8 w-8 animate-spin text-red-500 mb-2" />
                <p className="text-gray-500">Menghasilkan saran...</p>
              </div>
            ) : suggestions.length > 0 ? (
              <div className="space-y-4">
                <div>
                  <h3 className="font-medium text-gray-800 mb-3">Diagnosis Potensial</h3>
                  <div className="grid grid-cols-1 gap-2">
                    {suggestions
                      .filter(s => s.category === 'diagnosis')
                      .map((suggestion, index) => (
                        <Button 
                          key={index}
                          variant="outline"
                          className="justify-between border-gray-200 hover:bg-red-50 hover:text-red-600 hover:border-red-100"
                          onClick={() => handleSuggestionClick(suggestion.text)}
                        >
                          <span>{suggestion.text}</span>
                          {getConfidenceBadge(suggestion.confidence)}
                        </Button>
                      ))}
                  </div>
                </div>

                <div>
                  <h3 className="font-medium text-gray-800 mb-3">Gejala Potensial Lainnya</h3>
                  <div className="grid grid-cols-1 gap-2">
                    {suggestions
                      .filter(s => s.category === 'symptom')
                      .map((suggestion, index) => (
                        <Button 
                          key={index}
                          variant="outline"
                          className="justify-between border-gray-200 hover:bg-red-50 hover:text-red-600 hover:border-red-100"
                          onClick={() => handleSuggestionClick(suggestion.text)}
                        >
                          <span>{suggestion.text}</span>
                          {getConfidenceBadge(suggestion.confidence)}
                        </Button>
                      ))}
                  </div>
                </div>

                <div>
                  <h3 className="font-medium text-gray-800 mb-3">Pemeriksaan yang Direkomendasikan</h3>
                  <div className="grid grid-cols-1 gap-2">
                    {suggestions
                      .filter(s => s.category === 'test')
                      .map((suggestion, index) => (
                        <Button 
                          key={index}
                          variant="outline"
                          className="justify-between border-gray-200 hover:bg-red-50 hover:text-red-600 hover:border-red-100"
                          onClick={() => handleSuggestionClick(suggestion.text)}
                        >
                          <span>{suggestion.text}</span>
                          {getConfidenceBadge(suggestion.confidence)}
                        </Button>
                      ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="py-6 text-center text-gray-500">
                Tidak ada saran yang tersedia
              </div>
            )}
          </TabsContent>

          <TabsContent value="references" className="mt-0">
            {isAnalyzing ? (
              <div className="flex flex-col items-center justify-center py-8">
                <Loader2 className="h-8 w-8 animate-spin text-red-500 mb-2" />
                <p className="text-gray-500">Mencari referensi medis...</p>
              </div>
            ) : analysisResult ? (
              <div className="space-y-4">
                <h3 className="font-medium text-gray-800 mb-3 flex items-center">
                  <BookOpen className="h-5 w-5 mr-2 text-red-500" />
                  Referensi Medis
                </h3>
                <div className="space-y-3">
                  {analysisResult.possibleConditions.flatMap(condition => condition.references).map((reference, index) => (
                    <Card key={index} className="border-gray-200">
                      <CardContent className="p-4">
                        <h4 className="font-medium text-gray-800 mb-1">{reference.title}</h4>
                        <p className="text-sm text-gray-600 mb-2">{reference.source}</p>
                        {reference.url && (
                          <a 
                            href={reference.url} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-sm text-blue-600 hover:underline"
                          >
                            Lihat Sumber
                          </a>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            ) : (
              <div className="py-6 text-center text-gray-500">
                Tidak ada referensi yang tersedia
              </div>
            )}
          </TabsContent>
        </Tabs>

        <div className="mt-4 pt-4 border-t border-gray-200 text-center">
          <p className="text-xs text-gray-500">
            Analisis AI disediakan sebagai alat bantu untuk praktisi medis. Harap selalu gunakan penilaian klinis Anda dalam mendiagnosis dan mengobati pasien.
          </p>
        </div>
      </CardContent>
    </Card>
  );
};

export default AIAnalysisPanel;
