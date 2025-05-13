import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]';

// Data mock yang akan selalu tersedia
const mockFreeTrials = [
  {
    id: "FT-001",
    name: "Apotek Sehat Sentosa",
    contactPerson: "Budi Santoso",
    phoneNumber: "081234567890",
    location: "Jakarta Selatan",
    startDate: "2025-04-15",
    endDate: "2025-05-15",
    daysLeft: 7,
    planType: "Basic",
    modules: ["POS", "Inventory", "Finance"]
  },
  {
    id: "FT-002",
    name: "Apotek Medifarma",
    contactPerson: "Sinta Dewi",
    phoneNumber: "087654321098",
    location: "Jakarta Pusat",
    startDate: "2025-04-10",
    endDate: "2025-05-10",
    daysLeft: 2,
    planType: "Professional",
    modules: ["POS", "Inventory", "Finance", "HRM"]
  },
  {
    id: "FT-003",
    name: "Apotek Keluarga",
    contactPerson: "Hadi Wijaya",
    phoneNumber: "081122334455",
    location: "Bandung",
    startDate: "2025-04-20",
    endDate: "2025-05-20",
    daysLeft: 12,
    planType: "Basic",
    modules: ["POS", "Inventory"]
  },
  {
    id: "FT-004",
    name: "Apotek Prima",
    contactPerson: "Dewi Kusuma",
    phoneNumber: "085566778899",
    location: "Surabaya",
    startDate: "2025-04-25",
    endDate: "2025-05-25",
    daysLeft: 17,
    planType: "Enterprise",
    modules: ["POS", "Inventory", "Finance", "HRM", "Analytics"]
  },
  {
    id: "FT-005",
    name: "Apotek Sejahtera",
    contactPerson: "Agus Santoso",
    phoneNumber: "089922113344",
    location: "Yogyakarta",
    startDate: "2025-04-05",
    endDate: "2025-05-05",
    daysLeft: 0,
    planType: "Professional",
    modules: ["POS", "Inventory", "Finance"]
  }
];

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  // Prioritas utama: memastikan API selalu mengembalikan data
  // sesuai pola "Data Mock First" di FARMANESIA-EVO
  
  // Mencoba mendapatkan session, tapi tidak masalah jika gagal
  let session;
  try {
    session = await getServerSession(req, res, authOptions);
  } catch (error) {
    console.error('Error getting session:', error);
    // Tetap lanjutkan dengan menggunakan mock data
  }

  if (req.method === 'GET') {
    try {
      // Implementasi yang sederhana, selalu mengembalikan data mock
      // dengan format yang sesuai agar UI tidak rusak
      
      // Mendapatkan parameter query untuk simulasi pagination dan pencarian
      const { search, page = 1, limit = 10 } = req.query;
      let filteredTrials = [...mockFreeTrials];
      
      // Simulasi pencarian jika parameter search diberikan
      if (search && typeof search === 'string' && search.trim() !== '') {
        const searchLower = search.toLowerCase();
        filteredTrials = filteredTrials.filter(trial => 
          trial.name.toLowerCase().includes(searchLower) || 
          trial.contactPerson.toLowerCase().includes(searchLower) || 
          trial.location.toLowerCase().includes(searchLower)
        );
      }
      
      // Simulasi pagination
      const startIndex = (Number(page) - 1) * Number(limit);
      const endIndex = startIndex + Number(limit);
      const paginatedTrials = filteredTrials.slice(startIndex, endIndex);
      
      // Menghitung total halaman
      const totalPages = Math.ceil(filteredTrials.length / Number(limit));
      
      // Format response yang konsisten
      return res.status(200).json({
        freeTrials: paginatedTrials,
        total: filteredTrials.length,
        page: Number(page),
        limit: Number(limit),
        totalPages
      });
    } catch (error) {
      console.error("Error fetching free trials:", error);
      return res.status(500).json({ error: "Failed to fetch free trials" });
    }
  } else if (req.method === 'POST') {
    try {
      // Simulasi pembuatan free trial baru
      const newTrial = {
        id: `FT-${Math.floor(Math.random() * 1000)}`,
        name: req.body.name || 'New Pharmacy',
        contactPerson: req.body.contactPerson || 'Contact Person',
        phoneNumber: req.body.phoneNumber || '08123456789',
        location: req.body.location || 'Jakarta',
        startDate: new Date().toISOString().split('T')[0],
        endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        daysLeft: 30,
        planType: req.body.planType || 'Basic',
        modules: req.body.modules || ['POS', 'Inventory']
      };
      
      return res.status(201).json(newTrial);
    } catch (error) {
      console.error("Error creating free trial:", error);
      return res.status(500).json({ error: "Failed to create free trial" });
    }
  } else if (req.method === 'PUT') {
    try {
      // Simulasi update free trial
      const { id } = req.query;
      
      // Jika ID valid, kirim response sukses
      if (id && typeof id === 'string') {
        return res.status(200).json({ 
          success: true,
          message: `Free trial ${id} updated successfully`
        });
      }
      
      return res.status(400).json({ error: "Invalid free trial ID" });
    } catch (error) {
      console.error("Error updating free trial:", error);
      return res.status(500).json({ error: "Failed to update free trial" });
    }
  } else if (req.method === 'DELETE') {
    try {
      // Simulasi delete free trial
      const { id } = req.query;
      
      // Jika ID valid, kirim response sukses
      if (id && typeof id === 'string') {
        return res.status(200).json({ 
          success: true,
          message: `Free trial ${id} deleted successfully`
        });
      }
      
      return res.status(400).json({ error: "Invalid free trial ID" });
    } catch (error) {
      console.error("Error deleting free trial:", error);
      return res.status(500).json({ error: "Failed to delete free trial" });
    }
  } else {
    res.setHeader('Allow', ['GET', 'POST', 'PUT', 'DELETE']);
    return res.status(405).json({ error: `Method ${req.method} Not Allowed` });
  }
}
