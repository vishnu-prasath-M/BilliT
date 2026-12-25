export type PageKey =
  | 'dashboard'
  | 'create-bill'
  | 'quotations'
  | 'products'
  | 'customers'
  | 'billing-history'
  | 'settings';

export interface CompanySettings {
  companyName: string;
  companyLogo: string;
  address: string;
  phone: string;
  email: string;
  gstin: string;
  invoicePrefix: string;
  quotationPrefix: string;
  defaultGstEnabled: boolean;
  defaultGstRate: number;
  upiId: string;
}

export interface Product {
  id: string;
  name: string;
  sku: string;
  price: number;
  gstRate: number;
  stock: number;
  createdAt?: string;
}

export interface StockLog {
  id: string;
  productId: string;
  productName: string;
  changeQty: number;
  previousStock: number;
  newStock: number;
  reason: string;
  date: string;
  createdAt: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  address: string;
  gstin: string;
  createdAt?: string;
}

export interface LineItem {
  id: string;
  productId?: string | null;
  name: string;
  sku?: string;
  quantity: number;
  unitPrice: number;
  gstRate: number;
  lineTotal: number;
}

export type PaymentStatus = 'Paid' | 'Partial' | 'Unpaid';
export type DiscountType = 'amount' | 'percent';

export interface Invoice {
  id: string;
  invoiceNumber: string;
  date: string;
  customerId?: string | null;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  customerGstin: string;
  items: LineItem[];
  applyGst: boolean;
  discountType: DiscountType;
  discountValue: number;
  subtotal: number;
  discountAmount: number;
  gstAmount: number;
  grandTotal: number;
  amountPaid: number;
  balanceDue: number;
  paymentStatus: PaymentStatus;
  stockDeducted?: boolean;
  notes: string;
  createdAt?: string;
}

export interface Quotation {
  id: string;
  quotationNumber: string;
  date: string;
  validUntil?: string;
  customerId?: string | null;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  customerGstin: string;
  items: LineItem[];
  applyGst: boolean;
  discountType: DiscountType;
  discountValue: number;
  subtotal: number;
  discountAmount: number;
  gstAmount: number;
  grandTotal: number;
  status: 'Draft' | 'Sent' | 'Converted';
  convertedInvoiceId?: string | null;
  convertedInvoiceNumber?: string | null;
  notes: string;
  createdAt?: string;
}

export interface DashboardData {
  summary: {
    totalSales: number;
    totalInvoices: number;
    pendingPayments: number;
    totalCustomers: number;
  };
  recentInvoices: Invoice[];
  recentTransactions: Array<{
    id: string;
    invoiceNumber: string;
    customerName: string;
    date: string;
    amountPaid: number;
    grandTotal: number;
    paymentStatus: PaymentStatus;
  }>;
}
