import React from 'react';

interface FooterProps {
  showSocialLinks?: boolean;
  showCopyrightYear?: boolean;
  companyName?: string;
  version?: string;
  statusOnline?: boolean;
  showAppVersion?: boolean;
  themeColor?: 'orange' | 'blue' | 'green' | 'purple' | 'gray';
}

// Footer component has been removed as requested
const Footer: React.FC<FooterProps> = (props) => {
  // Return null to remove the footer from all layouts
  return null;
};

export default Footer;
