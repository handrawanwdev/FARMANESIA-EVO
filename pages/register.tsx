import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import Image from 'next/image';
import { useRouter } from 'next/router';
import { FaArrowRight, FaArrowLeft, FaCheck, FaUser, FaBuilding, FaCheckCircle, FaEnvelope, FaPhone, FaMapMarkerAlt, FaIdCard, FaFacebook, FaTwitter, FaInstagram, FaPrescriptionBottleAlt, FaFlask, FaCapsules, FaClinicMedical, FaMicroscope } from 'react-icons/fa';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/components/ui/use-toast';
import styles from '../styles/register.module.css';

// Step form interface
interface FormData {
  // Step 1: Basic Information
  fullName: string;
  email: string;
  whatsapp: string;
  
  // Step 2: Business Information
  businessType: string;
  businessAddress: string;
  agreeToTerms: boolean;
}

// Helper components
const InputField = ({ 
  id, 
  name, 
  value, 
  onChange, 
  label, 
  icon, 
  type = 'text',
  placeholder,
  error,
  touched
}: {
  id: string;
  name: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  label: string;
  icon: React.ReactNode;
  type?: string;
  placeholder: string;
  error?: string;
  touched?: boolean;
}) => (
  <div className={styles.inputGroup}>
    <label htmlFor={id} className={styles.label}>
      <span className="text-red-500">{icon}</span> {label}
    </label>
    <div className="relative">
      <input
        id={id}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        className={`${styles.input} ${touched && error ? 'border-red-500' : ''}`}
        placeholder={placeholder}
        required
      />
      {touched && error && <div className={styles.errorText}>{error}</div>}
    </div>
  </div>
);

const StepIndicator = ({ currentStep, totalSteps }: { currentStep: number; totalSteps: number }) => {
  return (
    <div className={styles.stepsIndicator}>
      {Array.from({ length: totalSteps }).map((_, index) => (
        <React.Fragment key={index}>
          <div className={currentStep > index ? styles.stepDotActive : styles.stepDot}></div>
          {index < totalSteps - 1 && (
            <div className={currentStep > index ? styles.stepLineActive : styles.stepLine}></div>
          )}
        </React.Fragment>
      ))}
    </div>
  );
};

const businessTypes = [
  'Apotek', 'Klinik', 'Rumah Sakit', 'Toko Obat'
];

