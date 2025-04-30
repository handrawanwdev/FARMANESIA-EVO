// ***********************************************
// This file can be used to create custom Cypress commands
// and overwrite existing ones.
// ***********************************************

// -- For more comprehensive examples of custom commands see: https://docs.cypress.io/guides/core-concepts/cypress-app#Custom-Commands

/**
 * Custom command to validate the red-orange color scheme in UI elements
 * This checks for proper gradient classes in buttons and active menu items
 */
Cypress.Commands.add('validateRedOrangeColorScheme', (selector: string) => {
  cy.get(selector)
    .should('have.class', 'bg-gradient-to-r')
    .and('have.class', 'from-red-600')
    .and('have.class', 'to-orange-500');
});

/**
 * Custom command to validate correct border styles for card containers
 * This ensures that cards have the proper border-red-100 and shadow-sm classes
 */
Cypress.Commands.add('validateCardStyling', (selector: string) => {
  cy.get(selector)
    .should('have.class', 'border-red-100')
    .and('have.class', 'shadow-sm')
    .and('have.class', 'bg-white');
});

/**
 * Custom command to login as a specific user role
 */
Cypress.Commands.add('login', (role: string) => {
  // This would typically use a fixture to get credentials
  cy.visit('/login');
  
  // Use specific credentials based on role
  if (role === 'admin') {
    cy.get('input[name="email"]').type('admin@farmaevo.com');
    cy.get('input[name="password"]').type('admin123');
  } else if (role === 'pharmacist') {
    cy.get('input[name="email"]').type('pharmacist@farmaevo.com');
    cy.get('input[name="password"]').type('pharmacy123');
  } else if (role === 'cashier') {
    cy.get('input[name="email"]').type('cashier@farmaevo.com');
    cy.get('input[name="password"]').type('cashier123');
  }
  
  cy.get('button[type="submit"]').click();
  
  // Wait for login to complete
  cy.url().should('not.include', '/login');
});

// Add type declarations for the custom commands
declare global {
  namespace Cypress {
    interface Chainable {
      validateRedOrangeColorScheme(selector: string): Chainable<JQuery<HTMLElement>>;
      validateCardStyling(selector: string): Chainable<JQuery<HTMLElement>>;
      login(role: string): Chainable<void>;
    }
  }
}
