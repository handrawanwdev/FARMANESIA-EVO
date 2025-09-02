import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import type { NextAuthOptions } from "next-auth";

// Daftar contoh pengguna untuk mock authentication
const users = [
  {
    id: "1",
    name: "Admin",
    email: "admin@farmanesia.com",
    password: "admin123",
    role: "ADMIN",
    workLocation: "Kantor Pusat"
  },
  {
    id: "2",
    name: "Dr. Budi Prakoso",
    email: "dokter@farmanesia.com",
    password: "dokter123",
    role: "DOCTOR",
    workLocation: "Klinik Utama"
  },
  {
    id: "3",
    name: "Apoteker Rina",
    email: "apoteker@farmanesia.com",
    password: "apoteker123",
    role: "PHARMACIST",
    workLocation: "Apotek Pusat"
  },
  {
    id: "4",
    name: "Kasir Dina",
    email: "kasir@farmanesia.com",
    password: "kasir123",
    role: "CASHIER",
    workLocation: "Apotek Cabang 1"
  },
  {
    id: "5",
    name: "Manager Rudi",
    email: "manager@farmanesia.com",
    password: "manager123",
    role: "MANAGER",
    workLocation: "Kantor Pusat"
  },
  {
    id: "6",
    name: "Perawat Ani",
    email: "perawat@farmanesia.com",
    password: "perawat123",
    role: "NURSE",
    workLocation: "Klinik Cabang 2"
  },
  {
    id: "7",
    name: "Super Admin",
    email: "superadmin@farmanesia.com",
    password: "superadmin123",
    role: "SUPER_ADMIN",
    workLocation: "Kantor Pusat"
  },
  {
    id: "8",
    name: "Pemilik Apotek Sehat",
    email: "owner@apotek-sehat.com",
    password: "owner123",
    role: "OWNER",
    workLocation: "Apotek Sehat"
  },
  {
    id: "9",
    name: "Partner Kimia Farma",
    email: "partner@kimiafarma.com",
    password: "partner123",
    role: "PARTNER",
    workLocation: "Kimia Farma Cabang"
  },
  {
    id: "10",
    name: "Admin",
    email: "admin@farmanesia.co.id",
    password: "password123",
    role: "ADMIN",
    workLocation: "HQ Office"
  }
];

export const authOptions: NextAuthOptions = {
  // Providers untuk autentikasi
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      
      // Fungsi authorize akan dipanggil ketika user mencoba login
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }
        
        // Cari user berdasarkan email
        const user = users.find(user => user.email === credentials.email);
        
        // Verifikasi password
        if (user && user.password === credentials.password) {
          // Jangan kembalikan password ke client
          const { password, ...userWithoutPassword } = user;
          return userWithoutPassword;
        }
        
        // Jika tidak ditemukan atau password salah, kembalikan null
        return null;
      }
    })
  ],
  
  // Konfigurasi session
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 hari
  },
  
  // Konfigurasi JWT
  jwt: {
    secret: process.env.JWT_SECRET || "FARMANESIA-EVO-SECRET-KEY", 
  },
  
  // Callbacks untuk custom logic
  callbacks: {
    // Menambahkan data tambahan ke JWT token
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.workLocation = user.workLocation;
      }
      return token;
    },
    
    // Menambahkan data ke session yang bisa diakses di client
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as string;
        session.user.workLocation = token.workLocation as string;
      }
      return session;
    },

    // Redirect sesuai role setelah login
    async redirect({ url, baseUrl }) {
      // Handle logout redirect
      if (url.includes('/auth/logout') || url.includes('signout')) {
        return `${baseUrl}/?logout=success`;
      }
      
      // Jika URL sudah lengkap, gunakan as is
      if (url.startsWith("http")) {
        return url;
      }
      // Jika URL relatif, gabungkan dengan baseUrl
      if (url.startsWith("/")) {
        return `${baseUrl}${url}`;
      }
      // Default redirect ke dashboard
      return baseUrl;
    }
  },
  
  // Halaman kustom
  pages: {
    signIn: '/auth/login',  // Gunakan halaman login utama
    error: '/auth/error',
    signOut: '/auth/logout'
  },
  
  // Debug hanya di development
  debug: process.env.NODE_ENV === "development",
};

export default NextAuth(authOptions);
