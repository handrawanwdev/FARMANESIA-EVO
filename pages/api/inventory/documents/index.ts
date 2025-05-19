import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/pages/api/auth/[...nextauth]';
import { logger } from '@/server/monitoring';
import { Document, DocumentCategory } from '@/types/Document';
import { Op } from 'sequelize';

// Import database dari models dengan pola yang digunakan di aplikasi
const db = require('../../../../models');

const apiLogger = logger.child({ service: 'documents-api' });

// Mock data untuk fallback jika database tidak tersedia
const MOCK_DOCUMENTS: Document[] = [
  {
    id: 'mock-doc-1',
    filename: 'invoice-001.pdf',
    originalName: 'INVOICE-001.pdf',
    fileType: 'application/pdf',
    size: 250000,
    url: '/mock/documents/invoice-001.pdf',
    thumbnailUrl: '/mock/documents/invoice-001-thumb.jpg',
    description: 'Faktur pembelian obat bulan Januari',
    category: 'invoice' as DocumentCategory,
    tags: ['invoice', 'pembelian', 'januari'],
    createdAt: new Date(Date.now() - 86400000), // 1 hari yang lalu
    updatedAt: new Date(Date.now() - 86400000),
    tenantId: 'default',
    isFromMock: true,
  },
  {
    id: 'mock-doc-2',
    filename: 'delivery-note-001.pdf',
    originalName: 'SURAT-JALAN-001.pdf',
    fileType: 'application/pdf',
    size: 150000,
    url: '/mock/documents/delivery-note-001.pdf',
    thumbnailUrl: '/mock/documents/delivery-note-001-thumb.jpg',
    description: 'Surat jalan pengiriman obat',
    category: 'delivery-note' as DocumentCategory,
    tags: ['delivery', 'pengiriman', 'surat-jalan'],
    createdAt: new Date(Date.now() - 172800000), // 2 hari yang lalu
    updatedAt: new Date(Date.now() - 172800000),
    tenantId: 'default',
    isFromMock: true,
  },
  {
    id: 'mock-doc-3',
    filename: 'qc-report-001.pdf',
    originalName: 'LAPORAN-QC-BATCH-123.pdf',
    fileType: 'application/pdf',
    size: 350000,
    url: '/mock/documents/qc-report-001.pdf',
    thumbnailUrl: '/mock/documents/qc-report-001-thumb.jpg',
    description: 'Laporan Quality Control Batch 123',
    category: 'quality-check' as DocumentCategory,
    tags: ['qc', 'laporan', 'batch-123'],
    createdAt: new Date(Date.now() - 259200000), // 3 hari yang lalu
    updatedAt: new Date(Date.now() - 259200000),
    tenantId: 'default',
    isFromMock: true,
  }
];

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  try {
    // Authentikasi
    const session = await getServerSession(req, res, authOptions);
    
    // Skip auth check in development only
    if (!session && process.env.NODE_ENV === 'production') {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }
    
    const tenantId = session?.user?.tenantId || 'default-tenant';
    
    // GET method - mengambil dokumen
    if (req.method === 'GET') {
      const { id, receiptId, returnId, category, tag } = req.query;
      const queryOptions: any = { 
        where: { tenantId },
        orderBy: { createdAt: 'desc' }
      };
      
      // Filter berdasarkan parameter query
      if (id) {
        queryOptions.where.id = String(id);
      }
      
      if (receiptId) {
        queryOptions.where.receiptId = String(receiptId);
      }
      
      if (returnId) {
        queryOptions.where.returnId = String(returnId);
      }
      
      // Filter berdasarkan kategori
      if (category) {
        queryOptions.where.category = String(category);
      }
      
      // Filter berdasarkan tag (perlu implementasi custom karena tags adalah array)
      if (tag) {
        const searchTag = String(tag).toLowerCase();
        queryOptions.where.tags = {
          has: searchTag
        };
      }
      
      try {
        // Konversi query options dari Prisma ke Sequelize
        const sequelizeOptions: any = {
          where: { tenantId },
          order: [['createdAt', 'DESC']]
        };
        
        // Terapkan filter
        if (id) sequelizeOptions.where.id = String(id);
        if (receiptId) sequelizeOptions.where.receiptId = String(receiptId);
        if (returnId) sequelizeOptions.where.returnId = String(returnId);
        if (category) sequelizeOptions.where.category = String(category);
        
        // Filter berdasarkan tag menggunakan operator LIKE atau JSON operators
        if (tag) {
          const searchTag = String(tag).toLowerCase();
          // Gunakan JSON operators jika PostgreSQL mendukung
          if (db.sequelize.options.dialect === 'postgres') {
            // Untuk PostgreSQL: menggunakan operator ? untuk memeriksa array
            sequelizeOptions.where.tags = {
              [Op.contains]: [searchTag]
            };
          } else {
            // Fallback untuk database lain: menggunakan LIKE
            sequelizeOptions.where.tags = {
              [Op.like]: `%${searchTag}%`
            };
          }
        }
        
        // Tambahkan filter tenant
        sequelizeOptions.where.tenantId = tenantId;
        
        // Ambil data dari database
        try {
          const documents = await db.Document.findAll(sequelizeOptions);
          
          // Konversi data Sequelize ke format JSON yang konsisten
          const formattedDocuments = documents.map((doc: any) => ({
            ...doc.toJSON(),
            isFromMock: false
          }));
          
          apiLogger.info(`Berhasil mengambil ${formattedDocuments.length} dokumen dari database`);
          
          return res.status(200).json({
            success: true,
            data: formattedDocuments
          });
        } catch (dbError) {
          // Log error detail untuk debugging
          apiLogger.warn('Database error saat mengambil dokumen:', { error: dbError });
          throw dbError; // Lempar error untuk ditangkap oleh blok catch di luar
        }
      } catch (error) {
        // Jika error database
        apiLogger.warn('Database error, using mock data:', { error });
        
        // Tingkatkan logging untuk membantu troubleshooting
        if (error instanceof Error) {
          apiLogger.debug('Error details:', { 
            message: error.message,
            stack: error.stack,
            name: error.name
          });
        }
        
        // Implementasi pola "Data Mock First" - kembalikan mock data jika database error
        let filteredMockData = [...MOCK_DOCUMENTS];
        
        // Filter mock data sesuai dengan query
        if (id) {
          filteredMockData = filteredMockData.filter(doc => doc.id === String(id));
        }
        
        if (receiptId) {
          filteredMockData = filteredMockData.filter(doc => doc.receiptId === String(receiptId));
        }
        
        if (returnId) {
          filteredMockData = filteredMockData.filter(doc => doc.returnId === String(returnId));
        }
        
        if (category) {
          filteredMockData = filteredMockData.filter(doc => doc.category === String(category));
        }
        
        if (tag) {
          const searchTag = String(tag).toLowerCase();
          filteredMockData = filteredMockData.filter(doc => doc.tags?.includes(searchTag));
        }
        
        return res.status(200).json({
          success: true,
          data: filteredMockData,
          isMockData: true,
          message: 'Menggunakan data mock karena database tidak tersedia'
        });
      }
    } 
    // DELETE method - menghapus dokumen
    else if (req.method === 'DELETE') {
      const { id } = req.query;
      
      if (!id) {
        return res.status(400).json({ 
          success: false, 
          message: 'ID dokumen diperlukan untuk menghapus' 
        });
      }
      
      const document = await db.Document.findOne({
        where: { id: String(id), tenantId }
      });
      
      if (!document) {
        return res.status(404).json({ 
          success: false, 
          message: 'Dokumen tidak ditemukan' 
        });
      }
      
      // Hapus dokumen dari database
      await document.destroy();
      
      // Di implementasi sebenarnya, tambahkan kode untuk menghapus file fisik
      // fs.unlink(path.join(process.cwd(), 'public', document.url.substring(1)))
      
    } 
    // PATCH method - memperbarui dokumen
    else if (req.method === 'PATCH') {
      const { id } = req.query;
      
      if (!id) {
        return res.status(400).json({ 
          success: false, 
          message: 'ID dokumen diperlukan untuk memperbarui' 
        });
      }
      
      try {
        const document = await db.Document.findOne({
          where: { id: String(id), tenantId }
        });
        
        if (!document) {
          return res.status(404).json({ 
            success: false, 
            message: 'Dokumen tidak ditemukan' 
          });
        }
        
        const { description, category, tags } = req.body;
        const updateData: any = {};
        
        // Hanya update field yang diberikan
        if (description !== undefined) {
          updateData.description = description;
        }
        
        if (category !== undefined) {
          updateData.category = category;
        }
        
        if (tags !== undefined) {
          // Pastikan tags selalu dalam format array
          if (Array.isArray(tags)) {
            updateData.tags = tags;
          } else if (typeof tags === 'string') {
            // Jika string, split by comma
            updateData.tags = tags.split(',').map(t => t.trim()).filter(t => t.length > 0);
          }
        }
        
        // Perbarui dokumen
        await document.update(updateData);
        
        // Muat ulang dokumen yang sudah diupdate
        const updatedDoc = await db.Document.findByPk(String(id));
        
        return res.status(200).json({
          success: true,
          data: updatedDoc
        });
      } catch (error) {
        // Jika error database
        if (error instanceof Error && error.message.includes('database')) {
          apiLogger.warn('Database error when updating document, using mock data:', error);
          
          // Temukan dokumen mock yang sesuai
          const mockDocIndex = MOCK_DOCUMENTS.findIndex(doc => doc.id === String(id));
          
          if (mockDocIndex === -1) {
            return res.status(404).json({
              success: false,
              message: 'Dokumen tidak ditemukan',
              isMockData: true
            });
          }
          
          // Update mock doc
          const mockDoc = {...MOCK_DOCUMENTS[mockDocIndex]};
          const { description, category, tags } = req.body;
          
          if (description !== undefined) mockDoc.description = description;
          if (category !== undefined) mockDoc.category = category as DocumentCategory;
          if (tags !== undefined) {
            if (Array.isArray(tags)) {
              mockDoc.tags = tags;
            } else if (typeof tags === 'string') {
              mockDoc.tags = tags.split(',').map(t => t.trim()).filter(t => t.length > 0);
            }
          }
          
          mockDoc.updatedAt = new Date();
          
          return res.status(200).json({
            success: true,
            data: mockDoc,
            isMockData: true,
            message: 'Menggunakan data mock karena database tidak tersedia'
          });
        }
        
        // Jika error lain
        throw error;
      }
    } 
    else {
      res.setHeader('Allow', ['GET', 'DELETE', 'PATCH']);
      res.status(405).json({ success: false, message: 'Method Not Allowed' });
    }
  } catch (error) {
    apiLogger.error('Error in documents API handler:', error);
    
    // Implementasi pola "Data Mock First" jika error serius
    const isDatabaseError = error instanceof Error && 
      (error.message.includes('database') || error.message.includes('prisma') || error.message.includes('connection'));
    
    if (isDatabaseError && req.method === 'GET') {
      // Untuk GET request, kembalikan mock data lengkap
      return res.status(200).json({
        success: true,
        data: MOCK_DOCUMENTS,
        isMockData: true,
        message: 'Menggunakan data mock karena database tidak tersedia'
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Internal Server Error',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}
