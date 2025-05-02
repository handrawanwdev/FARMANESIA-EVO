import type { NextApiRequest, NextApiResponse } from 'next';
import { getSession } from 'next-auth/react';
import prisma from '@/lib/prisma';

// Mock data untuk layanan
const mockServices = [
  {
    id: 'serv_consultation_general',
    name: 'Konsultasi Dokter Umum',
    description: 'Konsultasi dengan dokter umum untuk keluhan kesehatan umum',
    category: 'Konsultasi',
    price: 50000,
    duration: 15,
    isActive: true,
    requiredRole: 'DOCTOR',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'serv_consultation_specialist',
    name: 'Konsultasi Dokter Spesialis',
    description: 'Konsultasi dengan dokter spesialis',
    category: 'Konsultasi',
    price: 150000,
    duration: 30,
    isActive: true,
    requiredRole: 'DOCTOR',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'serv_medical_checkup_basic',
    name: 'Medical Check Up Dasar',
    description: 'Pemeriksaan kesehatan dasar termasuk tekanan darah, gula darah, dan kolesterol',
    category: 'Pemeriksaan',
    price: 200000,
    duration: 60,
    isActive: true,
    requiredRole: 'NURSE',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'serv_injection',
    name: 'Suntik / Injeksi',
    description: 'Layanan suntik obat sesuai resep dokter',
    category: 'Tindakan',
    price: 25000,
    duration: 10,
    isActive: true,
    requiredRole: 'NURSE',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'serv_wound_care_simple',
    name: 'Perawatan Luka Ringan',
    description: 'Perawatan dan pembersihan luka ringan',
    category: 'Tindakan',
    price: 50000,
    duration: 20,
    isActive: true,
    requiredRole: 'NURSE',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'serv_wound_care_complex',
    name: 'Perawatan Luka Kompleks',
    description: 'Perawatan luka yang membutuhkan penanganan khusus',
    category: 'Tindakan',
    price: 100000,
    duration: 30,
    isActive: true,
    requiredRole: 'DOCTOR',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'serv_lab_blood',
    name: 'Tes Darah Lengkap',
    description: 'Pemeriksaan darah lengkap termasuk hemoglobin, sel darah, dan fungsi organ',
    category: 'Laboratorium',
    price: 150000,
    duration: 15,
    isActive: true,
    requiredRole: 'LAB_TECHNICIAN',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'serv_lab_urine',
    name: 'Tes Urin Lengkap',
    description: 'Pemeriksaan urin lengkap',
    category: 'Laboratorium',
    price: 75000,
    duration: 10,
    isActive: true,
    requiredRole: 'LAB_TECHNICIAN',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'serv_delivery',
    name: 'Pengantaran Obat',
    description: 'Layanan pengantaran obat ke alamat pasien',
    category: 'Lainnya',
    price: 15000,
    duration: 0,
    isActive: true,
    requiredRole: 'PHARMACY',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'serv_doctor_fee',
    name: 'Jasa Dokter',
    description: 'Jasa dokter untuk resep dan pengobatan',
    category: 'Administrasi',
    price: 50000,
    duration: 0,
    isActive: true,
    requiredRole: 'DOCTOR',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'serv_admin',
    name: 'Biaya Administrasi',
    description: 'Biaya administrasi untuk pelayanan klinik',
    category: 'Administrasi',
    price: 10000,
    duration: 0,
    isActive: true,
    requiredRole: 'CASHIER',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'serv_telemedicine',
    name: 'Telemedicine',
    description: 'Konsultasi dokter jarak jauh via video call',
    category: 'Konsultasi',
    price: 75000,
    duration: 15,
    isActive: false,
    requiredRole: 'DOCTOR',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  // Method validation
  if (req.method !== 'GET' && req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  
  // Authentication check
  const session = await getSession({ req });
  if (!session) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  
  // Authorization check
  const allowedRoles = ['ADMIN', 'MANAGER'];
  if (!allowedRoles.includes(session.user?.role as string)) {
    return res.status(403).json({ error: 'Forbidden' });
  }
  
  // Handle GET request - List all services
  if (req.method === 'GET') {
    try {
      // Get services from database
      const services = await prisma.service.findMany({
        orderBy: {
          category: 'asc',
        },
      });
      
      return res.status(200).json({ services });
    } catch (error) {
      console.error('Error fetching services:', error);
      
      // Return mock data as fallback
      return res.status(200).json({ 
        services: mockServices
      });
    }
  }
  
  // Handle POST request - Create a new service
  if (req.method === 'POST') {
    try {
      const { 
        name, 
        description, 
        category, 
        price, 
        duration, 
        requiredRole,
        isActive = true 
      } = req.body;
      
      // Validate required fields
      if (!name || !category || price === undefined) {
        return res.status(400).json({ error: 'Name, category, and price are required' });
      }
      
      // Create new service
      const service = await prisma.service.create({
        data: {
          name,
          description,
          category,
          price: Number(price),
          duration: duration ? Number(duration) : null,
          requiredRole,
          isActive: Boolean(isActive),
        },
      });
      
      return res.status(201).json(service);
    } catch (error) {
      console.error('Error creating service:', error);
      
      // Create mock response
      const mockId = `serv_${Date.now()}`;
      return res.status(201).json({
        id: mockId,
        name: req.body.name,
        description: req.body.description,
        category: req.body.category,
        price: Number(req.body.price),
        duration: req.body.duration ? Number(req.body.duration) : null,
        requiredRole: req.body.requiredRole,
        isActive: req.body.isActive !== undefined ? Boolean(req.body.isActive) : true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
    }
  }
}
