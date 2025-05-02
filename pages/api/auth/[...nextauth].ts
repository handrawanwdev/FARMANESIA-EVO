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
    workLocation: "Klinik Utama"
  }
];

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      // Nama yang akan ditampilkan pada tombol login
      name: "Credentials",
      
      // Konfigurasi credential fields yang dibutuhkan
      credentials: {
        email: { label: "Email", type: "email", placeholder: "email@farmanesia.com" },
        password: { label: "Password", type: "password" }
      },
      
      // Fungsi authorize akan dipanggil ketika user mencoba login
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        // Implementasi login sederhana untuk demo/development
        // Di lingkungan produksi harus menggunakan database dan hash password
        const user = users.find(user => 
          user.email === credentials.email && 
          user.password === credentials.password
        );

        if (!user) {
          return null;
        }

        // Return objek user (kecuali password) jika login berhasil
        return {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          workLocation: user.workLocation
        };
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
      // Jika URL sudah lengkap atau URL relatif, gunakan as is
      if (url.startsWith("/")) {
        return baseUrl + url;
      }
      if (url.startsWith("http")) {
        return url;
      }
      // Secara default kembali ke baseUrl
      return baseUrl;
    }
  },
  
  // Halaman kustom
  pages: {
    signIn: '/auth/login-simple',  // Gunakan halaman login sederhana
    error: '/auth/error',
    signOut: '/auth/logout'
  },
  
  // Debug hanya di development
  debug: process.env.NODE_ENV === "development",
};

export default NextAuth(authOptions);
