import { CompanySettings, Customer, DashboardData, Invoice, Product, Quotation, StockLog } from '../types';

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(err.error || `HTTP ${res.status}`);
  }
  return res.json();
}

export const api = {
  getDashboard: () => request<DashboardData>('/api/dashboard'),

  getSettings: () => request<CompanySettings>('/api/settings'),
  updateSettings: (data: Partial<CompanySettings>) =>
    request<CompanySettings>('/api/settings', { method: 'PUT', body: JSON.stringify(data) }),

  getProducts: () => request<Product[]>('/api/products'),
  createProduct: (data: Omit<Product, 'id' | 'createdAt'>) =>
    request<Product>('/api/products', { method: 'POST', body: JSON.stringify(data) }),
  updateProduct: (id: string, data: Partial<Product>) =>
    request<Product>(`/api/products/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteProduct: (id: string) =>
    request<{ deleted: boolean }>(`/api/products/${id}`, { method: 'DELETE' }),

  getStockLogs: (date?: string) =>
    request<StockLog[]>(date ? `/api/stocks/logs?date=${encodeURIComponent(date)}` : '/api/stocks/logs'),
  addDailyStock: (data: { productId: string; quantity: number; date?: string; reason?: string }) =>
    request<{ product: Product; log: StockLog }>('/api/stocks/add', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  getCustomers: () => request<Customer[]>('/api/customers'),
  createCustomer: (data: Omit<Customer, 'id' | 'createdAt'>) =>
    request<Customer>('/api/customers', { method: 'POST', body: JSON.stringify(data) }),
  updateCustomer: (id: string, data: Partial<Customer>) =>
    request<Customer>(`/api/customers/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteCustomer: (id: string) =>
    request<{ deleted: boolean }>(`/api/customers/${id}`, { method: 'DELETE' }),
  getCustomerHistory: (id: string) =>
    request<{ customer: Customer; invoices: Invoice[] }>(`/api/customers/${id}/history`),

  getNextInvoiceNumber: () => request<{ invoiceNumber: string }>('/api/invoices/next-number'),
  getInvoices: () => request<Invoice[]>('/api/invoices'),
  createInvoice: (data: Omit<Invoice, 'id' | 'createdAt' | 'balanceDue' | 'paymentStatus'>) =>
    request<Invoice>('/api/invoices', { method: 'POST', body: JSON.stringify(data) }),
  updateInvoice: (id: string, data: Partial<Invoice>) =>
    request<Invoice>(`/api/invoices/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteInvoice: (id: string) =>
    request<{ deleted: boolean }>(`/api/invoices/${id}`, { method: 'DELETE' }),

  getNextQuotationNumber: () => request<{ quotationNumber: string }>('/api/quotations/next-number'),
  getQuotations: () => request<Quotation[]>('/api/quotations'),
  createQuotation: (data: Omit<Quotation, 'id' | 'createdAt'>) =>
    request<Quotation>('/api/quotations', { method: 'POST', body: JSON.stringify(data) }),
  updateQuotation: (id: string, data: Partial<Quotation>) =>
    request<Quotation>(`/api/quotations/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteQuotation: (id: string) =>
    request<{ deleted: boolean }>(`/api/quotations/${id}`, { method: 'DELETE' }),
  convertQuotationToInvoice: (id: string) =>
    request<{ invoice: Invoice; quotation: Quotation }>(`/api/quotations/${id}/convert`, {
      method: 'POST',
    }),
};
