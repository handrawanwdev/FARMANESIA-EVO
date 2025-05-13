import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]';
import { sequelize } from '../../../../server/sequelize/models';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  // Auth check
  const session = await getServerSession(req, res, authOptions);
  if (!session) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const { id } = req.query;
  if (!id || Array.isArray(id)) {
    return res.status(400).json({ error: 'Invalid free trial ID' });
  }

  const { FreeTrialPharmacy, Invoice, Partner } = sequelize.models;

  // GET - Detail free trial
  if (req.method === 'GET') {
    try {
      const freeTrial = await FreeTrialPharmacy.findByPk(id, {
        include: [
          { model: Partner, as: 'partner' },
          { model: sequelize.models.Module, as: 'modules' }
        ]
      });

      if (!freeTrial) {
        return res.status(404).json({ error: 'Free trial pharmacy not found' });
      }

      // Calculate days left
      const endDate = new Date(freeTrial.endDate);
      const today = new Date();
      const daysLeft = Math.ceil((endDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

      // Format response
      const response = {
        ...freeTrial.toJSON(),
        daysLeft: daysLeft > 0 ? daysLeft : 0,
        modules: freeTrial.modules.map((m: any) => ({
          id: m.id,
          name: m.name,
          code: m.code
        }))
      };

      return res.status(200).json(response);
    } catch (error) {
      console.error("Error fetching free trial:", error);
      return res.status(500).json({ error: "Failed to fetch free trial details" });
    }
  }
  
  // PUT - Update free trial
  else if (req.method === 'PUT') {
    try {
      const freeTrial = await FreeTrialPharmacy.findByPk(id);
      
      if (!freeTrial) {
        return res.status(404).json({ error: 'Free trial pharmacy not found' });
      }
      
      // Update the free trial
      const { modules, ...updateData } = req.body;
      
      await sequelize.transaction(async (t) => {
        // Update trial data
        await freeTrial.update(updateData, { transaction: t });
        
        // Update modules if provided
        if (modules) {
          const { FreeTrialModule } = sequelize.models;
          
          // Remove current associations
          await FreeTrialModule.destroy({
            where: { freeTrialId: id },
            transaction: t
          });
          
          // Create new associations
          if (modules.length > 0) {
            const moduleAssociations = modules.map((moduleId: string) => ({
              freeTrialId: id,
              moduleId
            }));
            
            await FreeTrialModule.bulkCreate(moduleAssociations, { transaction: t });
          }
        }
      });
      
      // Fetch updated data
      const updatedFreeTrial = await FreeTrialPharmacy.findByPk(id, {
        include: [
          { model: Partner, as: 'partner' },
          { model: sequelize.models.Module, as: 'modules' }
        ]
      });
      
      return res.status(200).json(updatedFreeTrial);
    } catch (error) {
      console.error("Error updating free trial:", error);
      return res.status(500).json({ error: "Failed to update free trial" });
    }
  }
  
  // DELETE - Deactivate free trial
  else if (req.method === 'DELETE') {
    try {
      const freeTrial = await FreeTrialPharmacy.findByPk(id);
      
      if (!freeTrial) {
        return res.status(404).json({ error: 'Free trial pharmacy not found' });
      }
      
      // Soft delete by setting isActive to false
      await freeTrial.update({
        isActive: false,
        deactivationReason: req.body.reason || 'Manually deactivated'
      });
      
      return res.status(200).json({ message: 'Free trial successfully deactivated' });
    } catch (error) {
      console.error("Error deactivating free trial:", error);
      return res.status(500).json({ error: "Failed to deactivate free trial" });
    }
  }
  
  else {
    return res.status(405).json({ error: 'Method not allowed' });
  }
}