const RegisterPage = () => {
  const router = useRouter();
  const { toast } = useToast();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<FormData>({
    fullName: '',
    email: '',
    whatsapp: '',
    businessType: '',
    businessAddress: '',
    agreeToTerms: false
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [registrationComplete, setRegistrationComplete] = useState(false);
  const [errors, setErrors] = useState<{[key: string]: string}>({});
  const [touchedFields, setTouchedFields] = useState<{[key: string]: boolean}>({});
  
  const totalSteps = 2;
  
  // Mark field as touched when user interacts with it
  const markAsTouched = (fieldName: string) => {
    setTouchedFields(prev => ({
      ...prev,
      [fieldName]: true
    }));
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    markAsTouched(name);
    
    // Clear errors for this field when user changes it
    if (errors[name]) {
      setErrors(prev => {
        const newErrors = {...prev};
        delete newErrors[name];
        return newErrors;
      });
    }
  };
  
  const handleSelectChange = (name: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    markAsTouched(name);
    
    // Clear errors for this field when user changes it
    if (errors[name]) {
      setErrors(prev => {
        const newErrors = {...prev};
        delete newErrors[name];
        return newErrors;
      });
    }
  };
  
  // Improved validation with specific error messages
  const validateCurrentStep = () => {
    const newErrors: {[key: string]: string} = {};
    
    if (step === 1) {
      if (!formData.fullName) newErrors.fullName = 'Nama lengkap wajib diisi';
      if (!formData.email) {
        newErrors.email = 'Email wajib diisi';
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
        newErrors.email = 'Format email tidak valid';
      }
      if (!formData.whatsapp) {
        newErrors.whatsapp = 'Nomor WhatsApp wajib diisi';
      } else if (!/^[0-9]{10,13}$/.test(formData.whatsapp.replace(/\D/g, ''))) {
        newErrors.whatsapp = 'Nomor WhatsApp tidak valid';
      }
    } else if (step === 2) {
      if (!formData.businessType) newErrors.businessType = 'Jenis bisnis wajib dipilih';
      if (!formData.businessAddress) newErrors.businessAddress = 'Alamat bisnis wajib diisi';
      if (!formData.agreeToTerms) {
        newErrors.agreeToTerms = 'Anda harus menyetujui syarat dan ketentuan';
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  
  // Show errors on fields when moving to next step or submitting
  const markAllFieldsAsTouched = () => {
    const fieldsToMark: {[key: string]: boolean} = {};
    
    if (step === 1) {
      fieldsToMark.fullName = true;
      fieldsToMark.email = true;
      fieldsToMark.whatsapp = true;
    } else if (step === 2) {
      fieldsToMark.businessType = true;
      fieldsToMark.businessAddress = true;
      fieldsToMark.agreeToTerms = true;
    }
    
    setTouchedFields(prev => ({ ...prev, ...fieldsToMark }));
  };
  
  const nextStep = () => {
    markAllFieldsAsTouched();
    
    if (validateCurrentStep()) {
      if (step < totalSteps) {
        setStep(prev => prev + 1);
        // Reset touched fields for next step
        setTouchedFields({});
      } else {
        handleSubmit();
      }
    } else {
      // Show a more descriptive toast with the first error
      const firstError = Object.values(errors)[0];
      toast({
        title: "Form tidak lengkap",
        description: firstError || "Mohon lengkapi semua field yang diperlukan",
        variant: "destructive",
      });
    }
  };
  
  const prevStep = () => {
    if (step > 1) {
      setStep(prev => prev - 1);
    }
  };
  
  // Improved submit handler with error handling
  const handleSubmit = async () => {
    markAllFieldsAsTouched();
    
    if (validateCurrentStep()) {
      setIsSubmitting(true);
      
      try {
        // Simulasi pengiriman data ke server dengan kemungkinan error
        await new Promise((resolve, reject) => {
          setTimeout(() => {
            // Random success (90% probability)
            if (Math.random() < 0.9) {
              resolve(true);
            } else {
              reject(new Error('Koneksi server terputus'));
            }
          }, 1500);
        });
        
        console.log('Form data submitted:', formData);
        setRegistrationComplete(true);
        
        toast({
          title: "Pendaftaran Berhasil!",
          description: "Anda telah berhasil mendaftar di FARMANESIA.",
          variant: "default",
        });
        
        // Redirect ke welcome page setelah beberapa detik
        setTimeout(() => {
          router.push('/welcome');
        }, 3000);
      } catch (error) {
        // Handle API error
        toast({
          title: "Pendaftaran Gagal",
          description: error instanceof Error ? error.message : "Terjadi kesalahan saat mendaftar. Silakan coba lagi.",
          variant: "destructive",
        });
      } finally {
        setIsSubmitting(false);
      }
    }
  };
  
  // Save partially completed form to localStorage
  useEffect(() => {
    // Load saved form data from localStorage on mount
    const savedFormData = localStorage.getItem('farmanesia_registration');
    if (savedFormData) {
      try {
        const parsedData = JSON.parse(savedFormData);
        setFormData(prev => ({ ...prev, ...parsedData }));
      } catch (e) {
        console.error('Error parsing saved form data', e);
      }
    }
  }, []);

  // Save form data to localStorage when it changes
  useEffect(() => {
    localStorage.setItem('farmanesia_registration', JSON.stringify(formData));
  }, [formData]);
  
  // Animated circles for decoration (similar to Logdy template)
  const AnimatedCircles = () => {
    return (
      <>
        {[...Array(5)].map((_, index) => {
          const size = Math.floor(Math.random() * 100) + 50;
          const top = Math.floor(Math.random() * 100);
          const left = Math.floor(Math.random() * 100);
          const animationDelay = Math.random() * 5;
          
          return (
            <div 
              key={index}
              className={styles.circleAnimation}
              style={{
                width: `${size}px`,
                height: `${size}px`,
                top: `${top}%`,
                left: `${left}%`,
                animationDelay: `${animationDelay}s`,
                animation: `fadeIn 3s ease-in-out ${animationDelay}s infinite alternate`
              }}
            />
          );
        })}
      </>
    );
  };
  
  // Step content components
  const StepOne = () => (
    <div className={styles.fadeIn}>
      <InputField 
        id="fullName"
        name="fullName"
        value={formData.fullName}
        onChange={handleChange}
        label="Nama Lengkap"
        icon={<FaUser />}
        placeholder="Masukkan nama lengkap"
        error={errors.fullName}
        touched={touchedFields.fullName}
      />
      
      <InputField 
        id="email"
        name="email"
        value={formData.email}
        onChange={handleChange}
        label="Email"
        icon={<FaEnvelope />}
        type="email"
        placeholder="email@example.com"
        error={errors.email}
        touched={touchedFields.email}
      />
      
      <InputField 
        id="whatsapp"
        name="whatsapp"
        value={formData.whatsapp}
        onChange={handleChange}
        label="Nomor WhatsApp"
        icon={<FaPhone />}
        placeholder="08xxxxxxxxxx"
        error={errors.whatsapp}
        touched={touchedFields.whatsapp}
      />
    </div>
  );
  
  const StepTwo = () => (
    <div className={styles.fadeIn}>
      <div className={styles.inputGroup}>
        <label htmlFor="businessType" className={styles.label}>
          <FaBuilding /> Jenis Bisnis
        </label>
        <Select 
          value={formData.businessType} 
          onValueChange={(value) => handleSelectChange('businessType', value)}
        >
          <SelectTrigger id="businessType" className={styles.input}>
            <SelectValue placeholder="Pilih jenis bisnis" />
          </SelectTrigger>
          <SelectContent>
            {businessTypes.map((type) => (
              <SelectItem key={type} value={type}>{type}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        {touchedFields.businessType && errors.businessType && (
          <p className={styles.errorText}>{errors.businessType}</p>
        )}
      </div>
      
      <InputField 
        id="businessAddress"
        name="businessAddress"
        value={formData.businessAddress}
        onChange={handleChange}
        label="Alamat Lengkap"
        icon={<FaMapMarkerAlt />}
        placeholder="Alamat lengkap lokasi bisnis"
        error={errors.businessAddress}
        touched={touchedFields.businessAddress}
      />
      
      <div className={styles.inputGroup}>
        <div className="flex items-start space-x-2">
          <input
            id="agreeToTerms"
            name="agreeToTerms"
            type="checkbox"
            checked={formData.agreeToTerms}
            onChange={handleChange}
            className={`mt-1 h-4 w-4 text-red-600 focus:ring-red-500 border-gray-300 rounded ${touchedFields.agreeToTerms && errors.agreeToTerms ? 'border-red-500 ring-2 ring-red-200' : ''}`}
          />
          <label htmlFor="agreeToTerms" className="text-sm text-gray-600">
            Saya menyetujui <a href="#" className="text-red-600 hover:underline">syarat dan ketentuan</a> serta <a href="#" className="text-red-600 hover:underline">kebijakan privasi</a> yang berlaku
          </label>
        </div>
        {touchedFields.agreeToTerms && errors.agreeToTerms && (
          <div className={styles.errorText}>{errors.agreeToTerms}</div>
        )}
      </div>
    </div>
  );

  const SuccessMessage = () => (
    <div className={styles.fadeIn + " text-center py-10"}>
      <div className="mx-auto w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-6">
        <FaCheckCircle className="text-green-500 w-10 h-10" />
      </div>
      
      <h2 className="text-2xl font-bold text-center mb-2 text-gray-800">Pendaftaran Berhasil!</h2>
      <p className="text-gray-600 mb-6">
        Terima kasih telah mendaftar di FARMANESIA. Anda akan segera diarahkan ke halaman welcome untuk melengkapi data Anda.
      </p>
      
      <div className="flex justify-center">
        <div className="w-8 h-8 border-4 border-red-200 border-t-red-500 rounded-full animate-spin"></div>
      </div>
    </div>
  );

  useEffect(() => {
    // Automatically redirect to the new login selector
    router.push('/auth/register');
  }, [router]);
  
  return (
    <div className={styles.registerPage}>
      <Head>
        <title>Daftar - FARMANESIA</title>
        <meta name="description" content="Daftar untuk menggunakan layanan FARMANESIA" />
      </Head>
      
      {/* Left column - Form */}
      <div className={styles.leftColumn}>
        <div className={styles.logoWrapper}>
          <Image
            src="/images/farmanesia.png"
            alt="FARMANESIA Logo"
            width={120}
            height={40}
            priority
            className="object-contain"
          />
        </div>
        
        <div className={styles.formWrapper}>
          {!registrationComplete ? (
            <>
              <h1 className={styles.formTitle}>
                {step === 1 ? 'Selamat Datang di FARMANESIA' : 'Informasi Bisnis Anda'}
              </h1>
              <p className={styles.formDescription}>
                {step === 1 
                  ? 'Silakan isi data dasar Anda untuk memulai pendaftaran' 
                  : 'Informasi tentang bisnis farmasi Anda'}
              </p>
              
              <StepIndicator currentStep={step} totalSteps={totalSteps} />
              
              {step === 1 && <StepOne />}
              {step === 2 && <StepTwo />}
              
              {/* Navigation buttons */}
              <div className="flex justify-between mt-8">
                {step > 1 && (
                  <button 
                    onClick={prevStep}
                    className="flex items-center text-gray-600 hover:text-red-600 transition-all"
                  >
                    <FaArrowLeft className="mr-2" /> Kembali
                  </button>
                )}
                
                <button
                  onClick={nextStep}
                  disabled={isSubmitting}
                  className={styles.buttonPrimary}
                >
                  {step === totalSteps ? (
                    isSubmitting ? (
                      <>
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                        Mendaftar...
                      </>
                    ) : (
                      'Selesai Pendaftaran'
                    )
                  ) : (
                    <>
                      Lanjutkan <FaArrowRight className="ml-2" />
                    </>
                  )}
                </button>
              </div>
              
              {/* Social links */}
              <div className="mt-8 pt-4 border-t border-gray-100">
                <p className="text-sm text-gray-500 text-center mb-3">Atau hubungi kami melalui:</p>
                <div className={styles.socialLinks}>
                  <a href="#" className={styles.socialButton}><FaFacebook /></a>
                  <a href="#" className={styles.socialButton}><FaTwitter /></a>
                  <a href="#" className={styles.socialButton}><FaInstagram /></a>
                </div>
              </div>
            </>
          ) : (
            <SuccessMessage />
          )}
        </div>
      </div>
      
      {/* Right column - Visual */}
      <div className={styles.rightColumn}>
        <div className={styles.shapeTop}></div>
        <div className={styles.shapeBottom}></div>
        <AnimatedCircles />
        
        <div className={`${styles.slideInRight} relative z-10`}>
          <h2 className="text-3xl font-bold mb-4 text-white">FARMANESIA EVO</h2>
          <p className="text-white/90 mb-6 max-w-md text-center">
            Solusi terpadu untuk kebutuhan bisnis farmasi Anda. Kelola inventaris, penjualan, dan proses bisnis dengan lebih efisien.
          </p>
          <div className={styles.pharmaIconContainer}>
            <div className={`${styles.pharmaIcon} ${styles.bounce}`}>
              <FaPrescriptionBottleAlt size={80} />
            </div>
            <div className={`${styles.pharmaIconSecondary} ${styles.bounceDelay1}`}>
              <FaCapsules size={60} />
            </div>
            <div className={`${styles.pharmaIconTertiary} ${styles.bounceDelay2}`}>
              <FaFlask size={50} />
            </div>
            <div className={`${styles.pharmaIconQuaternary} ${styles.bounceDelay3}`}>
              <FaMicroscope size={40} />
            </div>
            <div className={styles.pharmaOrnament}>
              <svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" className={styles.blob}>
                <path fill="rgba(255, 255, 255, 0.2)" d="M47.9,-57.1C59.5,-46.2,65.2,-28.5,68.3,-10.1C71.4,8.3,71.9,27.4,63.5,42.4C55.1,57.4,37.7,68.3,19.8,70.7C1.9,73,-16.5,66.9,-35.2,58.1C-53.9,49.3,-72.9,37.9,-78.1,22C-83.3,6,-74.7,-14.4,-63.1,-30.8C-51.4,-47.1,-36.7,-59.4,-21.1,-64.8C-5.5,-70.2,10.9,-68.7,25.5,-65.3C40.1,-61.9,52.9,-56.5,59.2,-47.9Z" transform="translate(100 100)" />
              </svg>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
