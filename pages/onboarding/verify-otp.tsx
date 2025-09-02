import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/router';
import { CheckCircle, ArrowLeft, RefreshCw, Smartphone, Mail, Phone } from 'lucide-react';
import ProgressTracker from '../../components/onboarding/ProgressTracker';

export default function VerifyOTP() {
  const router = useRouter();
  const [otpEmail, setOtpEmail] = useState(['', '', '', '', '', '']);
  const [otpPhone, setOtpPhone] = useState(['', '', '', '', '', '']);
  const [isLoading, setIsLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [countdown, setCountdown] = useState(60);
  const [registrationData, setRegistrationData] = useState<any>(null);
  const [errors, setErrors] = useState({ email: '', phone: '' });
  const [verificationStatus, setVerificationStatus] = useState({
    email: false,
    phone: false
  });

  const emailInputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const phoneInputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    // Get registration data from session storage
    const data = sessionStorage.getItem('registrationData');
    if (!data) {
      router.push('/');
      return;
    }
    setRegistrationData(JSON.parse(data));

    // Start countdown
    const timer = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [router]);

  const handleOtpChange = (
    index: number, 
    value: string, 
    type: 'email' | 'phone'
  ) => {
    if (!/^\d*$/.test(value)) return;

    const newOtp = type === 'email' ? [...otpEmail] : [...otpPhone];
    newOtp[index] = value;

    if (type === 'email') {
      setOtpEmail(newOtp);
    } else {
      setOtpPhone(newOtp);
    }

    // Auto focus next input
    if (value && index < 5) {
      const nextInput = type === 'email' 
        ? emailInputRefs.current[index + 1]
        : phoneInputRefs.current[index + 1];
      nextInput?.focus();
    }
  };

  const handleKeyDown = (
    e: React.KeyboardEvent,
    index: number,
    type: 'email' | 'phone'
  ) => {
    if (e.key === 'Backspace' && index > 0) {
      const currentOtp = type === 'email' ? otpEmail : otpPhone;
      if (!currentOtp[index]) {
        const prevInput = type === 'email'
          ? emailInputRefs.current[index - 1]
          : phoneInputRefs.current[index - 1];
        prevInput?.focus();
      }
    }
  };

  const verifyOTP = async (type: 'email' | 'phone') => {
    const otpValue = type === 'email' 
      ? otpEmail.join('') 
      : otpPhone.join('');

    if (otpValue.length !== 6) {
      setErrors(prev => ({
        ...prev,
        [type]: 'Kode OTP harus 6 digit'
      }));
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          type,
          otp: otpValue,
          email: registrationData?.email,
          phone: registrationData?.phone
        }),
      });

      const result = await response.json();

      if (response.ok) {
        setVerificationStatus(prev => ({
          ...prev,
          [type]: true
        }));
        setErrors(prev => ({
          ...prev,
          [type]: ''
        }));

        // If both verifications are complete, proceed to next step
        const newStatus = { ...verificationStatus, [type]: true };
        if (newStatus.email && newStatus.phone) {
          setTimeout(() => {
            router.push('/onboarding/dashboard-welcome');
          }, 1500);
        }
      } else {
        setErrors(prev => ({
          ...prev,
          [type]: result.message || 'Kode OTP tidak valid'
        }));
      }
    } catch (error) {
      setErrors(prev => ({
        ...prev,
        [type]: 'Terjadi kesalahan. Silakan coba lagi.'
      }));
    } finally {
      setIsLoading(false);
    }
  };

  const resendOTP = async () => {
    if (countdown > 0) return;

    setIsResending(true);
    try {
      await fetch('/api/auth/resend-otp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: registrationData?.email,
          phone: registrationData?.phone
        }),
      });

      setCountdown(60);
      setOtpEmail(['', '', '', '', '', '']);
      setOtpPhone(['', '', '', '', '', '']);
      setErrors({ email: '', phone: '' });
    } catch (error) {
      console.error('Failed to resend OTP:', error);
    } finally {
      setIsResending(false);
    }
  };

  if (!registrationData) {
    return <div>Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-red-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        {/* Progress Indicator */}
        <div className="mb-8 text-center">
          <div className="flex items-center justify-center mb-4">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-green-500 text-white rounded-full flex items-center justify-center text-sm font-medium">
                ✓
              </div>
              <div className="w-12 h-1 bg-orange-300"></div>
              <div className="w-8 h-8 bg-orange-500 text-white rounded-full flex items-center justify-center text-sm font-medium">
                2
              </div>
              <div className="w-12 h-1 bg-gray-200"></div>
              <div className="w-8 h-8 bg-gray-200 text-gray-400 rounded-full flex items-center justify-center text-sm font-medium">
                3
              </div>
            </div>
          </div>
          <p className="text-sm text-gray-600">Langkah 2 dari 3 - Verifikasi Akun</p>
        </div>

        {/* Back Button */}
        <button
          onClick={() => router.back()}
          className="flex items-center space-x-2 text-gray-600 hover:text-gray-800 mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="text-sm">Kembali</span>
        </button>

        {/* Main Card */}
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-r from-orange-500 to-red-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Mail className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              Verifikasi Akun
            </h1>
            <p className="text-gray-600">
              Kami telah mengirim kode OTP ke email dan nomor HP Anda
            </p>
          </div>

          {/* Email Verification */}
          <div className="mb-8">
            <div className="flex items-center space-x-2 mb-4">
              <Mail className="w-5 h-5 text-gray-400" />
              <span className="text-sm font-medium text-gray-700">
                Verifikasi Email: {registrationData.email}
              </span>
              {verificationStatus.email && (
                <CheckCircle className="w-5 h-5 text-green-500" />
              )}
            </div>
            
            <div className="flex space-x-3 mb-3">
              {otpEmail.map((digit, index) => (
                <input
                  key={index}
                  ref={el => { if (el) emailInputRefs.current[index] = el; }}
                  type="text"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleOtpChange(index, e.target.value, 'email')}
                  onKeyDown={(e) => handleKeyDown(e, index, 'email')}
                  className={`w-12 h-12 text-center text-lg font-semibold border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent ${
                    errors.email ? 'border-red-500' : 'border-gray-300'
                  } ${verificationStatus.email ? 'bg-green-50 border-green-300' : ''}`}
                  disabled={verificationStatus.email}
                />
              ))}
            </div>

            {errors.email && (
              <p className="text-sm text-red-600 mb-3">{errors.email}</p>
            )}

            {!verificationStatus.email && (
              <button
                onClick={() => verifyOTP('email')}
                disabled={isLoading || otpEmail.join('').length !== 6}
                className="w-full bg-orange-500 text-white py-2 px-4 rounded-lg font-medium hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? 'Memverifikasi...' : 'Verifikasi Email'}
              </button>
            )}

            {verificationStatus.email && (
              <div className="flex items-center space-x-2 text-green-600">
                <CheckCircle className="w-4 h-4" />
                <span className="text-sm font-medium">Email berhasil diverifikasi</span>
              </div>
            )}
          </div>

          {/* Phone Verification */}
          <div className="mb-8">
            <div className="flex items-center space-x-2 mb-4">
              <Phone className="w-5 h-5 text-gray-400" />
              <span className="text-sm font-medium text-gray-700">
                Verifikasi HP: {registrationData.phone}
              </span>
              {verificationStatus.phone && (
                <CheckCircle className="w-5 h-5 text-green-500" />
              )}
            </div>
            
            <div className="flex space-x-3 mb-3">
              {otpPhone.map((digit, index) => (
                <input
                  key={index}
                  ref={el => phoneInputRefs.current[index] = el}
                  type="text"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleOtpChange(index, e.target.value, 'phone')}
                  onKeyDown={(e) => handleKeyDown(e, index, 'phone')}
                  className={`w-12 h-12 text-center text-lg font-semibold border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent ${
                    errors.phone ? 'border-red-500' : 'border-gray-300'
                  } ${verificationStatus.phone ? 'bg-green-50 border-green-300' : ''}`}
                  disabled={verificationStatus.phone}
                />
              ))}
            </div>

            {errors.phone && (
              <p className="text-sm text-red-600 mb-3">{errors.phone}</p>
            )}

            {!verificationStatus.phone && (
              <button
                onClick={() => verifyOTP('phone')}
                disabled={isLoading || otpPhone.join('').length !== 6}
                className="w-full bg-orange-500 text-white py-2 px-4 rounded-lg font-medium hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? 'Memverifikasi...' : 'Verifikasi HP'}
              </button>
            )}

            {verificationStatus.phone && (
              <div className="flex items-center space-x-2 text-green-600">
                <CheckCircle className="w-4 h-4" />
                <span className="text-sm font-medium">HP berhasil diverifikasi</span>
              </div>
            )}
          </div>

          {/* Resend OTP */}
          <div className="text-center">
            <p className="text-sm text-gray-600 mb-2">
              Tidak menerima kode?
            </p>
            <button
              onClick={resendOTP}
              disabled={countdown > 0 || isResending}
              className="text-orange-600 hover:text-orange-700 font-medium text-sm disabled:text-gray-400 disabled:cursor-not-allowed flex items-center space-x-1 mx-auto"
            >
              <RefreshCw className={`w-4 h-4 ${isResending ? 'animate-spin' : ''}`} />
              <span>
                {countdown > 0 
                  ? `Kirim ulang dalam ${countdown}s`
                  : isResending 
                    ? 'Mengirim...'
                    : 'Kirim ulang kode'
                }
              </span>
            </button>
          </div>

          {/* Success Message */}
          {verificationStatus.email && verificationStatus.phone && (
            <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
              <div className="flex items-center space-x-2">
                <CheckCircle className="w-5 h-5 text-green-500" />
                <span className="text-green-800 font-medium">
                  Selamat! Akun Anda berhasil dibuat dan diverifikasi.
                </span>
              </div>
              <p className="text-green-700 text-sm mt-1">
                Anda akan diarahkan ke dashboard dalam beberapa detik...
              </p>
            </div>
          )}
        </div>

        {/* Help Text */}
        <div className="mt-6 text-center">
          <p className="text-xs text-gray-500">
            Pastikan untuk memeriksa folder spam/junk email Anda jika tidak menerima kode
          </p>
        </div>
      </div>
    </div>
  );
}
