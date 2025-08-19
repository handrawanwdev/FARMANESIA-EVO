import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth';
import { authOptions } from '../auth/[...nextauth]';
import { getLogger } from '@/lib/logging';
import { withTenantId } from '@/middleware/api-middleware';
import { isPrismaError, timeout } from '@/lib/database-utils';

const logger = getLogger('api-printer-analytics');

interface PrinterEvent {
  id: string;
  timestamp: number;
  eventType: string;
  printerId?: string;
  printerName?: string;
  printerType?: string;
  userId?: string;
  storeId?: string;
  duration?: number;
  errorType?: string;
  errorMessage?: string;
  printJobId?: string;
  documentType?: string;
  documentSize?: number;
  metadata?: Record<string, any>;
}

/**
 * API handler for printer usage analytics
 */
async function handler(req: NextApiRequest, res: NextApiResponse) {
  const session = await getServerSession(req, res, authOptions);
  
  // Check authentication
  if (!session) {
    return res.status(401).json({
      status: 'error',
      message: 'You must be authenticated to use this API'
    });
  }
  
  // GET - Retrieve analytics data
  if (req.method === 'GET') {
    try {
      const { startDate, endDate, printer } = req.query;
      
      // Convert query parameters to proper format
      const filters: Record<string, any> = {};
      if (startDate) {
        filters.timestamp = { gte: new Date(startDate as string).getTime() };
      }
      if (endDate) {
        filters.timestamp = { ...filters.timestamp, lte: new Date(endDate as string).getTime() };
      }
      if (printer) {
        filters.printerId = printer;
      }
      
      // Get analytics data with timeout protection
      const result = await timeout(fetchAnalyticsData(filters), 5000, 'Analytics data fetch timeout');
      
      return res.status(200).json({
        status: 'success',
        data: result
      });
    } catch (error) {
      logger.error('Failed to fetch printer analytics', { error });
      return res.status(500).json({
        status: 'error',
        message: 'Failed to fetch printer analytics',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }
  
  // POST - Store analytics data
  if (req.method === 'POST') {
    try {
      const { events } = req.body as { events: PrinterEvent[] };
      
      if (!Array.isArray(events)) {
        return res.status(400).json({
          status: 'error',
          message: 'Invalid request body format - events must be an array'
        });
      }
      
      // Validate events
      const validEvents = events.filter(event => {
        return (
          event.id &&
          event.timestamp &&
          event.eventType
        );
      });
      
      // Enrich events with user info from session
      const enrichedEvents = validEvents.map(event => ({
        ...event,
        userId: event.userId || session.user?.id,
        userEmail: session.user?.email,
        tenantId: req.headers['x-tenant-id'] as string
      }));
      
      // Store events with timeout protection
      await timeout(storeAnalyticsEvents(enrichedEvents), 5000, 'Analytics storage timeout');
      
      return res.status(200).json({
        status: 'success',
        message: `Successfully stored ${enrichedEvents.length} printer events`,
        storedCount: enrichedEvents.length
      });
    } catch (error) {
      logger.error('Failed to store printer analytics', { error });
      return res.status(500).json({
        status: 'error',
        message: 'Failed to store printer analytics',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }
  
  // Method not allowed
  return res.status(405).json({
    status: 'error',
    message: `Method ${req.method} not allowed`
  });
}

/**
 * Fetch analytics data from database
 */
async function fetchAnalyticsData(filters: Record<string, any>) {
  try {
    // In a real implementation, this would query the database
    // For now, return mock data
    
    return {
      summary: {
        totalPrints: 124,
        successfulPrints: 118,
        failedPrints: 6,
        successRate: 0.95,
        avgPrintDuration: 1200 // ms
      },
      printerUsage: [
        { printerId: 'printer-1', name: 'Cashier Desk Printer', count: 87 },
        { printerId: 'printer-2', name: 'Backup Printer', count: 37 }
      ],
      errorBreakdown: [
        { type: 'connection_error', count: 3 },
        { type: 'paper_out', count: 2 },
        { type: 'unknown_error', count: 1 }
      ],
      dailyActivity: [
        { date: '2025-08-12', count: 18 },
        { date: '2025-08-13', count: 22 },
        { date: '2025-08-14', count: 19 },
        { date: '2025-08-15', count: 21 },
        { date: '2025-08-16', count: 12 },
        { date: '2025-08-17', count: 8 },
        { date: '2025-08-18', count: 24 }
      ],
      recentEvents: Array(10).fill(null).map((_, i) => ({
        id: `event-${i}`,
        timestamp: Date.now() - i * 3600000,
        eventType: i % 5 === 0 ? 'print_error' : 'print_success',
        printerName: i % 3 === 0 ? 'Backup Printer' : 'Cashier Desk Printer',
        documentType: 'receipt'
      }))
    };
  } catch (error) {
    logger.error('Error fetching analytics data', { error });
    if (isPrismaError(error)) {
      throw new Error('Database error when fetching printer analytics');
    }
    throw error;
  }
}

/**
 * Store analytics events in database
 */
async function storeAnalyticsEvents(events: any[]) {
  try {
    // In a real implementation, this would store in the database
    // For now, just log the events
    logger.info(`Storing ${events.length} printer analytics events`);
    
    // Return simulated result
    return {
      count: events.length
    };
  } catch (error) {
    logger.error('Error storing analytics events', { error });
    if (isPrismaError(error)) {
      throw new Error('Database error when storing printer analytics');
    }
    throw error;
  }
}

// Apply middleware
export default withTenantId(handler);
