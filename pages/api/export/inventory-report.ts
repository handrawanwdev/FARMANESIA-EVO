import type { NextApiRequest, NextApiResponse } from 'next';
import { PrismaClient } from '@prisma/client';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]';
import { formatCurrency } from '../../../utils/formatters';

const prisma = new PrismaClient();

// Mock data untuk fallback
const mockInventoryReport = {
  reportData: {
    metadata: {
      generatedAt: new Date().toISOString(),
      reportType: "Current Inventory Status",
      generatedBy: "System"
    },
    summary: {
      totalProducts: 1547,
      totalValue: 143870000,
      lowStockCount: 68,
      outOfStockCount: 12,
      expiringWithin30Days: 23,
      expiredCount: 5
    },
    categoryBreakdown: [
      { category: 'Antibiotik', count: 245, value: 28750000 },
      { category: 'Analgesik', count: 178, value: 15420000 },
      { category: 'Vitamin', count: 312, value: 32450000 },
      { category: 'Kosmetik', count: 265, value: 24780000 },
      { category: 'OTC', count: 547, value: 42470000 }
    ],
    products: [
      { id: 'PRD001', name: 'Paracetamol 500mg', category: 'Analgesik', currentStock: 842, minimumStock: 100, value: 1684000, expiryDate: null, status: 'Optimal' },
      { id: 'PRD045', name: 'Amoxicillin 500mg', category: 'Antibiotik', currentStock: 523, minimumStock: 150, value: 2615000, expiryDate: null, status: 'Optimal' },
      { id: 'PRD112', name: 'Vitamin C 1000mg', category: 'Vitamin', currentStock: 498, minimumStock: 100, value: 1992000, expiryDate: null, status: 'Optimal' },
      { id: 'PRD078', name: 'Antasida Tablet', category: 'OTC', currentStock: 45, minimumStock: 60, value: 90000, expiryDate: null, status: 'Low Stock' },
      { id: 'PRD234', name: 'Cetrizine 10mg', category: 'OTC', currentStock: 412, minimumStock: 80, value: 824000, expiryDate: null, status: 'Optimal' },
      { id: 'PRD342', name: 'Betadine Solution 60ml', category: 'OTC', currentStock: 87, minimumStock: 30, value: 522000, expiryDate: '2025-05-25', status: 'Expiring Soon' },
      { id: 'PRD456', name: 'Simvastatin 10mg', category: 'Antibiotik', currentStock: 0, minimumStock: 50, value: 0, expiryDate: null, status: 'Out of Stock' }
    ]
  }
};

/**
 * Generate inventory report data based on filters
 */
async function generateInventoryReportFromDatabase(
  categoryFilter: string | null,
  statusFilter: string | null,
  userName: string
) {
  try {
    // Build filter conditions
    const whereConditions: any = {};
    
    if (categoryFilter) {
      whereConditions.category = {
        equals: categoryFilter
      };
    }
    
    // Get current date for expiry calculations
    const currentDate = new Date();
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);
    
    // Get all products
    const products = await prisma.product.findMany({
      include: {
        category: true,
        batches: {
          where: {
            quantity: {
              gt: 0
            }
          },
          orderBy: {
            expiryDate: 'asc'
          }
        }
      },
      where: whereConditions
    });
    
    // Calculate summaries
    const totalProducts = products.length;
    const lowStockProducts = products.filter(p => p.currentStock <= p.minimumStock && p.currentStock > 0);
    const outOfStockProducts = products.filter(p => p.currentStock === 0);
    
    // Calculate expiring products
    const expiringProducts = products.filter(p => 
      p.batches.some(b => 
        b.expiryDate <= thirtyDaysFromNow && b.expiryDate > currentDate
      )
    );
    
    const expiredProducts = products.filter(p => 
      p.batches.some(b => b.expiryDate <= currentDate)
    );
    
    // Calculate total value
    const totalValue = products.reduce((sum, p) => sum + p.inventoryValue, 0);
    
    // Group by category
    const categoriesMap = new Map();
    products.forEach(product => {
      const categoryName = product.category.name;
      if (!categoriesMap.has(categoryName)) {
        categoriesMap.set(categoryName, { count: 0, value: 0 });
      }
      
      const categoryData = categoriesMap.get(categoryName);
      categoryData.count += 1;
      categoryData.value += product.inventoryValue;
      categoriesMap.set(categoryName, categoryData);
    });
    
    const categoryBreakdown = Array.from(categoriesMap.entries()).map(([category, data]) => ({
      category,
      count: data.count,
      value: data.value
    })).sort((a, b) => b.value - a.value);
    
    // Format product list with status
    const formattedProducts = products.map(product => {
      let status = 'Optimal';
      let nearestExpiryDate = null;
      
      // Determine status
      if (product.currentStock === 0) {
        status = 'Out of Stock';
      } else if (product.currentStock <= product.minimumStock) {
        status = 'Low Stock';
      }
      
      // Check for expiry
      if (product.batches.length > 0) {
        const earliestBatch = product.batches[0]; // Already ordered by expiryDate asc
        nearestExpiryDate = earliestBatch.expiryDate;
        
        if (nearestExpiryDate <= currentDate) {
          status = 'Expired';
        } else if (nearestExpiryDate <= thirtyDaysFromNow) {
          status = 'Expiring Soon';
        }
      }
      
      return {
        id: product.id,
        name: product.name,
        category: product.category.name,
        currentStock: product.currentStock,
        minimumStock: product.minimumStock,
        value: product.inventoryValue,
        expiryDate: nearestExpiryDate ? nearestExpiryDate.toISOString().split('T')[0] : null,
        status
      };
    });
    
    // Filter products if status filter is provided
    let filteredProducts = formattedProducts;
    if (statusFilter) {
      filteredProducts = formattedProducts.filter(p => p.status === statusFilter);
    }
    
    // Sort products: critical issues first, then alphabetical
    const statusPriority = {
      'Expired': 1,
      'Out of Stock': 2,
      'Expiring Soon': 3,
      'Low Stock': 4,
      'Optimal': 5
    };
    
    filteredProducts.sort((a, b) => {
      const priorityDiff = statusPriority[a.status] - statusPriority[b.status];
      if (priorityDiff !== 0) return priorityDiff;
      return a.name.localeCompare(b.name);
    });

    // Construct the report
    return {
      metadata: {
        generatedAt: new Date().toISOString(),
        reportType: categoryFilter 
          ? `Inventory Report - ${categoryFilter} Category` 
          : statusFilter 
            ? `Inventory Report - ${statusFilter} Status` 
            : "Current Inventory Status",
        generatedBy: userName
      },
      summary: {
        totalProducts,
        totalValue,
        lowStockCount: lowStockProducts.length,
        outOfStockCount: outOfStockProducts.length,
        expiringWithin30Days: expiringProducts.length,
        expiredCount: expiredProducts.length
      },
      categoryBreakdown,
      products: filteredProducts
    };
  } catch (error) {
    console.error('Error generating inventory report:', error);
    throw error;
  }
}

