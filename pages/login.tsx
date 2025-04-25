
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

export const metadata: Metadata = {
  title: "Authentication",
  description: "Authentication forms built using the components.",
}

export default function AuthenticationPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [password, setPassword] = useState('')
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
              Enter your email and password to login
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="email-mobile">Email</Label>
              <Input id="email-mobile" type="email" placeholder="" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="password-mobile">Password</Label>
              <div className="relative">
                <Input id="password-mobile" type={showPassword ? "text" : "password"} className="pr-12" />
                <Button variant='ghost' className="absolute right-0 top-0 hover:bg-transparent" onClick={() => {
                  setShowPassword(!showPassword);
                }}>
                  {showPassword ? <TbEyeOff /> : <TbEyeFilled />}
                </Button>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox id="terms-mobile" />
              <label
                htmlFor="terms-mobile"
                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
              >
                Remember me
              </label>
            </div>
          </CardContent>
          <CardFooter className="flex flex-col">
            <Button className="w-full bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600">Login</Button>
          </CardFooter>
        </Card>
      </div>
      <div className="container relative hidden h-screen flex-col items-center justify-center md:grid lg:max-w-none lg:grid-cols-2 lg:px-0">
        <Link
          href="/examples/authentication"
          className={cn(
            buttonVariants({ variant: "ghost" }),
            "absolute right-4 top-4 md:right-8 md:top-8"
          )}
        >
          Login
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
                  Sign in
                </CardTitle>
                <CardDescription className="text-center">
                  Enter your email and password to login
                </CardDescription>
              </CardHeader>
              <CardContent className="grid gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="email" placeholder="" />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="password">Password</Label>
                  <div className="relative">
                    <Input id="password" type={showPassword ? "text" : "password"} className="pr-12" />
                    <Button variant='ghost' className="absolute right-0 top-0 hover:bg-transparent" onClick={() => {
                      setShowPassword(!showPassword);
                    }}>
                      {showPassword ? <TbEyeOff /> : <TbEyeFilled />}
                    </Button>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox id="terms" />
                  <label
                    htmlFor="terms"
                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                  >
                    Remember me
                  </label>
                </div>
              </CardContent>
              <CardFooter className="flex flex-col">
                <Button className="w-full bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 transition-all duration-300">Login</Button>
                <p className="mt-2 text-xs text-center text-gray-700">
                  {" "}
                  Do not have an account?{" "}
                  <span className=" text-blue-600 hover:underline">
                    Sign up
                  </span>
                </p>
              </CardFooter>
            </Card>


            <motion.p 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.5 }}
              className="px-8 text-center text-sm text-muted-foreground"
            >
              By clicking continue, you agree to our{" "}
              <Link
                href="/terms"
                className="text-red-600 hover:text-orange-500 underline underline-offset-4 transition-colors duration-300"
              >
                Terms of Service
              </Link>{" "}
              and{" "}
              <Link
                href="/privacy"
                className="text-red-600 hover:text-orange-500 underline underline-offset-4 transition-colors duration-300"
              >
                Privacy Policy
              </Link>
              .
            </motion.p>
          </div>
        </div>
      </div>
    </>
  )
}
