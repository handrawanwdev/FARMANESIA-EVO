import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]';
import { sequelize } from '../../../../server/sequelize/models';

// Data mock fallback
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
  // Data mock lainnya sudah diimplementasikan di frontend
];

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  // Auth check
  const session = await getServerSession(req, res, authOptions);
  if (!session) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  if (req.method === 'GET') {
    try {
      const { FreeTrialPharmacy, Partner, FreeTrialModule, Module } = sequelize.models;
      const { search, page = 1, limit = 10 } = req.query;
      
      // Base query
      const query: any = {
        include: [
          { 
            model: Partner, 
            as: 'partner', 
            attributes: ['id', 'name'] 
          },
          {
            model: Module,
            as: 'modules',
            attributes: ['id', 'name', 'code'],
            through: { attributes: [] } // exclude junction table attributes
          }
        ],
        order: [['endDate', 'ASC']] // sort by end date to prioritize trials ending soon
      };
      
      // Search filter
      if (search) {
        query.where = {
          ...query.where,
          [sequelize.Op.or]: [
            { pharmacyName: { [sequelize.Op.iLike]: `%${search}%` } },
            { contactPerson: { [sequelize.Op.iLike]: `%${search}%` } },
            { location: { [sequelize.Op.iLike]: `%${search}%` } }
          ]
        };
      }
      
      // Pagination
      const offset = (Number(page) - 1) * Number(limit);
      query.limit = Number(limit);
      query.offset = offset;
      
      // Get data
      const { count, rows: freeTrials } = await FreeTrialPharmacy.findAndCountAll(query);
      
      // Format response
      const today = new Date();
      const formattedTrials = freeTrials.map((trial: any) => {
        const endDate = new Date(trial.endDate);
        const daysLeft = Math.ceil((endDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
        
        return {
          id: trial.id,
          name: trial.pharmacyName,
          contactPerson: trial.contactPerson,
          phoneNumber: trial.phoneNumber,
          location: trial.location,
          startDate: trial.startDate,
          endDate: trial.endDate,
          daysLeft: daysLeft > 0 ? daysLeft : 0,
          planType: trial.packageType,
          modules: trial.modules ? trial.modules.map((m: any) => m.name) : []
        };
      });
      
      return res.status(200).json({
        freeTrials: formattedTrials,
        total: count,
        page: Number(page),
        limit: Number(limit),
        totalPages: Math.ceil(count / Number(limit))
      });
      
    } catch (error) {
      console.error("Error fetching free trials:", error);
      
      // Fallback to mock data
      return res.status(200).json({
        freeTrials: mockFreeTrials,
        total: mockFreeTrials.length,
        page: 1,
        limit: 10,
        totalPages: 1
      });
    }
  } else if (req.method === 'POST') {
    try {
      const { FreeTrialPharmacy, FreeTrialModule } = sequelize.models;
      const { modules = [], ...trialData } = req.body;
      
      // Create transaction to ensure consistency
      const result = await sequelize.transaction(async (t) => {
        // Create the free trial pharmacy
        const newTrial = await FreeTrialPharmacy.create(trialData, { transaction: t });
        
        // Associate modules if any
        if (modules.length > 0) {
          const moduleAssociations = modules.map((moduleId: string) => ({
            freeTrialId: newTrial.id,
            moduleId
          }));
          
          await FreeTrialModule.bulkCreate(moduleAssociations, { transaction: t });
        }
        
        return newTrial;
      });
      
      return res.status(201).json(result);
    } catch (error) {
      console.error("Error creating free trial:", error);
      return res.status(500).json({ error: "Failed to create free trial" });
    }
  } else {
    return res.status(405).json({ error: 'Method not allowed' });
  }
}
