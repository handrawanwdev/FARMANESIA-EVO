import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/pages/api/auth/[...nextauth]';

/**
 * Debug endpoint to check authentication status and token information
 * Only enabled in development mode
 */
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  // Only available in development mode
  if (process.env.NODE_ENV === 'production') {
    return res.status(404).json({ message: 'Not found' });
  }
  
  const session = await getServerSession(req, res, authOptions);
  
  if (!session) {
    return res.status(401).json({
      authenticated: false,
      message: 'No session found',
      authHeader: req.headers.authorization || 'None',
      cookies: req.cookies
    });
  }
  
  // Return session information and auth header
  return res.status(200).json({
    authenticated: true,
    session: {
      user: session.user,
      expires: (session as any).expires,
      // Don't include the actual token in the response for security
      hasAccessToken: !!(session as any).accessToken,
    },
    authHeader: req.headers.authorization ? 'Present' : 'None',
    cookieNames: Object.keys(req.cookies).filter(name => name.includes('next-auth'))
  });
}
