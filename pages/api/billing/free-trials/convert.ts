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

  // Only allow POST for converting trials to paid
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { id, packageId, period, paymentDue } = req.body;

    // Validate input
    if (!id || !packageId || !period) {
      return res.status(400).json({ 
        error: 'Invalid input. Required fields: id, packageId, period' 
      });
    }

    const { FreeTrialPharmacy, Invoice, SubscriptionPackage, Partner } = sequelize.models;

    // Find the free trial pharmacy with partner info
    const freeTrial = await FreeTrialPharmacy.findByPk(id, {
      include: [{ model: Partner, as: 'partner' }]
    });
    
    if (!freeTrial) {
      return res.status(404).json({ error: 'Free trial pharmacy not found' });
    }

    // Find the subscription package
    const subscriptionPackage = await SubscriptionPackage.findByPk(packageId);
    if (!subscriptionPackage) {
      return res.status(404).json({ error: 'Subscription package not found' });
    }

    // Calculate amount based on period and package price
    let amount = 0;
    if (period === '1 Tahun') {
      amount = parseFloat(subscriptionPackage.annualPrice);
    } else {
      // Extract number of months from period string
      const periodMonths = parseInt(period.split(' ')[0]);
      amount = parseFloat(subscriptionPackage.monthlyPrice) * periodMonths;
    }

    // Generate dates
    const today = new Date();
    const issueDate = today.toISOString().split('T')[0];
    
    // Default due date is 14 days from today, unless specified
    const dueDate = paymentDue || new Date(today.setDate(today.getDate() + 14)).toISOString().split('T')[0];
    
    // Calculate period start (today) and end based on period
    const periodStart = issueDate;
    const periodEnd = (() => {
      const endDate = new Date(issueDate);
      if (period === '1 Bulan') {
        endDate.setMonth(endDate.getMonth() + 1);
      } else if (period === '3 Bulan') {
        endDate.setMonth(endDate.getMonth() + 3);
      } else if (period === '6 Bulan') {
        endDate.setMonth(endDate.getMonth() + 6);
      } else if (period === '1 Tahun') {
        endDate.setFullYear(endDate.getFullYear() + 1);
      }
      return endDate.toISOString().split('T')[0];
    })();

    // Use a transaction to ensure all operations succeed or fail together
    const result = await sequelize.transaction(async (t) => {
      // 1. Create invoice for the subscription
      const invoice = await Invoice.create({
        partnerId: freeTrial.partnerId,
        subscriptionPackageId: packageId,
        amount,
        status: 'pending',
        issueDate,
        dueDate,
        period,
        periodStart,
        periodEnd,
        notes: `Converted from free trial: ${freeTrial.pharmacyName}`
      }, { transaction: t });

      // 2. Mark free trial as inactive
      await freeTrial.update({
        isActive: false,
        deactivationReason: `Converted to paid subscription. Invoice: ${invoice.invoiceNumber}`
      }, { transaction: t });

      return {
        invoice,
        freeTrial
      };
    });

    return res.status(200).json({
      success: true,
      message: 'Free trial successfully converted to paid subscription',
      invoiceNumber: result.invoice.invoiceNumber,
      amount: parseFloat(result.invoice.amount),
      dueDate: result.invoice.dueDate,
      pharmacy: result.freeTrial.pharmacyName
    });
  } catch (error) {
    console.error("Error converting free trial to paid:", error);
    return res.status(500).json({ error: "Failed to convert free trial to paid subscription" });
  }
}
