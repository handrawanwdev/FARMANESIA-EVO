import { setupApiMocks } from '../../support/api-mocks';

describe('Complete Finance Workflow', () => {
  beforeEach(() => {
    // Setup API mocks
    setupApiMocks();
    
    // Login as pharmacist
    cy.login('pharmacist');
  });

  it('performs an end-to-end finance workflow from currency to tax reporting', () => {
    // Step 1: Set up a new currency
    cy.log('Step 1: Setting up a new currency');
    cy.visit('/finance/currency');
    
    // Verify page loaded correctly with red-orange styling
    cy.get('.border-red-100.shadow-sm.bg-white').should('exist');
    cy.get('.bg-gradient-to-r.from-red-600.to-orange-500').should('exist');
    
    // Add a new currency
    cy.contains('button', 'Add Currency').click();
    cy.get('label').contains('Code').parent().find('input').type('MYR');
    cy.get('label').contains('Name').parent().find('input').type('Malaysian Ringgit');
    cy.get('label').contains('Symbol').parent().find('input').type('RM');
    cy.get('label').contains('Exchange Rate').parent().find('input').clear().type('0.00026');
    cy.contains('button', 'Add').click();
    
    // Verify the currency was added
    cy.contains('Malaysian Ringgit').should('be.visible');
    
    // Step 2: Set up a new payment method
    cy.log('Step 2: Setting up a new payment method');
    cy.visit('/finance/payment-methods');
    
    // Verify page loaded correctly with red-orange styling
    cy.get('.border-red-100.shadow-sm.bg-white').should('exist');
    cy.get('.bg-gradient-to-r.from-red-600.to-orange-500').should('exist');
    
    // Add a new payment method
    cy.contains('button', 'Add Payment Method').click();
    cy.get('label').contains('Name').parent().find('input').type('Maybank QRPay');
    cy.get('label').contains('Type').parent().find('[role="combobox"]').click();
    cy.contains('li', 'QRIS').click();
    cy.get('label').contains('Description').parent().find('input').type('Maybank QR code payment');
    cy.get('label').contains('Fee (%)').parent().find('input').clear().type('1.5');
    cy.get('label').contains('Integration Key').parent().find('input').type('MAYBANK-QR001');
    cy.contains('button', 'Add').click();
    
    // Verify the payment method was added
    cy.contains('Maybank QRPay').should('be.visible');
    
    // Step 3: Record a tax transaction in PPN
    cy.log('Step 3: Recording a tax transaction');
    cy.visit('/finance/tax');
    
    // Verify Tax module loaded with PPN tab active
    cy.get('.border-red-100.shadow-sm.bg-white').should('exist');
    cy.contains('button', 'PPN').should('have.class', 'bg-gradient-to-r');
    
    // Click on PPN transactions tab
    cy.contains('button', 'Transactions').click();
    
    // Add a new transaction
    cy.contains('button', 'Add Transaction').click();
    cy.get('label').contains('Transaction ID').parent().find('input').type('INV-20250430-100');
    cy.get('label').contains('Date').parent().find('input').type('2025-04-30');
    cy.get('label').contains('Type').parent().find('[role="combobox"]').click();
    cy.contains('li', 'Sale').click();
    cy.get('label').contains('Description').parent().find('input').type('Medicine sale using Maybank QRPay');
    cy.get('label').contains('Taxable Amount').parent().find('input').type('5000000');
    cy.get('label').contains('Tax Rate (%)').parent().find('input').type('11');
    cy.contains('button', 'Calculate').click();
    
    // Verify the tax amount calculated correctly
    cy.get('label').contains('Tax Amount').parent().find('input').should('have.value', '550000');
    
    // Save the transaction
    cy.contains('button', 'Save').click();
    
    // Verify transaction saved
    cy.contains('INV-20250430-100').should('be.visible');
    cy.contains('Medicine sale using Maybank QRPay').should('be.visible');
    
    // Step 4: View PPN summary
    cy.log('Step 4: Viewing PPN summary');
    cy.contains('button', 'Summary').click();
    
    // Verify summary data is updated with our new transaction
    cy.contains('Total VAT Collected').parent().should('contain', 'Rp 6,050,000');
    
    // Step 5: Switch to PPh21 and add an employee
    cy.log('Step 5: Switching to PPh21 and managing employees');
    cy.contains('button', 'PPh21').click();
    
    // Verify PPh21 component loaded
    cy.contains('PPh21 (Income Tax)').should('be.visible');
    
    // Go to Employees tab
    cy.contains('button', 'Employees').click();
    
    // Add a new employee
    cy.contains('button', 'Add Employee').click();
    cy.get('label').contains('Employee ID').parent().find('input').type('EMP003');
    cy.get('label').contains('Name').parent().find('input').type('Ahmad Hidayat');
    cy.get('label').contains('Tax ID').parent().find('input').type('45.678.901.2-789.000');
    cy.get('label').contains('Position').parent().find('input').type('Store Manager');
    cy.get('label').contains('Department').parent().find('input').type('Management');
    cy.get('label').contains('Monthly Salary').parent().find('input').type('10000000');
    cy.get('label').contains('Allowances').parent().find('input').type('2000000');
    cy.get('label').contains('Deductions').parent().find('input').type('500000');
    
    // Calculate tax
    cy.contains('button', 'Calculate Tax').click();
    
    // Verify tax calculation
    cy.get('label').contains('Taxable Income').parent().find('input').should('have.value', '11500000');
    cy.get('label').contains('Annual Tax').parent().find('input').should('have.value', '11500000');
    cy.get('label').contains('Monthly Tax').parent().find('input').should('have.value', '958333');
    
    // Save the employee
    cy.contains('button', 'Add').click();
    
    // Verify employee was added
    cy.contains('Ahmad Hidayat').should('be.visible');
    
    // Step 6: Record a tax payment
    cy.log('Step 6: Recording a tax payment');
    cy.contains('button', 'Payments').click();
    
    // Add a new payment
    cy.contains('button', 'Record Payment').click();
    cy.get('label').contains('Payment ID').parent().find('input').type('TAX-PPH21-20250430');
    cy.get('label').contains('Type').parent().find('[role="combobox"]').click();
    cy.contains('li', 'PPh21').click();
    cy.get('label').contains('Description').parent().find('input').type('Monthly income tax payment');
    cy.get('label').contains('Amount').parent().find('input').type('1843333');
    cy.get('label').contains('Date').parent().find('input').type('2025-04-30');
    cy.get('label').contains('Period').parent().find('input').type('Apr 2025');
    cy.get('label').contains('Payment Method').parent().find('[role="combobox"]').click();
    cy.contains('li', 'Bank Transfer').click();
    cy.get('label').contains('Reference').parent().find('input').type('NTPN-987654321');
    
    // Save the payment
    cy.contains('button', 'Record').click();
    
    // Verify payment was recorded
    cy.contains('TAX-PPH21-20250430').should('be.visible');
    cy.contains('Monthly income tax payment').should('be.visible');
    
    // Step 7: Set up integration with tax authority
    cy.log('Step 7: Setting up integration with tax authority');
    cy.visit('/integration/settings');
    
    // Verify page loaded correctly with red-orange styling
    cy.get('.border-red-100.shadow-sm.bg-white').should('exist');
    cy.get('.bg-gradient-to-r.from-red-600.to-orange-500').should('exist');
    
    // Filter to show only Tax Authorities
    cy.contains('button', 'Tax Authorities').click();
    
    // Verify filter applied with red-orange styling
    cy.contains('button', 'Tax Authorities').should('have.class', 'data-[state=active]:bg-gradient-to-r');
    
    // Verify DJP Online integration exists
    cy.contains('DJP Online Tax Integration').should('be.visible');
    
    // Edit the integration to update API key
    cy.contains('tr', 'DJP Online').find('button').filter(':contains("FaEdit")').click();
    
    // Update API key
    cy.get('label').contains('API Key').parent().find('input').clear().type('djp-updated-key-2025');
    
    // Save changes
    cy.contains('button', 'Update').click();
    
    // Verify update was successful
    cy.contains('DJP Online Tax Integration').should('be.visible');
    
    // Step 8: Verify currency conversion works
    cy.log('Step 8: Verifying currency conversion');
    cy.visit('/finance/currency');
    
    // Switch to converter tab
    cy.contains('button', 'Currency Converter').click();
    
    // Perform a currency conversion
    cy.get('label').contains('Amount').parent().find('input').clear().type('10000000');
    cy.get('label').contains('From').parent().find('[role="combobox"]').click();
    cy.contains('li', 'IDR').click();
    cy.get('label').contains('To').parent().find('[role="combobox"]').click();
    cy.contains('li', 'MYR').click();
    
    // Click convert
    cy.contains('button', 'Convert').click();
    
    // Verify conversion result (should be around 2,600 MYR)
    cy.contains('Converted Amount').parent().should('contain', 'RM 2,600');
    
    // Step 9: Generate a tax report
    cy.log('Step 9: Generating a tax report');
    cy.visit('/finance/tax');
    
    // Navigate to Reports tab
    cy.contains('button', 'Reports').click();
    
    // Select report options
    cy.get('label').contains('Report Type').parent().find('[role="combobox"]').click();
    cy.contains('li', 'Monthly VAT Report').click();
    cy.get('label').contains('Period').parent().find('[role="combobox"]').click();
    cy.contains('li', 'Apr 2025').click();
    
    // Generate report
    cy.contains('button', 'Generate Report').click();
    
    // Verify report generated
    cy.contains('Tax Report for Apr 2025').should('be.visible');
    cy.contains('Total VAT Collected').should('be.visible');
    cy.contains('Total VAT Paid').should('be.visible');
    cy.contains('Net VAT Position').should('be.visible');
    
    // Export report
    cy.contains('button', 'Export as PDF').click();
    
    // Verify export success message
    cy.contains('Report exported successfully').should('be.visible');
    
    // Step 10: Verify consistent styling throughout the journey
    cy.log('Step 10: Verifying consistent styling throughout the app');
    
    // Visit each module and verify red-orange styling
    const modules = [
      '/finance/currency',
      '/finance/payment-methods',
      '/finance/tax',
      '/integration/settings'
    ];
    
    modules.forEach(module => {
      cy.visit(module);
      
      // Verify card styling
      cy.get('.border-red-100.shadow-sm.bg-white')
        .should('exist');
      
      // Verify gradient buttons
      cy.get('.bg-gradient-to-r.from-red-600.to-orange-500')
        .should('exist');
        
      // Verify navigation
      cy.get('.hover\\:bg-red-50.hover\\:text-red-600')
        .should('exist');
    });
  });
});
