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

  // Only allow POST for payment processing
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { invoiceId, paymentMethod } = req.body;

    // Validate input
    if (!invoiceId || !paymentMethod) {
      return res.status(400).json({ 
        error: 'Both invoiceId and paymentMethod are required' 
      });
    }

    const { Invoice } = sequelize.models;

    // Find the invoice
    const invoice = await Invoice.findOne({
      where: { invoiceNumber: invoiceId },
      include: [
        { model: sequelize.models.Partner, as: 'partner' },
        { model: sequelize.models.SubscriptionPackage, as: 'package' }
      ]
    });

    if (!invoice) {
      return res.status(404).json({ error: 'Invoice not found' });
    }

    // Check if invoice is in a payable state
    if (invoice.status !== 'pending' && invoice.status !== 'overdue') {
      return res.status(400).json({ 
        error: `Cannot process payment for invoice with status: ${invoice.status}` 
      });
    }

    // Set today as the paid date
    const today = new Date();
    const paidDate = today.toISOString().split('T')[0]; // Format as YYYY-MM-DD

    // Update invoice status to paid
    await invoice.update({
      status: 'paid',
      paidDate,
      paymentMethod
    });

    // Fetch updated invoice data
    const updatedInvoice = await Invoice.findOne({
      where: { invoiceNumber: invoiceId },
      include: [
        { model: sequelize.models.Partner, as: 'partner' },
        { model: sequelize.models.SubscriptionPackage, as: 'package' }
      ]
    });

    // Format response
    const formattedInvoice = {
      id: updatedInvoice.invoiceNumber,
      partner: updatedInvoice.partner?.name,
      plan: updatedInvoice.package?.name,
      amount: parseFloat(updatedInvoice.amount),
      status: updatedInvoice.status,
      issueDate: updatedInvoice.issueDate,
      dueDate: updatedInvoice.dueDate,
      paidDate: updatedInvoice.paidDate,
      paymentMethod: updatedInvoice.paymentMethod,
      period: updatedInvoice.period
    };

    // Integration with finance module to record the payment
    try {
      // Record revenue in finance module
      await sequelize.models.Revenue.create({
        date: paidDate,
        amount: parseFloat(invoice.amount),
        category: 'Subscription',
        description: `Payment for invoice ${invoiceId} - ${invoice.partner?.name} - ${invoice.package?.name} (${invoice.period})`,
        paymentMethod,
        // Assuming Revenue model structure, adjust if needed
        partnerId: invoice.partnerId
      });
    } catch (financeError) {
      console.warn("Warning: Could not record payment in finance module", financeError);
      // Don't fail the request if finance integration fails
      // We still consider the payment successful
    }

    return res.status(200).json({
      success: true,
      message: 'Payment processed successfully',
      invoice: formattedInvoice
    });
  } catch (error) {
    console.error("Error processing payment:", error);
    return res.status(500).json({ error: "Failed to process payment" });
  }
}
