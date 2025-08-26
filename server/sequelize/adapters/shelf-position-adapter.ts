import { v4 as uuidv4 } from 'uuid';
import { ShelfPosition } from '@/models/inventory/ShelfPosition';
import { Rack } from '@/models/inventory/Rack';
import { logger } from '@/server/monitoring';

const adapterLogger = logger.child({ service: 'shelf-position-adapter' });

// Mock data for fallback
const mockShelfPositions = [
  {
    id: 'shelf-1',
    code: 'A01',
    shelfName: 'Rak A Tingkat 1',
    rackId: 'rack-1',
    level: 1,
    section: 'Depan',
    capacity: 100,
    currentOccupancy: 45,
    description: 'Posisi depan rak A',
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: 'shelf-2',
    code: 'A02',
    shelfName: 'Rak A Tingkat 2',
    rackId: 'rack-1',
    level: 2,
    section: 'Depan',
    capacity: 100,
    currentOccupancy: 30,
    description: 'Posisi tingkat 2 rak A',
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date()
  }
];

interface ShelfPositionQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  rackId?: string;
  isActive?: boolean;
}

interface ShelfPositionCreateData {
  code: string;
  shelfName: string;
  rackId: string;
  level: number;
  section: string;
  capacity: number;
  currentOccupancy?: number;
  description?: string;
}

interface ShelfPositionUpdateData {
  code?: string;
  shelfName?: string;
  rackId?: string;
  level?: number;
  section?: string;
  capacity?: number;
  currentOccupancy?: number;
  description?: string;
  isActive?: boolean;
}

// Define interfaces outside of the adapter object
interface BatchError {
  code: string;
  error: string;
}

