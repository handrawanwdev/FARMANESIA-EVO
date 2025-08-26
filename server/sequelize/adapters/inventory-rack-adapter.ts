import { v4 as uuidv4 } from 'uuid';
import { Rack } from '@/models/inventory/Rack';
import { Warehouse } from '@/models/inventory/Warehouse';
import { logger } from '@/server/monitoring';

const adapterLogger = logger.child({ service: 'inventory-rack-adapter' });

// Mock data for fallback
const mockRacks = [
  { 
    id: 'rack-1', 
    code: 'RK-001', 
    name: 'Rak A', 
    warehouseId: 'wh-1',
    floor: 1,
    capacity: 100,
    productCount: 15,
    description: 'Rak untuk obat resep',
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  { 
    id: 'rack-2', 
    code: 'RK-002', 
    name: 'Rak B', 
    warehouseId: 'wh-1',
    floor: 1,
    capacity: 100,
    productCount: 8,
    description: 'Rak untuk vitamin dan suplemen',
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date()
  }
];

interface RackUpdateData {
  code?: string;
  name?: string;
  warehouseId?: string;
  floor?: number;
  capacity?: number;
  description?: string;
  isActive?: boolean;
}

const rackAdapter = {
  /**
   * Get a rack by its ID
   * @param id The rack ID
   * @param tenantId The tenant ID
   * @returns The rack or null if not found
   */
  async getRackById(id: string, tenantId: string) {
    try {
      adapterLogger.info('Getting rack by ID', { id, tenantId });
      
      const rack = await Rack.findOne({
        where: { id, tenantId },
        include: [
          {
            model: Warehouse,
            as: 'warehouse',
            attributes: ['id', 'code', 'name']
          }
        ]
      });
      
      if (!rack) {
        adapterLogger.warn('Rack not found, using mock data', { id });
        
        // Try to find in mock data
        const mockRack = mockRacks.find(r => r.id === id);
        
        if (!mockRack) {
          return { rack: null, isMock: true };
        }
        
        return { rack: mockRack, isMock: true };
      }
      
      return { rack, isMock: false };
    } catch (error) {
      adapterLogger.error('Error getting rack by ID', { error, id });
      
      // Fallback to mock data
      const mockRack = mockRacks.find(r => r.id === id);
      
      return { 
        rack: mockRack || null, 
        isMock: true 
      };
    }
  },
  
  /**
   * Update a rack
   * @param id The rack ID
   * @param data The data to update
   * @param tenantId The tenant ID
   * @returns Success status and the updated rack
   */
  async updateRack(id: string, data: RackUpdateData, tenantId: string) {
    try {
      adapterLogger.info('Updating rack', { id, tenantId });
      
      // Find the rack
      const rack = await Rack.findOne({
        where: { id, tenantId }
      });
      
      if (!rack) {
        return {
          success: false,
          error: 'Rack not found',
          isMock: false
        };
      }
      
      // Update the rack
      await rack.update({
        code: data.code !== undefined ? data.code : rack.code,
        name: data.name !== undefined ? data.name : rack.name,
        warehouseId: data.warehouseId !== undefined ? data.warehouseId : rack.warehouseId,
        floor: data.floor !== undefined ? data.floor : rack.floor,
        capacity: data.capacity !== undefined ? data.capacity : rack.capacity,
        description: data.description !== undefined ? data.description : rack.description,
        isActive: data.isActive !== undefined ? data.isActive : rack.isActive
      });
      
      return {
        success: true,
        rack,
        isMock: false
      };
    } catch (error) {
      adapterLogger.error('Error updating rack', { error, id });
      
      // Fallback to mock data
      const mockRackIndex = mockRacks.findIndex(r => r.id === id);
      
      if (mockRackIndex === -1) {
        return {
          success: false,
          error: 'Rack not found',
          isMock: true
        };
      }
      
      // Update mock data
      mockRacks[mockRackIndex] = {
        ...mockRacks[mockRackIndex],
        code: data.code || mockRacks[mockRackIndex].code,
        name: data.name || mockRacks[mockRackIndex].name,
        warehouseId: data.warehouseId || mockRacks[mockRackIndex].warehouseId,
        floor: data.floor !== undefined ? data.floor : mockRacks[mockRackIndex].floor,
        capacity: data.capacity !== undefined ? data.capacity : mockRacks[mockRackIndex].capacity,
        description: data.description !== undefined ? data.description : mockRacks[mockRackIndex].description,
        isActive: data.isActive !== undefined ? data.isActive : mockRacks[mockRackIndex].isActive,
        updatedAt: new Date()
      };
      
      return {
        success: true,
        rack: mockRacks[mockRackIndex],
        isMock: true
      };
    }
  },
  
  /**
   * Delete a rack
   * @param id The rack ID
   * @param tenantId The tenant ID
   * @returns Success status
   */
  async deleteRack(id: string, tenantId: string) {
    try {
      adapterLogger.info('Deleting rack', { id, tenantId });
      
      // Find the rack
      const rack = await Rack.findOne({
        where: { id, tenantId }
      });
      
      if (!rack) {
        return {
          success: false,
          error: 'Rack not found',
          isMock: false
        };
      }
      
      // Delete the rack
      await rack.destroy();
      
      return {
        success: true,
        isMock: false
      };
    } catch (error) {
      adapterLogger.error('Error deleting rack', { error, id });
      
      // Fallback to mock data
      const mockRackIndex = mockRacks.findIndex(r => r.id === id);
      
      if (mockRackIndex === -1) {
        return {
          success: false,
          error: 'Rack not found',
          isMock: true
        };
      }
      
      // Remove from mock array
      mockRacks.splice(mockRackIndex, 1);
      
      return {
        success: true,
        isMock: true
      };
    }
  }
};

export default rackAdapter;
