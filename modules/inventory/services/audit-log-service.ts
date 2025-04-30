import axios from 'axios';
import { v4 as uuidv4 } from 'uuid';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'https://api.farmanesia.id/v1';
const IS_DEVELOPMENT = process.env.NODE_ENV === 'development';

// Konfigurasi axios dengan interceptor token
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' }
});

api.interceptors.request.use(config => {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
}, error => Promise.reject(error));

// Tipe untuk aktivitas audit
export type AuditAction = 
  | 'create' 
  | 'update' 
  | 'delete' 
  | 'approve' 
  | 'reject' 
  | 'cancel' 
  | 'complete' 
  | 'receive' 
  | 'payment'
  | 'price_update'
  | 'stock_update';

// Tipe modul yang diaudit
export type AuditModule = 
  | 'inventory' 
  | 'purchasing' 
  | 'finance' 
  | 'pos' 
  | 'product' 
  | 'supplier'
  | 'stock'
  | 'user'
  | 'system';

// Interface untuk audit log
export interface AuditLog {
  id: string;
  timestamp: Date | string;
  userId: string;
  username: string;
  action: AuditAction;
  module: AuditModule;
  entity: string;
  entityId: string;
  details: string;
  metadata?: Record<string, any>;
  ipAddress?: string;
  branchId?: string;
}

/**
 * Service untuk mengelola audit log sistem
 */
export class AuditLogService {
  
  /**
   * Mencatat aktivitas ke audit log
   * @param action Tindakan yang dilakukan
   * @param module Modul yang terkait
   * @param entity Entitas yang dioperasikan
   * @param entityId ID entitas
   * @param details Detail tindakan
   * @param metadata Metadata tambahan
   * @returns ID log yang dibuat
   */
  async logActivity(
    action: AuditAction,
    module: AuditModule,
    entity: string,
    entityId: string,
    details: string,
    metadata?: Record<string, any>
  ): Promise<string | null> {
    try {
      // Generate ID untuk log
      const logId = uuidv4();
      
      // Dapatkan informasi user dari localStorage
      let userId = 'system';
      let username = 'System';
      
      if (typeof window !== 'undefined') {
        const userJson = localStorage.getItem('user');
        if (userJson) {
          const user = JSON.parse(userJson);
          userId = user.id || userId;
          username = user.name || username;
        }
      }
      
      // Buat audit log
      const auditLog: AuditLog = {
        id: logId,
        timestamp: new Date().toISOString(),
        userId,
        username,
        action,
        module,
        entity,
        entityId,
        details,
        metadata,
        ipAddress: '127.0.0.1', // Diisi oleh server
      };
      
      // Jika development, hanya log ke console
      if (IS_DEVELOPMENT) {
        console.log('[AUDIT LOG]', auditLog);
        return logId;
      }
      
      // Kirim ke server
      const response = await api.post('/audit/logs', auditLog);
      
      return response.data.id || logId;
    } catch (error) {
      console.error('Error mencatat audit log:', error);
      
      // Log di console saja jika error
      if (IS_DEVELOPMENT) {
        console.warn('[AUDIT LOG ERROR] Gagal mencatat aktivitas, tetapi proses dilanjutkan.');
      }
      
      return null;
    }
  }
  
  /**
   * Dapatkan riwayat audit log untuk suatu entitas
   * @param entityId ID entitas
   * @param entity Jenis entitas
   * @returns Daftar audit log
   */
  async getEntityAuditLogs(entityId: string, entity?: string): Promise<AuditLog[]> {
    try {
      // Build query parameters
      const params = new URLSearchParams();
      params.append('entityId', entityId);
      if (entity) params.append('entity', entity);
      
      // Jika development, return mock data
      if (IS_DEVELOPMENT) {
        console.log(`[DEV] Mendapatkan audit log untuk ${entity || 'entity'} dengan ID ${entityId}`);
        return [
          {
            id: uuidv4(),
            timestamp: new Date().toISOString(),
            userId: 'user-001',
            username: 'Admin',
            action: 'create',
            module: 'inventory',
            entity: entity || 'receipt',
            entityId,
            details: 'Membuat penerimaan barang baru',
            metadata: {},
            ipAddress: '127.0.0.1'
          }
        ];
      }
      
      // Panggil API
      const response = await api.get(`/audit/logs?${params.toString()}`);
      return response.data.data;
    } catch (error) {
      console.error(`Error mendapatkan audit log untuk ${entity} dengan ID ${entityId}:`, error);
      return [];
    }
  }
  
  /**
   * Log penerimaan barang
   * @param receiptId ID penerimaan
   * @param receiptNumber Nomor penerimaan
   * @param action Tindakan
   * @param details Detail
   * @param metadata Metadata tambahan
   * @returns ID log
   */
  async logReceiptActivity(
    receiptId: string,
    receiptNumber: string,
    action: AuditAction,
    details: string,
    metadata?: Record<string, any>
  ): Promise<string | null> {
    return this.logActivity(
      action,
      'inventory',
      'receipt',
      receiptId,
      `${details} - Nomor: ${receiptNumber}`,
      metadata
    );
  }
  
  /**
   * Log perubahan stok dari penerimaan barang
   * @param receiptId ID penerimaan
   * @param productId ID produk
   * @param quantity Jumlah
   * @param batch Batch
   * @returns ID log
   */
  async logStockChange(
    receiptId: string,
    productId: string,
    quantity: number,
    batch: string
  ): Promise<string | null> {
    return this.logActivity(
      'stock_update',
      'stock',
      'product',
      productId,
      `Penambahan stok ${quantity} unit dari penerimaan barang`,
      { receiptId, quantity, batch }
    );
  }
}

// Singleton instance
export const auditLogService = new AuditLogService();
