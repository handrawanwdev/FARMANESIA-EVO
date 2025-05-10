import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/components/ui/use-toast';
import { Brain, Loader2, Calendar, LightbulbIcon } from 'lucide-react';
import { FaRobot } from 'react-icons/fa';

const PharmacyAIAssistant: React.FC = () => {
  const { toast } = useToast();
  const [query, setQuery] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [showComingSoonModal, setShowComingSoonModal] = useState<boolean>(false);

  // Handle query submission
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!query.trim()) {
      toast({
        title: "Input kosong",
        description: "Silakan masukkan keluhan atau pertanyaan kesehatan",
        variant: "destructive",
      });
      return;
    }

    // Show Coming Soon modal
    setShowComingSoonModal(true);
    
    // Clear the input field
    setQuery('');
    
    toast({
      title: "Fitur Segera Hadir",
      description: "Asisten AI akan segera tersedia dalam versi mendatang.",
      variant: "default",
    });
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <Card className="border-red-100 shadow-sm bg-gradient-to-r from-red-50 to-orange-50">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg font-semibold text-gray-800 flex items-center">
              <FaRobot className="mr-2 h-5 w-5 text-red-500" />
              Asisten AI Apotek
            </CardTitle>
            <Button 
              size="sm"
              disabled
              className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 text-white text-xs px-3 py-1 h-8"
            >
              <FaRobot className="mr-1.5 h-3.5 w-3.5" />
              Coming Soon
            </Button>
          </div>
          <CardDescription className="text-sm text-gray-600">
            Masukkan keluhan atau gejala untuk mendapatkan rekomendasi obat dan saran kesehatan.
          </CardDescription>
          <p className="text-xs text-orange-600 mt-1">Fitur ini sedang dalam pengembangan dan akan segera tersedia dalam versi mendatang.</p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-3">
            <Textarea
              placeholder="Contoh: Sakit kepala, demam ringan, dan hidung tersumbat sejak kemarin..."
              className="min-h-[80px] border-red-100 focus:border-red-300 focus:ring-red-200"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <div className="flex justify-end">
              <Button 
                type="submit" 
                disabled={isLoading || !query} 
                className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 text-white"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Menganalisis...
                  </>
                ) : (
                  <>
                    <Brain className="mr-2 h-4 w-4" />
                    Analisis
                  </>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Coming Soon Modal */}
      {showComingSoonModal && (
        <Card className="border-red-100 shadow-sm bg-gradient-to-r from-red-50 to-orange-50">
          <CardContent className="pt-6 pb-6">
            <div className="flex flex-col items-center text-center space-y-4">
              <div className="h-20 w-20 rounded-full bg-gradient-to-r from-red-600 to-orange-500 flex items-center justify-center">
                <FaRobot className="h-10 w-10 text-white" />
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-bold text-gray-800">Asisten AI Segera Hadir!</h3>
                <p className="text-gray-600">
                  Kami sedang mengembangkan Asisten AI Apotek yang akan membantu Anda memberikan rekomendasi obat dan saran kesehatan kepada pelanggan berdasarkan gejala mereka.
                </p>
                <div className="flex space-x-2 pt-2 justify-center">
                  <Badge className="bg-orange-100 text-orange-800">
                    <Calendar className="h-3 w-3 mr-1" />
                    Rilis Q3 2025
                  </Badge>
                  <Badge className="bg-red-100 text-red-800">
                    <LightbulbIcon className="h-3 w-3 mr-1" />
                    Dalam Pengembangan
                  </Badge>
                </div>
              </div>
              <Button 
                onClick={() => setShowComingSoonModal(false)}
                className="mt-4 bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 text-white"
              >
                Kembali
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );


};

export default PharmacyAIAssistant;
