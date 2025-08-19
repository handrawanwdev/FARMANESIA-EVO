/**
 * API Endpoints for Inventory Module
 * These constants should be used across the inventory module to ensure consistency
 * and make URL changes easier to manage in production environments
 */

// Base paths
export const API_BASE = '/api';
export const INVENTORY_BASE = `${API_BASE}/inventory`;

// Stocktake endpoints
export const STOCKTAKE = {
  BASE: `${INVENTORY_BASE}/stocktake`,
  HISTORY: `${INVENTORY_BASE}/stocktake?dataType=history`,
  HISTORY_DETAIL: (id: string) => `${INVENTORY_BASE}/stocktake?dataType=historyDetail&id=${id}`,
  LOCATIONS: `${INVENTORY_BASE}/stocktake?dataType=locations`,
  SHELVES: (locationId: string) => `${INVENTORY_BASE}/stocktake?dataType=shelves&location=${locationId}`,
  PRODUCTS: (shelfId: string) => `${INVENTORY_BASE}/stocktake?dataType=products&shelf=${shelfId}`,
};

// Product endpoints
export const PRODUCTS = {
  SEARCH: `${INVENTORY_BASE}/products/search`,
  DETAIL: (id: string) => `${INVENTORY_BASE}/products/${id}`,
  LIST: `${INVENTORY_BASE}/products`,
};

// Receipt endpoints
export const RECEIPTS = {
  BASE: `${INVENTORY_BASE}/receipts`,
  DETAIL: (id: string) => `${INVENTORY_BASE}/receipts/${id}`,
  HISTORY: `${INVENTORY_BASE}/receipts/history`,
};

// Expiry tracking endpoints
export const EXPIRY = {
  BASE: `${INVENTORY_BASE}/expiry`,
  SOON_EXPIRING: `${INVENTORY_BASE}/expiry/soon`,
  EXPIRED: `${INVENTORY_BASE}/expiry/expired`,
};