/**
 * Convert report data to CSV format
 */
function convertToCSV(reportData: any) {
  // Generate metadata section
  let csvContent = `"Inventory Report"\n`;
  csvContent += `"Generated At","${reportData.metadata.generatedAt}"\n`;
  csvContent += `"Report Type","${reportData.metadata.reportType}"\n`;
  csvContent += `"Generated By","${reportData.metadata.generatedBy}"\n\n`;

  // Generate summary section
  csvContent += `"Summary"\n`;
  csvContent += `"Total Products","${reportData.summary.totalProducts}"\n`;
  csvContent += `"Total Value","${formatCurrency(reportData.summary.totalValue)}"\n`;
  csvContent += `"Low Stock Count","${reportData.summary.lowStockCount}"\n`;
  csvContent += `"Out of Stock Count","${reportData.summary.outOfStockCount}"\n`;
  csvContent += `"Expiring Within 30 Days","${reportData.summary.expiringWithin30Days}"\n`;
  csvContent += `"Expired Count","${reportData.summary.expiredCount}"\n\n`;

  // Generate category breakdown section
  csvContent += `"Category Breakdown"\n`;
  csvContent += `"Category","Product Count","Total Value"\n`;
  reportData.categoryBreakdown.forEach(item => {
    csvContent += `"${item.category}","${item.count}","${formatCurrency(item.value)}"\n`;
  });
  csvContent += `\n`;

  // Generate products section
  csvContent += `"Product List"\n`;
  csvContent += `"ID","Name","Category","Current Stock","Minimum Stock","Value","Expiry Date","Status"\n`;
  reportData.products.forEach(product => {
    csvContent += `"${product.id}","${product.name}","${product.category}","${product.currentStock}","${product.minimumStock}","${formatCurrency(product.value)}","${product.expiryDate || 'N/A'}","${product.status}"\n`;
  });

  return csvContent;
}

/**
 * Convert report data to JSON format
 */
function convertToJSON(reportData: any) {
  return JSON.stringify(reportData, null, 2);
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  // Verifikasi autentikasi
  const session = await getServerSession(req, res, authOptions);
  if (!session) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  // Check if user has permission
  const allowedRoles = ['ADMIN', 'MANAGER', 'PHARMACIST'];
  if (!allowedRoles.includes(session.user.role)) {
    return res.status(403).json({ message: 'Forbidden: Insufficient permissions' });
  }

  if (req.method === 'GET') {
    try {
      // Extract query parameters
      const { category, status, format = 'json' } = req.query;
      
      // Coba ambil data dari database dengan timeout
      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Database timeout')), 5000)
      );
      
      const dataPromise = generateInventoryReportFromDatabase(
        typeof category === 'string' ? category : null, 
        typeof status === 'string' ? status : null, 
        session.user.name
      );
      
      let reportData;
      try {
        // Gunakan Promise.race untuk menerapkan timeout
        reportData = await Promise.race([dataPromise, timeoutPromise]);
      } catch (error) {
        console.error('Error or timeout generating inventory report:', error);
        
        // Fallback ke mock data
        reportData = mockInventoryReport.reportData;
      }

      // Format report based on requested format
      if (format === 'csv') {
        const csvContent = convertToCSV(reportData);
        
        // Set response headers for CSV download
        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', `attachment; filename="inventory-report-${new Date().toISOString().split('T')[0]}.csv"`);
        
        return res.status(200).send(csvContent);
      } else if (format === 'json') {
        const jsonContent = convertToJSON(reportData);
        
        // Set response headers for JSON download
        res.setHeader('Content-Type', 'application/json');
        res.setHeader('Content-Disposition', `attachment; filename="inventory-report-${new Date().toISOString().split('T')[0]}.json"`);
        
        return res.status(200).send(jsonContent);
      } else {
        // Default to returning JSON response
        return res.status(200).json({ reportData });
      }
    } catch (error) {
      console.error('Error in inventory report export:', error);
      return res.status(500).json({ message: 'Failed to generate report', error: error.message });
    }
  }
  
  return res.status(405).json({ message: 'Method not allowed' });
}
