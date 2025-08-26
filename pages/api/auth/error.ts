import { NextApiRequest, NextApiResponse } from 'next';

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  // Get the error code from the query parameters
  const errorCode = req.query.error || 'default';
  
  // Redirect to the actual error page with the error code as a query parameter
  res.redirect(302, `/auth/error?error=${errorCode}`);
}
