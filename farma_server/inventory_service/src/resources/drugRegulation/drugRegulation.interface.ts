export interface DrugRegulation {
  id: string;
  product_id: string;
  drug_class: string;
  requirements?: string;
  storage_requirements?: string;
  requires_prescription?: boolean;
  is_active?: boolean;
  created_at?: Date;
  updated_at?: Date;
}
