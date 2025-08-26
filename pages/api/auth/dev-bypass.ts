import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth';
import { authOptions } from './../[...nextauth]';

/**
 * Development helper endpoint to bypass authentication for testing purposes.
 * This endpoint should never be used in production!
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // Security check - only allow in development mode
  if (process.env.NODE_ENV !== 'development') {
    return res.status(404).json({ error: 'Not found' });
  }

  // Mock user data for development
  const mockUser = {
    id: 'user-1',
    name: 'Admin',
    email: 'admin@farmanesia.com',
    role: 'ADMIN',
    workLocation: 'Kantor Pusat',
    permissions: ['*'],
    image: null,
    tenantId: 'default'
  };

  // Create session cookie (should match NextAuth format)
  res.setHeader('Set-Cookie', [
    `farmanesia_auth=${JSON.stringify({ role: mockUser.role })}; Path=/; HttpOnly; SameSite=Lax`,
    `next-auth.session-token=dev-bypass-token; Path=/; HttpOnly; SameSite=Lax; Max-Age=2592000`
  ]);

  // Return success response with mock user data
  return res.status(200).json({
    user: mockUser,
    expires: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    message: 'Dev bypass login successful'
  });
}
