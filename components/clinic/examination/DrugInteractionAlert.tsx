import React, { useState, useEffect } from 'react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { ScrollArea } from '@/components/ui/scroll-area';
import { FaExclamationTriangle, FaInfoCircle, FaChevronDown, FaChevronUp } from 'react-icons/fa';

interface DrugInteractionAlertProps {
  medications: Array<{
    id: string;
    name: string;
  }>;
}

interface DrugInteraction {
  id: string;
  drugA: string;
  drugB: string;
  severity: 'minor' | 'moderate' | 'major' | 'contraindicated';
  description: string;
  mechanism?: string;
  recommendation?: string;
  sources?: string[];
}

const DrugInteractionAlert: React.FC<DrugInteractionAlertProps> = ({ medications }) => {
  const [loading, setLoading] = useState<boolean>(false);
  const [interactions, setInteractions] = useState<DrugInteraction[]>([]);
  const [isOpen, setIsOpen] = useState<boolean>(false);

  // Fetch drug interactions when medications change
  useEffect(() => {
    const fetchInteractions = async () => {
      if (medications.length < 2) {
        setInteractions([]);
        return;
      }

      setLoading(true);
      
      try {
        const response = await fetch('/api/klinik/drug-interactions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            medications: medications.map(med => med.name),
          }),
        });

        if (!response.ok) {
          throw new Error('Failed to fetch drug interactions');
        }

        const data = await response.json();
        
        if (data.success && data.data.interactions) {
          setInteractions(data.data.interactions);
          
          // Auto-open if there are major interactions
          const hasMajorInteractions = data.data.interactions.some(
            (interaction: DrugInteraction) => 
              interaction.severity === 'major' || interaction.severity === 'contraindicated'
          );
          
          if (hasMajorInteractions) {
            setIsOpen(true);
          }
        } else {
          setInteractions([]);
        }
      } catch (error) {
        console.error('Error fetching drug interactions:', error);
        setInteractions([]);
      } finally {
        setLoading(false);
      }
    };

    fetchInteractions();
  }, [medications]);

  // Grouping interactions by severity
  const groupedInteractions = interactions.reduce<Record<string, DrugInteraction[]>>((groups, interaction) => {
    const key = interaction.severity;
    if (!groups[key]) {
      groups[key] = [];
    }
    groups[key].push(interaction);
    return groups;
  }, {});

  // If no interactions or only one medication, don't show anything
  if ((interactions.length === 0 && !loading) || medications.length < 2) {
    return null;
  }

  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case 'minor':
        return <Badge className="bg-blue-500">Ringan</Badge>;
      case 'moderate': 
        return <Badge className="bg-amber-500">Sedang</Badge>;
      case 'major':
        return <Badge className="bg-red-600">Serius</Badge>;
      case 'contraindicated':
        return <Badge className="bg-black">Kontraindikasi</Badge>;
      default:
        return <Badge className="bg-gray-500">Tidak Diketahui</Badge>;
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'minor':
        return <FaInfoCircle className="text-blue-500" />;
      case 'moderate': 
        return <FaExclamationTriangle className="text-amber-500" />;
      case 'major':
      case 'contraindicated':
        return <FaExclamationTriangle className="text-red-600" />;
      default:
        return <FaInfoCircle className="text-gray-500" />;
    }
  };

  const getAlertVariant = () => {
    if (interactions.some(i => i.severity === 'contraindicated')) {
      return "destructive";
    }
    if (interactions.some(i => i.severity === 'major')) {
      return "destructive";
    }
    if (interactions.some(i => i.severity === 'moderate')) {
      return "warning";
    }
    return "info";
  };

  // Count interactions by severity
  const interactionCounts = {
    contraindicated: interactions.filter(i => i.severity === 'contraindicated').length,
    major: interactions.filter(i => i.severity === 'major').length,
    moderate: interactions.filter(i => i.severity === 'moderate').length,
    minor: interactions.filter(i => i.severity === 'minor').length,
  };

  return (
    <Collapsible
      open={isOpen}
      onOpenChange={setIsOpen}
      className="mb-4 border rounded-lg overflow-hidden"
    >
      <div className={`bg-${getAlertVariant() === 'destructive' ? 'red' : getAlertVariant() === 'warning' ? 'amber' : 'blue'}-50 border-${getAlertVariant() === 'destructive' ? 'red' : getAlertVariant() === 'warning' ? 'amber' : 'blue'}-200`}>
        <CollapsibleTrigger asChild>
          <div className="p-4 cursor-pointer flex justify-between items-center">
            <div className="flex items-center gap-2">
              <FaExclamationTriangle className={`text-${getAlertVariant() === 'destructive' ? 'red' : getAlertVariant() === 'warning' ? 'amber' : 'blue'}-500`} size={20} />
              <div>
                <AlertTitle className="text-gray-800 font-bold">
                  Peringatan Interaksi Obat
                </AlertTitle>
                <AlertDescription className="text-gray-600">
                  {loading ? 'Memeriksa interaksi obat...' : (
                    <span>
                      Ditemukan {interactions.length} interaksi obat
                      {interactionCounts.major + interactionCounts.contraindicated > 0 && 
                        ` (${interactionCounts.major + interactionCounts.contraindicated} serius)`
                      }
                    </span>
                  )}
                </AlertDescription>
              </div>
            </div>
            <div className="flex items-center justify-center w-6 h-6">
              {isOpen ? <FaChevronUp size={16} /> : <FaChevronDown size={16} />}
            </div>
          </div>
        </CollapsibleTrigger>
      </div>

      <CollapsibleContent>
        <ScrollArea className="max-h-[300px]">
          <div className="p-4 space-y-4">
            {/* Major & Contraindicated interactions first */}
            {(groupedInteractions['major'] || groupedInteractions['contraindicated']) && (
              <div className="space-y-3">
                <h3 className="font-bold text-red-600 flex items-center gap-2">
                  <FaExclamationTriangle /> Interaksi Serius
                </h3>
                {[...(groupedInteractions['contraindicated'] || []), ...(groupedInteractions['major'] || [])].map(interaction => (
                  <div key={interaction.id} className="border border-red-200 rounded-md p-3 bg-red-50">
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-semibold text-gray-800">
                        {interaction.drugA} + {interaction.drugB}
                      </h4>
                      {getSeverityBadge(interaction.severity)}
                    </div>
                    <p className="text-sm text-gray-700 mb-2">{interaction.description}</p>
                    {interaction.mechanism && (
                      <p className="text-sm text-gray-600 mb-2"><span className="font-medium">Mekanisme:</span> {interaction.mechanism}</p>
                    )}
                    {interaction.recommendation && (
                      <p className="text-sm text-gray-800"><span className="font-medium">Rekomendasi:</span> {interaction.recommendation}</p>
                    )}
                    {interaction.sources && interaction.sources.length > 0 && (
                      <p className="text-xs text-gray-500 mt-2">
                        <span className="font-medium">Sumber:</span> {interaction.sources.join(', ')}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Moderate interactions */}
            {groupedInteractions['moderate'] && (
              <div className="space-y-3">
                <h3 className="font-bold text-amber-600 flex items-center gap-2">
                  <FaExclamationTriangle /> Interaksi Sedang
                </h3>
                {groupedInteractions['moderate'].map(interaction => (
                  <div key={interaction.id} className="border border-amber-200 rounded-md p-3 bg-amber-50">
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-semibold text-gray-800">
                        {interaction.drugA} + {interaction.drugB}
                      </h4>
                      {getSeverityBadge(interaction.severity)}
                    </div>
                    <p className="text-sm text-gray-700 mb-2">{interaction.description}</p>
                    {interaction.recommendation && (
                      <p className="text-sm text-gray-800"><span className="font-medium">Rekomendasi:</span> {interaction.recommendation}</p>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Minor interactions */}
            {groupedInteractions['minor'] && (
              <div className="space-y-3">
                <h3 className="font-bold text-blue-600 flex items-center gap-2">
                  <FaInfoCircle /> Interaksi Ringan
                </h3>
                {groupedInteractions['minor'].map(interaction => (
                  <div key={interaction.id} className="border border-blue-200 rounded-md p-3 bg-blue-50">
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-semibold text-gray-800">
                        {interaction.drugA} + {interaction.drugB}
                      </h4>
                      {getSeverityBadge(interaction.severity)}
                    </div>
                    <p className="text-sm text-gray-700">{interaction.description}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </ScrollArea>
      </CollapsibleContent>
    </Collapsible>
  );
};

export default DrugInteractionAlert;
