import React from 'react';
import { FaHeart } from 'react-icons/fa';

interface FooterProps {
  themeColor?: 'orange' | 'blue' | 'green' | 'purple' | 'gray';
}

// Footer component has been removed as requested
const Footer: React.FC<FooterProps> = ({ themeColor = 'gray' }) => {
  // Return null to remove the footer from all layouts
  return null;
};

export default Footer;
