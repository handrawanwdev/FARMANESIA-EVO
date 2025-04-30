import React from 'react';
import { render, screen, fireEvent, waitFor } from '../../../../tests/utils/finance-test-utils';
import CurrencyModule from '../../../../modules/finance/currency';
import { act } from 'react-dom/test-utils';
import { toast } from 'react-hot-toast';

// Mock toast notifications
jest.mock('react-hot-toast', () => ({
  success: jest.fn(),
  error: jest.fn(),
}));

describe('CurrencyModule', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders the currency module with correct heading', () => {
    render(<CurrencyModule />);
    expect(screen.getByText('Currency Management')).toBeInTheDocument();
  });

  it('displays the initial list of currencies', () => {
    render(<CurrencyModule />);
    expect(screen.getByText('IDR')).toBeInTheDocument();
    expect(screen.getByText('USD')).toBeInTheDocument();
    expect(screen.getByText('EUR')).toBeInTheDocument();
    expect(screen.getByText('SGD')).toBeInTheDocument();
  });

  it('allows switching between currencies and converter tabs', () => {
    render(<CurrencyModule />);

    // Initially, the currencies tab should be active
    expect(screen.getByText('Indonesian Rupiah')).toBeInTheDocument();

    // Switch to converter tab
    fireEvent.click(screen.getByText('Currency Converter'));
    expect(screen.getByText('Convert amounts between different currencies')).toBeInTheDocument();

    // Switch back to currencies tab
    fireEvent.click(screen.getByText('Currencies'));
    expect(screen.getByText('Indonesian Rupiah')).toBeInTheDocument();
  });

  it('opens the add currency dialog when clicking the Add Currency button', () => {
    render(<CurrencyModule />);
    fireEvent.click(screen.getByText('Add Currency'));

    expect(screen.getByText('Add New Currency')).toBeInTheDocument();
    expect(screen.getByLabelText('Code')).toBeInTheDocument();
    expect(screen.getByLabelText('Name')).toBeInTheDocument();
    expect(screen.getByLabelText('Symbol')).toBeInTheDocument();
    expect(screen.getByLabelText('Exchange Rate')).toBeInTheDocument();
  });

  it('validates required fields when adding a new currency', async () => {
    render(<CurrencyModule />);
    fireEvent.click(screen.getByText('Add Currency'));

    // Click Add button without filling in required fields
    fireEvent.click(screen.getByText('Add'));

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith('Please fill in all fields');
    });
  });

  it('adds a new currency when form is filled correctly', async () => {
    render(<CurrencyModule />);
    fireEvent.click(screen.getByText('Add Currency'));

    // Fill in the form
    fireEvent.change(screen.getByLabelText('Code'), { target: { value: 'JPY' } });
    fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'Japanese Yen' } });
    fireEvent.change(screen.getByLabelText('Symbol'), { target: { value: '¥' } });
    fireEvent.change(screen.getByLabelText('Exchange Rate'), { target: { value: '0.000095' } });

    // Submit the form
    fireEvent.click(screen.getByText('Add'));

    await waitFor(() => {
      expect(toast.success).toHaveBeenCalledWith('Currency added successfully');
    });

    // The new currency should be in the table
    expect(screen.getByText('JPY')).toBeInTheDocument();
    expect(screen.getByText('Japanese Yen')).toBeInTheDocument();
  });

  it('converts currency when using the converter tab', async () => {
    render(<CurrencyModule />);
    
    // Switch to converter tab
    fireEvent.click(screen.getByText('Currency Converter'));
    
    // Enter amount
    fireEvent.change(screen.getByLabelText('Amount'), { target: { value: '100000' } });
    
    // Select currencies (IDR to USD is default)
    
    // Click convert
    fireEvent.click(screen.getByText('Convert'));
    
    // Should show conversion result
    await waitFor(() => {
      expect(screen.getByText(/\$.*6.40/)).toBeInTheDocument(); 
    });
  });

  it('verifies the proper red-orange color scheme in UI elements', () => {
    render(<CurrencyModule />);
    
    // Get the Add Currency button which should have the red-orange gradient
    const addButton = screen.getByText('Add Currency').closest('button');
    expect(addButton).toHaveClass('bg-gradient-to-r');
    expect(addButton).toHaveClass('from-red-600');
    expect(addButton).toHaveClass('to-orange-500');
    
    // Check tabs styling
    const currenciesTab = screen.getByText('Currencies').closest('button');
    expect(currenciesTab).toHaveClass('data-[state=active]:bg-gradient-to-r');
    expect(currenciesTab).toHaveClass('data-[state=active]:from-red-600');
    expect(currenciesTab).toHaveClass('data-[state=active]:to-orange-500');
  });
});
