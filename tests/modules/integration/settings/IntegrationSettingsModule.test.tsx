import React from 'react';
import { render, screen, fireEvent, waitFor } from '../../../../tests/utils/finance-test-utils';
import IntegrationSettingsModule from '../../../../modules/integration/settings';
import { toast } from 'react-hot-toast';

// Mock toast notifications
jest.mock('react-hot-toast', () => ({
  success: jest.fn(),
  error: jest.fn(),
}));

describe('IntegrationSettingsModule', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders the integration settings module with correct heading', () => {
    render(<IntegrationSettingsModule />);
    expect(screen.getByText('Integration Settings')).toBeInTheDocument();
    expect(screen.getByText('Manage connections with external systems and services')).toBeInTheDocument();
  });

  it('displays the tabs for filtering integrations', () => {
    render(<IntegrationSettingsModule />);
    
    // Check for tabs
    expect(screen.getByText('All')).toBeInTheDocument();
    expect(screen.getByText('Active')).toBeInTheDocument();
    expect(screen.getByText('Payment Gateways')).toBeInTheDocument();
    expect(screen.getByText('Tax Authorities')).toBeInTheDocument();
    expect(screen.getByText('Inventory')).toBeInTheDocument();
    expect(screen.getByText('Shipping')).toBeInTheDocument();
  });

  it('displays the initial list of integrations', () => {
    render(<IntegrationSettingsModule />);
    
    // Check for all integration types
    expect(screen.getByText('Midtrans Payment Gateway')).toBeInTheDocument();
    expect(screen.getByText('DJP Online Tax Integration')).toBeInTheDocument();
    expect(screen.getByText('Inventory Sync - Branch Network')).toBeInTheDocument();
    expect(screen.getByText('JNE Shipping Integration')).toBeInTheDocument();
    expect(screen.getByText('Accurate Accounting')).toBeInTheDocument();
  });

  it('filters integrations when clicking on tabs', async () => {
    render(<IntegrationSettingsModule />);
    
    // Initially all integrations should be visible
    expect(screen.getByText('Midtrans Payment Gateway')).toBeInTheDocument();
    expect(screen.getByText('JNE Shipping Integration')).toBeInTheDocument();
    
    // Click on Payment Gateways tab
    fireEvent.click(screen.getByText('Payment Gateways'));
    
    // Should only show payment gateways
    await waitFor(() => {
      expect(screen.getByText('Midtrans Payment Gateway')).toBeInTheDocument();
      expect(screen.queryByText('JNE Shipping Integration')).not.toBeInTheDocument();
    });
    
    // Click on Shipping tab
    fireEvent.click(screen.getByText('Shipping'));
    
    // Should only show shipping integrations
    await waitFor(() => {
      expect(screen.queryByText('Midtrans Payment Gateway')).not.toBeInTheDocument();
      expect(screen.getByText('JNE Shipping Integration')).toBeInTheDocument();
    });
  });

  it('opens the add integration dialog when clicking Add Integration button', () => {
    render(<IntegrationSettingsModule />);
    fireEvent.click(screen.getByText('Add Integration'));

    expect(screen.getByText('Add New Integration')).toBeInTheDocument();
    expect(screen.getByLabelText('Name')).toBeInTheDocument();
    expect(screen.getByLabelText('Type')).toBeInTheDocument();
    expect(screen.getByLabelText('Active')).toBeInTheDocument();
  });

  it('validates required fields when adding a new integration', async () => {
    render(<IntegrationSettingsModule />);
    fireEvent.click(screen.getByText('Add Integration'));

    // Clear the name field
    fireEvent.change(screen.getByLabelText('Name'), { target: { value: '' } });

    // Submit the form
    fireEvent.click(screen.getByText('Add'));

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith('Name and type are required');
    });
  });

  it('adds a new integration when form is filled correctly', async () => {
    render(<IntegrationSettingsModule />);
    fireEvent.click(screen.getByText('Add Integration'));

    // Fill in the form
    fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'New Test Integration' } });
    // Type should already be selected by default
    
    // Submit the form
    fireEvent.click(screen.getByText('Add'));

    await waitFor(() => {
      expect(toast.success).toHaveBeenCalledWith('Integration added successfully');
    });

    // The new integration should be in the table
    expect(screen.getByText('New Test Integration')).toBeInTheDocument();
  });

  it('allows toggling the active status of an integration', async () => {
    render(<IntegrationSettingsModule />);
    
    // Find all toggle buttons (there should be one per integration)
    const toggleButtons = screen.getAllByRole('button').filter(button => 
      button.innerHTML.includes('FaSync')
    );
    
    // Click the first toggle button
    fireEvent.click(toggleButtons[0]);

    await waitFor(() => {
      expect(toast.success).toHaveBeenCalled();
    });
  });

  it('allows deleting an integration', async () => {
    render(<IntegrationSettingsModule />);
    
    // Find delete buttons (with trash icons)
    const deleteButtons = screen.getAllByRole('button').filter(button => 
      button.innerHTML.includes('FaTrash')
    );
    
    // Count integrations before deletion
    const initialCount = screen.getAllByText(/Gateway|Integration|Sync|Accounting/).length;
    
    // Click the first delete button
    fireEvent.click(deleteButtons[0]);

    await waitFor(() => {
      expect(toast.success).toHaveBeenCalledWith('Integration deleted successfully');
      
      // Count should be reduced by 1
      const newCount = screen.getAllByText(/Gateway|Integration|Sync|Accounting/).length;
      expect(newCount).toBe(initialCount - 1);
    });
  });

  it('verifies the proper red-orange color scheme in UI elements', () => {
    render(<IntegrationSettingsModule />);
    
    // The Add Integration button should have the red-orange gradient
    const addButton = screen.getByText('Add Integration').closest('button');
    expect(addButton).toHaveClass('bg-gradient-to-r');
    expect(addButton).toHaveClass('from-red-600');
    expect(addButton).toHaveClass('to-orange-500');
    
    // The tabs should have proper active styles
    const allTab = screen.getByText('All').closest('button');
    expect(allTab).toHaveClass('data-[state=active]:bg-gradient-to-r');
    expect(allTab).toHaveClass('data-[state=active]:from-red-600');
    expect(allTab).toHaveClass('data-[state=active]:to-orange-500');
    
    // The switch in the dialog should have correct styling
    fireEvent.click(screen.getByText('Add Integration'));
    const activeSwitch = screen.getByLabelText('Active');
    expect(activeSwitch).toHaveClass('data-[state=checked]:bg-gradient-to-r');
    expect(activeSwitch).toHaveClass('data-[state=checked]:from-red-600');
    expect(activeSwitch).toHaveClass('data-[state=checked]:to-orange-500');
  });
});
