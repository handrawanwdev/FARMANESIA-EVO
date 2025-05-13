import type { NextApiRequest, NextApiResponse } from 'next';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';

/**
 * DEVELOPMENT ONLY - Test endpoint for Creating Expenses
 * DO NOT USE IN PRODUCTION
 * 
 * This endpoint allows creating mock expenses for testing
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // Only available in development
  if (process.env.NODE_ENV !== 'development') {
    return res.status(404).json({ error: 'Not found' });
  }
  
  try {
    console.log(`[DEV TEST] ${req.method} request to test-expenses/create`);
    
    // Only allow POST requests
    if (req.method !== 'POST') {
      res.setHeader('Allow', ['POST']);
      return res.status(405).json({
        success: false,
        error: `Method ${req.method} Not Allowed`
      });
    }
    
    // Get expense data from request body
    const expenseData = req.body;
    
    // Validate required fields
    if (!expenseData.description || !expenseData.amount || !expenseData.date) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: description, amount, date',
        isFromMock: true
      });
    }
    
    // Create mock expense with provided data
    const mockExpense = {
      id: `exp_${Date.now().toString().slice(-5)}`,
      date: expenseData.date,
      displayDate: format(new Date(expenseData.date), 'dd MMMM yyyy', { locale: id }),
      amount: Number(expenseData.amount),
      formattedAmount: new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0
      }).format(Number(expenseData.amount)),
      description: expenseData.description,
      category: expenseData.categoryId || 'cat_others',
      categoryName: getCategoryName(expenseData.categoryId || 'cat_others'),
      paymentMethod: expenseData.paymentMethod || 'BANK_TRANSFER',
      status: expenseData.status || 'PAID',
      attachments: expenseData.attachments || [],
      note: expenseData.note || '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      tenantId: 'default-tenant'
    };
    
    // Return success response with created expense
    return res.status(201).json({
      success: true,
      data: mockExpense,
      isFromMock: true,
      message: 'Expense created successfully'
    });
  } catch (error: any) {
    console.error(`[DEV TEST] Error in test endpoint: ${error.message}`, error);
    return res.status(500).json({
      success: false,
      error: 'Internal Server Error',
      details: error.message
    });
  }
}

/**
 * Get category name by ID
 */
function getCategoryName(categoryId: string): string {
  const categories = {
    'cat_supplies': 'Persediaan & Inventori',
    'cat_utilities': 'Utilitas',
    'cat_rent': 'Sewa & Aset',
    'cat_salary': 'Gaji & Bonus',
    'cat_taxes': 'Pajak & Perizinan',
    'cat_marketing': 'Marketing',
    'cat_services': 'Jasa Profesional',
    'cat_others': 'Lainnya',
    'cat_custom_123': 'Transportasi'
  };
  
  return categories[categoryId as keyof typeof categories] || 'Lainnya';
}
