import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]';
import formidable from 'formidable';
import fs from 'fs';
import path from 'path';

export const config = {
  api: {
    bodyParser: false,
  },
};

interface BusinessRegistrationData {
  businessName: string;
  businessType: 'apotek' | 'klinik' | 'both';
  address: string;
  city: string;
  province: string;
  postalCode: string;
  phone: string;
  email: string;
  website?: string;
  npwp: string;
  siup: string;
  izinUsaha: string;
  branchCount: number;
  userCount: number;
  operatingHours: {
    monday: { open: string; close: string; closed: boolean };
    tuesday: { open: string; close: string; closed: boolean };
    wednesday: { open: string; close: string; closed: boolean };
    thursday: { open: string; close: string; closed: boolean };
    friday: { open: string; close: string; closed: boolean };
    saturday: { open: string; close: string; closed: boolean };
    sunday: { open: string; close: string; closed: boolean };
  };
  documents: {
    npwpFile?: string;
    siupFile?: string;
    izinUsahaFile?: string;
    logoFile?: string;
  };
}

// Mock storage for demo purposes
let businessRegistrations: { [userId: string]: BusinessRegistrationData } = {};

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    // Get session for authentication
    const session = await getServerSession(req, res, authOptions);
    
    if (!session?.user?.email) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized - Please login first'
      });
    }

    const userId = session.user.email;

    switch (req.method) {
      case 'POST':
        return handleBusinessRegistration(req, res, userId);
      case 'GET':
        return handleGetBusinessData(req, res, userId);
      default:
        return res.status(405).json({
          success: false,
          error: 'Method not allowed'
        });
    }
  } catch (error) {
    console.error('Business registration API error:', error);
    return res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
}

async function handleBusinessRegistration(req: NextApiRequest, res: NextApiResponse, userId: string) {
  try {
    const form = formidable({
      uploadDir: './uploads',
      keepExtensions: true,
      maxFileSize: 10 * 1024 * 1024, // 10MB
    });

    // Ensure upload directory exists
    const uploadDir = './uploads';
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    const [fields, files] = await form.parse(req);

    // Extract form data
    const businessData: BusinessRegistrationData = {
      businessName: Array.isArray(fields.businessName) ? fields.businessName[0] : fields.businessName || '',
      businessType: (Array.isArray(fields.businessType) ? fields.businessType[0] : fields.businessType || 'apotek') as 'apotek' | 'klinik' | 'both',
      address: Array.isArray(fields.address) ? fields.address[0] : fields.address || '',
      city: Array.isArray(fields.city) ? fields.city[0] : fields.city || '',
      province: Array.isArray(fields.province) ? fields.province[0] : fields.province || '',
      postalCode: Array.isArray(fields.postalCode) ? fields.postalCode[0] : fields.postalCode || '',
      phone: Array.isArray(fields.phone) ? fields.phone[0] : fields.phone || '',
      email: Array.isArray(fields.email) ? fields.email[0] : fields.email || '',
      website: Array.isArray(fields.website) ? fields.website[0] : fields.website || '',
      npwp: Array.isArray(fields.npwp) ? fields.npwp[0] : fields.npwp || '',
      siup: Array.isArray(fields.siup) ? fields.siup[0] : fields.siup || '',
      izinUsaha: Array.isArray(fields.izinUsaha) ? fields.izinUsaha[0] : fields.izinUsaha || '',
      branchCount: parseInt(Array.isArray(fields.branchCount) ? fields.branchCount[0] : fields.branchCount || '1'),
      userCount: parseInt(Array.isArray(fields.userCount) ? fields.userCount[0] : fields.userCount || '1'),
      operatingHours: JSON.parse(Array.isArray(fields.operatingHours) ? fields.operatingHours[0] : fields.operatingHours || '{}'),
      documents: {}
    };

    // Handle file uploads
    const documentFiles = ['npwpFile', 'siupFile', 'izinUsahaFile', 'logoFile'];
    for (const fileKey of documentFiles) {
      const file = files[fileKey];
      if (file) {
        const fileArray = Array.isArray(file) ? file : [file];
        if (fileArray[0]) {
          const fileName = `${userId}_${fileKey}_${Date.now()}_${fileArray[0].originalFilename}`;
          const filePath = path.join(uploadDir, fileName);
          
          // Move file to permanent location
          fs.copyFileSync(fileArray[0].filepath, filePath);
          fs.unlinkSync(fileArray[0].filepath); // Clean up temp file
          
          businessData.documents[fileKey as keyof typeof businessData.documents] = fileName;
        }
      }
    }

    // Validate required fields
    const requiredFields = ['businessName', 'businessType', 'address', 'city', 'phone', 'email'];
    const missingFields = requiredFields.filter(field => !businessData[field as keyof BusinessRegistrationData]);
    
    if (missingFields.length > 0) {
      return res.status(400).json({
        success: false,
        error: `Missing required fields: ${missingFields.join(', ')}`
      });
    }

    // Store business registration data
    businessRegistrations[userId] = businessData;

    // In a real application, you would save this to a database
    console.log('Business registration saved for user:', userId);
    console.log('Business data:', businessData);

    return res.status(200).json({
      success: true,
      message: 'Business registration completed successfully',
      data: {
        businessId: `business_${userId}_${Date.now()}`,
        businessName: businessData.businessName,
        businessType: businessData.businessType,
        registeredAt: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Error processing business registration:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to process business registration'
    });
  }
}

async function handleGetBusinessData(req: NextApiRequest, res: NextApiResponse, userId: string) {
  try {
    const businessData = businessRegistrations[userId];
    
    if (!businessData) {
      return res.status(404).json({
        success: false,
        error: 'Business data not found'
      });
    }

    return res.status(200).json({
      success: true,
      data: businessData
    });
  } catch (error) {
    console.error('Error getting business data:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to get business data'
    });
  }
}
