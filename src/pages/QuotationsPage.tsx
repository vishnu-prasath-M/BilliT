import React, { useMemo, useState } from 'react';
import { Plus, Search, Eye, ArrowRightCircle, Trash2 } from 'lucide-react';
import { CompanySettings, Customer, Invoice, Product, Quotation } from '../types';
import { api } from '../api/client';
import { formatCurrency, formatDate } from '../utils/format';
import { StatusBadge } from '../components/StatusBadge';
import { DocumentEditor } from '../components/DocumentEditor';
import { ConfirmModal } from '../components/ConfirmModal';

interface QuotationsPageProps {
  quotations: Quotation[];
  customers: Customer[];
  products: Product[];
  settings: CompanySettings;
  onRefresh: () => Promise<void>;
  onPreviewQuotation: (q: Quotation) => void;
  onConvertedToInvoice: (invoice: Invoice) => void;
}

export const QuotationsPage: React.FC<QuotationsPageProps> = ({
  quotations,
  customers,
  products,
  settings,
  onRefresh,
  onPreviewQuotation,
  onConvertedToInvoice,
}) => {
  const [creating, setCreating] = useState(false);
  const [search, setSearch] = useState('');
  const [convertingId, setConvertingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Quotation | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return quotations;
    return quotations.filter(
      (item) =>
        item.quotationNumber.toLowerCase().includes(q) ||
        item.customerName.toLowerCase().includes(q)
    );
  }, [quotations, search]);

  const handleConvert = async (quotation: Quotation) => {
    setConvertingId(quotation.id);
    try {
      const res = await api.convertQuotationToInvoice(quotation.id);
      await onRefresh();
      onConvertedToInvoice(res.invoice);
    } finally {
      setConvertingId(null);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.deleteQuotation(deleteTarget.id);
      await onRefresh();
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  if (creating) {
    return (
      <DocumentEditor
        mode="quotation"
        customers={customers}
        products={products}
        settings={settings}
        onSaved={async () => {
          await onRefresh();
          setCreating(false);
        }}
        onPreview={(doc) => onPreviewQuotation(doc as Quotation)}
        onCancel={() => setCreating(false)}
      />
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-[20px] font-bold text-[#202923] tracking-tight">Quotations</h1>
          <p className="text-[13.5px] text-[#737D75] mt-0.5">
            Create estimates, download PDFs, and convert approved quotations into invoices.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setCreating(true)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[5px] bg-[#16A34A] hover:bg-[#15803D] text-[#FFFFFF] text-[13.5px] font-medium cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          New Quotation
        </button>
      </div>

      {/* Search */}
      <div className="bg-[#FFFFFF] border border-[#E5EAE6] rounded-[8px] p-3">
        <div className="relative max-w-sm">
          <Search className="w-4 h-4 text-[#737D75] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by quotation # or customer..."
            className="w-full pl-9 pr-3 py-1.5 rounded-[5px] border border-[#E5EAE6] text-[13.5px] text-[#202923] placeholder-[#737D75] focus:outline-none focus:border-[#16A34A]"
          />
        </div>
      </div>

      {/* Quotations Table */}
      <div className="bg-[#FFFFFF] border border-[#E5EAE6] rounded-[8px] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E5EAE6] bg-[#F8FAF9] text-[12px] font-semibold text-[#737D75] whitespace-nowrap">
                <th className="py-2.5 px-4">Quotation #</th>
                <th className="py-2.5 px-4">Date</th>
                <th className="py-2.5 px-4">Customer</th>
                <th className="py-2.5 px-4 text-right">Total Amount</th>
                <th className="py-2.5 px-4">Status</th>
                <th className="py-2.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5EAE6] text-[13.5px]">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-[#737D75]">
                    {search ? 'No matching quotations found.' : 'No quotations created yet.'}
                  </td>
                </tr>
              ) : (
                filtered.map((q) => (
                  <tr key={q.id} className="hover:bg-[#F8FAF9]">
                    <td className="py-2.5 px-4 font-semibold text-[#202923] tabular-nums">
                      {q.quotationNumber}
                    </td>
                    <td className="py-2.5 px-4 text-[#737D75]">{formatDate(q.date)}</td>
                    <td className="py-2.5 px-4 text-[#202923] font-medium">{q.customerName}</td>
                    <td className="py-2.5 px-4 text-right font-semibold text-[#202923] tabular-nums">
                      {formatCurrency(q.grandTotal)}
                    </td>
                    <td className="py-2.5 px-4">
                      <StatusBadge status={q.status} />
                      {q.convertedInvoiceNumber && (
                        <span className="ml-2 text-[12px] text-[#737D75] tabular-nums">
                          ({q.convertedInvoiceNumber})
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-4 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onPreviewQuotation(q)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[5px] text-[12.5px] font-medium text-[#202923] hover:bg-[#F0FDF4] cursor-pointer"
                          title="View / Print / PDF"
                        >
                          <Eye className="w-3.5 h-3.5 text-[#737D75]" />
                          View
                        </button>
                        {q.status !== 'Converted' && (
                          <button
                            type="button"
                            disabled={convertingId === q.id}
                            onClick={() => handleConvert(q)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[5px] text-[12.5px] font-medium text-[#16A34A] hover:bg-[#F0FDF4] cursor-pointer disabled:opacity-60"
                            title="Convert to Invoice"
                          >
                            <ArrowRightCircle className="w-3.5 h-3.5" />
                            {convertingId === q.id ? 'Converting...' : 'Convert to Invoice'}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(q)}
                          className="p-1.5 rounded-[5px] text-[#737D75] hover:text-[#DC2626] hover:bg-[#FEF2F2] cursor-pointer"
                          title="Delete Quotation"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Quotation"
        message={`Are you sure you want to delete quotation ${deleteTarget?.quotationNumber || ''}? This action cannot be undone.`}
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
