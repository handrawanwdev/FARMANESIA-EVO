describe('Tax Module', () => {
  beforeEach(() => {
    // Login as pharmacist (since they have access to inventory and finance)
    cy.login('pharmacist');
    
    // Navigate to Tax module
    cy.visit('/finance/tax');
    
    // Verify the page has loaded by checking horizontal navigation
    cy.get('.border-red-100.shadow-sm.bg-white').should('be.visible');
  });

  it('displays the horizontal navigation with correct red-orange styling', () => {
    // Check if the horizontal navigation has red-orange styling for active items
    cy.get('.bg-gradient-to-r.from-red-600.to-orange-500')
      .should('exist');
    
    // Verify all tax navigation items are present
    const taxNavItems = ['PPN', 'PPh21', 'PPh Badan', 'Faktur Pajak', 'DJP Online', 'Laporan Pajak'];
    
    taxNavItems.forEach(item => {
      cy.contains('button', item).should('be.visible');
    });
    
    // Verify active item (PPN by default) has the red-orange gradient
    cy.contains('button', 'PPN')
      .should('have.class', 'bg-gradient-to-r')
      .and('have.class', 'from-red-600')
      .and('have.class', 'to-orange-500');
    
    // Verify other items have hover styling
    cy.contains('button', 'PPh21')
      .should('have.class', 'hover:bg-red-50')
      .and('have.class', 'hover:text-red-600');
  });

  it('displays the PPN summary and transactions correctly', () => {
    // PPN should be active by default, verify key elements
    cy.contains('PPN Summary').should('be.visible');
    
    // Check summary sections
    cy.contains('Output VAT (Keluaran)').should('be.visible');
    cy.contains('Input VAT (Masukan)').should('be.visible');
    cy.contains('Net VAT').should('be.visible');
    
    // Check for transactions section
    cy.contains('PPN Transactions').should('be.visible');
    
    // Verify filter options
    cy.contains('Transaction Type').should('be.visible');
    cy.contains('Status').should('be.visible');
    cy.contains('Date Range').should('be.visible');
    
    // Verify transactions table
    cy.contains('th', 'Reference No.').should('be.visible');
    cy.contains('th', 'Type').should('be.visible');
    cy.contains('th', 'Taxable Amount').should('be.visible');
    cy.contains('th', 'Tax Amount').should('be.visible');
  });

  it('can navigate to PPh21 tab and display employee tax information', () => {
    // Click on PPh21 tab
    cy.contains('button', 'PPh21').click();
    
    // Verify PPh21 is now active with red-orange gradient
    cy.contains('button', 'PPh21')
      .should('have.class', 'bg-gradient-to-r')
      .and('have.class', 'from-red-600')
      .and('have.class', 'to-orange-500');
    
    // Check secondary tabs in PPh21 page
    cy.contains('button', 'Summary').should('be.visible');
    cy.contains('button', 'Employees').should('be.visible');
    cy.contains('button', 'Payments History').should('be.visible');
    
    // Verify the Summary content is shown by default
    cy.contains('PPh21 Summary').should('be.visible');
    cy.contains('Employee Count').should('be.visible');
    cy.contains('Monthly Tax').should('be.visible');
    cy.contains('Quarterly Tax').should('be.visible');
    cy.contains('Annual Tax').should('be.visible');
    
    // Navigate to Employees tab
    cy.contains('button', 'Employees').click();
    
    // Verify employees table
    cy.contains('th', 'Name').should('be.visible');
    cy.contains('th', 'Position').should('be.visible');
    cy.contains('th', 'Tax Status').should('be.visible');
    cy.contains('th', 'Gross Salary').should('be.visible');
    cy.contains('th', 'Monthly Tax').should('be.visible');
    cy.contains('th', 'Annual Tax').should('be.visible');
  });

  it('can filter PPN transactions and mark transactions as reported', () => {
    // Verify that we're on the PPN page
    cy.contains('PPN Summary').should('be.visible');
    
    // Find unreported transactions
    cy.contains('span', 'Unreported').should('be.visible');
    
    // Select only unreported transactions from filter
    cy.contains('All Status').click();
    cy.contains('li', 'Unreported').click();
    cy.contains('button', 'Apply Filters').click();
    
    // Should now only show unreported transactions
    cy.contains('span', 'Reported').should('not.exist');
    
    // Mark a transaction as reported
    cy.contains('button', 'Mark as Reported').first().click();
    
    // There should now be at least one reported transaction
    cy.contains('span', 'Reported').should('exist');
  });

  it('validates red-orange color scheme on buttons and active elements', () => {
    // Check PPN Submit button styling
    cy.contains('button', 'Submit PPN Report')
      .should('have.class', 'bg-gradient-to-r')
      .and('have.class', 'from-red-600')
      .and('have.class', 'to-orange-500');
    
    // Check "Mark as Reported" button styling
    cy.contains('button', 'Mark as Reported')
      .should('have.class', 'bg-gradient-to-r')
      .and('have.class', 'from-red-600')
      .and('have.class', 'to-orange-500');
    
    // Check Net VAT amount styling
    cy.contains('Net VAT').parent().find('.text-orange-600')
      .should('exist');
    
    // Go to PPh21 and check button styling
    cy.contains('button', 'PPh21').click();
    
    cy.contains('button', 'Submit PPh21 Report')
      .should('have.class', 'bg-gradient-to-r')
      .and('have.class', 'from-red-600')
      .and('have.class', 'to-orange-500');
  });

  it('navigates to other tax tabs and shows coming soon messages', () => {
    // Click on PPh Badan tab
    cy.contains('button', 'PPh Badan').click();
    
    // Verify it shows the coming soon message
    cy.contains('PPh Badan module coming soon').should('be.visible');
    
    // Verify the tab is now active with red-orange gradient
    cy.contains('button', 'PPh Badan')
      .should('have.class', 'bg-gradient-to-r')
      .and('have.class', 'from-red-600')
      .and('have.class', 'to-orange-500');
    
    // Check other tabs as well
    cy.contains('button', 'Faktur Pajak').click();
    cy.contains('Faktur Pajak module coming soon').should('be.visible');
    
    cy.contains('button', 'DJP Online').click();
    cy.contains('DJP Online integration coming soon').should('be.visible');
    
    cy.contains('button', 'Laporan Pajak').click();
    cy.contains('Tax reports module coming soon').should('be.visible');
  });
});
