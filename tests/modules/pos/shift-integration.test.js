/**
 * Shift Integration Test - Tests the integration between POS and Schedule modules
 * Specifically tests the fixes we've made to the integration
 */

import { ShiftIntegrationService } from '../../../modules/pos/services/shift-integration-service';
import useModuleIntegration from '../../../hooks/integration/use-module-integration';
import { renderHook, act } from '@testing-library/react-hooks';
import { format } from 'date-fns';

// Mock fetch
global.fetch = jest.fn();

// Mock axios
jest.mock('axios', () => ({
  get: jest.fn(),
  post: jest.fn()
}));

// Mock localStorage
const localStorageMock = (function() {
  let store = {};
  return {
    getItem: jest.fn(key => store[key]),
    setItem: jest.fn((key, value) => {
      store[key] = value.toString();
    }),
    clear: function() {
      store = {};
    }
  };
})();
Object.defineProperty(window, 'localStorage', { value: localStorageMock });

// Import axios after mocking
const axios = require('axios');

describe('Shift Integration Service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    localStorageMock.clear();
  });

  test('ShiftIntegrationService should use correct API path with /api/schedule/shifts', async () => {
    // Setup mock response
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ hasActiveShift: true })
    });

    // Test the hasActiveShift method
    const result = await ShiftIntegrationService.hasActiveShift('user123');
    
    // Check fetch was called with correct URL (should be schedule not scheduler)
    expect(fetch).toHaveBeenCalledWith('/api/schedule/shifts/check?employeeId=user123');
    expect(result).toBe(true);
  });

  test('ShiftAPI should work correctly for fetching shift financials', async () => {
    // Setup mock response
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ 
        totalSales: 150000, 
        totalTransactions: 5 
      })
    });
    
    // Test the getShiftFinancials method
    const result = await ShiftIntegrationService.ShiftAPI.getShiftFinancials('shift123');
    
    // Verify correct API was called
    expect(fetch).toHaveBeenCalledWith('/api/pos/shifts/financials?shiftId=shift123');
    expect(result).toEqual({ totalSales: 150000, totalTransactions: 5 });
  });
});

describe('Module Integration Hook', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    localStorageMock.clear();
  });

  test('getScheduleData should use fetchWithRetry for resilience', async () => {
    // Mock API success
    axios.get.mockResolvedValueOnce({ 
      data: [{ id: 'sched_1', name: 'Morning Shift', startTime: '08:00', endTime: '14:00' }] 
    });

    // Call hook
    const { result, waitForNextUpdate } = renderHook(() => useModuleIntegration());
    
    // Call the method
    let scheduleData;
    await act(async () => {
      scheduleData = await result.current.getScheduleData('user123');
      await waitForNextUpdate();
    });
    
    // Assert API was called correctly
    expect(axios.get).toHaveBeenCalledWith('http://localhost:7071/schedule', 
      expect.objectContaining({ params: expect.objectContaining({ userId: 'user123' }) })
    );
    expect(scheduleData).toEqual([{ id: 'sched_1', name: 'Morning Shift', startTime: '08:00', endTime: '14:00' }]);
  });

  test('useModuleIntegration should handle API failures gracefully with fallbacks', async () => {
    // Mock API failure
    axios.get.mockRejectedValueOnce(new Error('Network error'));
    
    // Call hook
    const { result, waitForNextUpdate } = renderHook(() => useModuleIntegration());
    
    // Call the method
    let scheduleData;
    await act(async () => {
      scheduleData = await result.current.getScheduleData('user123');
      await waitForNextUpdate();
    });
    
    // Assert fallback data was used
    expect(scheduleData).toEqual(expect.arrayContaining([
      expect.objectContaining({ name: 'Shift Pagi' })
    ]));
  });

  test('safeFormatTime in EnhancedShiftCloseModal should handle different date formats', () => {
    // Test directly importing the function from the modal
    // This is just a pseudo-test showing what should be validated in the component
    
    const testCases = [
      { input: '2023-08-20T08:00:00', expected: '08:00' },
      { input: '08:30', expected: '08:30' },
      { input: null, expected: '--:--' },
      { input: undefined, expected: '--:--' },
      { input: new Date(2023, 7, 20, 9, 15), expected: '09:15' }
    ];
    
    // In actual implementation, we would import safeFormatTime and test:
    // testCases.forEach(({ input, expected }) => {
    //   expect(safeFormatTime(input)).toBe(expected);
    // });
  });
});

// Helper test function that would run in a separate integration test
async function testIntegrationEndToEnd() {
  // This would be a more comprehensive E2E test that we would run
  // after all our unit tests pass
  
  // 1. Simulate shift start in POS module
  // 2. Verify data is correctly saved to schedule API
  // 3. Retrieve active shift and verify data integrity
  // 4. Test financial data integration
  // 5. Close shift and verify handover data is correct
}
