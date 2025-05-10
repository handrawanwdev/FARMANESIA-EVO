import React, { useState } from 'react';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle,
  DialogTrigger,
  DialogFooter
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import PharmacyAIAssistant from './PharmacyAIAssistant';
import CustomerHealthProfile from './CustomerHealthProfile';
import { FaRobot, FaUserCircle, FaHistory } from 'react-icons/fa';
import { Brain } from 'lucide-react';

interface AIAssistantDialogProps {
  customerId?: string;
  customerName?: string;
}

const AIAssistantDialog: React.FC<AIAssistantDialogProps> = ({
  customerId,
  customerName
}) => {
  const [open, setOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<string>('assistant');
  
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button 
          size="sm"
          className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 gap-1"
        >
          <FaRobot className="h-4 w-4" />
          Asisten AI
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center text-xl font-bold text-gray-800">
            <FaRobot className="mr-2 h-5 w-5 text-red-500" />
            Asisten AI Apotek
          </DialogTitle>
        </DialogHeader>
        
        <Tabs defaultValue={activeTab} value={activeTab} onValueChange={setActiveTab} className="w-full mt-2">
          <TabsList className="grid grid-cols-2 h-10 bg-red-50 rounded-lg">
            <TabsTrigger 
              value="assistant" 
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white rounded-md transition-all"
            >
              <Brain className="h-4 w-4 mr-2" />
              Asisten Cerdas
            </TabsTrigger>
            {customerId && (
              <TabsTrigger 
                value="health_profile" 
                className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white rounded-md transition-all"
              >
                <FaUserCircle className="h-4 w-4 mr-2" />
                Profil Kesehatan
              </TabsTrigger>
            )}
          </TabsList>
          
          <TabsContent value="assistant" className="pt-4">
            <PharmacyAIAssistant />
          </TabsContent>
          
          {customerId && (
            <TabsContent value="health_profile" className="pt-4">
              <CustomerHealthProfile 
                customerId={customerId}
                customerName={customerName}
                isOpen={activeTab === 'health_profile'}
                onClose={() => setActiveTab('assistant')}
              />
            </TabsContent>
          )}
        </Tabs>
        
        <DialogFooter className="flex justify-between items-center border-t border-gray-100 pt-4 mt-4">
          <div className="text-xs text-gray-500 flex items-center">
            <FaHistory className="mr-1 h-3 w-3" />
            Otomatis menyimpan riwayat rekomendasi
          </div>
          <Button 
            variant="outline" 
            onClick={() => setOpen(false)}
            className="border-gray-200"
          >
            Tutup
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default AIAssistantDialog;
