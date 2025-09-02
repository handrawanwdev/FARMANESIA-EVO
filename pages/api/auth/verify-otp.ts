import { NextApiRequest, NextApiResponse } from 'next';

// Mock storage (in real app, this would be in database)
let pendingRegistrations: { [email: string]: any } = {};

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({
      success: false,
      error: 'Method not allowed'
    });
  }

  try {
    const { email, otpEmail, otpPhone, verificationType } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        error: 'Email is required'
      });
    }

    const registration = pendingRegistrations[email];
    if (!registration) {
      return res.status(404).json({
        success: false,
        error: 'Registration not found. Please register first.'
      });
    }

    if (verificationType === 'email') {
      if (!otpEmail) {
        return res.status(400).json({
          success: false,
          error: 'Email OTP is required'
        });
      }

      if (otpEmail !== registration.otpEmail) {
        return res.status(400).json({
          success: false,
          error: 'Invalid email OTP'
        });
      }

      // Mark email as verified
      registration.verified.email = true;
      pendingRegistrations[email] = registration;

      return res.status(200).json({
        success: true,
        message: 'Email verified successfully',
        data: {
          emailVerified: true,
          phoneVerified: registration.verified.phone,
          allVerified: registration.verified.email && registration.verified.phone
        }
      });
    }

    if (verificationType === 'phone') {
      if (!otpPhone) {
        return res.status(400).json({
          success: false,
          error: 'Phone OTP is required'
        });
      }

      if (otpPhone !== registration.otpPhone) {
        return res.status(400).json({
          success: false,
          error: 'Invalid phone OTP'
        });
      }

      // Mark phone as verified
      registration.verified.phone = true;
      pendingRegistrations[email] = registration;

      return res.status(200).json({
        success: true,
        message: 'Phone verified successfully',
        data: {
          emailVerified: registration.verified.email,
          phoneVerified: true,
          allVerified: registration.verified.email && registration.verified.phone
        }
      });
    }

    // Verify both at once
    if (otpEmail && otpPhone) {
      if (otpEmail !== registration.otpEmail) {
        return res.status(400).json({
          success: false,
          error: 'Invalid email OTP'
        });
      }

      if (otpPhone !== registration.otpPhone) {
        return res.status(400).json({
          success: false,
          error: 'Invalid phone OTP'
        });
      }

      // Mark both as verified
      registration.verified.email = true;
      registration.verified.phone = true;
      pendingRegistrations[email] = registration;

      // In real app, create user account in database here
      console.log('User account created for:', email);

      return res.status(200).json({
        success: true,
        message: 'Account verified and created successfully',
        data: {
          emailVerified: true,
          phoneVerified: true,
          allVerified: true,
          userId: `user_${Date.now()}`,
          redirectTo: '/onboarding/dashboard-welcome'
        }
      });
    }

    return res.status(400).json({
      success: false,
      error: 'Invalid verification request'
    });
  } catch (error) {
    console.error('OTP verification error:', error);
    return res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
}
