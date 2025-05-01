import { useEffect } from "react";
import { useRouter } from "next/router";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function LoginSelector() {
  const router = useRouter();

  return (
    <div className="container relative h-screen flex-col items-center justify-center grid lg:max-w-none lg:grid-cols-2 lg:px-0">
      <Link
        href="/"
        className={cn(
          buttonVariants({ variant: "ghost" }),
          "absolute left-4 top-4 md:left-8 md:top-8"
        )}
      >
        Beranda
      </Link>
      
      <div className="relative hidden h-full flex-col bg-muted p-10 text-white lg:flex dark:border-r">
        <div className="absolute inset-0 bg-gradient-to-br from-red-600 to-orange-600" />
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
              Selamat datang di Farmanesia, platform manajemen apotek terdepan di Indonesia.
            </p>
            <footer className="text-sm">Pilih jenis akun untuk login</footer>
          </blockquote>
        </div>
      </div>
      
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
                width={75}
                height={75}
                className="relative z-10"
              />
            </motion.div>
          </div>
          
          <div className="flex flex-col space-y-2 text-center">
            <h1 className="text-2xl font-semibold tracking-tight">
              Pilih jenis login
            </h1>
            <p className="text-sm text-muted-foreground">
              Silakan pilih kategori akun Anda untuk melanjutkan
            </p>
          </div>
          
          <div className="grid gap-4">
            <Link
              href="/auth/login/partner"
              className="flex items-center justify-center px-4 py-6 bg-white border border-gray-200 rounded-lg shadow-sm hover:shadow-md transition-all duration-300"
            >
              <div className="flex flex-col items-center">
                <div className="p-3 bg-red-100 rounded-full mb-2">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                </div>
                <span className="font-medium">Partner Apotek</span>
                <span className="text-xs text-gray-500 mt-1">Untuk pemilik atau pengelola apotek</span>
              </div>
            </Link>
            
            <Link
              href="/auth/login/karyawan"
              className="flex items-center justify-center px-4 py-6 bg-white border border-gray-200 rounded-lg shadow-sm hover:shadow-md transition-all duration-300"
            >
              <div className="flex flex-col items-center">
                <div className="p-3 bg-blue-100 rounded-full mb-2">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </div>
                <span className="font-medium">Karyawan Apotek</span>
                <span className="text-xs text-gray-500 mt-1">Untuk staff dan apoteker</span>
              </div>
            </Link>
            
            <Link
              href="/auth/login/admin"
              className="flex items-center justify-center px-4 py-6 bg-white border border-gray-200 rounded-lg shadow-sm hover:shadow-md transition-all duration-300"
            >
              <div className="flex flex-col items-center">
                <div className="p-3 bg-purple-100 rounded-full mb-2">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                </div>
                <span className="font-medium">Admin Farmanesia</span>
                <span className="text-xs text-gray-500 mt-1">Khusus tim Farmanesia</span>
              </div>
            </Link>
          </div>
          
          <p className="px-8 text-center text-sm text-muted-foreground">
            Belum memiliki akun?{" "}
            <Link
              href="/partner-apply"
              className="underline underline-offset-4 hover:text-primary"
            >
              Daftar sebagai Partner
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
