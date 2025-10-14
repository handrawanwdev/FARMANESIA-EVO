import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]';

// Mock data for UGD resources
const mockResources = {
  beds: [
    { id: 'BED-01', name: 'Bed Resusitasi 1', status: 'occupied', patient: 'Ahmad Santoso', condition: 'Critical', time: '2 jam' },
    { id: 'BED-02', name: 'Bed Resusitasi 2', status: 'available', patient: null, condition: null, time: null },
    { id: 'BED-03', name: 'Bed Observasi 1', status: 'occupied', patient: 'Siti Rahayu', condition: 'Stable', time: '45 menit' },
    { id: 'BED-04', name: 'Bed Observasi 2', status: 'maintenance', patient: null, condition: null, time: null },
    { id: 'BED-05', name: 'Bed Tindakan 1', status: 'available', patient: null, condition: null, time: null },
    { id: 'BED-06', name: 'Bed Tindakan 2', status: 'occupied', patient: 'Budi Hartono', condition: 'Stable', time: '1 jam' }
  ],
  staff: [
    { id: 'DOC-01', name: 'Dr. Budi Setiawan, Sp.JP', role: 'Dokter Spesialis', status: 'on_duty', shift: 'Pagi', patients: 3 },
    { id: 'DOC-02', name: 'Dr. Maya Sari, Sp.B', role: 'Dokter Spesialis', status: 'on_duty', shift: 'Pagi', patients: 2 },
    { id: 'NUR-01', name: 'Ns. Sari Dewi', role: 'Perawat', status: 'on_duty', shift: 'Pagi', patients: 4 },
    { id: 'NUR-02', name: 'Ns. Maya Putri', role: 'Perawat', status: 'break', shift: 'Pagi', patients: 3 },
    { id: 'PAR-01', name: 'Ahmad Paramedis', role: 'Paramedis', status: 'on_duty', shift: 'Pagi', patients: 0 }
  ],
  equipment: [
    { id: 'EQ-01', name: 'Defibrilator 1', status: 'available', location: 'Ruang Resusitasi', lastCheck: '2024-01-15', condition: 'Good' },
    { id: 'EQ-02', name: 'Ventilator 1', status: 'in_use', location: 'Bed-01', lastCheck: '2024-01-15', condition: 'Good' },
    { id: 'EQ-03', name: 'Monitor Pasien 1', status: 'in_use', location: 'Bed-01', lastCheck: '2024-01-14', condition: 'Good' },
    { id: 'EQ-04', name: 'Suction Unit 1', status: 'available', location: 'Mobile', lastCheck: '2024-01-15', condition: 'Good' },
    { id: 'EQ-05', name: 'X-Ray Mobile', status: 'maintenance', location: 'Workshop', lastCheck: '2024-01-10', condition: 'Repair' }
  ],
  ambulance: [
    { id: 'AMB-01', name: 'Ambulans 1', status: 'available', driver: 'Pak Joko', location: 'Standby', fuel: '85%', lastService: '2024-01-10' },
    { id: 'AMB-02', name: 'Ambulans 2', status: 'on_mission', driver: 'Pak Budi', location: 'RS Rujukan', fuel: '60%', lastService: '2024-01-08' },
    { id: 'AMB-03', name: 'Ambulans 3', status: 'maintenance', driver: null, location: 'Workshop', fuel: '40%', lastService: '2024-01-05' }
  ]
};

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    // Check authentication
    const session = await getServerSession(req, res, authOptions);
    
    if (!session) {
      return res.status(401).json({ 
        success: false, 
        message: 'Unauthorized access' 
      });
    }

    // Check role-based access for UGD resources
    const allowedRoles = ['ADMIN', 'SUPER_ADMIN', 'DOCTOR', 'NURSE', 'PARAMEDIC'];
    if (!allowedRoles.includes(session.user?.role)) {
      return res.status(403).json({ 
        success: false, 
        message: 'Access denied. Medical staff only.' 
      });
    }

    switch (req.method) {
      case 'GET':
        const { type, status } = req.query;
        
        if (type && ['beds', 'staff', 'equipment', 'ambulance'].includes(type as string)) {
          let resources = mockResources[type as keyof typeof mockResources];
          
          if (status && status !== 'all') {
            resources = resources.filter((resource: any) => resource.status === status);
          }
          
          return res.status(200).json({
            success: true,
            data: resources,
            type,
            message: `${type} resources retrieved successfully`
          });
        }
        
        // Return all resources with summary
        const summary = {
          beds: {
            total: mockResources.beds.length,
            available: mockResources.beds.filter(b => b.status === 'available').length,
            occupied: mockResources.beds.filter(b => b.status === 'occupied').length,
            maintenance: mockResources.beds.filter(b => b.status === 'maintenance').length
          },
          staff: {
            total: mockResources.staff.length,
            on_duty: mockResources.staff.filter(s => s.status === 'on_duty').length,
            break: mockResources.staff.filter(s => s.status === 'break').length,
            off_duty: mockResources.staff.filter(s => s.status === 'off_duty').length
          },
          equipment: {
            total: mockResources.equipment.length,
            available: mockResources.equipment.filter(e => e.status === 'available').length,
            in_use: mockResources.equipment.filter(e => e.status === 'in_use').length,
            maintenance: mockResources.equipment.filter(e => e.status === 'maintenance').length
          },
          ambulance: {
            total: mockResources.ambulance.length,
            available: mockResources.ambulance.filter(a => a.status === 'available').length,
            on_mission: mockResources.ambulance.filter(a => a.status === 'on_mission').length,
            maintenance: mockResources.ambulance.filter(a => a.status === 'maintenance').length
          }
        };
        
        return res.status(200).json({
          success: true,
          data: mockResources,
          summary,
          message: 'All UGD resources retrieved successfully'
        });

      case 'POST':
        // Add new resource
        const { resourceType } = req.query;
        const newResource = req.body;
        
        if (!resourceType || !['beds', 'staff', 'equipment', 'ambulance'].includes(resourceType as string)) {
          return res.status(400).json({
            success: false,
            message: 'Valid resource type required (beds, staff, equipment, ambulance)'
          });
        }
        
        if (!newResource.name) {
          return res.status(400).json({
            success: false,
            message: 'Resource name is required'
          });
        }
        
        const resourceId = `${resourceType.toUpperCase().slice(0, 3)}-${String(mockResources[resourceType as keyof typeof mockResources].length + 1).padStart(2, '0')}`;
        const resource = {
          id: resourceId,
          ...newResource,
          status: newResource.status || 'available'
        };
        
        mockResources[resourceType as keyof typeof mockResources].push(resource);
        
        return res.status(201).json({
          success: true,
          data: resource,
          message: `${resourceType} resource added successfully`
        });

      case 'PUT':
        // Update resource
        const { resourceId: updateResourceId, resourceType: updateType } = req.query;
        const updates = req.body;
        
        if (!updateType || !['beds', 'staff', 'equipment', 'ambulance'].includes(updateType as string)) {
          return res.status(400).json({
            success: false,
            message: 'Valid resource type required'
          });
        }
        
        const resources = mockResources[updateType as keyof typeof mockResources];
        const resourceIndex = resources.findIndex((r: any) => r.id === updateResourceId);
        
        if (resourceIndex === -1) {
          return res.status(404).json({
            success: false,
            message: 'Resource not found'
          });
        }
        
        resources[resourceIndex] = {
          ...resources[resourceIndex],
          ...updates
        };
        
        return res.status(200).json({
          success: true,
          data: resources[resourceIndex],
          message: 'Resource updated successfully'
        });

      case 'DELETE':
        // Remove resource
        const { id, type: deleteType } = req.query;
        
        if (!deleteType || !['beds', 'staff', 'equipment', 'ambulance'].includes(deleteType as string)) {
          return res.status(400).json({
            success: false,
            message: 'Valid resource type required'
          });
        }
        
        const resourceList = mockResources[deleteType as keyof typeof mockResources];
        const index = resourceList.findIndex((r: any) => r.id === id);
        
        if (index === -1) {
          return res.status(404).json({
            success: false,
            message: 'Resource not found'
          });
        }
        
        resourceList.splice(index, 1);
        
        return res.status(200).json({
          success: true,
          message: 'Resource removed successfully'
        });

      default:
        res.setHeader('Allow', ['GET', 'POST', 'PUT', 'DELETE']);
        return res.status(405).json({
          success: false,
          message: `Method ${req.method} not allowed`
        });
    }
  } catch (error) {
    console.error('UGD Resources API Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
}
