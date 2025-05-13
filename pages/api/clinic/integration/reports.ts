import { NextApiRequest, NextApiResponse } from 'next';
import prisma from '@/lib/prismaClient';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/pages/api/auth/[...nextauth]';
import { logger } from '@/server/monitoring/logger';

// Mock data yang akan digunakan jika database tidak tersedia
const mockReportsData = {
  visitsByDepartment: [
    { department: 'Poli Umum', count: 245 },
    { department: 'Poli Gigi', count: 132 },
    { department: 'Poli Spesialis', count: 98 },
    { department: 'Laboratorium', count: 64 },
    { department: 'Radiologi', count: 28 },
  ],
  patientDemographics: {
    gender: [
      { gender: 'Laki-laki', count: 283, percentage: 49.9 },
      { gender: 'Perempuan', count: 284, percentage: 50.1 },
    ],
    ageGroups: [
      { group: '0-12', count: 78, percentage: 13.8 },
      { group: '13-17', count: 45, percentage: 7.9 },
      { group: '18-30', count: 124, percentage: 21.9 },
      { group: '31-45', count: 152, percentage: 26.8 },
      { group: '46-60', count: 112, percentage: 19.8 },
      { group: '60+', count: 56, percentage: 9.9 },
    ],
    paymentTypes: [
      { type: 'Umum', count: 385, percentage: 67.9 },
      { type: 'BPJS', count: 168, percentage: 29.6 },
      { type: 'Asuransi', count: 14, percentage: 2.5 },
    ],
  },
  topDiagnoses: [
    { code: 'J06.9', name: 'Infeksi Saluran Pernapasan Akut', count: 87 },
    { code: 'A09', name: 'Gastroenteritis', count: 54 },
    { code: 'M54.5', name: 'Low Back Pain', count: 48 },
    { code: 'J45', name: 'Asma', count: 32 },
    { code: 'E11', name: 'Diabetes Mellitus Tipe 2', count: 29 },
  ],
  topMedicationsPrescribed: [
    { name: 'Paracetamol 500mg', count: 156 },
    { name: 'Amoxicillin 500mg', count: 124 },
    { name: 'Vitamin C 500mg', count: 98 },
    { name: 'Cetirizine 10mg', count: 87 },
    { name: 'Omeprazole 20mg', count: 65 },
  ],
  monthlyVisits: [
    { month: 'Jan', count: 78 },
    { month: 'Feb', count: 82 },
    { month: 'Mar', count: 75 },
    { month: 'Apr', count: 62 },
    { month: 'Mei', count: 68 },
    { month: 'Jun', count: 74 },
  ],
  isFromMock: true
};

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    // Periksa autentikasi
    const session = await getServerSession(req, res, authOptions);
    
    // Hanya skip autentikasi untuk development
    if (!session && process.env.NODE_ENV === 'production') {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    // Coba dapatkan data dari database
    try {
      logger.info('Fetching reports data for clinic integration');
      
      // Di sini seharusnya ada query ke database untuk mendapatkan data laporan
      // yang terkait dengan klinik menggunakan Sequelize (migrasi dari Prisma)
      
      // Contoh implementasi:
      /*
      const { Visit, MedicalRecord, Patient, Prescription, PrescriptionProduct, Product } = prisma;
      const { Op, fn, col, literal } = require('sequelize');
      
      // Kunjungan per departemen
      const visitsByDepartment = await Visit.findAll({
        attributes: [
          'departmentName',
          [fn('COUNT', col('id')), 'count']
        ],
        group: ['departmentName'],
        order: [[literal('count'), 'DESC']],
        limit: 5
      });
      
      // Format data kunjungan per departemen
      const formattedVisitsByDepartment = visitsByDepartment.map(item => ({
        department: item.departmentName,
        count: parseInt(item.getDataValue('count'))
      }));
      
      // Demografi pasien: gender
      const genderDemographics = await Patient.findAll({
        attributes: [
          'gender',
          [fn('COUNT', col('id')), 'count']
        ],
        group: ['gender']
      });
      
      // Hitung total untuk persentase
      const totalPatients = genderDemographics.reduce((sum, item) => sum + parseInt(item.getDataValue('count')), 0);
      
      // Format data gender
      const formattedGenderDemographics = genderDemographics.map(item => ({
        gender: item.gender,
        count: parseInt(item.getDataValue('count')),
        percentage: parseFloat(((parseInt(item.getDataValue('count')) / totalPatients) * 100).toFixed(1))
      }));
      
      // Demografi pasien: kelompok umur
      // Fungsi untuk mengelompokkan umur
      const getAgeGroup = (birthDate) => {
        const age = Math.floor((new Date() - new Date(birthDate)) / (365.25 * 24 * 60 * 60 * 1000));
        if (age <= 12) return '0-12';
        if (age <= 17) return '13-17';
        if (age <= 30) return '18-30';
        if (age <= 45) return '31-45';
        if (age <= 60) return '46-60';
        return '60+';
      };
      
      // Ini memerlukan raw query karena perlu fungsi tanggal yang kompleks
      const ageGroupQuery = `
        SELECT 
          CASE 
            WHEN EXTRACT(YEAR FROM AGE(NOW(), "birthDate")) <= 12 THEN '0-12'
            WHEN EXTRACT(YEAR FROM AGE(NOW(), "birthDate")) <= 17 THEN '13-17'
            WHEN EXTRACT(YEAR FROM AGE(NOW(), "birthDate")) <= 30 THEN '18-30'
            WHEN EXTRACT(YEAR FROM AGE(NOW(), "birthDate")) <= 45 THEN '31-45'
            WHEN EXTRACT(YEAR FROM AGE(NOW(), "birthDate")) <= 60 THEN '46-60'
            ELSE '60+'
          END as "ageGroup",
          COUNT(id) as count
        FROM "Patients"
        GROUP BY "ageGroup"
        ORDER BY "ageGroup"
      `;
      
      const ageGroupResults = await prisma.sequelize.query(ageGroupQuery, { type: QueryTypes.SELECT });
      
      // Format data kelompok umur
      const totalForAgeGroups = ageGroupResults.reduce((sum, item) => sum + parseInt(item.count), 0);
      const formattedAgeGroups = ageGroupResults.map(item => ({
        group: item.ageGroup,
        count: parseInt(item.count),
        percentage: parseFloat(((parseInt(item.count) / totalForAgeGroups) * 100).toFixed(1))
      }));
      
      // Demografi pasien: tipe pembayaran
      const paymentTypes = await Visit.findAll({
        attributes: [
          'paymentType',
          [fn('COUNT', col('id')), 'count']
        ],
        group: ['paymentType'],
        order: [[literal('count'), 'DESC']]
      });
      
      // Format data tipe pembayaran
      const totalForPaymentTypes = paymentTypes.reduce((sum, item) => sum + parseInt(item.getDataValue('count')), 0);
      const formattedPaymentTypes = paymentTypes.map(item => ({
        type: item.paymentType,
        count: parseInt(item.getDataValue('count')),
        percentage: parseFloat(((parseInt(item.getDataValue('count')) / totalForPaymentTypes) * 100).toFixed(1))
      }));
      
      // Top diagnosa
      const topDiagnoses = await MedicalRecord.findAll({
        attributes: [
          'diagnosisCode',
          'diagnosisName',
          [fn('COUNT', col('id')), 'count']
        ],
        where: {
          diagnosisCode: {
            [Op.not]: null
          }
        },
        group: ['diagnosisCode', 'diagnosisName'],
        order: [[literal('count'), 'DESC']],
        limit: 5
      });
      
      // Format data diagnosa
      const formattedTopDiagnoses = topDiagnoses.map(item => ({
        code: item.diagnosisCode,
        name: item.diagnosisName,
        count: parseInt(item.getDataValue('count'))
      }));
      
      // Top obat yang diresepkan
      const topMedications = await PrescriptionProduct.findAll({
        attributes: [
          [literal('Product.name'), 'name'],
          [fn('COUNT', col('PrescriptionProduct.id')), 'count']
        ],
        include: [{
          model: Product,
          as: 'product',
          attributes: []
        }],
        group: ['Product.name'],
        order: [[literal('count'), 'DESC']],
        limit: 5
      });
      
      // Format data obat
      const formattedTopMedications = topMedications.map(item => ({
        name: item.getDataValue('name'),
        count: parseInt(item.getDataValue('count'))
      }));
      
      // Kunjungan bulanan
      const currentDate = new Date();
      const sixMonthsAgo = new Date(currentDate.getFullYear(), currentDate.getMonth() - 5, 1);
      
      const monthlyVisitsQuery = `
        SELECT 
          TO_CHAR(DATE_TRUNC('month', "createdAt"), 'Mon') as month,
          COUNT(id) as count
        FROM "Visits"
        WHERE "createdAt" >= :startDate
        GROUP BY DATE_TRUNC('month', "createdAt"), month
        ORDER BY DATE_TRUNC('month', "createdAt")
      `;
      
      const monthlyVisitsResults = await prisma.sequelize.query(monthlyVisitsQuery, { 
        replacements: { startDate: sixMonthsAgo },
        type: QueryTypes.SELECT 
      });
      
      // Format data kunjungan bulanan
      const formattedMonthlyVisits = monthlyVisitsResults.map(item => ({
        month: item.month,
        count: parseInt(item.count)
      }));
      
      // Lengkapi data demografi pasien
      const patientDemographics = {
        gender: formattedGenderDemographics,
        ageGroups: formattedAgeGroups,
        paymentTypes: formattedPaymentTypes
      };
      */
      
      // Untuk development, kita gunakan mock data
      logger.warn('Using mock reports data for clinic integration');
      return res.status(200).json({
        ...mockReportsData,
        isFromMock: true
      });
      
    } catch (dbError) {
      logger.error('Error fetching reports data from database', { error: dbError });
      
      // Fallback ke mock data jika database tidak tersedia - mengikuti pola yang sama di Finance Module
      return res.status(200).json({
        ...mockReportsData,
        isFromMock: true
      });
    }
    
  } catch (error) {
    logger.error('Error in clinic reports integration API', { error });
    return res.status(500).json({ message: 'Internal server error', error: String(error) });
  }
}
