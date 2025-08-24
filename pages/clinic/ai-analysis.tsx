import React, { useState } from 'react';
import Layout from '@/components/Layout';
import AIAnalysisPanel from '@/components/clinic/examination/AIAnalysisPanel';

export default function AIAnalysisPage() {
  const [selectedSuggestion, setSelectedSuggestion] = useState<string | null>(null);

  // Sample data untuk demo
  const sampleChiefComplaint = "Pasien mengeluhkan sakit kepala yang berlangsung selama 3 hari, disertai mual dan sensitif terhadap cahaya.";
  const samplePresentIllnessHistory = "Sakit kepala dirasakan berdenyut, terutama di sisi kanan kepala. Nyeri bertambah saat beraktivitas dan berkurang saat beristirahat di ruangan gelap. Pasien juga mengalami mual ringan tanpa muntah.";
  const samplePastMedicalHistory = "Pasien memiliki riwayat migren 2 tahun lalu. Tidak ada riwayat hipertensi atau diabetes. Alergi terhadap parasetamol.";

  const handleSuggestionSelect = (suggestion: string) => {
    setSelectedSuggestion(suggestion);
  };

  return (
    <Layout pageTitle="AI Clinical Analysis">
      <div className="container mx-auto px-4 py-6">
        <h1 className="text-2xl font-bold mb-6">AI Clinical Analysis Demo</h1>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <h2 className="text-xl font-semibold">Patient Information</h2>
            <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
              <h3 className="font-medium mb-2">Chief Complaint:</h3>
              <p className="text-gray-700">{sampleChiefComplaint}</p>
            </div>
            
            <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
              <h3 className="font-medium mb-2">Present Illness History:</h3>
              <p className="text-gray-700">{samplePresentIllnessHistory}</p>
            </div>
            
            <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
              <h3 className="font-medium mb-2">Past Medical History:</h3>
              <p className="text-gray-700">{samplePastMedicalHistory}</p>
            </div>

            {selectedSuggestion && (
              <div className="bg-green-50 p-4 rounded-lg border border-green-200 shadow-sm">
                <h3 className="font-medium mb-2 text-green-800">Selected Suggestion:</h3>
                <p className="text-green-700">{selectedSuggestion}</p>
              </div>
            )}
          </div>
          
          <div>
            <AIAnalysisPanel 
              chiefComplaint={sampleChiefComplaint}
              presentIllnessHistory={samplePresentIllnessHistory}
              pastMedicalHistory={samplePastMedicalHistory}
              onSuggestionSelect={handleSuggestionSelect}
            />
          </div>
        </div>
      </div>
    </Layout>
  );
}
