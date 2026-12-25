import React, { useMemo, useState } from 'react';
import { Search, Eye, Trash2, CheckCircle2, X } from 'lucide-react';
import { Invoice, PaymentStatus } from '../types';
import { api } from '../api/client';
import { formatCurrency, formatDate } from '../utils/format';
import { StatusBadge } from '../components/StatusBadge';
import { ConfirmModal } from '../components/ConfirmModal';

interface BillingHistoryPageProps {
  invoices: Invoice[];
  onRefresh: () => Promise<void>;
  onPreviewInvoice: (invoice: Invoice) => void;
}

export const BillingHistoryPage: React.FC<BillingHistoryPageProps> = ({
  invoices,
  onRefresh,
  onPreviewInvoice,
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | PaymentStatus>('All');
  const [dateFilter, setDateFilter] = useState('');

  const [paymentModal, setPaymentModal] = useState<Invoice | null>(null);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [updatingPayment, setUpdatingPayment] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Invoice | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return invoices.filter((inv) => {
      if (statusFilter !== 'All' && inv.paymentStatus !== statusFilter) return false;
      if (dateFilter && inv.date !== dateFilter) return false;
      if (
        q &&
        !inv.invoiceNumber.toLowerCase().includes(q) &&
        !inv.customerName.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [invoices, search, statusFilter, dateFilter]);

  const openPaymentModal = (inv: Invoice) => {
    setPaymentModal(inv);
    setPaymentAmount(String(inv.grandTotal));
  };

  const handleUpdatePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!paymentModal) return;
    setUpdatingPayment(true);
    try {
      await api.updateInvoice(paymentModal.id, {
        amountPaid: Math.max(0, Number(paymentAmount) || 0),
      });
      await onRefresh();
      setPaymentModal(null);
    } finally {
      setUpdatingPayment(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.deleteInvoice(deleteTarget.id);
      await onRefresh();
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-[20px] font-bold text-[#202923] tracking-tight">Billing History</h1>
        <p className="text-[13.5px] text-[#737D75] mt-0.5">
          Search, filter, view, print, download PDF, and update payments for saved invoices.
        </p>
      </div>

      {/* Filters */}
      <div className="bg-[#FFFFFF] border border-[#E5EAE6] rounded-[8px] p-3 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-[#737D75] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by invoice # or customer..."
            className="w-full pl-9 pr-3 py-1.5 rounded-[5px] border border-[#E5EAE6] text-[13.5px] focus:outline-none focus:border-[#16A34A]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="px-3 py-1.5 rounded-[5px] border border-[#E5EAE6] text-[13px] text-[#202923] focus:outline-none focus:border-[#16A34A]"
          />
          {dateFilter && (
            <button
              type="button"
              onClick={() => setDateFilter('')}
              className="text-[12.5px] text-[#737D75] hover:text-[#202923] px-2 cursor-pointer"
            >
              Clear date
            </button>
          )}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'All' | PaymentStatus)}
            className="px-3 py-1.5 rounded-[5px] border border-[#E5EAE6] text-[13px] bg-[#FFFFFF] text-[#202923] focus:outline-none focus:border-[#16A34A]"
          >
            <option value="All">All Statuses</option>
            <option value="Paid">Paid</option>
            <option value="Partial">Partial</option>
            <option value="Unpaid">Unpaid</option>
          </select>
        </div>
      </div>

      {/* Invoices Table */}
      <div className="bg-[#FFFFFF] border border-[#E5EAE6] rounded-[8px] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E5EAE6] bg-[#F8FAF9] text-[12px] font-semibold text-[#737D75] whitespace-nowrap">
                <th className="py-2.5 px-4">Invoice Number</th>
                <th className="py-2.5 px-4">Date</th>
                <th className="py-2.5 px-4">Customer</th>
                <th className="py-2.5 px-4 text-right">Total Amount</th>
                <th className="py-2.5 px-4">Payment Status</th>
                <th className="py-2.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5EAE6] text-[13.5px]">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-[#737D75]">
                    No invoices match your filters.
                  </td>
                </tr>
              ) : (
                filtered.map((inv) => (
                  <tr key={inv.id} className="hover:bg-[#F8FAF9]">
                    <td className="py-2.5 px-4 font-semibold text-[#202923] tabular-nums">
                      {inv.invoiceNumber}
                    </td>
                    <td className="py-2.5 px-4 text-[#737D75]">{formatDate(inv.date)}</td>
                    <td className="py-2.5 px-4 font-medium text-[#202923]">{inv.customerName}</td>
                    <td className="py-2.5 px-4 text-right font-semibold text-[#202923] tabular-nums">
                      {formatCurrency(inv.grandTotal)}
                    </td>
                    <td className="py-2.5 px-4">
                      <StatusBadge status={inv.paymentStatus} />
                    </td>
                    <td className="py-2.5 px-4 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onPreviewInvoice(inv)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[5px] text-[12.5px] font-medium text-[#202923] hover:bg-[#F0FDF4] cursor-pointer"
                          title="View / Print / Download PDF"
                        >
                          <Eye className="w-3.5 h-3.5 text-[#737D75]" />
                          View / PDF
                        </button>
                        {inv.paymentStatus !== 'Paid' && (
                          <button
                            type="button"
                            onClick={() => openPaymentModal(inv)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[5px] text-[12.5px] font-medium text-[#16A34A] hover:bg-[#F0FDF4] cursor-pointer"
                            title="Record Payment"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Pay
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(inv)}
                          className="p-1.5 rounded-[5px] text-[#737D75] hover:text-[#DC2626] hover:bg-[#FEF2F2] cursor-pointer"
                          title="Delete Invoice"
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

      {/* Record Payment Modal */}
      {paymentModal && (
        <div className="fixed inset-0 z-40 bg-[#202923]/30 flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-[#FFFFFF] border border-[#E5EAE6] rounded-[8px] overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#E5EAE6] flex items-center justify-between">
              <h2 className="text-[15px] font-semibold text-[#202923]">
                Update Payment — {paymentModal.invoiceNumber}
              </h2>
              <button
                type="button"
                onClick={() => setPaymentModal(null)}
                className="p-1 rounded-[5px] text-[#737D75] hover:text-[#202923] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleUpdatePayment} className="p-5 space-y-4">
              <div className="flex justify-between text-[13px]">
                <span className="text-[#737D75]">Invoice Total</span>
                <span className="font-semibold text-[#202923] tabular-nums">
                  {formatCurrency(paymentModal.grandTotal)}
                </span>
              </div>
              <div>
                <label className="block text-[12.5px] font-medium text-[#202923] mb-1">
                  Total Amount Paid
                </label>
                <input
                  type="number"
                  min="0"
                  max={paymentModal.grandTotal}
                  step="0.01"
                  required
                  value={paymentAmount}
                  onChange={(e) => setPaymentAmount(e.target.value)}
                  className="w-full px-3 py-2 rounded-[5px] border border-[#E5EAE6] text-[13.5px] tabular-nums focus:outline-none focus:border-[#16A34A]"
                />
              </div>
              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setPaymentModal(null)}
                  className="px-3.5 py-2 rounded-[5px] border border-[#E5EAE6] text-[13.5px] font-medium text-[#202923] hover:bg-[#F8FAF9] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updatingPayment}
                  className="px-4 py-2 rounded-[5px] bg-[#16A34A] hover:bg-[#15803D] text-[#FFFFFF] text-[13.5px] font-medium cursor-pointer disabled:opacity-60"
                >
                  {updatingPayment ? 'Updating...' : 'Save Payment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Invoice"
        message={`Are you sure you want to delete invoice ${deleteTarget?.invoiceNumber || ''}? This action cannot be undone.`}
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
