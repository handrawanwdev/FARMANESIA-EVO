import { NextApiRequest, NextApiResponse } from 'next';
import { getSession } from 'next-auth/react';

// Jenis respon API
type ResponseData = {
  success: boolean;
  data?: {
    interactions: DrugInteraction[];
  };
  error?: string;
};

// Interface interaksi obat
export interface DrugInteraction {
  id: string;
  drugA: string;
  drugB: string;
  severity: 'minor' | 'moderate' | 'major' | 'contraindicated';
  description: string;
  mechanism?: string;
  recommendation?: string;
  sources?: string[];
}

// Database interaksi obat untuk pengembangan
const mockDrugInteractions: DrugInteraction[] = [
  {
    id: '1',
    drugA: 'Paracetamol 500mg',
    drugB: 'Ibuprofen 400mg',
    severity: 'minor',
    description: 'Meningkatkan efek analgesik. Umumnya kombinasi aman dan sering diresepkan bersama untuk pengendalian nyeri yang lebih baik.',
    recommendation: 'Boleh dikombinasikan dengan dosis standar untuk pengendalian nyeri.',
    sources: ['British National Formulary']
  },
  {
    id: '2',
    drugA: 'Ciprofloxacin 500mg',
    drugB: 'Dexamethasone 0.5mg',
    severity: 'moderate',
    description: 'Peningkatan risiko tendinitis dan ruptur tendon.',
    mechanism: 'Kortikosteroid meningkatkan risiko tendinopati yang diinduksi oleh fluoroquinolon.',
    recommendation: 'Jika kombinasi diperlukan, pasien harus diinstruksikan untuk menghentikan fluoroquinolon jika terjadi nyeri atau peradangan pada tendon.',
    sources: ['Drug Interactions Facts']
  },
  {
    id: '3',
    drugA: 'Ciprofloxacin 500mg',
    drugB: 'Omeprazole 20mg',
    severity: 'minor',
    description: 'Penurunan kadar ciprofloxacin dalam darah karena penurunan absorpsi.',
    mechanism: 'Omeprazole meningkatkan pH lambung sehingga mengurangi kelarutan ciprofloxacin.',
    recommendation: 'Pisahkan waktu pemberian dengan jarak 2 jam.',
    sources: ['Micromedex']
  },
  {
    id: '4',
    drugA: 'Aspirin 500mg',
    drugB: 'Ibuprofen 400mg',
    severity: 'moderate',
    description: 'Ibuprofen dapat mengurangi efek kardioprotektif aspirin dosis rendah.',
    mechanism: 'Ibuprofen dapat secara kompetitif menghambat efek antiplatelet dari aspirin.',
    recommendation: 'Jika diperlukan, berikan aspirin setidaknya 30 menit sebelum atau 8 jam setelah ibuprofen.',
    sources: ['FDA Drug Safety Communication']
  },
  {
    id: '5',
    drugA: 'Captopril 25mg',
    drugB: 'Amlodipine 5mg',
    severity: 'minor',
    description: 'Penurunan tekanan darah tambahan.',
    mechanism: 'Efek antihipertensi aditif dan potensiasi.',
    recommendation: 'Pantau tekanan darah lebih sering, terutama pada awal pengobatan.',
    sources: ['Drug Interactions Analysis and Management']
  },
  {
    id: '6',
    drugA: 'Metformin 500mg',
    drugB: 'Ciprofloxacin 500mg',
    severity: 'moderate',
    description: 'Berisiko hipoglikemia atau hiperglikemia.',
    mechanism: 'Ciprofloxacin dapat mengubah regulasi glukosa darah.',
    recommendation: 'Pantau kadar glukosa darah lebih sering dan sesuaikan dosis metformin jika diperlukan.',
    sources: ['Micromedex']
  },
  {
    id: '7',
    drugA: 'Clobazam 10mg',
    drugB: 'Omeprazole 20mg',
    severity: 'minor',
    description: 'Peningkatan kadar clobazam dalam darah.',
    mechanism: 'Omeprazole menghambat metabolisme clobazam melalui enzim CYP2C19.',
    recommendation: 'Tidak memerlukan penyesuaian dosis awal, tetapi pantau toksisitas clobazam.',
    sources: ['Lexi-Interact']
  },
  {
    id: '8',
    drugA: 'Simvastatin 20mg',
    drugB: 'Amlodipine 5mg',
    severity: 'moderate',
    description: 'Peningkatan risiko miopati dan rabdomiolisis.',
    mechanism: 'Amlodipine menghambat metabolisme simvastatin melalui enzim CYP3A4.',
    recommendation: 'Batasi dosis simvastatin hingga 20mg per hari saat digunakan bersama amlodipine.',
    sources: ['FDA Drug Safety Communication']
  },
  {
    id: '9',
    drugA: 'Aspirin 500mg',
    drugB: 'Captopril 25mg',
    severity: 'moderate',
    description: 'Penurunan efek antihipertensi captopril dan peningkatan risiko gangguan fungsi ginjal.',
    mechanism: 'NSAID menghambat sintesis prostaglandin renal.',
    recommendation: 'Hindari penggunaan rutin. Jika diperlukan, pantau tekanan darah dan fungsi ginjal secara ketat.',
    sources: ['Drug Interactions Handbook']
  },
  {
    id: '10',
    drugA: 'Losartan 50mg',
    drugB: 'Aspirin 500mg',
    severity: 'moderate',
    description: 'Penurunan efek antihipertensi dan peningkatan risiko gangguan fungsi ginjal.',
    mechanism: 'NSAID menghambat sintesis prostaglandin renal.',
    recommendation: 'Hindari penggunaan rutin. Jika diperlukan, pantau tekanan darah dan fungsi ginjal secara ketat.',
    sources: ['British National Formulary']
  },
  {
    id: '11',
    drugA: 'Amoxicillin 500mg',
    drugB: 'Cetirizine 10mg',
    severity: 'minor',
    description: 'Tidak ada interaksi signifikan yang diketahui.',
    recommendation: 'Tidak ada tindakan khusus yang diperlukan.',
    sources: ['Micromedex']
  },
  {
    id: '12',
    drugA: 'Salbutamol Inhaler',
    drugB: 'Prednisone 5mg',
    severity: 'minor',
    description: 'Peningkatan efek bronkodilator. Kombinasi sering digunakan untuk pengobatan asma.',
    recommendation: 'Tidak ada tindakan khusus yang diperlukan.',
    sources: ['Global Initiative for Asthma (GINA) Guidelines']
  },
  {
    id: '13',
    drugA: 'Metronidazole 500mg',
    drugB: 'Lansoprazole 30mg',
    severity: 'minor',
    description: 'Tidak ada interaksi signifikan yang diketahui.',
    recommendation: 'Tidak ada tindakan khusus yang diperlukan.',
    sources: ['Lexi-Interact']
  },
  {
    id: '14',
    drugA: 'Atorvastatin 10mg',
    drugB: 'Amlodipine 5mg',
    severity: 'minor',
    description: 'Interaksi minimal, jauh lebih aman dibandingkan dengan simvastatin.',
    mechanism: 'Amlodipine hanya menghambat metabolisme atorvastatin secara minimal.',
    recommendation: 'Tidak ada penyesuaian dosis khusus yang diperlukan.',
    sources: ['Drug Interactions Analysis and Management']
  },
  {
    id: '15',
    drugA: 'Loratadine 10mg',
    drugB: 'Azithromycin 500mg',
    severity: 'major',
    description: 'Risiko perpanjangan interval QT dan aritmia jantung.',
    mechanism: 'Kedua obat dapat memperpanjang interval QT secara independen.',
    recommendation: 'Hindari penggunaan bersamaan jika memungkinkan, terutama pada pasien dengan faktor risiko seperti gangguan elektrolit atau penyakit jantung.',
    sources: ['Micromedex']
  },
  {
    id: '16',
    drugA: 'Azithromycin 500mg',
    drugB: 'Ciprofloxacin 500mg',
    severity: 'major',
    description: 'Peningkatan risiko perpanjangan interval QT dan aritmia jantung.',
    mechanism: 'Kedua antibiotik dapat memperpanjang interval QT secara independen.',
    recommendation: 'Hindari kombinasi ini jika memungkinkan, terutama pada pasien dengan faktor risiko aritmia.',
    sources: ['FDA Drug Safety Communication']
  },
  {
    id: '17',
    drugA: 'Allopurinol 100mg',
    drugB: 'Captopril 25mg',
    severity: 'minor',
    description: 'Peningkatan risiko reaksi hipersensitivitas.',
    mechanism: 'Belum sepenuhnya dipahami, kemungkinan karena metabolit aktif captopril.',
    recommendation: 'Pantau ruam kulit dan demam. Hentikan kedua obat jika reaksi hipersensitivitas terjadi.',
    sources: ['Drug Interactions Handbook']
  },
  {
    id: '18',
    drugA: 'Dexamethasone 0.5mg',
    drugB: 'Metformin 500mg',
    severity: 'moderate',
    description: 'Dexamethasone dapat menyebabkan hiperglikemia dan mengurangi efektivitas metformin.',
    mechanism: 'Kortikosteroid meningkatkan glukoneogenesis dan resistensi insulin.',
    recommendation: 'Pantau kadar glukosa darah lebih sering dan sesuaikan dosis metformin jika diperlukan.',
    sources: ['British National Formulary']
  },
  {
    id: '19',
    drugA: 'Paracetamol 500mg',
    drugB: 'Dexamethasone 0.5mg',
    severity: 'minor',
    description: 'Tidak ada interaksi signifikan yang diketahui.',
    recommendation: 'Tidak ada tindakan khusus yang diperlukan.',
    sources: ['Micromedex']
  },
  {
    id: '20',
    drugA: 'Clobazam 10mg',
    drugB: 'Dexamethasone 0.5mg',
    severity: 'minor',
    description: 'Tidak ada interaksi signifikan yang diketahui.',
    recommendation: 'Tidak ada tindakan khusus yang diperlukan.',
    sources: ['Lexi-Interact']
  }
];

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<ResponseData>
) {
  // Verifikasi otentikasi pengguna
  const session = await getSession({ req });
  if (!session) {
    return res.status(401).json({ success: false, error: 'Tidak terautentikasi' });
  }

  // Hanya menerima metode POST
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Metode tidak diizinkan' });
  }

  try {
    // Dapatkan daftar obat dari body request
    const { medications } = req.body;

    if (!medications || !Array.isArray(medications) || medications.length === 0) {
      return res.status(400).json({ 
        success: false, 
        error: 'Daftar obat harus diberikan sebagai array non-kosong' 
      });
    }

    // Cari interaksi antar obat
    const interactions: DrugInteraction[] = [];
    
    // Cek semua kombinasi obat yang mungkin
    for (let i = 0; i < medications.length; i++) {
      for (let j = i + 1; j < medications.length; j++) {
        const drugA = medications[i];
        const drugB = medications[j];
        
        // Cari interaksi di database (secara tidak memperdulikan urutan)
        const interaction = mockDrugInteractions.find(
          inter => (inter.drugA === drugA && inter.drugB === drugB) || 
                  (inter.drugA === drugB && inter.drugB === drugA)
        );
        
        if (interaction) {
          interactions.push(interaction);
        }
      }
    }

    // Kirim hasil
    return res.status(200).json({
      success: true,
      data: {
        interactions
      }
    });

  } catch (error) {
    console.error('Error checking drug interactions:', error);
    return res.status(500).json({ 
      success: false, 
      error: 'Terjadi kesalahan saat memeriksa interaksi obat' 
    });
  }
}
