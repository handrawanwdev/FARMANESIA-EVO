/**
 * Billing API service para el módulo de facturación
 * ini menggunakan data mock secara langsung tanpa mencoba mengakses API
 * untuk mengatasi masalah 401 Unauthorized
 */

import { BillingStats, Invoice, FreeTrialPharmacy } from '../types';
import { fallbackStats, fallbackInvoices, fallbackTrials } from '../data';

// Default export to satisfy Next.js page requirements
const BillingApiPage = () => {
  return null;
};

// Pola "Data Mock First" yang lebih sederhana - langsung gunakan mock data
// tanpa mencoba akses API sama sekali karena masalah autentikasi
export const billingApi = {
  // Mendapatkan statistik billing
  getStats: async (): Promise<BillingStats> => {
    console.info('Using mock data for billing stats');
    // Simulasi delay network untuk pengalaman yang lebih realistis
    await new Promise(resolve => setTimeout(resolve, 500));
    return fallbackStats;
  },

  // Mendapatkan daftar invoice
  getInvoices: async (): Promise<Invoice[]> => {
    console.info('Using mock data for invoices');
    // Simulasi delay network untuk pengalaman yang lebih realistis
    await new Promise(resolve => setTimeout(resolve, 700));
    return fallbackInvoices;
  },

  // Mendapatkan daftar free trial
  getFreeTrials: async (): Promise<FreeTrialPharmacy[]> => {
    console.info('Using mock data for free trials');
    // Simulasi delay network untuk pengalaman yang lebih realistis
    await new Promise(resolve => setTimeout(resolve, 600));
    return fallbackTrials;
  },

  // Membayar invoice
  payInvoice: async (id: string): Promise<boolean> => {
    console.info(`Mock paying invoice: ${id}`);
    // Simulasi delay network untuk pengalaman yang lebih realistis
    await new Promise(resolve => setTimeout(resolve, 800));
    return true;
  },

  // Mengkonversi free trial menjadi berbayar
  convertTrial: async (id: string): Promise<boolean> => {
    console.info(`Mock converting free trial: ${id}`);
    // Simulasi delay network untuk pengalaman yang lebih realistis
    await new Promise(resolve => setTimeout(resolve, 800));
    return true;
  },

  // Memperpanjang masa free trial
  extendTrial: async (id: string, days: number = 30): Promise<boolean> => {
    console.info(`Mock extending free trial: ${id} by ${days} days`);
    // Simulasi delay network untuk pengalaman yang lebih realistis
    await new Promise(resolve => setTimeout(resolve, 800));
    return true;
  }
};

export default BillingApiPage;
