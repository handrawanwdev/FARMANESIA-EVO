describe('Currency Module', () => {
  beforeEach(() => {
    // Login as pharmacist (since they have access to inventory and finance)
    cy.login('pharmacist');
    
    // Navigate to Currency module
    cy.visit('/finance/currency');
    
    // Verify the page has loaded
    cy.contains('Currency Management').should('be.visible');
  });

  it('displays the horizontal navigation with proper styling', () => {
    // Verify the horizontal navigation container is styled correctly
    cy.get('.border-red-100.shadow-sm.bg-white')
      .should('exist');
    
    // Verify navigation items are present
    const navItems = ['Beranda', 'Produk', 'Stock Opname', 'Kadaluarsa', 'Laporan', 
                     'Penerimaan Barang', 'Penyesuaian', 'Grafik Stok'];
    
    navItems.forEach(item => {
      cy.contains('button, a', item).should('exist');
    });
    
    // Verify active item has the red-orange gradient
    cy.get('.bg-gradient-to-r.from-red-600.to-orange-500')
      .should('exist');
    
    // Verify other items have hover effect styling
    cy.get('.hover\\:bg-red-50.hover\\:text-red-600')
      .should('exist');
  });

  it('displays the currency list with all expected elements', () => {
    // Check that the currency tab is active
    cy.contains('button', 'Currencies').click();
    
    // Verify the table headers
    const headers = ['Code', 'Name', 'Symbol', 'Exchange Rate', 'Last Updated', 'Default', 'Actions'];
    headers.forEach(header => {
      cy.contains('th', header).should('be.visible');
    });
    
    // Check that some currencies exist
    cy.contains('td', 'IDR').should('be.visible');
    cy.contains('td', 'Indonesian Rupiah').should('be.visible');
    cy.contains('td', 'USD').should('be.visible');
  });

  it('allows switching to the currency converter tab', () => {
    // Click on the Currency Converter tab
    cy.contains('button', 'Currency Converter').click();
    
    // Verify converter elements are visible
    cy.contains('h3', 'Currency Converter').should('be.visible');
    cy.contains('label', 'Amount').should('be.visible');
    cy.contains('label', 'From Currency').should('be.visible');
    cy.contains('label', 'To Currency').should('be.visible');
    cy.contains('button', 'Convert').should('be.visible');
  });

  it('can perform a currency conversion', () => {
    // Go to Currency Converter tab
    cy.contains('button', 'Currency Converter').click();
    
    // Enter an amount
    cy.get('label').contains('Amount').parent().find('input').clear().type('100000');
    
    // Select From Currency (IDR is default)
    cy.get('label').contains('From Currency').parent().find('[role="combobox"]').click();
    cy.contains('IDR').click();
    
    // Select To Currency
    cy.get('label').contains('To Currency').parent().find('[role="combobox"]').click();
    cy.contains('USD').click();
    
    // Click Convert
    cy.contains('button', 'Convert').click();
    
    // Verify result appears
    cy.contains('Result').should('be.visible');
    cy.contains('$').should('be.visible');
  });

  it('allows adding a new currency', () => {
    // Click Add Currency button
    cy.contains('button', 'Add Currency').click();
    
    // Fill in the form
    cy.get('label').contains('Code').parent().find('input').type('MYR');
    cy.get('label').contains('Name').parent().find('input').type('Malaysian Ringgit');
    cy.get('label').contains('Symbol').parent().find('input').type('RM');
    cy.get('label').contains('Exchange Rate').parent().find('input')
      .clear().type('0.000275');
    
    // Click Add button
    cy.contains('button', 'Add').click();
    
    // Verify the new currency appears in the list
    cy.contains('button', 'Currencies').click();
    cy.contains('td', 'MYR').should('be.visible');
    cy.contains('td', 'Malaysian Ringgit').should('be.visible');
  });

  it('verifies the red-orange styling of UI elements', () => {
    // Verify the Add Currency button has proper gradient
    cy.contains('button', 'Add Currency')
      .should('have.class', 'bg-gradient-to-r')
      .and('have.class', 'from-red-600')
      .and('have.class', 'to-orange-500');
    
    // Verify the tab styling
    cy.contains('button', 'Currencies')
      .should('have.class', 'data-[state=active]:bg-gradient-to-r')
      .and('have.class', 'data-[state=active]:from-red-600')
      .and('have.class', 'data-[state=active]:to-orange-500');
    
    // Switch to converter and verify Convert button
    cy.contains('button', 'Currency Converter').click();
    cy.contains('button', 'Convert')
      .should('have.class', 'bg-gradient-to-r')
      .and('have.class', 'from-red-600')
      .and('have.class', 'to-orange-500');
  });
});
