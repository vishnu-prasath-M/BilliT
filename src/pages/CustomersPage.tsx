import React, { useMemo, useState } from 'react';
import { Plus, Search, Pencil, Trash2, History, X } from 'lucide-react';
import { Customer, Invoice } from '../types';
import { api } from '../api/client';
import { formatCurrency, formatDate } from '../utils/format';
import { StatusBadge } from '../components/StatusBadge';
import { ConfirmModal } from '../components/ConfirmModal';

interface CustomersPageProps {
  customers: Customer[];
  onRefresh: () => Promise<void>;
  onPreviewInvoice: (invoice: Invoice) => void;
}

export const CustomersPage: React.FC<CustomersPageProps> = ({
  customers,
  onRefresh,
  onPreviewInvoice,
}) => {
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Customer | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [gstin, setGstin] = useState('');

  const [historyCustomer, setHistoryCustomer] = useState<Customer | null>(null);
  const [historyInvoices, setHistoryInvoices] = useState<Invoice[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Customer | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        c.gstin.toLowerCase().includes(q)
    );
  }, [customers, search]);

  const openAdd = () => {
    setEditing(null);
    setName('');
    setPhone('');
    setAddress('');
    setGstin('');
    setError('');
    setModalOpen(true);
  };

  const openEdit = (customer: Customer) => {
    setEditing(customer);
    setName(customer.name);
    setPhone(customer.phone);
    setAddress(customer.address);
    setGstin(customer.gstin);
    setError('');
    setModalOpen(true);
  };

  const openHistory = async (customer: Customer) => {
    setHistoryCustomer(customer);
    setHistoryLoading(true);
    try {
      const res = await api.getCustomerHistory(customer.id);
      setHistoryInvoices(res.invoices);
    } finally {
      setHistoryLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Customer name is required.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const payload = {
        name: name.trim(),
        phone: phone.trim(),
        address: address.trim(),
        gstin: gstin.trim().toUpperCase(),
      };
      if (editing) {
        await api.updateCustomer(editing.id, payload);
      } else {
        await api.createCustomer(payload);
      }
      await onRefresh();
      setModalOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save customer');
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.deleteCustomer(deleteTarget.id);
      await onRefresh();
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-[20px] font-bold text-[#202923] tracking-tight">Customers</h1>
          <p className="text-[13.5px] text-[#737D75] mt-0.5">
            Manage customer directory and view individual billing histories.
          </p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[5px] bg-[#16A34A] hover:bg-[#15803D] text-[#FFFFFF] text-[13.5px] font-medium cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Add Customer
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
            placeholder="Search by name, phone, or GSTIN..."
            className="w-full pl-9 pr-3 py-1.5 rounded-[5px] border border-[#E5EAE6] text-[13.5px] text-[#202923] placeholder-[#737D75] focus:outline-none focus:border-[#16A34A]"
          />
        </div>
      </div>

      {/* Customers Table */}
      <div className="bg-[#FFFFFF] border border-[#E5EAE6] rounded-[8px] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E5EAE6] bg-[#F8FAF9] text-[12px] font-semibold text-[#737D75] whitespace-nowrap">
                <th className="py-2.5 px-4">Customer Name</th>
                <th className="py-2.5 px-4">Phone Number</th>
                <th className="py-2.5 px-4">Address</th>
                <th className="py-2.5 px-4">GSTIN</th>
                <th className="py-2.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5EAE6] text-[13.5px]">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-[#737D75]">
                    {search ? 'No matching customers found.' : 'No customers added yet.'}
                  </td>
                </tr>
              ) : (
                filtered.map((customer) => (
                  <tr key={customer.id} className="hover:bg-[#F8FAF9]">
                    <td className="py-2.5 px-4 font-medium text-[#202923]">{customer.name}</td>
                    <td className="py-2.5 px-4 text-[#202923] tabular-nums">
                      {customer.phone || '—'}
                    </td>
                    <td className="py-2.5 px-4 text-[#737D75] max-w-xs truncate">
                      {customer.address || '—'}
                    </td>
                    <td className="py-2.5 px-4 text-[#737D75] tabular-nums">
                      {customer.gstin || '—'}
                    </td>
                    <td className="py-2.5 px-4 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openHistory(customer)}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-[5px] text-[12.5px] font-medium text-[#16A34A] hover:bg-[#F0FDF4] cursor-pointer"
                          title="Billing History"
                        >
                          <History className="w-3.5 h-3.5" />
                          History
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(customer)}
                          className="p-1.5 rounded-[5px] text-[#737D75] hover:text-[#202923] hover:bg-[#F0FDF4] cursor-pointer"
                          title="Edit Customer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(customer)}
                          className="p-1.5 rounded-[5px] text-[#737D75] hover:text-[#DC2626] hover:bg-[#FEF2F2] cursor-pointer"
                          title="Delete Customer"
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

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-40 bg-[#202923]/30 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#FFFFFF] border border-[#E5EAE6] rounded-[8px] overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#E5EAE6] flex items-center justify-between">
              <h2 className="text-[15px] font-semibold text-[#202923]">
                {editing ? 'Edit Customer' : 'Add Customer'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1 rounded-[5px] text-[#737D75] hover:text-[#202923] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              {error && (
                <div className="px-3 py-2 rounded-[5px] bg-[#FEF2F2] border border-[#FECACA] text-[#DC2626] text-[13px]">
                  {error}
                </div>
              )}
              <div>
                <label className="block text-[12.5px] font-medium text-[#202923] mb-1">
                  Customer Name *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Apex Retail Mart"
                  className="w-full px-3 py-2 rounded-[5px] border border-[#E5EAE6] text-[13.5px] focus:outline-none focus:border-[#16A34A]"
                />
              </div>
              <div>
                <label className="block text-[12.5px] font-medium text-[#202923] mb-1">
                  Phone Number
                </label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98112 44556"
                  className="w-full px-3 py-2 rounded-[5px] border border-[#E5EAE6] text-[13.5px] focus:outline-none focus:border-[#16A34A]"
                />
              </div>
              <div>
                <label className="block text-[12.5px] font-medium text-[#202923] mb-1">
                  Address
                </label>
                <textarea
                  rows={2}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Street, City, Pincode"
                  className="w-full px-3 py-2 rounded-[5px] border border-[#E5EAE6] text-[13.5px] focus:outline-none focus:border-[#16A34A]"
                />
              </div>
              <div>
                <label className="block text-[12.5px] font-medium text-[#202923] mb-1">
                  GSTIN (Optional)
                </label>
                <input
                  type="text"
                  value={gstin}
                  onChange={(e) => setGstin(e.target.value.toUpperCase())}
                  placeholder="29AAACA1234B1Z5"
                  className="w-full px-3 py-2 rounded-[5px] border border-[#E5EAE6] text-[13.5px] uppercase focus:outline-none focus:border-[#16A34A]"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-3.5 py-2 rounded-[5px] border border-[#E5EAE6] text-[13.5px] font-medium text-[#202923] hover:bg-[#F8FAF9] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 rounded-[5px] bg-[#16A34A] hover:bg-[#15803D] text-[#FFFFFF] text-[13.5px] font-medium cursor-pointer disabled:opacity-60"
                >
                  {saving ? 'Saving...' : editing ? 'Save Changes' : 'Add Customer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Customer Billing History Modal */}
      {historyCustomer && (
        <div className="fixed inset-0 z-40 bg-[#202923]/30 flex items-center justify-center p-4">
          <div className="w-full max-w-2xl bg-[#FFFFFF] border border-[#E5EAE6] rounded-[8px] overflow-hidden max-h-[85vh] flex flex-col">
            <div className="px-5 py-3.5 border-b border-[#E5EAE6] flex items-center justify-between">
              <div>
                <h2 className="text-[15px] font-semibold text-[#202923]">
                  Billing History — {historyCustomer.name}
                </h2>
                <p className="text-[12px] text-[#737D75]">
                  {historyCustomer.phone || 'No phone'}
                  {historyCustomer.gstin ? ` · GSTIN: ${historyCustomer.gstin}` : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setHistoryCustomer(null)}
                className="p-1 rounded-[5px] text-[#737D75] hover:text-[#202923] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="overflow-y-auto flex-1">
              {historyLoading ? (
                <div className="py-10 text-center text-[#737D75] text-[13.5px]">
                  Loading billing history...
                </div>
              ) : historyInvoices.length === 0 ? (
                <div className="py-10 text-center text-[#737D75] text-[13.5px]">
                  No invoices found for this customer.
                </div>
              ) : (
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#E5EAE6] bg-[#F8FAF9] text-[12px] font-semibold text-[#737D75]">
                      <th className="py-2.5 px-4">Invoice #</th>
                      <th className="py-2.5 px-4">Date</th>
                      <th className="py-2.5 px-4 text-right">Total</th>
                      <th className="py-2.5 px-4 text-right">Balance</th>
                      <th className="py-2.5 px-4 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5EAE6] text-[13.5px]">
                    {historyInvoices.map((inv) => (
                      <tr
                        key={inv.id}
                        onClick={() => {
                          setHistoryCustomer(null);
                          onPreviewInvoice(inv);
                        }}
                        className="hover:bg-[#F8FAF9] cursor-pointer"
                      >
                        <td className="py-2.5 px-4 font-semibold text-[#202923] tabular-nums">
                          {inv.invoiceNumber}
                        </td>
                        <td className="py-2.5 px-4 text-[#737D75]">{formatDate(inv.date)}</td>
                        <td className="py-2.5 px-4 text-right font-semibold text-[#202923] tabular-nums">
                          {formatCurrency(inv.grandTotal)}
                        </td>
                        <td className="py-2.5 px-4 text-right tabular-nums text-[#737D75]">
                          {formatCurrency(inv.balanceDue)}
                        </td>
                        <td className="py-2.5 px-4 text-right">
                          <StatusBadge status={inv.paymentStatus} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Customer"
        message={`Are you sure you want to delete "${deleteTarget?.name || ''}"? This action cannot be undone.`}
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
