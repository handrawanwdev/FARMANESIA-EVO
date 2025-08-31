// Mock data untuk inventory racks
export const mockInventoryRacks = [
  {
    id: 'RACK001',
    name: 'Rak A1',
    location: 'Gudang Utama',
    capacity: 100,
    currentOccupancy: 75,
    type: 'STANDARD',
    status: 'ACTIVE',
    createdAt: '2024-01-15T08:00:00.000Z',
    updatedAt: '2024-01-15T08:00:00.000Z'
  },
  {
    id: 'RACK002',
    name: 'Rak A2',
    location: 'Gudang Utama',
    capacity: 100,
    currentOccupancy: 60,
    type: 'STANDARD',
    status: 'ACTIVE',
    createdAt: '2024-01-15T08:00:00.000Z',
    updatedAt: '2024-01-15T08:00:00.000Z'
  },
  {
    id: 'RACK003',
    name: 'Rak B1',
    location: 'Gudang Dingin',
    capacity: 50,
    currentOccupancy: 30,
    type: 'COLD_STORAGE',
    status: 'ACTIVE',
    createdAt: '2024-01-15T08:00:00.000Z',
    updatedAt: '2024-01-15T08:00:00.000Z'
  },
  {
    id: 'RACK004',
    name: 'Rak C1',
    location: 'Apotek Depan',
    capacity: 80,
    currentOccupancy: 45,
    type: 'DISPLAY',
    status: 'ACTIVE',
    createdAt: '2024-01-15T08:00:00.000Z',
    updatedAt: '2024-01-15T08:00:00.000Z'
  },
  {
    id: 'RACK005',
    name: 'Rak D1',
    location: 'Gudang Utama',
    capacity: 120,
    currentOccupancy: 90,
    type: 'BULK',
    status: 'MAINTENANCE',
    createdAt: '2024-01-15T08:00:00.000Z',
    updatedAt: '2024-01-15T08:00:00.000Z'
  }
];

export default mockInventoryRacks;
