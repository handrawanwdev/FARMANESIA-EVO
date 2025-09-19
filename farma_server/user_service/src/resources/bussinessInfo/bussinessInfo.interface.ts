export interface BusinessInfo {
  id?: string;
  name: string;
  npwp?: string | null;
  address: string;
  phone: string;
  email: string;
  website?: string | null;
  currency?: string | null;
  language?: string | null;
  timezone?: string | null;
  theme?: string | null;
  created_at?: Date;
  updated_at?: Date;
}
