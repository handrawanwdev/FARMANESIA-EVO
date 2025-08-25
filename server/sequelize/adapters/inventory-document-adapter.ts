import { v4 as uuidv4 } from 'uuid';
import { Op } from 'sequelize';
import { getSequelizeConnection } from '../connection';
import { logger } from '../../monitoring';
import { Document, DocumentCategory } from '@/types/Document';

// Use a default tenant ID for cases where one isn't provided
const DEFAULT_TENANT = 'default-tenant';

// Create a child logger specifically for this adapter
const adapterLogger = logger.child({ 
  component: 'inventory-document-adapter',
  service: 'database'
});

// Mock data for fallback if database is unavailable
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

/**
 * Interface for document search filters
 */
export interface DocumentSearchFilters {
  id?: string;
  receiptId?: string;
  returnId?: string;
  category?: string;
  tag?: string;
}

/**
 * Get documents with filtering options
 */
async function getDocuments(filters: DocumentSearchFilters = {}, tenantId?: string) {
  const activeTenantId = tenantId || DEFAULT_TENANT;
  adapterLogger.info('Retrieving documents with filters', { filters, tenantId: activeTenantId });
  
  try {
    // Get the Sequelize connection for this tenant
    const sequelize = await getSequelizeConnection(activeTenantId);
    
    if (!sequelize) {
      adapterLogger.error('Failed to get Sequelize connection', { tenantId: activeTenantId });
      // Filter mock data based on filters
      let filteredMockData = [...MOCK_DOCUMENTS];
      
      if (filters.id) {
        filteredMockData = filteredMockData.filter(doc => doc.id === filters.id);
      }
      
      if (filters.receiptId) {
        filteredMockData = filteredMockData.filter(doc => doc.receiptId === filters.receiptId);
      }
      
      if (filters.returnId) {
        filteredMockData = filteredMockData.filter(doc => doc.returnId === filters.returnId);
      }
      
      if (filters.category) {
        filteredMockData = filteredMockData.filter(doc => doc.category === filters.category);
      }
      
      if (filters.tag) {
        const searchTag = filters.tag.toLowerCase();
        filteredMockData = filteredMockData.filter(doc => doc.tags?.includes(searchTag));
      }
      
      // Set tenant ID for all mock documents
      filteredMockData = filteredMockData.map(doc => ({
        ...doc,
        tenantId: activeTenantId,
        isFromMock: true
      }));
      
      return { documents: filteredMockData, isMock: true };
    }
    
    const Document = sequelize.models.Document;

    if (!Document) {
      adapterLogger.error('Document model not found in sequelize models');
      return { documents: MOCK_DOCUMENTS, isMock: true };
    }

    // Set timeout promise (5 seconds)
    const timeoutPromise = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error('Database timeout')), 5000)
    );

    // Build where clause based on filters
    const whereClause: any = { tenantId: activeTenantId };
    
    if (filters.id) {
      whereClause.id = filters.id;
    }
    
    if (filters.receiptId) {
      whereClause.receiptId = filters.receiptId;
    }
    
    if (filters.returnId) {
      whereClause.returnId = filters.returnId;
    }
    
    if (filters.category) {
      whereClause.category = filters.category;
    }
    
    // Handle tag filtering using appropriate operator for JSON data
    if (filters.tag) {
      const searchTag = filters.tag.toLowerCase();
      
      // Check database dialect for proper JSON operator support
      if (sequelize.getDialect() === 'postgres') {
        // Use PostgreSQL-specific containment operator for arrays
        whereClause.tags = {
          [Op.contains]: [searchTag]
        };
      } else {
        // Fallback for other databases using LIKE
        whereClause.tags = {
          [Op.like]: `%${searchTag}%`
        };
      }
    }

    // Build query options
    const queryOptions = {
      where: whereClause,
      order: [['createdAt', 'DESC']]
    };

    // Query with timeout
    const documents = await Promise.race<any[]>([
      Document.findAll(queryOptions),
      timeoutPromise
    ]);

    // Format the results
    const formattedDocuments = documents.map(doc => ({
      ...doc.get({ plain: true }),
      isFromMock: false
    }));

    adapterLogger.info('Successfully retrieved documents', { 
      count: formattedDocuments.length, 
      tenantId: activeTenantId 
    });
    
    return { documents: formattedDocuments, isMock: false };
  } catch (error) {
    adapterLogger.error('Error retrieving documents:', error);
    
    // Filter mock data based on filters
    let filteredMockData = [...MOCK_DOCUMENTS];
    
    if (filters.id) {
      filteredMockData = filteredMockData.filter(doc => doc.id === filters.id);
    }
    
    if (filters.receiptId) {
      filteredMockData = filteredMockData.filter(doc => doc.receiptId === filters.receiptId);
    }
    
    if (filters.returnId) {
      filteredMockData = filteredMockData.filter(doc => doc.returnId === filters.returnId);
    }
    
    if (filters.category) {
      filteredMockData = filteredMockData.filter(doc => doc.category === filters.category);
    }
    
    if (filters.tag) {
      const searchTag = filters.tag.toLowerCase();
      filteredMockData = filteredMockData.filter(doc => doc.tags?.includes(searchTag));
    }
    
    // Set tenant ID for all mock documents
    filteredMockData = filteredMockData.map(doc => ({
      ...doc,
      tenantId: activeTenantId,
      isFromMock: true
    }));
    
    return { documents: filteredMockData, isMock: true };
  }
}

