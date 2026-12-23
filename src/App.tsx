import React, { useCallback, useEffect, useState } from 'react';
import {
  CompanySettings,
  Customer,
  DashboardData,
  Invoice,
  PageKey,
  Product,
  Quotation,
} from './types';
import { api } from './api/client';
import { Navbar } from './components/Navbar';
import { A4DocumentPreview } from './components/A4DocumentPreview';
import { DocumentEditor } from './components/DocumentEditor';
import { DashboardPage } from './pages/DashboardPage';
import { QuotationsPage } from './pages/QuotationsPage';
import { ProductsPage } from './pages/ProductsPage';
import { CustomersPage } from './pages/CustomersPage';
import { BillingHistoryPage } from './pages/BillingHistoryPage';
import { SettingsPage } from './pages/SettingsPage';

const DEFAULT_SETTINGS: CompanySettings = {
  companyName: 'Bill iT.',
  companyLogo: '/bill-it-logo.svg',
  address: '',
  phone: '',
  email: '',
  gstin: '',
  invoicePrefix: 'INV',
  quotationPrefix: 'QTN',
  defaultGstEnabled: true,
  defaultGstRate: 18,
  upiId: '',
};

export function App() {
  const [currentPage, setCurrentPage] = useState<PageKey>('dashboard');
  const [loading, setLoading] = useState(true);

  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [settings, setSettings] = useState<CompanySettings>(DEFAULT_SETTINGS);
  const [products, setProducts] = useState<Product[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [quotations, setQuotations] = useState<Quotation[]>([]);

  const [previewDoc, setPreviewDoc] = useState<{
    type: 'invoice' | 'quotation';
    document: Invoice | Quotation;
  } | null>(null);

  const refreshAll = useCallback(async () => {
    try {
      const [dashRes, setRes, prodRes, custRes, invRes, qtnRes] = await Promise.all([
        api.getDashboard(),
        api.getSettings(),
        api.getProducts(),
        api.getCustomers(),
        api.getInvoices(),
        api.getQuotations(),
      ]);
      setDashboard(dashRes);
      setSettings(setRes);
      setProducts(prodRes);
      setCustomers(custRes);
      setInvoices(invRes);
      setQuotations(qtnRes);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshAll();
  }, [refreshAll]);

  return (
    <div className="min-h-screen bg-[#F8FAF9] text-[#202923] flex flex-col">
      <Navbar
        currentPage={currentPage}
        onNavigate={setCurrentPage}
        companyName={settings.companyName}
      />

      <main className="no-print flex-1 max-w-[1280px] w-full mx-auto px-4 sm:px-6 py-6">
        {currentPage === 'dashboard' && (
          <DashboardPage
            data={dashboard}
            invoices={invoices}
            loading={loading}
            onNavigate={setCurrentPage}
            onPreviewInvoice={(inv) => setPreviewDoc({ type: 'invoice', document: inv })}
          />
        )}

        {currentPage === 'create-bill' && (
          <DocumentEditor
            mode="invoice"
            customers={customers}
            products={products}
            settings={settings}
            onSaved={async () => {
              await refreshAll();
            }}
            onPreview={(doc) => setPreviewDoc({ type: 'invoice', document: doc })}
          />
        )}

        {currentPage === 'quotations' && (
          <QuotationsPage
            quotations={quotations}
            customers={customers}
            products={products}
            settings={settings}
            onRefresh={refreshAll}
            onPreviewQuotation={(q) => setPreviewDoc({ type: 'quotation', document: q })}
            onConvertedToInvoice={(invoice) => {
              setPreviewDoc({ type: 'invoice', document: invoice });
            }}
          />
        )}

        {currentPage === 'products' && (
          <ProductsPage
            products={products}
            onRefresh={refreshAll}
            defaultGstRate={settings.defaultGstRate}
          />
        )}

        {currentPage === 'customers' && (
          <CustomersPage
            customers={customers}
            onRefresh={refreshAll}
            onPreviewInvoice={(inv) => setPreviewDoc({ type: 'invoice', document: inv })}
          />
        )}

        {currentPage === 'billing-history' && (
          <BillingHistoryPage
            invoices={invoices}
            onRefresh={refreshAll}
            onPreviewInvoice={(inv) => setPreviewDoc({ type: 'invoice', document: inv })}
          />
        )}

        {currentPage === 'settings' && (
          <SettingsPage
            settings={settings}
            onUpdated={(updated) => {
              setSettings(updated);
              refreshAll();
            }}
          />
        )}
      </main>

      {previewDoc && (
        <A4DocumentPreview
          type={previewDoc.type}
          document={previewDoc.document}
          settings={settings}
          onClose={() => setPreviewDoc(null)}
        />
      )}
    </div>
  );
}

export default App;
