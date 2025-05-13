import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/pages/api/auth/[...nextauth]';

// Types for API request and response
interface AnalysisRequest {
  chiefComplaint: string;
  presentIllnessHistory?: string;
  pastMedicalHistory?: string;
  allergies?: string[];
}

interface AnalysisResponse {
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

// Mock data for demonstration
const mockAnalysisResult: AnalysisResponse = {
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

// Suggested terms based on chief complaint
const generateSuggestions = (text: string) => {
  // In a real implementation, this would use NLP/AI to suggest relevant terms
  if (text.toLowerCase().includes('sakit kepala')) {
    return [
      { text: 'Migrain tanpa aura', confidence: 75, category: 'diagnosis' },
      { text: 'Tension headache', confidence: 65, category: 'diagnosis' },
      { text: 'Nyeri kepala cluster', confidence: 40, category: 'diagnosis' },
      { text: 'Fotofobia', confidence: 60, category: 'symptom' },
      { text: 'Pusing berputar', confidence: 45, category: 'symptom' },
      { text: 'Pemeriksaan funduskopi', confidence: 70, category: 'test' },
      { text: 'CT Scan kepala', confidence: 55, category: 'test' },
    ];
  } else if (text.toLowerCase().includes('sesak')) {
    return [
      { text: 'Asma bronkial', confidence: 70, category: 'diagnosis' },
      { text: 'Bronkitis', confidence: 65, category: 'diagnosis' },
      { text: 'Dispnea', confidence: 80, category: 'symptom' },
      { text: 'Wheezing', confidence: 75, category: 'symptom' },
      { text: 'Spirometri', confidence: 85, category: 'test' },
      { text: 'Rontgen thorax', confidence: 80, category: 'test' },
    ];
  } else if (text.toLowerCase().includes('mual') || text.toLowerCase().includes('muntah')) {
    return [
      { text: 'Gastritis', confidence: 65, category: 'diagnosis' },
      { text: 'Gastroenteritis', confidence: 60, category: 'diagnosis' },
      { text: 'GERD', confidence: 55, category: 'diagnosis' },
      { text: 'Nyeri epigastrium', confidence: 70, category: 'symptom' },
      { text: 'Heartburn', confidence: 65, category: 'symptom' },
      { text: 'Endoskopi', confidence: 75, category: 'test' },
      { text: 'Tes H. pylori', confidence: 70, category: 'test' },
    ];
  }
  
  // Default suggestions if no specific keywords match
  return [
    { text: 'Anamnesis lanjutan diperlukan', confidence: 50, category: 'diagnosis' },
    { text: 'Pemeriksaan fisik menyeluruh', confidence: 60, category: 'test' },
    { text: 'Laboratorium darah lengkap', confidence: 55, category: 'test' },
  ];
};

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  // Check for authorized session
  const session = await getServerSession(req, res, authOptions);
  
  // Only allow POST method
  if (req.method !== 'POST') {
    return res.status(405).json({ 
      error: 'Method Not Allowed',
      message: 'Hanya metode POST yang diperbolehkan'
    });
  }
  
  // Check authentication if not in development
  if (process.env.NODE_ENV !== 'development' && !session) {
    return res.status(401).json({ 
      error: 'Unauthorized',
      message: 'Anda harus login untuk menggunakan fitur ini'
    });
  }

  try {
    // Parse request body
    const { chiefComplaint, presentIllnessHistory, pastMedicalHistory } = req.body as AnalysisRequest;
    
    // Validate required fields
    if (!chiefComplaint || chiefComplaint.length < 5) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'Keluhan utama harus diisi dengan minimal 5 karakter'
      });
    }
    
    // In a real implementation, this would call an external AI/NLP service
    // For now, return mock data with slight delay to simulate processing
    
    // Generate suggestion terms
    const suggestions = generateSuggestions(chiefComplaint);
    
    // Return mock analysis result
    setTimeout(() => {
      return res.status(200).json({
        analysis: mockAnalysisResult,
        suggestions
      });
    }, 500);
  } catch (error) {
    console.error('Error in AI analysis API:', error);
    return res.status(500).json({
      error: 'Internal Server Error',
      message: 'Terjadi kesalahan saat memproses analisis AI'
    });
  }
}
