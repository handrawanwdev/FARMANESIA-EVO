import React, { useState, useEffect } from 'react';

interface VitalSignsInputProps {
  initialVitalSigns: {
    bloodPressure: { systolic: string, diastolic: string };
    heartRate: string;
    respiratoryRate: string;
    temperature: string;
    oxygenSaturation: string;
    weight: string;
    height: string;
    bmi: string;
  };
  onChange: (vitalSigns: any) => void;
}

const VitalSignsInput: React.FC<VitalSignsInputProps> = ({ initialVitalSigns, onChange }) => {
  const [vitalSigns, setVitalSigns] = useState(initialVitalSigns);

  // Hitung BMI dari berat dan tinggi
  const calculateBMI = () => {
    const weight = parseFloat(vitalSigns.weight);
    const height = parseFloat(vitalSigns.height);

    if (!isNaN(weight) && !isNaN(height) && height > 0) {
      // Tinggi dalam meter untuk penghitungan BMI
      const heightInMeters = height / 100;
      const bmi = (weight / (heightInMeters * heightInMeters)).toFixed(1);
      return bmi;
    }
    return '';
  };

  // Handler untuk perubahan input
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    
    if (name === 'systolic' || name === 'diastolic') {
      setVitalSigns(prev => ({
        ...prev,
        bloodPressure: {
          ...prev.bloodPressure,
          [name]: value
        }
      }));
    } else {
      setVitalSigns(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  // Update BMI jika berat atau tinggi berubah
  useEffect(() => {
    const bmi = calculateBMI();
    
    setVitalSigns(prev => ({
      ...prev,
      bmi
    }));
  }, [vitalSigns.weight, vitalSigns.height]);

  // Kirim perubahan ke parent component
  useEffect(() => {
    onChange(vitalSigns);
  }, [vitalSigns, onChange]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
      {/* Tekanan Darah */}
      <div className="md:col-span-2">
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Tekanan Darah (mmHg)
        </label>
        <div className="flex items-center">
          <input
            type="number"
            name="systolic"
            className="shadow-sm focus:ring-orange-500 focus:border-orange-500 block w-full sm:text-sm border-gray-300 rounded-l-md"
            placeholder="Sistol"
            value={vitalSigns.bloodPressure.systolic}
            onChange={handleInputChange}
            min="0"
            max="300"
          />
          <span className="px-2 py-2 bg-gray-100 border-t border-b border-gray-300">
            /
          </span>
          <input
            type="number"
            name="diastolic"
            className="shadow-sm focus:ring-orange-500 focus:border-orange-500 block w-full sm:text-sm border-gray-300 rounded-r-md"
            placeholder="Diastol"
            value={vitalSigns.bloodPressure.diastolic}
            onChange={handleInputChange}
            min="0"
            max="200"
          />
        </div>
      </div>

      {/* Denyut Jantung */}
      <div>
        <label htmlFor="heartRate" className="block text-sm font-medium text-gray-700 mb-1">
          Denyut Jantung (bpm)
        </label>
        <input
          type="number"
          id="heartRate"
          name="heartRate"
          className="shadow-sm focus:ring-orange-500 focus:border-orange-500 block w-full sm:text-sm border-gray-300 rounded-md"
          placeholder="Denyut per menit"
          value={vitalSigns.heartRate}
          onChange={handleInputChange}
          min="0"
          max="300"
        />
      </div>

      {/* Laju Pernapasan */}
      <div>
        <label htmlFor="respiratoryRate" className="block text-sm font-medium text-gray-700 mb-1">
          Laju Pernapasan (/min)
        </label>
        <input
          type="number"
          id="respiratoryRate"
          name="respiratoryRate"
          className="shadow-sm focus:ring-orange-500 focus:border-orange-500 block w-full sm:text-sm border-gray-300 rounded-md"
          placeholder="Napas per menit"
          value={vitalSigns.respiratoryRate}
          onChange={handleInputChange}
          min="0"
          max="100"
        />
      </div>

      {/* Suhu Badan */}
      <div>
        <label htmlFor="temperature" className="block text-sm font-medium text-gray-700 mb-1">
          Suhu Badan (°C)
        </label>
        <input
          type="number"
          id="temperature"
          name="temperature"
          className="shadow-sm focus:ring-orange-500 focus:border-orange-500 block w-full sm:text-sm border-gray-300 rounded-md"
          placeholder="Dalam derajat Celcius"
          value={vitalSigns.temperature}
          onChange={handleInputChange}
          min="30"
          max="45"
          step="0.1"
        />
      </div>

      {/* Saturasi Oksigen */}
      <div>
        <label htmlFor="oxygenSaturation" className="block text-sm font-medium text-gray-700 mb-1">
          Saturasi Oksigen (%)
        </label>
        <input
          type="number"
          id="oxygenSaturation"
          name="oxygenSaturation"
          className="shadow-sm focus:ring-orange-500 focus:border-orange-500 block w-full sm:text-sm border-gray-300 rounded-md"
          placeholder="SpO2"
          value={vitalSigns.oxygenSaturation}
          onChange={handleInputChange}
          min="0"
          max="100"
        />
      </div>

      {/* Berat Badan */}
      <div>
        <label htmlFor="weight" className="block text-sm font-medium text-gray-700 mb-1">
          Berat Badan (kg)
        </label>
        <input
          type="number"
          id="weight"
          name="weight"
          className="shadow-sm focus:ring-orange-500 focus:border-orange-500 block w-full sm:text-sm border-gray-300 rounded-md"
          placeholder="Kilogram"
          value={vitalSigns.weight}
          onChange={handleInputChange}
          min="0"
          max="500"
          step="0.1"
        />
      </div>

      {/* Tinggi Badan */}
      <div>
        <label htmlFor="height" className="block text-sm font-medium text-gray-700 mb-1">
          Tinggi Badan (cm)
        </label>
        <input
          type="number"
          id="height"
          name="height"
          className="shadow-sm focus:ring-orange-500 focus:border-orange-500 block w-full sm:text-sm border-gray-300 rounded-md"
          placeholder="Sentimeter"
          value={vitalSigns.height}
          onChange={handleInputChange}
          min="0"
          max="300"
        />
      </div>

      {/* BMI */}
      <div>
        <label htmlFor="bmi" className="block text-sm font-medium text-gray-700 mb-1">
          BMI
        </label>
        <input
          type="text"
          id="bmi"
          name="bmi"
          className="shadow-sm bg-gray-50 block w-full sm:text-sm border-gray-300 rounded-md"
          value={vitalSigns.bmi}
          readOnly
        />
        {vitalSigns.bmi && (
          <p className="mt-1 text-xs">
            {parseFloat(vitalSigns.bmi) < 18.5 ? 'Berat badan kurang' :
             parseFloat(vitalSigns.bmi) < 25 ? 'Berat badan normal' :
             parseFloat(vitalSigns.bmi) < 30 ? 'Berat badan berlebih' :
             'Obesitas'}
          </p>
        )}
      </div>
    </div>
  );
};

export default VitalSignsInput;
