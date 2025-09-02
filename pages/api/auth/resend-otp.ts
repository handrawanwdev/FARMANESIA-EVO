import { NextApiRequest, NextApiResponse } from 'next';

// Mock storage (shared with verify-otp.ts)
let pendingRegistrations: { [email: string]: any } = {};

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({
      success: false,
      error: 'Method not allowed'
    });
  }

  try {
    const { email, type } = req.body;

    if (!email || !type) {
      return res.status(400).json({
        success: false,
        error: 'Email and type are required'
      });
    }

    if (!['email', 'phone', 'both'].includes(type)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid type. Must be email, phone, or both'
      });
    }

    const registration = pendingRegistrations[email];
    if (!registration) {
      return res.status(404).json({
        success: false,
        error: 'Registration not found. Please register first.'
      });
    }

    // Generate new OTP codes
    if (type === 'email' || type === 'both') {
      registration.otpEmail = Math.floor(100000 + Math.random() * 900000).toString();
    }
    
    if (type === 'phone' || type === 'both') {
      registration.otpPhone = Math.floor(100000 + Math.random() * 900000).toString();
    }

    pendingRegistrations[email] = registration;

    // In real app, send OTP via email/SMS services
    console.log(`New OTP for ${email}: Email=${registration.otpEmail}, Phone=${registration.otpPhone}`);

    return res.status(200).json({
      success: true,
      message: `OTP resent successfully to ${type === 'both' ? 'email and phone' : type}`,
      data: {
        email,
        phone: registration.phone.replace(/(\d{4})\d{4}(\d{4})/, '$1****$2'),
        otpSent: true,
        type
      }
    });
  } catch (error) {
    console.error('Resend OTP error:', error);
    return res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
}
