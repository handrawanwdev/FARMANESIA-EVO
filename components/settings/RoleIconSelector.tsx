import React from 'react';
import { Label } from '@/components/ui/label';
import {
  FaUserCog, FaUserMd, FaUserTie, FaPrescriptionBottleAlt, 
  FaMoneyBillWave, FaUserShield, FaUser, FaUserNurse, 
  FaUserGraduate, FaUserCheck, FaUserTag, FaUserPlus, 
  FaUserAlt, FaUserSecret, FaUsers, FaUsersCog, 
  FaCashRegister, FaBoxes, FaChartBar, FaClipboardCheck,
  FaCog, FaStore, FaTruck, FaHandHoldingMedical
} from 'react-icons/fa';

// Type for icon names
export type IconName = 
  'FaUserCog' | 'FaUserMd' | 'FaUserTie' | 'FaPrescriptionBottleAlt' | 
  'FaMoneyBillWave' | 'FaUserShield' | 'FaUser' | 'FaUserNurse' | 
  'FaUserGraduate' | 'FaUserCheck' | 'FaUserTag' | 'FaUserPlus' | 
  'FaUserAlt' | 'FaUserSecret' | 'FaUsers' | 'FaUsersCog' | 
  'FaCashRegister' | 'FaBoxes' | 'FaChartBar' | 'FaClipboardCheck' | 
  'FaCog' | 'FaStore' | 'FaTruck' | 'FaHandHoldingMedical';

// Available icons for selection
export const availableIcons: Record<IconName, JSX.Element> = {
  'FaUserCog': <FaUserCog />,
  'FaUserMd': <FaUserMd />,
  'FaUserTie': <FaUserTie />,
  'FaPrescriptionBottleAlt': <FaPrescriptionBottleAlt />,
  'FaMoneyBillWave': <FaMoneyBillWave />,
  'FaUserShield': <FaUserShield />,
  'FaUser': <FaUser />,
  'FaUserNurse': <FaUserNurse />,
  'FaUserGraduate': <FaUserGraduate />,
  'FaUserCheck': <FaUserCheck />,
  'FaUserTag': <FaUserTag />,
  'FaUserPlus': <FaUserPlus />,
  'FaUserAlt': <FaUserAlt />,
  'FaUserSecret': <FaUserSecret />,
  'FaUsers': <FaUsers />,
  'FaUsersCog': <FaUsersCog />,
  'FaCashRegister': <FaCashRegister />,
  'FaBoxes': <FaBoxes />,
  'FaChartBar': <FaChartBar />,
  'FaClipboardCheck': <FaClipboardCheck />,
  'FaCog': <FaCog />,
  'FaStore': <FaStore />,
  'FaTruck': <FaTruck />,
  'FaHandHoldingMedical': <FaHandHoldingMedical />
};

// Helper to render any icon with a specific class
export const renderIcon = (iconName: IconName | undefined, className = "w-4 h-4") => {
  if (!iconName || !availableIcons[iconName]) {
    return React.cloneElement(availableIcons['FaUserShield'], { className }); 
  }
  
  return React.cloneElement(availableIcons[iconName], { className });
};

interface RoleIconSelectorProps {
  selectedIcon: IconName;
  onSelectIcon: (iconName: IconName) => void;
  label?: string;
}

const RoleIconSelector = ({ selectedIcon, onSelectIcon, label = "Pilih Icon" }: RoleIconSelectorProps) => {
  return (
    <div className="space-y-2">
      <Label htmlFor="icon">{label}</Label>
      <div className="bg-orange-50 border border-orange-100 rounded-lg p-3">
        <div className="flex items-center space-x-2 mb-3">
          <div className="flex items-center justify-center rounded-full bg-gradient-to-br from-orange-400 to-amber-500 h-8 w-8 text-white">
            {renderIcon(selectedIcon, "w-4 h-4")}
          </div>
          <span className="text-sm font-medium text-gray-700">Icon terpilih</span>
        </div>
        
        <div className="grid grid-cols-6 gap-2 max-h-40 overflow-y-auto pr-2">
          {Object.entries(availableIcons).map(([iconName, icon]) => (
            <div 
              key={iconName}
              onClick={() => onSelectIcon(iconName as IconName)}
              className={`cursor-pointer flex items-center justify-center rounded-md p-2 transition-all ${
                selectedIcon === iconName ? 
                'bg-gradient-to-br from-orange-400 to-amber-500 text-white' : 
                'hover:bg-orange-100 text-gray-600'}`}
            >
              {React.cloneElement(icon, { className: "w-4 h-4" })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default RoleIconSelector;
