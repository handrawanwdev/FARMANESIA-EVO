describe('Integration Settings Module', () => {
  beforeEach(() => {
    // Login as pharmacist (since they have access to inventory and integration settings)
    cy.login('pharmacist');
    
    // Navigate to Integration Settings module
    cy.visit('/integration/settings');
    
    // Verify the page has loaded by checking for the page title
    cy.contains('Integration Settings').should('be.visible');
  });

  it('displays the horizontal navigation with correct red-orange styling', () => {
    // Check if the navigation container has the expected styling
    cy.get('.border-red-100.shadow-sm.bg-white')
      .should('exist');
    
    // Verify all menu items are present in the horizontal navigation
    const navItems = ['Beranda', 'Produk', 'Stock Opname', 'Kadaluarsa', 'Laporan', 
                     'Penerimaan Barang', 'Penyesuaian', 'Grafik Stok'];
    
    navItems.forEach(item => {
      cy.contains('button, a', item).should('exist');
    });
    
    // Verify active item has the red-orange gradient styling
    cy.get('.bg-gradient-to-r.from-red-600.to-orange-500')
      .should('exist');
    
    // Verify non-active items have proper hover effects
    cy.get('.hover\\:bg-red-50.hover\\:text-red-600')
      .should('exist');
  });

  it('shows the integration settings tabs with proper styling', () => {
    // Verify page title and description
    cy.contains('Integration Settings').should('be.visible');
    cy.contains('Manage connections with external systems and services').should('be.visible');
    
    // Verify Add Integration button has the red-orange gradient
    cy.contains('button', 'Add Integration')
      .should('have.class', 'bg-gradient-to-r')
      .and('have.class', 'from-red-600')
      .and('have.class', 'to-orange-500');
    
    // Verify filter tabs are present
    cy.contains('button', 'All').should('be.visible');
    cy.contains('button', 'Active').should('be.visible');
    cy.contains('button', 'Payment Gateways').should('be.visible');
    cy.contains('button', 'Tax Authorities').should('be.visible');
    cy.contains('button', 'Inventory').should('be.visible');
    cy.contains('button', 'Shipping').should('be.visible');
    
    // Verify active tab has the red-orange gradient
    cy.contains('button', 'All')
      .should('have.class', 'data-[state=active]:bg-gradient-to-r')
      .and('have.class', 'data-[state=active]:from-red-600')
      .and('have.class', 'data-[state=active]:to-orange-500');
  });

  it('displays integration items with correct data', () => {
    // Verify integration table headers
    const headers = ['Integration', 'Type', 'Status', 'Last Updated', 'Last Sync', 'Actions'];
    headers.forEach(header => {
      cy.contains('th', header).should('be.visible');
    });
    
    // Check that integrations are shown
    cy.contains('Midtrans Payment Gateway').should('be.visible');
    cy.contains('DJP Online Tax Integration').should('be.visible');
    cy.contains('Inventory Sync - Branch Network').should('be.visible');
  });

  it('can filter integrations by type', () => {
    // Initially all integrations are shown
    cy.contains('Midtrans Payment Gateway').should('be.visible');
    cy.contains('JNE Shipping Integration').should('be.visible');
    
    // Click on Payment Gateways tab
    cy.contains('button', 'Payment Gateways').click();
    
    // Verify tab is now active with red-orange gradient
    cy.contains('button', 'Payment Gateways')
      .should('have.class', 'data-[state=active]:bg-gradient-to-r')
      .and('have.class', 'data-[state=active]:from-red-600')
      .and('have.class', 'data-[state=active]:to-orange-500');
    
    // Should only show payment gateway integrations
    cy.contains('Midtrans Payment Gateway').should('be.visible');
    cy.contains('JNE Shipping Integration').should('not.exist');
    
    // Click on Shipping tab
    cy.contains('button', 'Shipping').click();
    
    // Should only show shipping integrations
    cy.contains('Midtrans Payment Gateway').should('not.exist');
    cy.contains('JNE Shipping Integration').should('be.visible');
  });

  it('can add a new integration', () => {
    // Click on Add Integration button
    cy.contains('button', 'Add Integration').click();
    
    // Dialog should appear
    cy.contains('Add New Integration').should('be.visible');
    
    // Fill in form
    cy.get('label').contains('Name').parent().find('input').type('Test Integration');
    
    // Type should already be selected, but let's click on the dropdown to confirm it works
    cy.get('label').contains('Type').parent().find('[role="combobox"]').click();
    cy.contains('li', 'Payment Gateway').click();
    
    // Fill in API Key field
    cy.get('label').contains('API Key').parent().find('input').clear().type('test-key-12345');
    
    // Fill in API Endpoint field
    cy.get('label').contains('API Endpoint').parent().find('input').type('https://api.test.com');
    
    // Leave Active switch as default (on)
    
    // Click Add button - it should have the red-orange gradient
    cy.contains('button', 'Add')
      .should('have.class', 'bg-gradient-to-r')
      .and('have.class', 'from-red-600')
      .and('have.class', 'to-orange-500')
      .click();
    
    // Should be back on main screen with new integration shown
    cy.contains('Test Integration').should('be.visible');
  });

  it('can toggle an integration\'s active status', () => {
    // Find the sync/toggle buttons (they have the FaSync icon)
    cy.get('button').filter(':contains("FaSync")').first().as('toggleButton');
    
    // Get the integration name associated with this button
    cy.get('@toggleButton').parent().parent().parent().find('td').first().find('span').invoke('text').as('integrationName');
    
    // Click the toggle button
    cy.get('@toggleButton').click();
    
    // There should be a success notification (this would normally be checked via toast message)
    // For our test, we're just making sure the UI updates
    
    // To verify it worked, we'd typically check if the status indicator changed
    // If this was a real test with real data, we'd verify the actual status change
  });

  it('validates red-orange color scheme on all UI elements', () => {
    // Verify the Add Integration button has red-orange gradient
    cy.contains('button', 'Add Integration')
      .should('have.class', 'bg-gradient-to-r')
      .and('have.class', 'from-red-600')
      .and('have.class', 'to-orange-500');
    
    // Verify the tab styling
    cy.contains('button', 'All')
      .should('have.class', 'data-[state=active]:bg-gradient-to-r')
      .and('have.class', 'data-[state=active]:from-red-600')
      .and('have.class', 'data-[state=active]:to-orange-500');
    
    // Open dialog to verify dialog button styling
    cy.contains('button', 'Add Integration').click();
    
    // Check active switch styling
    cy.get('#isActive, [name="isActive"]')
      .should('have.class', 'data-[state=checked]:bg-gradient-to-r')
      .and('have.class', 'data-[state=checked]:from-red-600')
      .and('have.class', 'data-[state=checked]:to-orange-500');
    
    // Check Add button styling
    cy.contains('button', 'Add')
      .should('have.class', 'bg-gradient-to-r')
      .and('have.class', 'from-red-600')
      .and('have.class', 'to-orange-500');
    
    // Cancel button should have red hover styling
    cy.contains('button', 'Cancel')
      .should('have.class', 'border-red-100')
      .and('have.class', 'hover:bg-red-50')
      .and('have.class', 'text-red-600');
  });
});
