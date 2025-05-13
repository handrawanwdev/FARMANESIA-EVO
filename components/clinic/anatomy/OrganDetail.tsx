import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { BodyPart } from './AnatomyRegions';

interface OrganDetailProps {
  bodyPart: BodyPart;
  onSelect: (symptom: string) => void;
}

const OrganDetail: React.FC<OrganDetailProps> = ({ bodyPart, onSelect }) => {
  return (
    <Card className="border-red-100 mb-4">
      <CardContent className="pt-4">
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-lg font-semibold text-gray-800">{bodyPart.nameId}</h3>
          <Badge className="bg-gradient-to-r from-red-600 to-orange-500">{bodyPart.name}</Badge>
        </div>
        
        <p className="text-sm text-gray-600 mb-4">{bodyPart.descriptionId}</p>
        
        {bodyPart.relatedSymptoms && bodyPart.relatedSymptoms.length > 0 && (
          <div className="mb-3">
            <h4 className="text-sm font-medium mb-2">Gejala Umum:</h4>
            <div className="flex flex-wrap gap-2">
              {bodyPart.relatedSymptoms.map((symptom, index) => (
                <Badge 
                  key={index}
                  className="bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 cursor-pointer"
                  onClick={() => onSelect(symptom)}
                >
                  {symptom}
                </Badge>
              ))}
            </div>
          </div>
        )}
        
        {bodyPart.relatedDiagnoses && bodyPart.relatedDiagnoses.length > 0 && (
          <div>
            <h4 className="text-sm font-medium mb-2">Kemungkinan Diagnosis:</h4>
            <div className="flex flex-wrap gap-2">
              {bodyPart.relatedDiagnoses.map((diagnosis, index) => (
                <Badge 
                  key={index}
                  className="bg-orange-50 hover:bg-orange-100 text-orange-600 border border-orange-200 cursor-pointer"
                  onClick={() => onSelect(diagnosis)}
                >
                  {diagnosis}
                </Badge>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default OrganDetail;
