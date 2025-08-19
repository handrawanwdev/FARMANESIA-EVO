import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]';
import formidable from 'formidable';
import fs from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';

// Disable Next.js body parser for file uploads
export const config = {
  api: {
    bodyParser: false,
  },
};

/**
 * Handler untuk API attachment goods receipt
 * Mendukung upload, download, dan manajemen attachment
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    // Authenticate session
    const session = await getServerSession(req, res, authOptions);
    
    if (!session) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    
    const tenantId = (session?.user as any)?.tenantId;
    
    if (!tenantId) {
      return res.status(400).json({ error: 'Tenant ID is required' });
    }

    // Handle based on method type
    if (req.method === 'GET') {
      return handleDownload(req, res, tenantId);
    } else if (req.method === 'POST') {
      return handleUpload(req, res, tenantId);
    } else if (req.method === 'DELETE') {
      return handleDelete(req, res, tenantId);
    } else {
      return res.status(405).json({
        error: 'Method Not Allowed',
        success: false
      });
    }
  } catch (err: any) {
    console.error('Error handling attachment request:', err);
    return res.status(500).json({
      error: 'Internal Server Error',
      message: err.message,
      success: false
    });
  }
}

// Handle file upload
async function handleUpload(req: NextApiRequest, res: NextApiResponse, tenantId: string) {
  try {
    const { receiptId } = req.query;
    
    if (!receiptId) {
      return res.status(400).json({ 
        error: 'Receipt ID is required',
        success: false
      });
    }

    // Create uploads directory if it doesn't exist
    const uploadDir = path.join(process.cwd(), 'public', 'uploads', tenantId, 'receipts', receiptId as string);
    
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    // Configure formidable to store files in the upload directory
    const form = formidable({
      uploadDir,
      keepExtensions: true,
      maxFiles: 5,
      maxFileSize: 10 * 1024 * 1024, // 10 MB limit
    });

    return new Promise((resolve, reject) => {
      form.parse(req, async (err, fields, files) => {
        if (err) {
          console.error('Error parsing form:', err);
          return reject(res.status(500).json({ 
            error: 'Error uploading file',
            success: false
          }));
        }

        // Get the file from the formidable files object
        const fileArray = Object.values(files);
        
        if (!fileArray.length) {
          return reject(res.status(400).json({ 
            error: 'No file uploaded',
            success: false
          }));
        }

        const uploadedFiles = Array.isArray(fileArray[0]) ? fileArray[0] : [fileArray[0]];
        const savedAttachments = [];
        
        // Type guard to check if file exists and has required properties
        const isValidFile = (file: any): file is formidable.File => {
          return file && typeof file === 'object' && 'filepath' in file;
        };

        try {
          // Get the attachment adapter
          const { createAttachment } = require('../../../../server/sequelize/adapters/attachment-adapter');

          // Save each attachment to database
          for (const file of uploadedFiles) {
            // Skip invalid files
            if (!isValidFile(file)) {
              console.warn('Skipping invalid file:', file);
              continue;
            }
            
            const filePath = file.filepath;
            const fileName = file.originalFilename || path.basename(filePath);
            
            // Generate public URL for the file
            const publicPath = `/uploads/${tenantId}/receipts/${receiptId}/${path.basename(filePath)}`;
            
            // Save attachment data to database
            const attachment = await createAttachment({
              id: uuidv4(),
              name: fileName,
              url: publicPath,
              type: file.mimetype || 'application/octet-stream',
              size: file.size,
              referenceId: receiptId as string,
              referenceType: 'GOODS_RECEIPT',
              tenantId,
              uploadDate: new Date().toISOString(),
              createdAt: new Date(),
              updatedAt: new Date()
            });
            
            savedAttachments.push(attachment);
          }
          
          resolve(res.status(200).json({
            attachments: savedAttachments,
            success: true,
            adapter: 'sequelize',
            message: 'Files uploaded successfully'
          }));
        } catch (error) {
          console.error('Error saving attachment data:', error);
          reject(res.status(500).json({ 
            error: 'Error saving attachment data',
            success: false
          }));
        }
      });
    });
  } catch (error) {
    console.error('Error handling upload:', error);
    return res.status(500).json({ 
      error: 'Error handling upload',
      success: false
    });
  }
}

// Handle file download
async function handleDownload(req: NextApiRequest, res: NextApiResponse, tenantId: string) {
  try {
    const { attachmentId, mock } = req.query;
    
    if (!attachmentId) {
      return res.status(400).json({ 
        error: 'Attachment ID is required',
        success: false
      });
    }

    // If mock parameter is set, return mock file
    if (mock === 'true') {
      // Serve a sample PDF document from public directory
      const mockFilePath = path.join(process.cwd(), 'public', 'sample-document.pdf');
      
      // Check if file exists
      if (!fs.existsSync(mockFilePath)) {
        return res.status(404).json({ 
          error: 'Mock file not found',
          success: false
        });
      }
      
      // Serve file
      const fileStream = fs.createReadStream(mockFilePath);
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="sample-document.pdf"`);
      return fileStream.pipe(res);
    }

    // Get the attachment from database
    const { getAttachmentById } = require('../../../../server/sequelize/adapters/attachment-adapter');
    const attachment = await getAttachmentById(attachmentId as string, tenantId);
    
    if (!attachment) {
      return res.status(404).json({ 
        error: 'Attachment not found',
        success: false
      });
    }

    // Get file path from URL
    const filePath = path.join(process.cwd(), 'public', attachment.url);
    
    // Check if file exists
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ 
        error: 'File not found',
        success: false
      });
    }
    
    // Serve file
    const fileStream = fs.createReadStream(filePath);
    res.setHeader('Content-Type', attachment.type || 'application/octet-stream');
    res.setHeader('Content-Disposition', `attachment; filename="${attachment.name}"`);
    return fileStream.pipe(res);
  } catch (error) {
    console.error('Error handling download:', error);
    return res.status(500).json({ 
      error: 'Error handling download',
      success: false
    });
  }
}

// Handle file deletion
async function handleDelete(req: NextApiRequest, res: NextApiResponse, tenantId: string) {
  try {
    const { attachmentId } = req.query;
    
    if (!attachmentId) {
      return res.status(400).json({ 
        error: 'Attachment ID is required',
        success: false
      });
    }

    // Get the attachment from database
    const { getAttachmentById, deleteAttachment } = require('../../../../server/sequelize/adapters/attachment-adapter');
    const attachment = await getAttachmentById(attachmentId as string, tenantId);
    
    if (!attachment) {
      return res.status(404).json({ 
        error: 'Attachment not found',
        success: false
      });
    }

    // Get file path from URL
    const filePath = path.join(process.cwd(), 'public', attachment.url);
    
    // Delete file from storage
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
    
    // Delete attachment from database
    await deleteAttachment(attachmentId as string, tenantId);
    
    return res.status(200).json({
      success: true,
      adapter: 'sequelize',
      message: 'Attachment deleted successfully'
    });
  } catch (error) {
    console.error('Error handling deletion:', error);
    return res.status(500).json({ 
      error: 'Error handling deletion',
      success: false
    });
  }
}