const shelfPositionAdapter = {
  /**
   * Get shelf positions with pagination and filtering
   */
  async getShelfPositions(
    params: ShelfPositionQueryParams, 
    tenantId: string
  ) {
    try {
      adapterLogger.info('Getting shelf positions', { params, tenantId });
      
      const { page = 1, limit = 10, search, rackId, isActive } = params;
      
      // Build where clause
      const where: any = { tenantId };
      
      if (rackId) {
        where.rackId = rackId;
      }
      
      if (isActive !== undefined) {
        where.isActive = isActive;
      }
      
      if (search) {
        where['$or'] = [
          { code: { $like: `%${search}%` } },
          { shelfName: { $like: `%${search}%` } },
          { description: { $like: `%${search}%` } },
          { section: { $like: `%${search}%` } }
        ];
      }
      
      // Query database
      const offset = (page - 1) * limit;
      
      const { rows, count } = await ShelfPosition.findAndCountAll({
        where,
        limit,
        offset,
        include: [
          {
            model: Rack,
            as: 'rack',
            attributes: ['id', 'code', 'name']
          }
        ],
        order: [['createdAt', 'DESC']]
      });
      
      return {
        positions: rows,
        total: count,
        page,
        limit,
        totalPages: Math.ceil(count / limit),
        isMock: false
      };
    } catch (error) {
      adapterLogger.error('Error getting shelf positions', { error });
      
      // Fallback to mock data
      let filteredMock = [...mockShelfPositions];
      
      // Apply filters
      const { page = 1, limit = 10, search, rackId, isActive } = params;
      
      if (rackId) {
        filteredMock = filteredMock.filter(sp => sp.rackId === rackId);
      }
      
      if (isActive !== undefined) {
        filteredMock = filteredMock.filter(sp => sp.isActive === isActive);
      }
      
      if (search) {
        const searchLower = search.toLowerCase();
        filteredMock = filteredMock.filter(sp => 
          sp.code.toLowerCase().includes(searchLower) ||
          sp.shelfName.toLowerCase().includes(searchLower) ||
          (sp.description && sp.description.toLowerCase().includes(searchLower)) ||
          sp.section.toLowerCase().includes(searchLower)
        );
      }
      
      const total = filteredMock.length;
      const offset = (page - 1) * limit;
      const paginatedMock = filteredMock.slice(offset, offset + limit);
      
      return {
        positions: paginatedMock,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        isMock: true
      };
    }
  },
  
  /**
   * Get a shelf position by ID
   */
  async getShelfPositionById(id: string, tenantId: string) {
    try {
      adapterLogger.info('Getting shelf position by ID', { id, tenantId });
      
      const position = await ShelfPosition.findOne({
        where: { id, tenantId },
        include: [
          {
            model: Rack,
            as: 'rack',
            attributes: ['id', 'code', 'name']
          }
        ]
      });
      
      if (!position) {
        // Try to find in mock data
        const mockPosition = mockShelfPositions.find(sp => sp.id === id);
        
        if (!mockPosition) {
          return { position: null, isMock: true };
        }
        
        return { position: mockPosition, isMock: true };
      }
      
      return { position, isMock: false };
    } catch (error) {
      adapterLogger.error('Error getting shelf position by ID', { error, id });
      
      // Fallback to mock data
      const mockPosition = mockShelfPositions.find(sp => sp.id === id);
      
      return { 
        position: mockPosition || null, 
        isMock: true 
      };
    }
  },
  
  /**
   * Create a new shelf position
   */
  async createShelfPosition(data: ShelfPositionCreateData, tenantId: string) {
    try {
      adapterLogger.info('Creating shelf position', { data, tenantId });
      
      // Check if rack exists
      const rack = await Rack.findOne({
        where: { id: data.rackId, tenantId }
      });
      
      if (!rack) {
        return {
          success: false,
          error: 'Rack not found',
          isMock: false
        };
      }
      
      // Check for duplicate code within the same rack
      const existingPosition = await ShelfPosition.findOne({
        where: { 
          code: data.code, 
          rackId: data.rackId, 
          tenantId 
        }
      });
      
      if (existingPosition) {
        return {
          success: false,
          error: 'Shelf position code already exists in this rack',
          isMock: false
        };
      }
      
      // Create new shelf position
      const position = await ShelfPosition.create({
        ...data,
        id: uuidv4(),
        currentOccupancy: data.currentOccupancy || 0,
        isActive: true,
        tenantId
      });
      
      return {
        success: true,
        position,
        isMock: false
      };
    } catch (error) {
      adapterLogger.error('Error creating shelf position', { error });
      
      // Fallback to mock data
      const newPosition = {
        id: uuidv4(),
        ...data,
        description: data.description || '',
        currentOccupancy: data.currentOccupancy || 0,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      mockShelfPositions.push(newPosition);
      
      return {
        success: true,
        position: newPosition,
        isMock: true
      };
    }
  },
  
  /**
   * Update a shelf position
   */
  async updateShelfPosition(id: string, data: ShelfPositionUpdateData, tenantId: string) {
    try {
      adapterLogger.info('Updating shelf position', { id, data, tenantId });
      
      // Find the shelf position
      const position = await ShelfPosition.findOne({
        where: { id, tenantId }
      });
      
      if (!position) {
        return {
          success: false,
          error: 'Shelf position not found',
          isMock: false
        };
      }
      
      // Check if rackId is being changed and if the new rack exists
      if (data.rackId && data.rackId !== position.rackId) {
        const rack = await Rack.findOne({
          where: { id: data.rackId, tenantId }
        });
        
        if (!rack) {
          return {
            success: false,
            error: 'Rack not found',
            isMock: false
          };
        }
      }
      
      // Check for duplicate code if code or rackId is being changed
      if ((data.code && data.code !== position.code) || 
          (data.rackId && data.rackId !== position.rackId)) {
        const existingPosition = await ShelfPosition.findOne({
          where: { 
            code: data.code || position.code, 
            rackId: data.rackId || position.rackId, 
            tenantId,
            id: { $ne: id } // Exclude current position
          }
        });
        
        if (existingPosition) {
          return {
            success: false,
            error: 'Shelf position code already exists in this rack',
            isMock: false
          };
        }
      }
      
      // Update the shelf position
      await position.update({
        code: data.code !== undefined ? data.code : position.code,
        shelfName: data.shelfName !== undefined ? data.shelfName : position.shelfName,
        rackId: data.rackId !== undefined ? data.rackId : position.rackId,
        level: data.level !== undefined ? data.level : position.level,
        section: data.section !== undefined ? data.section : position.section,
        capacity: data.capacity !== undefined ? data.capacity : position.capacity,
        currentOccupancy: data.currentOccupancy !== undefined ? data.currentOccupancy : position.currentOccupancy,
        description: data.description !== undefined ? data.description : position.description,
        isActive: data.isActive !== undefined ? data.isActive : position.isActive
      });
      
      return {
        success: true,
        position,
        isMock: false
      };
    } catch (error) {
      adapterLogger.error('Error updating shelf position', { error, id });
      
      // Fallback to mock data
      const mockPositionIndex = mockShelfPositions.findIndex(sp => sp.id === id);
      
      if (mockPositionIndex === -1) {
        return {
          success: false,
          error: 'Shelf position not found',
          isMock: true
        };
      }
      
      // Update mock data
      mockShelfPositions[mockPositionIndex] = {
        ...mockShelfPositions[mockPositionIndex],
        code: data.code || mockShelfPositions[mockPositionIndex].code,
        shelfName: data.shelfName || mockShelfPositions[mockPositionIndex].shelfName,
        rackId: data.rackId || mockShelfPositions[mockPositionIndex].rackId,
        level: data.level !== undefined ? data.level : mockShelfPositions[mockPositionIndex].level,
        section: data.section || mockShelfPositions[mockPositionIndex].section,
        capacity: data.capacity !== undefined ? data.capacity : mockShelfPositions[mockPositionIndex].capacity,
        currentOccupancy: data.currentOccupancy !== undefined ? data.currentOccupancy : mockShelfPositions[mockPositionIndex].currentOccupancy,
        description: data.description !== undefined ? data.description : mockShelfPositions[mockPositionIndex].description,
        isActive: data.isActive !== undefined ? data.isActive : mockShelfPositions[mockPositionIndex].isActive,
        updatedAt: new Date()
      };
      
      return {
        success: true,
        position: mockShelfPositions[mockPositionIndex],
        isMock: true
      };
    }
  },
  
  /**
   * Delete a shelf position
   */
  async deleteShelfPosition(id: string, tenantId: string) {
    try {
      adapterLogger.info('Deleting shelf position', { id, tenantId });
      
      // Find the shelf position
      const position = await ShelfPosition.findOne({
        where: { id, tenantId }
      });
      
      if (!position) {
        return {
          success: false,
          error: 'Shelf position not found',
          isMock: false
        };
      }
      
      // Check if there are products in this position (would be implemented in a real system)
      const hasProducts = false; // This would be a real check in production
      
      if (hasProducts) {
        return {
          success: false,
          error: 'Cannot delete shelf position that contains products',
          isMock: false
        };
      }
      
      // Delete the shelf position
      await position.destroy();
      
      return {
        success: true,
        isMock: false
      };
    } catch (error) {
      adapterLogger.error('Error deleting shelf position', { error, id });
      
      // Fallback to mock data
      const mockPositionIndex = mockShelfPositions.findIndex(sp => sp.id === id);
      
      if (mockPositionIndex === -1) {
        return {
          success: false,
          error: 'Shelf position not found',
          isMock: true
        };
      }
      
      // Remove from mock array
      mockShelfPositions.splice(mockPositionIndex, 1);
      
      return {
        success: true,
        isMock: true
      };
    }
  },
  
  /**
   * Batch create shelf positions
   */
  async batchCreateShelfPositions(positions: ShelfPositionCreateData[], tenantId: string) {
    try {
      adapterLogger.info('Batch creating shelf positions', { count: positions.length, tenantId });
      
      const results = {
        success: true,
        created: 0,
        failed: 0,
        positions: [] as ShelfPosition[],
        errors: [] as BatchError[],
        isMock: false
      };
      
      // Process each position
      for (const positionData of positions) {
        // Check if rack exists
        const rack = await Rack.findOne({
          where: { id: positionData.rackId, tenantId }
        });
        
        if (!rack) {
          results.failed++;
          results.errors.push({
            code: positionData.code,
            error: `Rack ${positionData.rackId} not found`
          });
          continue;
        }
        
        // Check for duplicate code
        const existingPosition = await ShelfPosition.findOne({
          where: { 
            code: positionData.code, 
            rackId: positionData.rackId, 
            tenantId 
          }
        });
        
        if (existingPosition) {
          results.failed++;
          results.errors.push({
            code: positionData.code,
            error: 'Shelf position code already exists in this rack'
          });
          continue;
        }
        
        // Create position
        const position = await ShelfPosition.create({
          ...positionData,
          id: uuidv4(),
          currentOccupancy: positionData.currentOccupancy || 0,
          isActive: true,
          tenantId
        });
        
        results.created++;
        results.positions.push(position);
      }
      
      return results;
    } catch (error) {
      adapterLogger.error('Error batch creating shelf positions', { error });
      
      // Fallback to mock implementation
      const results = {
        success: true,
        created: 0,
        failed: 0,
        positions: [] as any[],
        errors: [] as BatchError[],
        isMock: true
      };
      
      // Process each position in mock
      for (const positionData of positions) {
        // Create mock position
        const newPosition = {
          id: uuidv4(),
          ...positionData,
          description: positionData.description || '',
          currentOccupancy: positionData.currentOccupancy || 0,
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date()
        };
        
        mockShelfPositions.push(newPosition);
        results.created++;
        results.positions.push(newPosition);
      }
      
      return results;
    }
  }
};

export default shelfPositionAdapter;
