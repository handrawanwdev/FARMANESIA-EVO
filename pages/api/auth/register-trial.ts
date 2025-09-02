import { NextApiRequest, NextApiResponse } from 'next';
import bcrypt from 'bcryptjs';

interface RegistrationData {
  fullName: string;
  email: string;
  phone: string;
  businessName: string;
  password: string;
  confirmPassword: string;
  agreeToTerms: boolean;
}

// Mock storage for demo purposes
let pendingRegistrations: { [email: string]: RegistrationData & { otpEmail: string; otpPhone: string; verified: { email: boolean; phone: boolean } } } = {};

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({
      success: false,
      error: 'Method not allowed'
    });
  }

  try {
    const {
      fullName,
      email,
      phone,
      businessName,
      password,
      confirmPassword,
      agreeToTerms
    }: RegistrationData = req.body;

    // Validation
    if (!fullName || !email || !phone || !businessName || !password || !confirmPassword) {
      return res.status(400).json({
        success: false,
        error: 'All fields are required'
      });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        error: 'Passwords do not match'
      });
    }

    if (!agreeToTerms) {
      return res.status(400).json({
        success: false,
        error: 'You must agree to the terms and conditions'
      });
    }

    // Check if email already exists
    if (pendingRegistrations[email]) {
      return res.status(409).json({
        success: false,
        error: 'Email already registered'
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Generate OTP codes
    const otpEmail = Math.floor(100000 + Math.random() * 900000).toString();
    const otpPhone = Math.floor(100000 + Math.random() * 900000).toString();

    // Store pending registration
    pendingRegistrations[email] = {
      fullName,
      email,
      phone,
      businessName,
      password: hashedPassword,
      confirmPassword: hashedPassword,
      agreeToTerms,
      otpEmail,
      otpPhone,
      verified: { email: false, phone: false }
    };

    // In a real application, you would:
    // 1. Send OTP via email service
    // 2. Send OTP via SMS service
    console.log(`OTP for ${email}: Email=${otpEmail}, Phone=${otpPhone}`);

    return res.status(200).json({
      success: true,
      message: 'Registration initiated. Please verify your email and phone number.',
      data: {
        email,
        phone: phone.replace(/(\d{4})\d{4}(\d{4})/, '$1****$2'), // Mask phone number
        otpSent: true
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    return res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
}
