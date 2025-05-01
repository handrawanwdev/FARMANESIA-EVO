import { useState } from "react";
import { useRouter } from "next/router";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { FaArrowLeft, FaEnvelope, FaLock, FaBuilding, FaUser } from "react-icons/fa";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { TbEyeFilled, TbEyeOff } from "@/components/common/Icons";
import { toast } from "react-hot-toast";
import { useAuth, redirectBasedOnRole } from "@/contexts/AuthContext";

export default function KaryawanLoginPage() {
  const router = useRouter();
  const { login, loading, error: authError } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    partnerCode: "",
    rememberMe: false
  });
  const [error, setError] = useState("");

  const handleInputChange = (e) => {
    const { name, value, checked, type } = e.target;
    setFormData({
      ...formData,
      [name]: type === "checkbox" ? checked : value
    });
    // Reset error when user types
    if (error) setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const success = await login(
        formData.email, 
        formData.password, 
        'karyawan',
        formData.partnerCode
      );
      
      if (success) {
        router.push('/dashboard/staff');
      }
    } catch (error) {
      console.error("Login error:", error);
      setError(error.message || "Login gagal, silakan coba lagi");
    }
  };

  return (
    <div className="container relative h-screen flex-col items-center justify-center grid lg:max-w-none lg:grid-cols-2 lg:px-0">
      <Link
        href="/auth/login"
        className="absolute left-4 top-4 md:left-8 md:top-8 flex items-center text-sm font-medium text-gray-600 hover:text-gray-900"
      >
        <FaArrowLeft className="mr-2 h-4 w-4" />
        Kembali
      </Link>

      {/* Banner sisi kiri */}
      <div className="relative hidden h-full flex-col bg-muted p-10 text-white lg:flex dark:border-r">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-600 to-blue-400" />
        <div className="relative z-20 flex items-center text-lg font-medium">
          <Image
            src="/images/farmanesia.png"
            alt="Farmanesia Logo"
            width={40}
            height={40}
            className="mr-2"
          />
          Farmanesia
        </div>
        <div className="relative z-20 mt-auto">
          <blockquote className="space-y-2">
            <p className="text-lg">
              "Akses sistem Farmanesia untuk karyawan apotek, apoteker, dan staff administrasi."
            </p>
            <footer className="text-sm">Portal Karyawan Farmanesia</footer>
          </blockquote>
        </div>
      </div>

      {/* Form login */}
      <div className="lg:p-8">
        <div className="mx-auto flex w-full flex-col justify-center space-y-6 sm:w-[350px]">
          <div className="flex justify-center">
            <motion.div 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="relative w-20 h-20 flex items-center justify-center"
            >
              <motion.div 
                className="absolute inset-0 rounded-full bg-gradient-to-r from-blue-500/30 to-blue-400/30 blur-sm"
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
                width={75}
                height={75}
                className="relative z-10"
              />
            </motion.div>
          </div>

          <div className="flex flex-col space-y-2 text-center">
            <h1 className="text-2xl font-semibold tracking-tight">
              Login Karyawan Apotek
            </h1>
            <p className="text-sm text-muted-foreground">
              Masukkan kredensial dan kode partner Anda
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            <Card>
              <CardHeader className="space-y-1">
                <div className="flex items-center justify-center bg-blue-100 text-blue-600 rounded-full w-12 h-12 mx-auto">
                  <FaUser className="h-6 w-6" />
                </div>
                <CardTitle className="text-xl text-center mt-2">
                  Karyawan Apotek
                </CardTitle>
                {(error || authError) && (
                  <p className="text-sm text-center text-red-500 mt-2">{error || authError}</p>
                )}
              </CardHeader>
              
              <CardContent className="grid gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="partnerCode">Kode Partner/Apotek</Label>
                  <div className="relative">
                    <FaBuilding className="absolute left-3 top-3 text-gray-400" />
                    <Input 
                      id="partnerCode"
                      name="partnerCode"
                      type="text"
                      placeholder="Masukkan kode apotek Anda"
                      className="pl-10"
                      value={formData.partnerCode}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                </div>
                
                <div className="grid gap-2">
                  <Label htmlFor="email">Email</Label>
                  <div className="relative">
                    <FaEnvelope className="absolute left-3 top-3 text-gray-400" />
                    <Input 
                      id="email"
                      name="email"
                      type="email"
                      placeholder="nama@email.com"
                      className="pl-10"
                      value={formData.email}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                </div>
                
                <div className="grid gap-2">
                  <Label htmlFor="password">Password</Label>
                  <div className="relative">
                    <FaLock className="absolute left-3 top-3 text-gray-400" />
                    <Input 
                      id="password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      className="pl-10 pr-12"
                      value={formData.password}
                      onChange={handleInputChange}
                      required
                    />
                    <Button 
                      type="button"
                      variant="ghost" 
                      className="absolute right-0 top-0 hover:bg-transparent" 
                      onClick={() => {
                        setShowPassword(!showPassword);
                      }}
                    >
                      {showPassword ? <TbEyeOff /> : <TbEyeFilled />}
                    </Button>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  <Checkbox 
                    id="rememberMe"
                    name="rememberMe"
                    checked={formData.rememberMe}
                    onCheckedChange={(checked) => 
                      setFormData({...formData, rememberMe: checked})
                    }
                  />
                  <label
                    htmlFor="rememberMe"
                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                  >
                    Ingat saya
                  </label>
                </div>
              </CardContent>
              
              <CardFooter className="flex flex-col">
                <Button 
                  type="submit"
                  className="w-full bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 transition-all duration-300"
                  disabled={loading}
                >
                  {loading ? (
                    <div className="flex items-center">
                      <svg className="animate-spin -ml-1 mr-3 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Memproses...
                    </div>
                  ) : (
                    "Login"
                  )}
                </Button>
                
                <div className="mt-4 text-center space-y-2">
                  <Link href="/auth/forgot-password" className="text-sm text-blue-600 hover:underline">
                    Lupa password?
                  </Link>
                  
                  <p className="text-xs text-gray-500">
                    Hubungi pemilik apotek jika Anda tidak memiliki akses
                  </p>
                </div>
              </CardFooter>
            </Card>
          </form>
          
          <p className="px-8 text-center text-sm text-muted-foreground">
            Dengan melakukan login, Anda menyetujui{" "}
            <Link
              href="/terms"
              className="underline underline-offset-4 hover:text-primary"
            >
              Syarat & Ketentuan
            </Link>{" "}
            dan{" "}
            <Link
              href="/privacy"
              className="underline underline-offset-4 hover:text-primary"
            >
              Kebijakan Privasi
            </Link>
            .
          </p>
        </div>
      </div>
    </div>
  );
}
