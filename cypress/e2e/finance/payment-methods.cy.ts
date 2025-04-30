describe('Payment Methods Module', () => {
  beforeEach(() => {
    // Login as pharmacist (since they have access to inventory and finance)
    cy.login('pharmacist');
    
    // Navigate to Payment Methods module
    cy.visit('/finance/payment-methods');
    
    // Verify the page has loaded
    cy.contains('Payment Methods').should('be.visible');
  });

  it('displays the horizontal navigation with proper styling', () => {
    // Verify the horizontal navigation container is styled correctly with red-orange theme
    cy.get('.border-red-100.shadow-sm.bg-white')
      .should('exist');
    
    // Verify all menu items are present in the horizontal navigation
    const navItems = ['Beranda', 'Produk', 'Stock Opname', 'Kadaluarsa', 'Laporan', 
                     'Penerimaan Barang', 'Penyesuaian', 'Grafik Stok'];
    
    navItems.forEach(item => {
      cy.contains('button, a', item).should('exist');
    });
    
    // Verify active item has the red-orange gradient
    cy.get('.bg-gradient-to-r.from-red-600.to-orange-500')
      .should('exist');
    
    // Verify non-active items have the hover effect with red styling
    cy.get('.hover\\:bg-red-50.hover\\:text-red-600')
      .should('exist');
  });

  it('displays the payment methods list with expected elements', () => {
    // Verify Card has proper styling
    cy.get('.card, .border-red-100.shadow-sm.bg-white')
      .should('exist');
    
    // Verify card header content
    cy.contains('h3', 'Payment Methods').should('be.visible');
    cy.contains('Manage payment methods available in your pharmacy').should('be.visible');
    
    // Check Add Payment Method button has red-orange gradient
    cy.contains('button', 'Add Payment Method')
      .should('have.class', 'bg-gradient-to-r')
      .and('have.class', 'from-red-600')
      .and('have.class', 'to-orange-500');
    
    // Verify table headers
    const headers = ['Method', 'Type', 'Description', 'Fee (%)', 'Verification', 'Status', 'Actions'];
    headers.forEach(header => {
      cy.contains('th', header).should('be.visible');
    });
    
    // Check that standard payment methods exist
    cy.contains('Cash').should('be.visible');
    cy.contains('Credit Card').should('be.visible');
    cy.contains('Bank Transfer').should('be.visible');
    cy.contains('DANA').should('be.visible');
    cy.contains('GoPay').should('be.visible');
  });

  it('allows toggling payment method status', () => {
    // Find the switches for toggling status
    cy.get('[role="switch"]').first().as('firstSwitch');
    
    // Get the current state
    cy.get('@firstSwitch').invoke('attr', 'data-state').then((initialState) => {
      // Click the switch to toggle
      cy.get('@firstSwitch').click();
      
      // Verify the state has changed
      const expectedState = initialState === 'checked' ? 'unchecked' : 'checked';
      cy.get('@firstSwitch').should('have.attr', 'data-state', expectedState);
      
      // Verify that checked switches have the red-orange gradient
      if (expectedState === 'checked') {
        cy.get('@firstSwitch')
          .should('have.class', 'data-[state=checked]:bg-gradient-to-r')
          .and('have.class', 'data-[state=checked]:from-red-600')
          .and('have.class', 'data-[state=checked]:to-orange-500');
      }
    });
  });

  it('adds a new payment method', () => {
    // Click Add Payment Method button
    cy.contains('button', 'Add Payment Method').click();
    
    // Verify dialog appears with correct title
    cy.contains('Add New Payment Method').should('be.visible');
    
    // Fill in form fields
    cy.get('label').contains('Name').parent().find('input').type('ShopeePay');
    
    // Select type
    cy.get('label').contains('Type').parent().find('[role="combobox"]').click();
    cy.contains('li', 'E-Wallet').click();
    
    // Fill in additional fields
    cy.get('label').contains('Description').parent().find('input').type('ShopeePay e-wallet payment');
    cy.get('label').contains('Fee (%)').parent().find('input').clear().type('1.5');
    cy.get('label').contains('Integration Key').parent().find('input').type('SHOPEEPAY');
    
    // Switches should be on by default
    
    // Save the new payment method - button should have red-orange gradient
    cy.contains('button', 'Add')
      .should('have.class', 'bg-gradient-to-r')
      .and('have.class', 'from-red-600')
      .and('have.class', 'to-orange-500')
      .click();
    
    // Verify new payment method appears in the list
    cy.contains('ShopeePay').should('be.visible');
    cy.contains('ShopeePay e-wallet payment').should('be.visible');
  });

  it('edits an existing payment method', () => {
    // Find the edit buttons (they have the FaEdit icon)
    cy.get('button').filter(':contains("FaEdit")').first().click();
    
    // Verify dialog appears with correct title
    cy.contains('Edit Payment Method').should('be.visible');
    
    // Modify the description
    cy.get('label').contains('Description').parent().find('input').clear().type('Updated description');
    
    // Update the fee
    cy.get('label').contains('Fee (%)').parent().find('input').clear().type('2.0');
    
    // Save the changes - button should have red-orange gradient
    cy.contains('button', 'Update')
      .should('have.class', 'bg-gradient-to-r')
      .and('have.class', 'from-red-600')
      .and('have.class', 'to-orange-500')
      .click();
    
    // Verify the changes appear in the list
    cy.contains('Updated description').should('be.visible');
    cy.contains('td', '2%').should('be.visible');
  });

  it('deletes a payment method', () => {
    // Add a temporary payment method to delete
    cy.contains('button', 'Add Payment Method').click();
    cy.get('label').contains('Name').parent().find('input').type('Temporary Method');
    cy.get('label').contains('Description').parent().find('input').type('To be deleted');
    cy.contains('button', 'Add').click();
    
    // Verify the temporary method was added
    cy.contains('Temporary Method').should('be.visible');
    
    // Count the number of payment methods
    cy.get('tbody tr').its('length').then((initialCount) => {
      // Find the delete button for the temporary method
      cy.contains('tr', 'Temporary Method').find('button').filter(':contains("FaTrash")').click();
      
      // Verify the method is gone
      cy.contains('Temporary Method').should('not.exist');
      
      // Verify the count has decreased by 1
      cy.get('tbody tr').should('have.length', initialCount - 1);
    });
  });

  it('validates red-orange color scheme on all UI elements', () => {
    // Verify the Add Payment Method button has red-orange gradient
    cy.contains('button', 'Add Payment Method')
      .should('have.class', 'bg-gradient-to-r')
      .and('have.class', 'from-red-600')
      .and('have.class', 'to-orange-500');
    
    // Verify active switches have red-orange gradient
    cy.get('[role="switch"][data-state="checked"]')
      .should('have.class', 'data-[state=checked]:bg-gradient-to-r')
      .and('have.class', 'data-[state=checked]:from-red-600')
      .and('have.class', 'data-[state=checked]:to-orange-500');
    
    // Open dialog to verify dialog button styling
    cy.contains('button', 'Add Payment Method').click();
    
    // Check active switch styling in dialog
    cy.get('#isActive, [name="isActive"], [role="switch"]')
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
    
    // Close dialog
    cy.contains('button', 'Cancel').click();
    
    // Verify card container has red border styling
    cy.get('.card, .border-red-100')
      .should('exist');
  });
});
