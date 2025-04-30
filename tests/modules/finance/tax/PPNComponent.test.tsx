import React from 'react';
import { render, screen, fireEvent, waitFor } from '../../../../tests/utils/finance-test-utils';
import PPNComponent from '../../../../modules/finance/tax/PPNComponent';
import { toast } from 'react-hot-toast';

// Mock toast notifications
jest.mock('react-hot-toast', () => ({
  success: jest.fn(),
}));

describe('PPNComponent', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders the PPN component with summary card', () => {
    render(<PPNComponent />);
    
    // Check for summary card
    expect(screen.getByText('PPN Summary - April 2025')).toBeInTheDocument();
    
    // Check for key elements in the summary
    expect(screen.getByText('Output VAT (Keluaran)')).toBeInTheDocument();
    expect(screen.getByText('Input VAT (Masukan)')).toBeInTheDocument();
    expect(screen.getByText('Net VAT')).toBeInTheDocument();
    expect(screen.getByText('Next Due Date')).toBeInTheDocument();
  });

  it('displays the transactions table with correct data', () => {
    render(<PPNComponent />);
    
    // Check for transactions table
    expect(screen.getByText('PPN Transactions')).toBeInTheDocument();
    
    // Check for column headers
    expect(screen.getByText('Date')).toBeInTheDocument();
    expect(screen.getByText('Reference No.')).toBeInTheDocument();
    expect(screen.getByText('Type')).toBeInTheDocument();
    expect(screen.getByText('Taxable Amount')).toBeInTheDocument();
    
    // Check for sample transaction data
    expect(screen.getByText('INV-2025-0415-001')).toBeInTheDocument();
    expect(screen.getByText('Sale of pharmaceutical products')).toBeInTheDocument();
  });

  it('allows filtering of transactions', async () => {
    render(<PPNComponent />);
    
    // Check that all transactions are visible initially
    expect(screen.getAllByText('Reported').length).toBe(2); // Two reported transactions
    expect(screen.getAllByText('Unreported').length).toBe(3); // Three unreported transactions
    
    // Select 'Reported' from Status dropdown
    fireEvent.click(screen.getAllByText('All Status')[0]);
    await waitFor(() => screen.getByText('Reported'));
    fireEvent.click(screen.getByText('Reported'));
    
    // Apply filters
    fireEvent.click(screen.getByText('Apply Filters'));
    
    // Should now only show reported transactions
    await waitFor(() => {
      expect(screen.getAllByText('Reported').length).toBe(2);
      expect(screen.queryByText('Unreported')).not.toBeInTheDocument();
    });
  });

  it('allows marking a transaction as reported', async () => {
    render(<PPNComponent />);
    
    // Find all "Mark as Reported" buttons
    const markAsReportedButtons = screen.getAllByText('Mark as Reported');
    expect(markAsReportedButtons.length).toBeGreaterThan(0);
    
    // Click the first button
    fireEvent.click(markAsReportedButtons[0]);
    
    // Verify that the transaction is now marked as reported
    expect(screen.getAllByText('Reported').length).toBeGreaterThan(2); // More than the initial 2
  });

  it('calculates PPN summary correctly', () => {
    render(<PPNComponent />);
    
    // Find the summary values
    const outputVATText = screen.getByText(/Rp.*1,732,500/);
    const inputVATText = screen.getByText(/Rp.*781,000/);
    const netVATText = screen.getByText(/Rp.*951,500/);
    
    // Check that the values are displayed correctly
    expect(outputVATText).toBeInTheDocument();
    expect(inputVATText).toBeInTheDocument();
    expect(netVATText).toBeInTheDocument();
  });

  it('displays transaction counts correctly', () => {
    render(<PPNComponent />);
    
    // Check for transaction count
    expect(screen.getByText('5 Transaksi')).toBeInTheDocument();
  });

  it('verifies the proper red-orange color scheme in UI elements', () => {
    render(<PPNComponent />);
    
    // Find the main action button (Submit PPN Report)
    const submitButton = screen.getByText('Submit PPN Report').closest('button');
    expect(submitButton).toHaveClass('bg-gradient-to-r');
    expect(submitButton).toHaveClass('from-red-600');
    expect(submitButton).toHaveClass('to-orange-500');
    
    // Net VAT amount should be in orange text
    const netVATElement = screen.getByText(/Rp.*951,500/).closest('p');
    expect(netVATElement).toHaveClass('text-orange-600');
    
    // Find the "Mark as Reported" buttons which should have the red-orange gradient
    const markAsReportedButtons = screen.getAllByText('Mark as Reported');
    const firstMarkButton = markAsReportedButtons[0].closest('button');
    expect(firstMarkButton).toHaveClass('bg-gradient-to-r');
    expect(firstMarkButton).toHaveClass('from-red-600');
    expect(firstMarkButton).toHaveClass('to-orange-500');
  });
});
