import React from 'react';
import { render, screen, fireEvent, waitFor } from '../../../../tests/utils/finance-test-utils';
import PaymentMethodsModule from '../../../../modules/finance/payment-methods';
import { toast } from 'react-hot-toast';

// Mock toast notifications
jest.mock('react-hot-toast', () => ({
  success: jest.fn(),
  error: jest.fn(),
}));

describe('PaymentMethodsModule', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders the payment methods module with correct heading', () => {
    render(<PaymentMethodsModule />);
    expect(screen.getByText('Payment Methods')).toBeInTheDocument();
  });

  it('displays the initial list of payment methods', () => {
    render(<PaymentMethodsModule />);
    expect(screen.getByText('Cash')).toBeInTheDocument();
    expect(screen.getByText('Credit Card')).toBeInTheDocument();
    expect(screen.getByText('Bank Transfer')).toBeInTheDocument();
    expect(screen.getByText('DANA')).toBeInTheDocument();
    expect(screen.getByText('GoPay')).toBeInTheDocument();
  });

  it('opens the add payment method dialog when clicking the Add Payment Method button', () => {
    render(<PaymentMethodsModule />);
    fireEvent.click(screen.getByText('Add Payment Method'));

    expect(screen.getByText('Add New Payment Method')).toBeInTheDocument();
    expect(screen.getByLabelText('Name')).toBeInTheDocument();
    expect(screen.getByLabelText('Type')).toBeInTheDocument();
    expect(screen.getByLabelText('Description')).toBeInTheDocument();
    expect(screen.getByLabelText('Fee (%)')).toBeInTheDocument();
  });

  it('validates required fields when adding a new payment method', async () => {
    render(<PaymentMethodsModule />);
    fireEvent.click(screen.getByText('Add Payment Method'));

    // Clear the default values
    fireEvent.change(screen.getByLabelText('Name'), { target: { value: '' } });

    // Click Add button with missing required fields
    fireEvent.click(screen.getByText('Add'));

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith('Name and type are required');
    });
  });

  it('adds a new payment method when form is filled correctly', async () => {
    render(<PaymentMethodsModule />);
    fireEvent.click(screen.getByText('Add Payment Method'));

    // Fill in the form
    fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'OVO' } });
    // Type is already pre-selected
    fireEvent.change(screen.getByLabelText('Description'), { target: { value: 'OVO e-wallet payment' } });
    fireEvent.change(screen.getByLabelText('Fee (%)'), { target: { value: '1.5' } });
    
    // The Active switch should already be on by default

    // Submit the form
    fireEvent.click(screen.getByText('Add'));

    await waitFor(() => {
      expect(toast.success).toHaveBeenCalledWith('Payment method added successfully');
    });

    // The new payment method should be in the table
    expect(screen.getByText('OVO')).toBeInTheDocument();
    expect(screen.getByText('OVO e-wallet payment')).toBeInTheDocument();
  });

  it('allows toggling the active status of a payment method', async () => {
    render(<PaymentMethodsModule />);
    
    // There should be several switches for active status
    const switches = screen.getAllByRole('switch');
    
    // Click the first switch to toggle its status
    fireEvent.click(switches[0]);

    await waitFor(() => {
      expect(toast.success).toHaveBeenCalled();
    });
  });

  it('allows deleting a payment method', async () => {
    render(<PaymentMethodsModule />);
    
    // Find delete buttons (usually they have trash icons)
    const deleteButtons = screen.getAllByRole('button').filter(button => 
      button.innerHTML.includes('FaTrash')
    );
    
    // Click the first delete button
    fireEvent.click(deleteButtons[0]);

    await waitFor(() => {
      expect(toast.success).toHaveBeenCalledWith('Payment method deleted successfully');
    });
  });

  it('verifies the proper red-orange color scheme in UI elements', () => {
    render(<PaymentMethodsModule />);
    
    // Get the Add Payment Method button which should have the red-orange gradient
    const addButton = screen.getByText('Add Payment Method').closest('button');
    expect(addButton).toHaveClass('bg-gradient-to-r');
    expect(addButton).toHaveClass('from-red-600');
    expect(addButton).toHaveClass('to-orange-500');
    
    // Check switch styling
    const switches = screen.getAllByRole('switch');
    expect(switches[0]).toHaveClass('data-[state=checked]:bg-gradient-to-r');
    expect(switches[0]).toHaveClass('data-[state=checked]:from-red-600');
    expect(switches[0]).toHaveClass('data-[state=checked]:to-orange-500');
  });
});
