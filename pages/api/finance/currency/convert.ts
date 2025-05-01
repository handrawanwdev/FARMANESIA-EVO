import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import prisma from '@/lib/prismaClient';

// Temporary auth options mock to avoid import issues
const authOptions = {
  callbacks: {
    session: ({ session, token }: any) => ({
      ...session,
      user: {
        ...session.user,
        id: token?.sub,
        tenantId: 'default-tenant'
      }
    })
  }
};

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const session = await getServerSession(req, res, authOptions);

  if (!session) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  // Extract tenant information from the session
  const tenantId = session.user?.tenantId;

  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST']);
    return res.status(405).json({ error: `Method ${req.method} Not Allowed` });
  }

  try {
    const { fromCurrency, toCurrency, amount } = req.body;

    // Validation
    if (!fromCurrency || !toCurrency || amount === undefined) {
      return res.status(400).json({ error: 'Required parameters missing' });
    }

    // Parse amount to float
    const numericAmount = parseFloat(amount);
    if (isNaN(numericAmount)) {
      return res.status(400).json({ error: 'Amount must be a valid number' });
    }

    // Get currencies details
    const [sourceCurrency, targetCurrency] = await Promise.all([
      prisma.currency.findFirst({
        where: {
          code: fromCurrency,
          tenantId: tenantId
        }
      }),
      prisma.currency.findFirst({
        where: {
          code: toCurrency,
          tenantId: tenantId
        }
      })
    ]);

    // Verify both currencies exist
    if (!sourceCurrency) {
      return res.status(404).json({ error: `Source currency ${fromCurrency} not found` });
    }

    if (!targetCurrency) {
      return res.status(404).json({ error: `Target currency ${toCurrency} not found` });
    }

    // Calculate conversion
    // Each exchange rate is relative to base currency, so we need to convert between them
    const convertedAmount = (numericAmount * sourceCurrency.exchangeRate) / targetCurrency.exchangeRate;

    return res.status(200).json({
      success: true,
      data: {
        fromCurrency: sourceCurrency.code,
        toCurrency: targetCurrency.code,
        amount: numericAmount,
        convertedAmount: convertedAmount,
        rate: sourceCurrency.exchangeRate / targetCurrency.exchangeRate,
        fromSymbol: sourceCurrency.symbol,
        toSymbol: targetCurrency.symbol
      }
    });

  } catch (error) {
    console.error('Error converting currency:', error);
    return res.status(500).json({ error: 'Failed to convert currency' });
  }
}
