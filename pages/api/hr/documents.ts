import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]';

interface HRDocument {
  id: string;
  employeeId: string;
  employeeName: string;
  documentType: 'contract' | 'id_card' | 'certificate' | 'performance_review' | 'warning_letter' | 'resignation' | 'other';
  title: string;
  description: string;
  fileName: string;
  fileSize: number;
  uploadDate: string;
  expiryDate?: string;
  status: 'active' | 'expired' | 'pending_renewal' | 'archived';
  uploadedBy: string;
  category: string;
  isConfidential: boolean;
  filePath?: string;
  mimeType?: string;
}

// Mock HR documents data
const mockHRDocuments: HRDocument[] = [
  {
    id: '1',
    employeeId: 'EMP001',
    employeeName: 'Dr. Sarah Johnson',
    documentType: 'contract',
    title: 'Kontrak Kerja Apoteker Senior',
    description: 'Kontrak kerja periode 2023-2025',
    fileName: 'kontrak_sarah_johnson_2023.pdf',
    fileSize: 2048576,
    uploadDate: '2023-01-15',
    expiryDate: '2025-01-15',
    status: 'active',
    uploadedBy: 'HR Manager',
    category: 'Kontrak',
    isConfidential: true,
    filePath: '/documents/hr/contracts/kontrak_sarah_johnson_2023.pdf',
    mimeType: 'application/pdf'
  },
  {
    id: '2',
    employeeId: 'EMP002',
    employeeName: 'Ahmad Rizki',
    documentType: 'certificate',
    title: 'Sertifikat Pelatihan Customer Service',
    description: 'Sertifikat pelatihan customer service excellence',
    fileName: 'sertifikat_ahmad_cs_2024.pdf',
    fileSize: 1024000,
    uploadDate: '2024-06-20',
    expiryDate: '2026-06-20',
    status: 'active',
    uploadedBy: 'Training Manager',
    category: 'Sertifikat',
    isConfidential: false,
    filePath: '/documents/hr/certificates/sertifikat_ahmad_cs_2024.pdf',
    mimeType: 'application/pdf'
  },
  {
    id: '3',
    employeeId: 'EMP003',
    employeeName: 'Siti Nurhaliza',
    documentType: 'id_card',
    title: 'Kartu Identitas Karyawan',
    description: 'ID Card karyawan dengan foto dan informasi dasar',
    fileName: 'id_card_siti_nurhaliza.pdf',
    fileSize: 512000,
    uploadDate: '2022-11-10',
    expiryDate: '2024-11-10',
    status: 'pending_renewal',
    uploadedBy: 'HR Admin',
    category: 'Identitas',
    isConfidential: false,
    filePath: '/documents/hr/id_cards/id_card_siti_nurhaliza.pdf',
    mimeType: 'application/pdf'
  },
  {
    id: '4',
    employeeId: 'EMP004',
    employeeName: 'Dr. Budi Santoso',
    documentType: 'performance_review',
    title: 'Performance Review Q2 2024',
    description: 'Evaluasi kinerja triwulan kedua 2024',
    fileName: 'performance_budi_q2_2024.pdf',
    fileSize: 1536000,
    uploadDate: '2024-07-01',
    status: 'active',
    uploadedBy: 'Kepala Klinik',
    category: 'Evaluasi',
    isConfidential: true,
    filePath: '/documents/hr/performance/performance_budi_q2_2024.pdf',
    mimeType: 'application/pdf'
  },
  {
    id: '5',
    employeeId: 'EMP005',
    employeeName: 'Maya Indira',
    documentType: 'warning_letter',
    title: 'Surat Peringatan Pertama',
    description: 'SP1 terkait keterlambatan berulang',
    fileName: 'sp1_maya_indira_2024.pdf',
    fileSize: 768000,
    uploadDate: '2024-03-15',
    status: 'active',
    uploadedBy: 'HR Manager',
    category: 'Disiplin',
    isConfidential: true,
    filePath: '/documents/hr/disciplinary/sp1_maya_indira_2024.pdf',
    mimeType: 'application/pdf'
  }
];

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    // Check authentication
    const session = await getServerSession(req, res, authOptions);
    if (!session) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // Check role permissions
    const allowedRoles = ['ADMIN', 'SUPER_ADMIN', 'OWNER', 'PARTNER'];
    if (!session.user?.role || !allowedRoles.includes(session.user.role)) {
      return res.status(403).json({ error: 'Forbidden: Insufficient permissions' });
    }

    const { method, query } = req;

    switch (method) {
      case 'GET':
        const { 
          search, 
          employeeId, 
          documentType, 
          status, 
          category,
          isConfidential,
          page = '1', 
          limit = '10',
          sortBy = 'uploadDate',
          sortOrder = 'desc'
        } = query;

        let filteredDocuments = [...mockHRDocuments];

        // Apply filters
        if (search) {
          const searchTerm = search.toString().toLowerCase();
          filteredDocuments = filteredDocuments.filter(doc => 
            doc.title.toLowerCase().includes(searchTerm) ||
            doc.employeeName.toLowerCase().includes(searchTerm) ||
            doc.fileName.toLowerCase().includes(searchTerm) ||
            doc.description.toLowerCase().includes(searchTerm)
          );
        }

        if (employeeId) {
          filteredDocuments = filteredDocuments.filter(doc => doc.employeeId === employeeId);
        }

        if (documentType && documentType !== 'all') {
          filteredDocuments = filteredDocuments.filter(doc => doc.documentType === documentType);
        }

        if (status && status !== 'all') {
          filteredDocuments = filteredDocuments.filter(doc => doc.status === status);
        }

        if (category && category !== 'all') {
          filteredDocuments = filteredDocuments.filter(doc => 
            doc.category.toLowerCase() === category.toString().toLowerCase()
          );
        }

        if (isConfidential !== undefined) {
          const confidentialFilter = isConfidential === 'true';
          filteredDocuments = filteredDocuments.filter(doc => doc.isConfidential === confidentialFilter);
        }

        // Apply sorting
        filteredDocuments.sort((a, b) => {
          const aValue = a[sortBy as keyof HRDocument];
          const bValue = b[sortBy as keyof HRDocument];
          
          if (typeof aValue === 'string' && typeof bValue === 'string') {
            return sortOrder === 'asc' 
              ? aValue.localeCompare(bValue)
              : bValue.localeCompare(aValue);
          }
          
          if (typeof aValue === 'number' && typeof bValue === 'number') {
            return sortOrder === 'asc' ? aValue - bValue : bValue - aValue;
          }
          
          return 0;
        });

        // Apply pagination
        const pageNum = parseInt(page.toString());
        const limitNum = parseInt(limit.toString());
        const startIndex = (pageNum - 1) * limitNum;
        const endIndex = startIndex + limitNum;
        const paginatedDocuments = filteredDocuments.slice(startIndex, endIndex);

        // Calculate statistics
        const stats = {
          totalDocuments: filteredDocuments.length,
          activeDocuments: filteredDocuments.filter(d => d.status === 'active').length,
          expiredDocuments: filteredDocuments.filter(d => d.status === 'expired').length,
          pendingRenewal: filteredDocuments.filter(d => d.status === 'pending_renewal').length,
          confidentialDocs: filteredDocuments.filter(d => d.isConfidential).length,
          totalSize: filteredDocuments.reduce((sum, doc) => sum + doc.fileSize, 0)
        };

        return res.status(200).json({
          success: true,
          data: paginatedDocuments,
          stats,
          pagination: {
            page: pageNum,
            limit: limitNum,
            total: filteredDocuments.length,
            totalPages: Math.ceil(filteredDocuments.length / limitNum)
          },
          isFromMock: true
        });

      case 'POST':
        const newDocument = req.body;
        
        // Basic validation
        if (!newDocument.employeeId || !newDocument.title || !newDocument.documentType) {
          return res.status(400).json({ 
            error: 'Missing required fields: employeeId, title, documentType' 
          });
        }

        const documentToAdd: HRDocument = {
          id: String(mockHRDocuments.length + 1),
          employeeId: newDocument.employeeId,
          employeeName: newDocument.employeeName || 'Unknown Employee',
          documentType: newDocument.documentType,
          title: newDocument.title,
          description: newDocument.description || '',
          fileName: newDocument.fileName || `document_${Date.now()}.pdf`,
          fileSize: newDocument.fileSize || 0,
          uploadDate: new Date().toISOString().split('T')[0],
          expiryDate: newDocument.expiryDate,
          status: newDocument.status || 'active',
          uploadedBy: session.user?.name || 'System',
          category: newDocument.category || 'General',
          isConfidential: newDocument.isConfidential || false,
          filePath: newDocument.filePath,
          mimeType: newDocument.mimeType || 'application/pdf'
        };

        // In a real implementation, this would handle file upload and save to database
        mockHRDocuments.push(documentToAdd);

        return res.status(201).json({
          success: true,
          data: documentToAdd,
          message: 'Document uploaded successfully'
        });

      case 'PUT':
        const { id } = query;
        const updatedData = req.body;

        if (!id) {
          return res.status(400).json({ error: 'Document ID is required' });
        }

        const documentIndex = mockHRDocuments.findIndex(doc => doc.id === id);
        if (documentIndex === -1) {
          return res.status(404).json({ error: 'Document not found' });
        }

        // Update document data
        mockHRDocuments[documentIndex] = {
          ...mockHRDocuments[documentIndex],
          ...updatedData,
          id: mockHRDocuments[documentIndex].id, // Preserve ID
          uploadDate: mockHRDocuments[documentIndex].uploadDate // Preserve upload date
        };

        return res.status(200).json({
          success: true,
          data: mockHRDocuments[documentIndex],
          message: 'Document updated successfully'
        });

      case 'DELETE':
        const { id: deleteId } = query;

        if (!deleteId) {
          return res.status(400).json({ error: 'Document ID is required' });
        }

        const deleteIndex = mockHRDocuments.findIndex(doc => doc.id === deleteId);
        if (deleteIndex === -1) {
          return res.status(404).json({ error: 'Document not found' });
        }

        // In a real implementation, you would also delete the physical file
        mockHRDocuments.splice(deleteIndex, 1);

        return res.status(200).json({
          success: true,
          message: 'Document deleted successfully'
        });

      default:
        res.setHeader('Allow', ['GET', 'POST', 'PUT', 'DELETE']);
        return res.status(405).json({ error: `Method ${method} not allowed` });
    }

  } catch (error) {
    console.error('HR Documents API Error:', error);
    return res.status(500).json({ 
      error: 'Internal server error',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}
