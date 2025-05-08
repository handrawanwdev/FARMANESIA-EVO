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
    return res.status(400).json({ error: 'Invalid invoice ID' });
  }

  const { Invoice } = sequelize.models;

  // GET - Fetch invoice detail
  if (req.method === 'GET') {
    try {
      const invoice = await Invoice.findOne({
        where: { invoiceNumber: id },
        include: [
          { model: sequelize.models.Partner, as: 'partner' },
          { model: sequelize.models.SubscriptionPackage, as: 'package' }
        ]
      });

      if (!invoice) {
        return res.status(404).json({ error: 'Invoice not found' });
      }

      // Format response
      const formattedInvoice = {
        id: invoice.invoiceNumber,
        partnerId: invoice.partnerId,
        partner: invoice.partner?.name,
        subscriptionPackageId: invoice.subscriptionPackageId,
        plan: invoice.package?.name,
        amount: parseFloat(invoice.amount),
        status: invoice.status,
        issueDate: invoice.issueDate,
        dueDate: invoice.dueDate,
        paidDate: invoice.paidDate,
        paymentMethod: invoice.paymentMethod,
        period: invoice.period,
        periodStart: invoice.periodStart,
        periodEnd: invoice.periodEnd,
        notes: invoice.notes
      };

      return res.status(200).json(formattedInvoice);
    } catch (error) {
      console.error("Error fetching invoice:", error);
      return res.status(500).json({ error: "Failed to fetch invoice" });
    }
  }
  
  // PUT - Update invoice
  else if (req.method === 'PUT') {
    try {
      const invoice = await Invoice.findOne({ where: { invoiceNumber: id } });
      
      if (!invoice) {
        return res.status(404).json({ error: 'Invoice not found' });
      }
      
      // Update invoice data
      const updateData = req.body;
      await invoice.update(updateData);
      
      // Fetch updated invoice with associations
      const updatedInvoice = await Invoice.findOne({
        where: { invoiceNumber: id },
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
      
      return res.status(200).json(formattedInvoice);
    } catch (error) {
      console.error("Error updating invoice:", error);
      return res.status(500).json({ error: "Failed to update invoice" });
    }
  }
  
  // DELETE - Cancel invoice
  else if (req.method === 'DELETE') {
    try {
      const invoice = await Invoice.findOne({ where: { invoiceNumber: id } });
      
      if (!invoice) {
        return res.status(404).json({ error: 'Invoice not found' });
      }
      
      // Only allow canceling pending invoices
      if (invoice.status !== 'pending') {
        return res.status(400).json({ 
          error: 'Cannot cancel invoice. Only pending invoices can be canceled.'
        });
      }
      
      // Update status to canceled
      await invoice.update({
        status: 'canceled',
        notes: req.body.reason ? 
          (invoice.notes ? `${invoice.notes}\n\nCanceled: ${req.body.reason}` : `Canceled: ${req.body.reason}`) :
          (invoice.notes ? `${invoice.notes}\n\nCanceled by admin.` : 'Canceled by admin.')
      });
      
      return res.status(200).json({ message: 'Invoice successfully canceled' });
    } catch (error) {
      console.error("Error canceling invoice:", error);
      return res.status(500).json({ error: "Failed to cancel invoice" });
    }
  }
  
  else {
    return res.status(405).json({ error: 'Method not allowed' });
  }
}
