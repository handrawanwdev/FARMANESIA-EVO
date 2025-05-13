import { getSession } from 'next-auth/react';
import axios, { AxiosRequestConfig } from 'axios';

/**
 * API client factory yang selalu menyertakan session cookie & CSRF token
 * untuk menangani autentikasi di FARMANESIA-EVO
 */
export const createSessionApiClient = async () => {
  // Mendapatkan session aktif
  const session = await getSession();
  
  // Buat instance axios dengan konfigurasi untuk menangani autentikasi
  const client = axios.create({
    baseURL: '/api',
    withCredentials: true, // Penting untuk mengirim cookie session
    headers: {
      'Content-Type': 'application/json',
      // NextAuth.js menggunakan CSRF token untuk keamanan tambahan
      // Kita menggunakan X-CSRF-Token header jika tersedia
      ...(session && { 'X-CSRF-Token': (session as any).csrfToken || '' })
    }
  });
  
  return client;
};

/**
 * Fungsi wrapper untuk membuat request API dengan session
 * @param config Konfigurasi request axios
 * @returns Response dari API dengan autentikasi yang benar
 */
export const withSession = async <T>(config: AxiosRequestConfig): Promise<T> => {
  try {
    const client = await createSessionApiClient();
    const response = await client(config);
    return response.data;
  } catch (error) {
    console.error('API request error with session:', error);
    throw error;
  }
};

export default withSession;
