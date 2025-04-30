import { setupApiMocks } from '../../support/api-mocks';

describe('Inventory and Finance Integration', () => {
  beforeEach(() => {
    // Setup API mocks
    setupApiMocks();
    
    // Login as pharmacist
    cy.login('pharmacist');
  });

  it('handles a complete inventory to finance workflow with red-orange styling', () => {
    // Step 1: Start with inventory reception
    cy.log('Step 1: Processing inventory reception');
    cy.visit('/inventory/penerimaan-barang');
    
    // Verify page loaded with red-orange styling
    cy.get('.border-red-100.shadow-sm.bg-white').should('exist');
    cy.get('.bg-gradient-to-r.from-red-600.to-orange-500').should('exist');
    
    // Create a new reception document
    cy.contains('button', 'Tambah Penerimaan').click();
    
    // Fill in reception details
    cy.get('label').contains('Nomor Dokumen').parent().find('input').type('PB-20250430-001');
    cy.get('label').contains('Tanggal').parent().find('input').type('2025-04-30');
    cy.get('label').contains('Supplier').parent().find('[role="combobox"]').click();
    cy.contains('li', 'PT Kimia Farma').click();
    cy.get('label').contains('Nomor Faktur').parent().find('input').type('FK-KF-20250430-789');
    
    // Add first item
    cy.contains('button', 'Tambah Item').click();
    cy.get('label').contains('Produk').parent().find('[role="combobox"]').click();
    cy.contains('li', 'Paracetamol 500mg').click();
    cy.get('label').contains('Jumlah').parent().find('input').clear().type('100');
    cy.get('label').contains('Harga Satuan').parent().find('input').clear().type('5000');
    cy.get('label').contains('Batch').parent().find('input').type('PARA-2025-04');
    cy.get('label').contains('Kadaluarsa').parent().find('input').type('2027-04-30');
    cy.contains('button', 'Tambahkan').click();
    
    // Add second item
    cy.contains('button', 'Tambah Item').click();
    cy.get('label').contains('Produk').parent().find('[role="combobox"]').click();
    cy.contains('li', 'Amoxicillin 500mg').click();
    cy.get('label').contains('Jumlah').parent().find('input').clear().type('50');
    cy.get('label').contains('Harga Satuan').parent().find('input').clear().type('10000');
    cy.get('label').contains('Batch').parent().find('input').type('AMOX-2025-04');
    cy.get('label').contains('Kadaluarsa').parent().find('input').type('2026-04-30');
    cy.contains('button', 'Tambahkan').click();
    
    // Verify subtotal and VAT calculations
    cy.contains('Subtotal').parent().should('contain', 'Rp 1,000,000');
    cy.contains('PPN (11%)').parent().should('contain', 'Rp 110,000');
    cy.contains('Total').parent().should('contain', 'Rp 1,110,000');
    
    // Save the reception document
    cy.contains('button', 'Simpan').click();
    
    // Verify reception document created successfully
    cy.contains('Penerimaan berhasil disimpan').should('be.visible');
    cy.contains('PB-20250430-001').should('be.visible');
    
    // Step 2: Check the impact on inventory
    cy.log('Step 2: Verifying inventory updated');
    cy.visit('/inventory/produk');
    
    // Search for one of the products
    cy.get('input[placeholder*="Cari produk"]').type('Paracetamol');
    cy.contains('button', 'Cari').click();
    
    // Verify stock has been updated
    cy.contains('tr', 'Paracetamol 500mg').should('contain', '100');
    
    // Step 3: Verify tax transaction created
    cy.log('Step 3: Verifying tax transaction created');
    cy.visit('/finance/tax');
    
    // Navigate to PPN transactions
    cy.contains('button', 'PPN').click();
    cy.contains('button', 'Transactions').click();
    
    // Search for the transaction
    cy.get('input[placeholder*="Search"]').type('FK-KF-20250430-789');
    cy.contains('button', 'Filter').click();
    
    // Verify transaction details
    cy.contains('FK-KF-20250430-789').should('be.visible');
    cy.contains('tr', 'FK-KF-20250430-789').should('contain', '110,000');
    cy.contains('tr', 'FK-KF-20250430-789').should('contain', 'Purchase');
    
    // Step 4: Check payment method integration
    cy.log('Step 4: Setting up payment');
    cy.visit('/finance/payment-methods');
    
    // Verify page loaded with red-orange styling
    cy.get('.border-red-100.shadow-sm.bg-white').should('exist');
    
    // Add a new payment method for supplier payments
    cy.contains('button', 'Add Payment Method').click();
    cy.get('label').contains('Name').parent().find('input').type('Supplier Direct Deposit');
    cy.get('label').contains('Type').parent().find('[role="combobox"]').click();
    cy.contains('li', 'Bank Transfer').click();
    cy.get('label').contains('Description').parent().find('input').type('Direct deposit to supplier account');
    cy.get('label').contains('Fee (%)').parent().find('input').clear().type('0');
    cy.contains('button', 'Add').click();
    
    // Verify payment method added
    cy.contains('Supplier Direct Deposit').should('be.visible');
    
    // Step 5: Process accounts payable
    cy.log('Step 5: Processing accounts payable');
    cy.visit('/finance/accounts-payable');
    
    // Create a new payment
    cy.contains('button', 'Record Payment').click();
    
    // Fill in payment details
    cy.get('label').contains('Invoice Number').parent().find('input').type('FK-KF-20250430-789');
    cy.get('label').contains('Supplier').parent().find('[role="combobox"]').click();
    cy.contains('li', 'PT Kimia Farma').click();
    cy.get('label').contains('Amount').parent().find('input').type('1110000');
    cy.get('label').contains('Payment Method').parent().find('[role="combobox"]').click();
    cy.contains('li', 'Supplier Direct Deposit').click();
    cy.get('label').contains('Payment Date').parent().find('input').type('2025-05-15');
    cy.get('label').contains('Reference').parent().find('input').type('TRF-BCA-20250515');
    
    // Save the payment
    cy.contains('button', 'Record').click();
    
    // Verify payment recorded
    cy.contains('Payment recorded successfully').should('be.visible');
    cy.contains('FK-KF-20250430-789').should('be.visible');
    cy.contains('tr', 'FK-KF-20250430-789').should('contain', 'Paid');
    
    // Step 6: Verify integration settings
    cy.log('Step 6: Checking integration settings');
    cy.visit('/integration/settings');
    
    // Verify inventory integration exists
    cy.contains('button', 'Inventory').click();
    cy.contains('Inventory Sync - Branch Network').should('be.visible');
    
    // Force a sync to update inventory across branches
    cy.contains('tr', 'Inventory Sync').find('button').filter(':contains("FaSync")').click();
    
    // Verify sync started
    cy.contains('Synchronization started').should('be.visible');
    
    // Step 7: Verify reporting integration
    cy.log('Step 7: Testing reporting integration');
    cy.visit('/inventory/laporan');
    
    // Generate an inventory valuation report
    cy.contains('button', 'Inventory Valuation').click();
    cy.get('label').contains('As of Date').parent().find('input').type('2025-04-30');
    cy.contains('button', 'Generate').click();
    
    // Verify report contains our received items
    cy.contains('Inventory Valuation Report').should('be.visible');
    cy.contains('Paracetamol 500mg').should('be.visible');
    cy.contains('Amoxicillin 500mg').should('be.visible');
    
    // Verify total valuation includes our items
    cy.contains('Total Inventory Value').parent().should('contain', 'Rp 1,000,000');
    
    // Step 8: Verify consistent red-orange styling across all pages visited
    cy.log('Step 8: Verifying consistent styling');
    
    const allVisitedPages = [
      '/inventory/penerimaan-barang',
      '/inventory/produk',
      '/finance/tax',
      '/finance/payment-methods',
      '/finance/accounts-payable',
      '/integration/settings',
      '/inventory/laporan'
    ];
    
    allVisitedPages.forEach(page => {
      cy.visit(page);
      
      // Verify card styling with red-orange border
      cy.get('.border-red-100.shadow-sm.bg-white')
        .should('exist');
      
      // Verify buttons with red-orange gradient
      cy.get('.bg-gradient-to-r.from-red-600.to-orange-500')
        .should('exist');
        
      // Verify navigation with consistent styling
      cy.get('nav')
        .should('exist')
        .and('be.visible');
    });
  });
});
