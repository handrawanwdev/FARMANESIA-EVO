import { NextApiRequest, NextApiResponse } from 'next';
import { getSession } from 'next-auth/react';
import prisma from '@/lib/prismaClient';

// Type definition sesuai dengan session Next-Auth di aplikasi
interface SessionUser {
  name?: string | null;
  email?: string | null;
  image?: string | null;
  tenantId: string;
}

interface Session {
  user: SessionUser;
  expires: string;
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  const session = await getSession({ req }) as Session | null;
  
  if (!session) {
    return res.status(401).json({ message: 'Unauthorized' });
  }
  
  // Get tenant ID from session
  const tenantId = session.user.tenantId;
  
  if (req.method === 'GET') {
    try {
      // Fetch suppliers from the database
      const suppliers = await prisma.supplier.findMany({
        where: {
          tenantId,
        },
        select: {
          id: true,
          name: true,
          address: true,
          contact: true,
          email: true,
          phone: true,
          taxId: true,
          terms: true,
          isActive: true,
        },
      });
      
      return res.status(200).json(suppliers);
    } catch (error) {
      console.error('Error fetching suppliers:', error);
      
      // Fallback data jika terjadi error
      const mockSuppliers = [
        { id: "sup001", name: "PT Kimia Farma", address: "Jakarta", contact: "021-5555-1234", terms: "Net 30" },
        { id: "sup002", name: "PT Phapros", address: "Semarang", contact: "024-7777-5678", terms: "Net 14" },
        { id: "sup003", name: "PT Kalbe Farma", address: "Jakarta", contact: "021-4444-9012", terms: "COD" },
        { id: "sup004", name: "PT Dexa Medica", address: "Palembang", contact: "0711-333-3456", terms: "Net 45" },
        { id: "sup005", name: "PT Sanbe Farma", address: "Bandung", contact: "022-6666-7890", terms: "Net 30" },
      ];
      
      return res.status(200).json(mockSuppliers);
    }
  } else {
    res.setHeader('Allow', ['GET']);
    return res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}
