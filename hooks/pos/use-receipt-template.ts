import { useState, useEffect } from 'react';

export interface ReceiptTemplate {
  id: string;
  name: string;
  header: string;
  footer: string;
  showLogo: boolean;
  showAddress: boolean;
  showPhone: boolean;
  showEmail: boolean;
  showTaxInfo: boolean;
  paperSize: 'A4' | '80mm' | '58mm';
  fontSize: 'small' | 'medium' | 'large';
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ReceiptSettings {
  template: ReceiptTemplate;
  autoPrint: boolean;
  printCopies: number;
  showItemCodes: boolean;
  showDiscounts: boolean;
  showTaxBreakdown: boolean;
  companyInfo: {
    name: string;
    address: string;
    phone: string;
    email: string;
    taxId: string;
  };
}

const defaultTemplate: ReceiptTemplate = {
  id: 'default',
  name: 'Default Template',
  header: 'FARMANESIA PHARMACY',
  footer: 'Terima kasih atas kunjungan Anda',
  showLogo: true,
  showAddress: true,
  showPhone: true,
  showEmail: false,
  showTaxInfo: true,
  paperSize: '80mm',
  fontSize: 'medium',
  isDefault: true,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString()
};

const defaultSettings: ReceiptSettings = {
  template: defaultTemplate,
  autoPrint: false,
  printCopies: 1,
  showItemCodes: true,
  showDiscounts: true,
  showTaxBreakdown: true,
  companyInfo: {
    name: 'FARMANESIA PHARMACY',
    address: 'Jl. Kesehatan No. 123, Jakarta',
    phone: '+62 21 1234567',
    email: 'info@farmanesia.com',
    taxId: '01.234.567.8-901.000'
  }
};

export const useReceiptTemplate = () => {
  const [settings, setSettings] = useState<ReceiptSettings>(defaultSettings);
  const [templates, setTemplates] = useState<ReceiptTemplate[]>([defaultTemplate]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load settings from localStorage on mount
  useEffect(() => {
    try {
      const savedSettings = localStorage.getItem('receipt-settings');
      if (savedSettings) {
        setSettings(JSON.parse(savedSettings));
      }

      const savedTemplates = localStorage.getItem('receipt-templates');
      if (savedTemplates) {
        setTemplates(JSON.parse(savedTemplates));
      }
    } catch (err) {
      console.error('Error loading receipt settings:', err);
      setError('Failed to load receipt settings');
    }
  }, []);

  // Save settings to localStorage
  const saveSettings = (newSettings: ReceiptSettings) => {
    try {
      localStorage.setItem('receipt-settings', JSON.stringify(newSettings));
      setSettings(newSettings);
      setError(null);
    } catch (err) {
      console.error('Error saving receipt settings:', err);
      setError('Failed to save receipt settings');
    }
  };

  // Save templates to localStorage
  const saveTemplates = (newTemplates: ReceiptTemplate[]) => {
    try {
      localStorage.setItem('receipt-templates', JSON.stringify(newTemplates));
      setTemplates(newTemplates);
      setError(null);
    } catch (err) {
      console.error('Error saving receipt templates:', err);
      setError('Failed to save receipt templates');
    }
  };

  // Update receipt settings
  const updateSettings = (updates: Partial<ReceiptSettings>) => {
    const newSettings = { ...settings, ...updates };
    saveSettings(newSettings);
  };

  // Create new template
  const createTemplate = (templateData: Omit<ReceiptTemplate, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newTemplate: ReceiptTemplate = {
      ...templateData,
      id: `template_${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    const newTemplates = [...templates, newTemplate];
    saveTemplates(newTemplates);
    return newTemplate;
  };

  // Update existing template
  const updateTemplate = (id: string, updates: Partial<ReceiptTemplate>) => {
    const newTemplates = templates.map(template => 
      template.id === id 
        ? { ...template, ...updates, updatedAt: new Date().toISOString() }
        : template
    );
    saveTemplates(newTemplates);
  };

  // Delete template
  const deleteTemplate = (id: string) => {
    if (id === 'default') {
      setError('Cannot delete default template');
      return;
    }

    const newTemplates = templates.filter(template => template.id !== id);
    saveTemplates(newTemplates);

    // If deleted template was active, switch to default
    if (settings.template.id === id) {
      updateSettings({ template: defaultTemplate });
    }
  };

  // Set active template
  const setActiveTemplate = (templateId: string) => {
    const template = templates.find(t => t.id === templateId);
    if (template) {
      updateSettings({ template });
    }
  };

  // Generate receipt HTML
  const generateReceiptHTML = (transactionData: any) => {
    const { template, companyInfo, showItemCodes, showDiscounts, showTaxBreakdown } = settings;
    
    return `
      <div class="receipt" style="font-family: monospace; font-size: ${template.fontSize === 'small' ? '12px' : template.fontSize === 'large' ? '16px' : '14px'}; max-width: ${template.paperSize === 'A4' ? '210mm' : template.paperSize === '80mm' ? '80mm' : '58mm'};">
        ${template.showLogo ? '<div class="logo" style="text-align: center; margin-bottom: 10px;">LOGO</div>' : ''}
        <div class="header" style="text-align: center; font-weight: bold; margin-bottom: 10px;">${template.header}</div>
        ${template.showAddress ? `<div class="address" style="text-align: center; margin-bottom: 5px;">${companyInfo.address}</div>` : ''}
        ${template.showPhone ? `<div class="phone" style="text-align: center; margin-bottom: 5px;">${companyInfo.phone}</div>` : ''}
        ${template.showEmail ? `<div class="email" style="text-align: center; margin-bottom: 5px;">${companyInfo.email}</div>` : ''}
        ${template.showTaxInfo ? `<div class="tax-id" style="text-align: center; margin-bottom: 10px;">NPWP: ${companyInfo.taxId}</div>` : ''}
        
        <div class="separator" style="border-top: 1px dashed #000; margin: 10px 0;"></div>
        
        <div class="transaction-info" style="margin-bottom: 10px;">
          <div>No: ${transactionData?.transactionNumber || 'TXN001'}</div>
          <div>Tanggal: ${new Date().toLocaleDateString('id-ID')}</div>
          <div>Kasir: ${transactionData?.cashier || 'Admin'}</div>
        </div>
        
        <div class="separator" style="border-top: 1px dashed #000; margin: 10px 0;"></div>
        
        <div class="items">
          ${transactionData?.items?.map((item: any) => `
            <div class="item" style="margin-bottom: 5px;">
              <div>${item.name} ${showItemCodes ? `(${item.code})` : ''}</div>
              <div style="display: flex; justify-content: space-between;">
                <span>${item.quantity} x ${item.price?.toLocaleString('id-ID')}</span>
                <span>${(item.quantity * item.price)?.toLocaleString('id-ID')}</span>
              </div>
              ${showDiscounts && item.discount ? `<div style="font-size: 12px; color: #666;">Diskon: -${item.discount?.toLocaleString('id-ID')}</div>` : ''}
            </div>
          `).join('') || ''}
        </div>
        
        <div class="separator" style="border-top: 1px dashed #000; margin: 10px 0;"></div>
        
        <div class="totals" style="margin-bottom: 10px;">
          <div style="display: flex; justify-content: space-between;">
            <span>Subtotal:</span>
            <span>${transactionData?.subtotal?.toLocaleString('id-ID') || '0'}</span>
          </div>
          ${showDiscounts && transactionData?.discount ? `
            <div style="display: flex; justify-content: space-between;">
              <span>Diskon:</span>
              <span>-${transactionData.discount.toLocaleString('id-ID')}</span>
            </div>
          ` : ''}
          ${showTaxBreakdown && transactionData?.tax ? `
            <div style="display: flex; justify-content: space-between;">
              <span>PPN (11%):</span>
              <span>${transactionData.tax.toLocaleString('id-ID')}</span>
            </div>
          ` : ''}
          <div style="display: flex; justify-content: space-between; font-weight: bold; border-top: 1px solid #000; padding-top: 5px;">
            <span>Total:</span>
            <span>${transactionData?.total?.toLocaleString('id-ID') || '0'}</span>
          </div>
        </div>
        
        <div class="payment" style="margin-bottom: 10px;">
          <div style="display: flex; justify-content: space-between;">
            <span>Bayar:</span>
            <span>${transactionData?.paid?.toLocaleString('id-ID') || '0'}</span>
          </div>
          <div style="display: flex; justify-content: space-between;">
            <span>Kembali:</span>
            <span>${transactionData?.change?.toLocaleString('id-ID') || '0'}</span>
          </div>
        </div>
        
        <div class="separator" style="border-top: 1px dashed #000; margin: 10px 0;"></div>
        
        <div class="footer" style="text-align: center; margin-top: 10px;">${template.footer}</div>
      </div>
    `;
  };

  // Print receipt
  const printReceipt = (transactionData: any) => {
    const receiptHTML = generateReceiptHTML(transactionData);
    const printWindow = window.open('', '_blank');
    
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>Receipt</title>
            <style>
              body { margin: 0; padding: 20px; }
              @media print {
                body { margin: 0; padding: 0; }
              }
            </style>
          </head>
          <body>
            ${receiptHTML}
            <script>
              window.onload = function() {
                ${settings.autoPrint ? 'window.print();' : ''}
              }
            </script>
          </body>
        </html>
      `);
      printWindow.document.close();
    }
  };

  return {
    settings,
    templates,
    loading,
    error,
    updateSettings,
    createTemplate,
    updateTemplate,
    deleteTemplate,
    setActiveTemplate,
    generateReceiptHTML,
    printReceipt
  };
};
