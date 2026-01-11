// TypeScript interfaces for King Mechanics Bill Maker

export interface Service {
  id: number;
  name: string;
  quantity: number;
  rate: number;
  amount: number;
}

export interface CustomerData {
  name: string;
  phone: string;
}

export interface VehicleData {
  number: string;
  model: string;
  serviceType: string;
}

export interface WorkshopData {
  name: string;
  subtitle: string;
  address: string;
  phone: string;
  email: string;
  signatory: string;
  logo: string; // base64 image string
}

export interface PaymentData {
  method: 'cash' | 'card' | 'upi' | 'cheque' | 'bank-transfer';
  amount: number;
  transactionId?: string;
  status: 'pending' | 'completed';
}

export interface CalculationData {
  subtotal: number;
  serviceCharge: number;
  discountAmount: number;
  gstEnabled: boolean;
  gstPercentage: number;
  gstAmount: number;
  grandTotal: number;
}

export interface BillData {
  billNumber: string;
  date: string;
  time: string;
  customer: CustomerData;
  vehicle: VehicleData;
  workshop: WorkshopData;
  services: Service[];
  calculations: CalculationData;
  payment: PaymentData;
}

export interface ValidationErrors {
  customer?: {
    name?: string;
    phone?: string;
  };
  vehicle?: {
    number?: string;
    model?: string;
    serviceType?: string;
  };
  services?: {
    [key: number]: {
      name?: string;
      quantity?: string;
      rate?: string;
    };
  };
}

// Form field types for controlled components
export interface FormField {
  value: string;
  error?: string;
  touched: boolean;
}

// Theme configuration
export interface ThemeConfig {
  primary: string;
  secondary: string;
  accent: string;
  text: string;
  background: string;
  error: string;
  success: string;
  isDark: boolean;
}

// Common service suggestions
export interface ServiceSuggestion {
  id: number;
  name: string;
  category: 'engine' | 'brake' | 'electrical' | 'body' | 'maintenance' | 'other';
  defaultRate: number;
}

// Bill export options
export interface ExportOptions {
  format: 'pdf' | 'print' | 'email';
  filename?: string;
  quality?: number;
  paperSize?: 'a4' | 'letter';
}

// Local storage keys
export const STORAGE_KEYS = {
  BILL_COUNTER: 'km_bill_counter',
  BILL_HISTORY: 'km_bill_history',
  WORKSHOP_DATA: 'km_workshop_data',
  THEME_PREFERENCE: 'km_theme',
  SERVICE_SUGGESTIONS: 'km_service_suggestions'
} as const;

// Default values
export const DEFAULT_WORKSHOP: WorkshopData = {
  name: 'King Mechanics',
  subtitle: '2-Wheeler Service Specialist',
  address: '123 Main Street, City, State - 123456',
  phone: '+91 98765 43210',
  email: 'info@kingmechanics.com',
  signatory: 'Workshop Manager',
  logo: ''
};

export const DEFAULT_CALCULATION: CalculationData = {
  subtotal: 0,
  serviceCharge: 0,
  discountAmount: 0,
  gstEnabled: true,
  gstPercentage: 18,
  gstAmount: 0,
  grandTotal: 0
};

export const DEFAULT_PAYMENT: PaymentData = {
  method: 'cash',
  amount: 0,
  status: 'pending'
};