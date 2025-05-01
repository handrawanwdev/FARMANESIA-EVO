import { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";

import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { TbEyeFilled, TbEyeOff } from "@/components/common/Icons";
import LoginBanner from "@/components/login/LoginBanner";
import { toast } from "react-hot-toast";
import { useRouter } from "next/router";
import { useEffect } from "react";

export const metadata: Metadata = {
  title: "Authentication",
  description: "Authentication forms built using the components.",
}

export default function AuthenticationPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: false
  });

  useEffect(() => {
    // Automatically redirect to the new login selector
    router.push('/auth/login');
  }, [router]);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // Redirect to new login page instead of processing the login here
      router.push('/auth/login');
    } catch (error) {
      console.error('Login error:', error);
      toast.error('Terjadi kesalahan, silakan coba lagi');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <div className="md:hidden bg-gradient-to-br from-red-600 to-orange-500 h-screen flex items-center justify-center p-6">
        <Card className="w-full">
          <CardHeader className="space-y-1">
            <div className="flex justify-center mb-3">
              <div className="relative w-12 h-12">
                <Image 
                  src="/images/farmanesia.png" 
                  alt="Farmanesia Logo" 
                  fill 
                  className="object-contain filter drop-shadow-lg"
                />
              </div>
            </div>
            <CardTitle className="text-2xl text-center">
              Sign in
            </CardTitle>
            <CardDescription className="text-center">
              Mengalihkan ke halaman login baru...
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
            <div className="flex items-center justify-center py-4">
              <svg className="animate-spin h-5 w-5 mr-3 text-red-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <span>Mohon tunggu sebentar...</span>
            </div>
          </CardContent>
          <CardFooter className="flex flex-col">
            <Button 
              className="w-full bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600"
              onClick={() => router.push('/auth/login')}
            >
              Lanjutkan ke Login
            </Button>
          </CardFooter>
        </Card>
      </div>
      <div className="container relative hidden h-screen flex-col items-center justify-center md:grid lg:max-w-none lg:grid-cols-2 lg:px-0">
        <Link
          href="/"
          className={cn(
            buttonVariants({ variant: "ghost" }),
            "absolute right-4 top-4 md:right-8 md:top-8"
          )}
        >
          Beranda
        </Link>
        <LoginBanner />
        <div className="lg:p-8">
          <div className="mx-auto flex w-full flex-col justify-center space-y-6 lg:max-w-lg">
            <Card>
              <CardHeader className="space-y-1">
                <motion.div 
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                  className="flex justify-center mb-4"
                >
                  <div className="relative w-16 h-16 flex items-center justify-center">
                    <motion.div 
                      className="absolute inset-0 rounded-full bg-gradient-to-r from-red-500/30 to-orange-400/30 blur-sm"
                      animate={{
                        scale: [1, 1.2, 1],
                        opacity: [0.5, 0.8, 0.5]
                      }}
                      transition={{
                        duration: 3,
                        repeat: Infinity,
                        ease: "easeInOut"
                      }}
                    />
                    <Image 
                      src="/images/farmanesia.png" 
                      alt="Farmanesia Logo" 
                      width={60}
                      height={60}
                      className="relative z-10"
                    />
                  </div>
                </motion.div>
                <CardTitle className="text-2xl text-center">
                  Farmanesia
                </CardTitle>
                <CardDescription className="text-center">
                  Mengalihkan ke halaman login baru...
                </CardDescription>
              </CardHeader>
              <CardContent className="grid gap-4">
                <div className="flex items-center justify-center py-4">
                  <svg className="animate-spin h-5 w-5 mr-3 text-red-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  <span>Mohon tunggu sebentar...</span>
                </div>
              </CardContent>
              <CardFooter className="flex flex-col">
                <Button 
                  className="w-full bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 transition-all duration-300"
                  onClick={() => router.push('/auth/login')}
                >
                  Lanjutkan ke Login
                </Button>
                <p className="mt-2 text-xs text-center text-gray-700">
                  {" "}
                  Belum memiliki akun?{" "}
                  <Link href="/partner-apply" className="text-blue-600 hover:underline">
                    Daftar sebagai partner
                  </Link>
                </p>
              </CardFooter>
            </Card>

            <motion.p 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.5 }}
              className="px-8 text-center text-sm text-muted-foreground"
            >
              Dengan melanjutkan, Anda menyetujui{" "}
              <Link
                href="/terms"
                className="text-red-600 hover:text-orange-500 underline underline-offset-4 transition-colors duration-300"
              >
                Syarat dan Ketentuan
              </Link>{" "}
              dan{" "}
              <Link
                href="/privacy"
                className="text-red-600 hover:text-orange-500 underline underline-offset-4 transition-colors duration-300"
              >
                Kebijakan Privasi
              </Link>
              .
            </motion.p>
          </div>
        </div>
      </div>
    </>
  )
}
