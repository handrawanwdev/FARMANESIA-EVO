import { setupApiMocks } from '../../support/api-mocks';

describe('Authentication Flow', () => {
  beforeEach(() => {
    // Set up API mocks
    setupApiMocks();
    
    // Visit login page
    cy.visit('/auth/login');
  });

  it('successfully logs in with correct credentials', () => {
    // Verify login page has loaded with red-orange styling
    cy.get('h1').contains('Login FARMANESIA-EVO').should('be.visible');
    cy.get('.bg-gradient-to-r.from-red-600.to-orange-500').should('exist');
    
    // Enter credentials
    cy.get('input[type="email"]').type('admin@farmanesia.com');
    cy.get('input[type="password"]').type('password123');
    
    // Submit login form
    cy.get('button[type="submit"]').click();
    
    // Verify redirection to dashboard
    cy.url().should('include', '/dashboard');
    
    // Verify user is logged in - check for username in header
    cy.contains('Admin Farmanesia').should('be.visible');
    
    // Verify pharmacy role elements are visible
    cy.contains('Inventory').should('be.visible');
    cy.contains('Finance').should('be.visible');
  });

  it('shows error message with incorrect credentials', () => {
    // Enter incorrect credentials
    cy.get('input[type="email"]').type('wrong@farmanesia.com');
    cy.get('input[type="password"]').type('wrongpassword');
    
    // Submit login form
    cy.get('button[type="submit"]').click();
    
    // Verify error message appears
    cy.contains('Invalid credentials').should('be.visible');
    
    // Verify we stay on login page
    cy.url().should('include', '/auth/login');
  });

  it('displays validation errors for empty fields', () => {
    // Submit form without entering credentials
    cy.get('button[type="submit"]').click();
    
    // Verify validation errors
    cy.contains('Email is required').should('be.visible');
    cy.contains('Password is required').should('be.visible');
  });

  it('navigates to and from forgot password page', () => {
    // Click forgot password link
    cy.contains('Forgot password?').click();
    
    // Verify we navigate to forgot password page
    cy.url().should('include', '/auth/forgot-password');
    
    // Enter email for password reset
    cy.get('input[type="email"]').type('admin@farmanesia.com');
    
    // Click reset password button
    cy.contains('button', 'Reset Password').click();
    
    // Verify success message
    cy.contains('Password reset instructions sent').should('be.visible');
    
    // Return to login page
    cy.contains('Back to login').click();
    
    // Verify we're back at login page
    cy.url().should('include', '/auth/login');
  });

  it('logs out successfully', () => {
    // Log in first
    cy.get('input[type="email"]').type('admin@farmanesia.com');
    cy.get('input[type="password"]').type('password123');
    cy.get('button[type="submit"]').click();
    
    // Verify login successful
    cy.url().should('include', '/dashboard');
    
    // Click user menu
    cy.get('[data-testid="user-menu"]').click();
    
    // Click logout option
    cy.contains('Logout').click();
    
    // Verify redirection to login page
    cy.url().should('include', '/auth/login');
    
    // Verify logout message if present
    cy.contains('You have been logged out successfully').should('exist');
  });

  it('maintains session after page refresh', () => {
    // Log in
    cy.get('input[type="email"]').type('admin@farmanesia.com');
    cy.get('input[type="password"]').type('password123');
    cy.get('button[type="submit"]').click();
    
    // Verify login successful
    cy.url().should('include', '/dashboard');
    
    // Refresh the page
    cy.reload();
    
    // Verify we're still logged in
    cy.url().should('include', '/dashboard');
    cy.contains('Admin Farmanesia').should('be.visible');
  });

  it('redirects to originally requested page after login', () => {
    // Try to access a protected page directly
    cy.visit('/finance/currency');
    
    // Should be redirected to login
    cy.url().should('include', '/auth/login');
    
    // Now login
    cy.get('input[type="email"]').type('admin@farmanesia.com');
    cy.get('input[type="password"]').type('password123');
    cy.get('button[type="submit"]').click();
    
    // Should be redirected to originally requested page
    cy.url().should('include', '/finance/currency');
  });

  it('prevents access to protected routes without authentication', () => {
    // Direct access to protected pages should redirect to login
    const protectedPages = [
      '/finance/currency',
      '/finance/payment-methods',
      '/finance/tax',
      '/integration/settings',
      '/inventory/produk'
    ];
    
    protectedPages.forEach(page => {
      cy.visit(page);
      cy.url().should('include', '/auth/login');
    });
  });

  it('shows correct UI elements based on user role', () => {
    // Log in as pharmacist
    cy.get('input[type="email"]').type('admin@farmanesia.com');
    cy.get('input[type="password"]').type('password123');
    cy.get('button[type="submit"]').click();
    
    // Verify pharmacist-specific UI elements
    cy.visit('/dashboard');
    
    // Should see finance menu
    cy.contains('Finance').should('be.visible');
    
    // Should see inventory menu
    cy.contains('Inventory').should('be.visible');
    
    // Red-orange styling should be consistent
    cy.get('.border-red-100').should('exist');
    cy.get('.bg-gradient-to-r.from-red-600.to-orange-500').should('exist');
  });
});
