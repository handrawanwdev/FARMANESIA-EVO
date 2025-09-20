export interface Employee {
  id: string;
  full_name: string;
  role: string;
  placement?: string | null;
  email: string;
  phone_number?: string | null;
  username: string;
  password_hash: string;

  // relasi ke cabang
  branches?: BranchEmployee[];  

  created_at: Date;
  updated_at: Date;
}

export interface BranchEmployee {
  branch_id: string;
}
