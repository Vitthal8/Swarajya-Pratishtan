export interface Member {
  id: string;
  name: string;
  phone: string;
  role: 'President' | 'Treasurer' | 'Secretary' | 'Core Member' | 'General Member' | 'Patron';
  address: string;
  joinDate: string;
  totalContribution: number;
  status: 'Active' | 'Inactive';
}

export type TransactionType = 'Income' | 'Expense';

export type IncomeCategory = 
  | 'Vargani (Festival Contribution)' 
  | 'Donation (General)' 
  | 'Sponsorship' 
  | 'Stall Rent / Ground' 
  | 'Prasad Sale' 
  | 'Other Income';

export type ExpenseCategory = 
  | 'Mandap & Decoration' 
  | 'Sound System & Lighting' 
  | 'Pooja & Prasad' 
  | 'Visarjan / Procession' 
  | 'Printing & Publicity' 
  | 'Security & Volunteers' 
  | 'Miscellaneous Expense';

export type Category = IncomeCategory | ExpenseCategory | string;

export interface Transaction {
  id: string;
  date: string;
  type: TransactionType;
  category: Category;
  amount: number;
  paymentMode: 'Cash' | 'Online (UPI)' | 'Bank Transfer' | 'Cheque';
  memberId?: string;
  memberName?: string;
  description: string;
  receiptUrl?: string; // Base64 or image URL for proof
  referenceNo?: string;
}

export interface MandalSettings {
  mandalName: string;
  tagline: string;
  address: string;
  presidentName: string;
  treasurerName: string;
  secretaryName: string;
  financialYear: string;
  upiId: string;
  phone: string;
}

export type AppUserRole = 'admin' | 'president' | 'treasurer' | 'secretary' | 'member';

export interface AppUser {
  id: string; // usually phone number or generated ID
  name: string;
  phone: string;
  pin: string; // 4 or 6-digit secure PIN
  role: AppUserRole;
  createdAt: string;
}
