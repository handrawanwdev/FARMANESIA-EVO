import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Package, 
  Pill, 
  AlertTriangle, 
  CheckCircle,
  Plus,
  Minus,
  Search,
  Filter,
  Download,
  Upload,
  Clock,
  TrendingDown,
  TrendingUp
} from 'lucide-react';

interface InventoryItem {
  id: string;
  name: string;
  category: 'medication' | 'medical_supply' | 'equipment' | 'consumable';
  currentStock: number;
  minStock: number;
  maxStock: number;
  unit: string;
  location: string;
  expiryDate?: string;
  batchNumber?: string;
  cost: number;
  lastUpdated: string;
  status: 'adequate' | 'low' | 'critical' | 'expired';
}

interface StockMovement {
  id: number;
  itemId: string;
  itemName: string;
  type: 'in' | 'out' | 'transfer' | 'adjustment';
  quantity: number;
  reason: string;
  timestamp: string;
  user: string;
  patientId?: string;
}

const WardInventory = () => {
  const [activeTab, setActiveTab] = useState<'overview' | 'medications' | 'supplies' | 'movements'>('overview');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('all');

  // Mock inventory data
  const inventoryItems: InventoryItem[] = [
    {
      id: 'MED001',
      name: 'Paracetamol 500mg',
      category: 'medication',
      currentStock: 150,
      minStock: 50,
      maxStock: 500,
      unit: 'tablet',
      location: 'Lemari Obat A-1',
      expiryDate: '2025-12-31',
      batchNumber: 'PCM2024001',
      cost: 500,
      lastUpdated: '2025-01-15 10:00',
      status: 'adequate'
    },
    {
      id: 'MED002',
      name: 'Insulin Rapid Acting',
      category: 'medication',
      currentStock: 8,
      minStock: 10,
      maxStock: 50,
      unit: 'vial',
      location: 'Kulkas Obat',
      expiryDate: '2025-06-15',
      batchNumber: 'INS2024002',
      cost: 85000,
      lastUpdated: '2025-01-15 09:30',
      status: 'low'
    },
    {
      id: 'SUP001',
      name: 'Sarung Tangan Steril',
      category: 'medical_supply',
      currentStock: 25,
      minStock: 100,
      maxStock: 1000,
      unit: 'box',
      location: 'Gudang Supplies',
      cost: 45000,
      lastUpdated: '2025-01-15 08:00',
      status: 'critical'
    },
    {
      id: 'SUP002',
      name: 'Spuit 3ml',
      category: 'medical_supply',
      currentStock: 200,
      minStock: 50,
      maxStock: 500,
      unit: 'pcs',
      location: 'Lemari Supplies B-2',
      cost: 2500,
      lastUpdated: '2025-01-15 11:15',
      status: 'adequate'
    },
    {
      id: 'EQP001',
      name: 'Termometer Digital',
      category: 'equipment',
      currentStock: 3,
      minStock: 5,
      maxStock: 10,
      unit: 'unit',
      location: 'Nursing Station',
      cost: 125000,
      lastUpdated: '2025-01-15 07:45',
      status: 'low'
    }
  ];

  const stockMovements: StockMovement[] = [
    {
      id: 1,
      itemId: 'MED001',
      itemName: 'Paracetamol 500mg',
      type: 'out',
      quantity: 10,
      reason: 'Pemberian ke pasien A-15',
      timestamp: '2025-01-15 14:30',
      user: 'Ns. Maya',
      patientId: 'P001'
    },
    {
      id: 2,
      itemId: 'MED002',
      itemName: 'Insulin Rapid Acting',
      type: 'out',
      quantity: 2,
      reason: 'Pemberian ke pasien A-12',
      timestamp: '2025-01-15 13:45',
      user: 'Ns. Rina',
      patientId: 'P002'
    },
    {
      id: 3,
      itemId: 'SUP001',
      itemName: 'Sarung Tangan Steril',
      type: 'in',
      quantity: 50,
      reason: 'Pembelian rutin',
      timestamp: '2025-01-15 10:00',
      user: 'Admin Inventory'
    },
    {
      id: 4,
      itemId: 'SUP002',
      itemName: 'Spuit 3ml',
      type: 'out',
      quantity: 15,
      reason: 'Prosedur injeksi',
      timestamp: '2025-01-15 09:15',
      user: 'Ns. Dian'
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'critical': return 'bg-red-100 text-red-800 border-red-200';
      case 'low': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'adequate': return 'bg-green-100 text-green-800 border-green-200';
      case 'expired': return 'bg-gray-100 text-gray-800 border-gray-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'medication': return <Pill className="w-4 h-4" />;
      case 'medical_supply': return <Package className="w-4 h-4" />;
      case 'equipment': return <CheckCircle className="w-4 h-4" />;
      default: return <Package className="w-4 h-4" />;
    }
  };

  const getMovementIcon = (type: string) => {
    switch (type) {
      case 'in': return <TrendingUp className="w-4 h-4 text-green-600" />;
      case 'out': return <TrendingDown className="w-4 h-4 text-red-600" />;
      case 'transfer': return <Package className="w-4 h-4 text-blue-600" />;
      case 'adjustment': return <AlertTriangle className="w-4 h-4 text-yellow-600" />;
      default: return <Package className="w-4 h-4" />;
    }
  };

  const filteredItems = inventoryItems.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filterCategory === 'all' || item.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  const renderOverview = () => (
    <div className="space-y-6">
      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Items</p>
                <p className="text-2xl font-bold text-blue-600">{inventoryItems.length}</p>
              </div>
              <Package className="w-8 h-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Stock Kritis</p>
                <p className="text-2xl font-bold text-red-600">
                  {inventoryItems.filter(item => item.status === 'critical').length}
                </p>
              </div>
              <AlertTriangle className="w-8 h-8 text-red-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Stock Rendah</p>
                <p className="text-2xl font-bold text-yellow-600">
                  {inventoryItems.filter(item => item.status === 'low').length}
                </p>
              </div>
              <TrendingDown className="w-8 h-8 text-yellow-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Nilai Inventory</p>
                <p className="text-2xl font-bold text-green-600">
                  {new Intl.NumberFormat('id-ID', {
                    style: 'currency',
                    currency: 'IDR',
                    minimumFractionDigits: 0
                  }).format(inventoryItems.reduce((total, item) => total + (item.currentStock * item.cost), 0))}
                </p>
              </div>
              <TrendingUp className="w-8 h-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Critical Items Alert */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center text-red-600">
            <AlertTriangle className="w-5 h-5 mr-2" />
            Item yang Memerlukan Perhatian
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {inventoryItems.filter(item => item.status === 'critical' || item.status === 'low').map((item) => (
              <div key={item.id} className="flex items-center justify-between p-3 border rounded-lg bg-white">
                <div className="flex items-center space-x-3">
                  {getCategoryIcon(item.category)}
                  <div>
                    <p className="font-medium">{item.name}</p>
                    <p className="text-sm text-gray-600">
                      Stock: {item.currentStock} {item.unit} (Min: {item.minStock})
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Badge className={getStatusColor(item.status)}>
                    {item.status.toUpperCase()}
                  </Badge>
                  <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
                    <Plus className="w-4 h-4 mr-1" />
                    Restock
                  </Button>
                </div>
              </div>
            ))}
            {inventoryItems.filter(item => item.status === 'critical' || item.status === 'low').length === 0 && (
              <p className="text-center text-gray-500 py-4">Semua item dalam kondisi stock yang baik</p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Recent Movements */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Clock className="w-5 h-5 mr-2" />
            Pergerakan Stock Terbaru
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {stockMovements.slice(0, 5).map((movement) => (
              <div key={movement.id} className="flex items-center justify-between p-3 border rounded-lg bg-white">
                <div className="flex items-center space-x-3">
                  {getMovementIcon(movement.type)}
                  <div>
                    <p className="font-medium">{movement.itemName}</p>
                    <p className="text-sm text-gray-600">{movement.reason}</p>
                    <p className="text-xs text-gray-500">{movement.timestamp} - {movement.user}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`font-medium ${
                    movement.type === 'in' ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {movement.type === 'in' ? '+' : '-'}{movement.quantity}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderInventoryList = () => (
    <div className="space-y-6">
      {/* Search and Filter */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
          <input
            type="text"
            placeholder="Cari item inventory..."
            className="w-full pl-10 pr-4 py-2 border rounded-md"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <select
          className="px-4 py-2 border rounded-md"
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
        >
          <option value="all">Semua Kategori</option>
          <option value="medication">Obat-obatan</option>
          <option value="medical_supply">Alat Kesehatan</option>
          <option value="equipment">Peralatan</option>
          <option value="consumable">Habis Pakai</option>
        </select>
        <Button className="bg-blue-600 hover:bg-blue-700">
          <Plus className="w-4 h-4 mr-2" />
          Tambah Item
        </Button>
      </div>

      {/* Inventory Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredItems.map((item) => (
          <Card key={item.id}>
            <CardContent className="p-4">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center space-x-2">
                  {getCategoryIcon(item.category)}
                  <h4 className="font-medium">{item.name}</h4>
                </div>
                <Badge className={getStatusColor(item.status)}>
                  {item.status}
                </Badge>
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Stock Saat Ini:</span>
                  <span className="font-medium">{item.currentStock} {item.unit}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Min/Max:</span>
                  <span>{item.minStock}/{item.maxStock} {item.unit}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Lokasi:</span>
                  <span>{item.location}</span>
                </div>
                {item.expiryDate && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Expired:</span>
                    <span>{new Date(item.expiryDate).toLocaleDateString('id-ID')}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-gray-600">Harga:</span>
                  <span>{new Intl.NumberFormat('id-ID', {
                    style: 'currency',
                    currency: 'IDR',
                    minimumFractionDigits: 0
                  }).format(item.cost)}</span>
                </div>
              </div>

              <div className="flex space-x-2 mt-4">
                <Button size="sm" variant="outline" className="flex-1">
                  <Minus className="w-3 h-3 mr-1" />
                  Keluar
                </Button>
                <Button size="sm" variant="outline" className="flex-1">
                  <Plus className="w-3 h-3 mr-1" />
                  Masuk
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );

  const renderMovements = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-medium">Riwayat Pergerakan Stock</h3>
        <div className="flex space-x-2">
          <Button variant="outline">
            <Filter className="w-4 h-4 mr-2" />
            Filter
          </Button>
          <Button variant="outline">
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Waktu</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Item</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Tipe</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Jumlah</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Alasan</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">User</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {stockMovements.map((movement) => (
                  <tr key={movement.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm text-gray-600">{movement.timestamp}</td>
                    <td className="px-4 py-3 text-sm font-medium">{movement.itemName}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center space-x-1">
                        {getMovementIcon(movement.type)}
                        <span className="text-sm capitalize">{movement.type}</span>
                      </div>
                    </td>
                    <td className={`px-4 py-3 text-sm font-medium ${
                      movement.type === 'in' ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {movement.type === 'in' ? '+' : '-'}{movement.quantity}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">{movement.reason}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{movement.user}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Tab Navigation */}
      <div className="border-b">
        <nav className="flex space-x-8">
          {[
            { id: 'overview', name: 'Overview', icon: Package },
            { id: 'medications', name: 'Obat-obatan', icon: Pill },
            { id: 'supplies', name: 'Supplies', icon: Package },
            { id: 'movements', name: 'Pergerakan', icon: TrendingUp }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === tab.id
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <tab.icon className="w-4 h-4 mr-2" />
              {tab.name}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && renderOverview()}
      {(activeTab === 'medications' || activeTab === 'supplies') && renderInventoryList()}
      {activeTab === 'movements' && renderMovements()}
    </div>
  );
};

export default WardInventory;