/**
 * Get document by ID
 */
async function getDocumentById(id: string, tenantId?: string) {
  const activeTenantId = tenantId || DEFAULT_TENANT;
  adapterLogger.info('Retrieving document by ID', { id, tenantId: activeTenantId });
  
  try {
    // Get the Sequelize connection for this tenant
    const sequelize = await getSequelizeConnection(activeTenantId);
    
    if (!sequelize) {
      adapterLogger.error('Failed to get Sequelize connection', { tenantId: activeTenantId, id });
      const mockDocument = MOCK_DOCUMENTS.find(doc => doc.id === id);
      return { 
        document: mockDocument ? { ...mockDocument, tenantId: activeTenantId } : null, 
        isMock: true 
      };
    }
    
    const Document = sequelize.models.Document;

    if (!Document) {
      adapterLogger.error('Document model not found in sequelize models');
      const mockDocument = MOCK_DOCUMENTS.find(doc => doc.id === id);
      return { 
        document: mockDocument ? { ...mockDocument, tenantId: activeTenantId } : null, 
        isMock: true 
      };
    }

    // Set timeout promise (5 seconds)
    const timeoutPromise = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error('Database timeout')), 5000)
    );

    // Query with timeout
    const document = await Promise.race<any>([
      Document.findOne({
        where: { id, tenantId: activeTenantId }
      }),
      timeoutPromise
    ]);

    if (!document) {
      adapterLogger.warn('Document not found', { id, tenantId: activeTenantId });
      return { document: null, isMock: false };
    }

    adapterLogger.info('Successfully retrieved document', { id, tenantId: activeTenantId });
    return { 
      document: { ...document.get({ plain: true }), isFromMock: false }, 
      isMock: false 
    };
  } catch (error) {
    adapterLogger.error('Error retrieving document by ID:', error);
    const mockDocument = MOCK_DOCUMENTS.find(doc => doc.id === id);
    return { 
      document: mockDocument ? { ...mockDocument, tenantId: activeTenantId } : null, 
      isMock: true 
    };
  }
}

/**
 * Update document fields
 */
async function updateDocument(id: string, data: Partial<Document>, tenantId?: string) {
  const activeTenantId = tenantId || DEFAULT_TENANT;
  adapterLogger.info('Updating document', { id, tenantId: activeTenantId, fields: Object.keys(data) });
  
  try {
    // Get the Sequelize connection for this tenant
    const sequelize = await getSequelizeConnection(activeTenantId);
    
    if (!sequelize) {
      adapterLogger.error('Failed to get Sequelize connection', { tenantId: activeTenantId, id });
      // Update mock document
      const mockIndex = MOCK_DOCUMENTS.findIndex(doc => doc.id === id);
      if (mockIndex === -1) {
        return { success: false, error: 'Document not found', isMock: true };
      }
      
      const updatedMockDoc = {
        ...MOCK_DOCUMENTS[mockIndex],
        ...data,
        updatedAt: new Date(),
        tenantId: activeTenantId,
        isFromMock: true
      };
      
      return { document: updatedMockDoc, isMock: true };
    }
    
    const Document = sequelize.models.Document;

    if (!Document) {
      adapterLogger.error('Document model not found in sequelize models');
      // Update mock document
      const mockIndex = MOCK_DOCUMENTS.findIndex(doc => doc.id === id);
      if (mockIndex === -1) {
        return { success: false, error: 'Document not found', isMock: true };
      }
      
      const updatedMockDoc = {
        ...MOCK_DOCUMENTS[mockIndex],
        ...data,
        updatedAt: new Date(),
        tenantId: activeTenantId,
        isFromMock: true
      };
      
      return { document: updatedMockDoc, isMock: true };
    }

    // Set timeout promise (5 seconds)
    const timeoutPromise = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error('Database timeout')), 5000)
    );

    // First check if document exists
    const document = await Promise.race<any>([
      Document.findOne({
        where: { id, tenantId: activeTenantId }
      }),
      timeoutPromise
    ]);

    if (!document) {
      adapterLogger.warn('Document not found for update', { id, tenantId: activeTenantId });
      return { success: false, error: 'Document not found' };
    }

    // Update document with the new data
    await Promise.race([
      document.update(data),
      timeoutPromise
    ]);

    // Retrieve the updated document
    const updatedDocument = await Promise.race<any>([
      Document.findByPk(id),
      timeoutPromise
    ]);

    adapterLogger.info('Successfully updated document', { id, tenantId: activeTenantId });
    return { document: { ...updatedDocument.get({ plain: true }), isFromMock: false }, isMock: false };
  } catch (error) {
    adapterLogger.error('Error updating document:', error);
    // Update mock document
    const mockIndex = MOCK_DOCUMENTS.findIndex(doc => doc.id === id);
    if (mockIndex === -1) {
      return { success: false, error: 'Document not found', isMock: true };
    }
    
    const updatedMockDoc = {
      ...MOCK_DOCUMENTS[mockIndex],
      ...data,
      updatedAt: new Date(),
      tenantId: activeTenantId,
      isFromMock: true
    };
    
    return { document: updatedMockDoc, isMock: true };
  }
}

