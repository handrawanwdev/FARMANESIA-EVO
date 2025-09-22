import axios from 'axios';

export const baseAxiosInventory = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL_INVENTORY || '/api',
  timeout: 8000,
  headers: {
    'Content-Type': 'application/json',
  }
});

export const baseAxiosPurchasing = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL_PURCHASING || '/api',
  timeout: 8000,
  headers: {
    'Content-Type': 'application/json',
  }
});