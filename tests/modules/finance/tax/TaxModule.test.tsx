import React from 'react';
import { render, screen, fireEvent } from '../../../../tests/utils/finance-test-utils';
import TaxModule from '../../../../modules/finance/tax';

// Mock the PPNComponent and PPh21Component
jest.mock('../../../../modules/finance/tax/PPNComponent', () => {
  return function MockPPNComponent() {
    return <div data-testid="ppn-component">PPN Component</div>;
  };
});

jest.mock('../../../../modules/finance/tax/PPh21Component', () => {
  return function MockPPh21Component() {
    return <div data-testid="pph21-component">PPh21 Component</div>;
  };
});

describe('TaxModule', () => {
  it('renders the tax module with horizontal navigation', () => {
    render(<TaxModule />);
    
    // Verify that all navigation items are present
    expect(screen.getByText('PPN')).toBeInTheDocument();
    expect(screen.getByText('PPh21')).toBeInTheDocument();
    expect(screen.getByText('PPh Badan')).toBeInTheDocument();
    expect(screen.getByText('Faktur Pajak')).toBeInTheDocument();
    expect(screen.getByText('DJP Online')).toBeInTheDocument();
    expect(screen.getByText('Laporan Pajak')).toBeInTheDocument();
    
    // Verify that the navigation is horizontal
    const navigationContainer = screen.getByText('PPN').closest('div');
    expect(navigationContainer).toHaveClass('flex');
  });

  it('shows PPN component by default', () => {
    render(<TaxModule />);
    expect(screen.getByTestId('ppn-component')).toBeInTheDocument();
  });

  it('switches between tax components when clicking on navigation items', () => {
    render(<TaxModule />);
    
    // Initially PPN component is shown
    expect(screen.getByTestId('ppn-component')).toBeInTheDocument();
    
    // Click on PPh21 tab
    fireEvent.click(screen.getByText('PPh21'));
    
    // Should now show PPh21 component
    expect(screen.getByTestId('pph21-component')).toBeInTheDocument();
    
    // Click on PPh Badan tab
    fireEvent.click(screen.getByText('PPh Badan'));
    
    // Should show "coming soon" message
    expect(screen.getByText('PPh Badan module coming soon')).toBeInTheDocument();
  });
  
  it('applies the red-orange gradient to active navigation item', () => {
    render(<TaxModule />);
    
    // By default, PPN should be active
    const ppnNavItem = screen.getByText('PPN').closest('button');
    expect(ppnNavItem).toHaveClass('bg-gradient-to-r');
    expect(ppnNavItem).toHaveClass('from-red-600');
    expect(ppnNavItem).toHaveClass('to-orange-500');
    
    // Other items should have hover styles but not active styles
    const pph21NavItem = screen.getByText('PPh21').closest('button');
    expect(pph21NavItem).not.toHaveClass('bg-gradient-to-r');
    expect(pph21NavItem).toHaveClass('hover:bg-red-50');
    expect(pph21NavItem).toHaveClass('hover:text-red-600');
    
    // Click on PPh21 tab
    fireEvent.click(screen.getByText('PPh21'));
    
    // Now PPh21 should have the active styles
    expect(pph21NavItem).toHaveClass('bg-gradient-to-r');
    expect(pph21NavItem).toHaveClass('from-red-600');
    expect(pph21NavItem).toHaveClass('to-orange-500');
    
    // And PPN should no longer have active styles
    expect(ppnNavItem).not.toHaveClass('bg-gradient-to-r');
  });
});