/**
 * Delete document by ID
 */
async function deleteDocument(id: string, tenantId?: string) {
  const activeTenantId = tenantId || DEFAULT_TENANT;
  adapterLogger.info('Deleting document', { id, tenantId: activeTenantId });
  
  try {
    // Get the Sequelize connection for this tenant
    const sequelize = await getSequelizeConnection(activeTenantId);
    
    if (!sequelize) {
      adapterLogger.error('Failed to get Sequelize connection', { tenantId: activeTenantId, id });
      return { success: false, error: 'Database connection failed', isMock: true };
    }
    
    const Document = sequelize.models.Document;

    if (!Document) {
      adapterLogger.error('Document model not found in sequelize models');
      return { success: false, error: 'Model not found', isMock: true };
    }

    // Set timeout promise (5 seconds)
    const timeoutPromise = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error('Database timeout')), 5000)
    );

    // First check if document exists
    const document = await Promise.race<any>([
      Document.findOne({
        where: { id, tenantId: activeTenantId }
      }),
      timeoutPromise
    ]);

    if (!document) {
      adapterLogger.warn('Document not found for deletion', { id, tenantId: activeTenantId });
      return { success: false, error: 'Document not found' };
    }

    // Delete the document
    await Promise.race([
      document.destroy(),
      timeoutPromise
    ]);

    adapterLogger.info('Successfully deleted document', { id, tenantId: activeTenantId });
    return { success: true, isMock: false };
  } catch (error) {
    adapterLogger.error('Error deleting document:', error);
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error', isMock: true };
  }
}

/**
 * Create new document
 */
async function createDocument(data: Partial<Document>, tenantId?: string) {
  const activeTenantId = tenantId || DEFAULT_TENANT;
  adapterLogger.info('Creating new document', { tenantId: activeTenantId });
  
  try {
    // Get the Sequelize connection for this tenant
    const sequelize = await getSequelizeConnection(activeTenantId);
    
    if (!sequelize) {
      adapterLogger.error('Failed to get Sequelize connection', { tenantId: activeTenantId });
      const mockDoc = {
        ...data,
        id: uuidv4(),
        createdAt: new Date(),
        updatedAt: new Date(),
        tenantId: activeTenantId,
        isFromMock: true
      };
      return { document: mockDoc, isMock: true };
    }
    
    const Document = sequelize.models.Document;

    if (!Document) {
      adapterLogger.error('Document model not found in sequelize models');
      const mockDoc = {
        ...data,
        id: uuidv4(),
        createdAt: new Date(),
        updatedAt: new Date(),
        tenantId: activeTenantId,
        isFromMock: true
      };
      return { document: mockDoc, isMock: true };
    }

    // Set timeout promise (5 seconds)
    const timeoutPromise = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error('Database timeout')), 5000)
    );

    // Add tenant ID and unique ID if not provided
    const documentData = {
      ...data,
      id: data.id || uuidv4(),
      tenantId: activeTenantId
    };

    // Create document
    const newDocument = await Promise.race<any>([
      Document.create(documentData),
      timeoutPromise
    ]);

    adapterLogger.info('Successfully created document', { 
      id: newDocument.id, 
      tenantId: activeTenantId 
    });
    
    return { document: { ...newDocument.get({ plain: true }), isFromMock: false }, isMock: false };
  } catch (error) {
    adapterLogger.error('Error creating document:', error);
    const mockDoc = {
      ...data,
      id: uuidv4(),
      createdAt: new Date(),
      updatedAt: new Date(),
      tenantId: activeTenantId,
      isFromMock: true
    };
    return { document: mockDoc, isMock: true };
  }
}

export default {
  getDocuments,
  getDocumentById,
  updateDocument,
  deleteDocument,
  createDocument
};
