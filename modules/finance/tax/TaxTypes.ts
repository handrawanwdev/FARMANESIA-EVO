// Types for Tax Module
export interface TaxRate {
  id: string;
  name: string;
  rate: number;
  description: string;
  effectiveDate: string;
  expiryDate?: string;
  isActive: boolean;
}

export interface TaxPeriod {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  dueDate: string;
  isClosed: boolean;
}

export interface TaxTransaction {
  id: string;
  date: string;
  referenceNumber: string;
  transactionType: 'sale' | 'purchase' | 'expense' | 'income' | 'other';
  taxableAmount: number;
  taxAmount: number;
  taxRate: number;
  taxType: 'ppn' | 'pph21' | 'pph23' | 'corporate' | 'other';
  description: string;
  isReported: boolean;
}

export interface TaxDocument {
  id: string;
  number: string;
  date: string;
  dueDate: string;
  taxPeriodId: string;
  taxType: 'ppn' | 'pph21' | 'pph23' | 'corporate' | 'other';
  status: 'draft' | 'submitted' | 'approved' | 'rejected';
  submittedDate?: string;
  approvedDate?: string;
  rejectedDate?: string;
  rejectionReason?: string;
  documentUrl?: string;
}

export interface TaxSummary {
  periodId: string;
  periodName: string;
  taxType: 'ppn' | 'pph21' | 'pph23' | 'corporate' | 'other';
  totalTaxableAmount: number;
  totalTaxAmount: number;
  status: 'pending' | 'submitted' | 'overdue';
  transactionCount: number;
  dueDate: string;
}

export interface TaxPPNSummary {
  periodId: string;
  periodName: string;
  outputVAT: number;
  inputVAT: number;
  netVAT: number;
  status: 'pending' | 'submitted' | 'overdue';
  transactionCount: number;
  nextDueDate: string;
}

export interface TaxPPh21Summary {
  periodId: string;
  periodName: string;
  employeeCount: number;
  monthlyTax: number;
  quarterlyTax: number;
  annualTax: number;
  status: 'pending' | 'submitted' | 'overdue';
  nextDueDate: string;
}

export interface Employee {
  id: number;
  name: string;
  position: string;
  status: string;
  grossSalary: number;
  annualTax: number;
}

export interface TaxPayment {
  id: string;
  taxPeriodId: string;
  taxType: 'ppn' | 'pph21' | 'pph23' | 'corporate' | 'other';
  amount: number;
  paymentDate: string;
  paymentMethod: string;
  referenceNumber: string;
  status: 'pending' | 'completed' | 'failed';
  attachmentUrl?: string;
}
