import React from 'react';
import { Plus, FileText, ArrowUpRight } from 'lucide-react';
import { DashboardData, Invoice, PageKey } from '../types';
import { formatCurrency, formatDate } from '../utils/format';
import { StatusBadge } from '../components/StatusBadge';

interface DashboardPageProps {
  data: DashboardData | null;
  loading: boolean;
  onNavigate: (page: PageKey) => void;
  onPreviewInvoice: (invoice: Invoice) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  data,
  loading,
  onNavigate,
  onPreviewInvoice,
}) => {
  const summary = data?.summary || {
    totalSales: 0,
    totalInvoices: 0,
    pendingPayments: 0,
    totalCustomers: 0,
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Page Header + Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
        <div>
          <h1 className="text-[19px] sm:text-[20px] font-bold text-[#202923] tracking-tight">
            Dashboard
          </h1>
          <p className="text-[13px] sm:text-[13.5px] text-[#737D75] mt-0.5">
            Overview of sales, invoices, and pending payments.
          </p>
        </div>
        <div className="grid grid-cols-2 sm:flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate('quotations')}
            className="inline-flex items-center justify-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-[5px] border border-[#E5EAE6] bg-[#FFFFFF] text-[#202923] hover:bg-[#F8FAF9] text-[13px] sm:text-[13.5px] font-medium cursor-pointer"
          >
            <FileText className="w-4 h-4 text-[#737D75]" />
            Quotation
          </button>
          <button
            type="button"
            onClick={() => onNavigate('create-bill')}
            className="inline-flex items-center justify-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-[5px] bg-[#16A34A] hover:bg-[#15803D] text-[#FFFFFF] text-[13px] sm:text-[13.5px] font-medium cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            New Bill
          </button>
        </div>
      </div>

      {/* Summary KPI Cards (2x2 on mobile, 4-col on desktop) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-[#FFFFFF] border border-[#E5EAE6] rounded-[8px] p-3.5 sm:p-4">
          <div className="text-[12px] sm:text-[12.5px] font-medium text-[#737D75]">Total Sales</div>
          <div className="text-[17px] sm:text-[22px] font-bold text-[#202923] mt-1 sm:mt-1.5 tabular-nums truncate">
            {loading ? '—' : formatCurrency(summary.totalSales)}
          </div>
          <div className="text-[11.5px] sm:text-[12px] text-[#16A34A] font-medium mt-1">
            Billed revenue
          </div>
        </div>

        <div className="bg-[#FFFFFF] border border-[#E5EAE6] rounded-[8px] p-3.5 sm:p-4">
          <div className="text-[12px] sm:text-[12.5px] font-medium text-[#737D75]">
            Total Invoices
          </div>
          <div className="text-[17px] sm:text-[22px] font-bold text-[#202923] mt-1 sm:mt-1.5 tabular-nums">
            {loading ? '—' : summary.totalInvoices}
          </div>
          <div className="text-[11.5px] sm:text-[12px] text-[#737D75] mt-1">Saved invoices</div>
        </div>

        <div className="bg-[#FFFFFF] border border-[#E5EAE6] rounded-[8px] p-3.5 sm:p-4">
          <div className="text-[12px] sm:text-[12.5px] font-medium text-[#737D75]">
            Pending Payments
          </div>
          <div
            className={`text-[17px] sm:text-[22px] font-bold mt-1 sm:mt-1.5 tabular-nums truncate ${
              summary.pendingPayments > 0 ? 'text-[#DC2626]' : 'text-[#202923]'
            }`}
          >
            {loading ? '—' : formatCurrency(summary.pendingPayments)}
          </div>
          <div className="text-[11.5px] sm:text-[12px] text-[#737D75] mt-1">
            Outstanding balance
          </div>
        </div>

        <div className="bg-[#FFFFFF] border border-[#E5EAE6] rounded-[8px] p-3.5 sm:p-4">
          <div className="text-[12px] sm:text-[12.5px] font-medium text-[#737D75]">
            Total Customers
          </div>
          <div className="text-[17px] sm:text-[22px] font-bold text-[#202923] mt-1 sm:mt-1.5 tabular-nums">
            {loading ? '—' : summary.totalCustomers}
          </div>
          <div className="text-[11.5px] sm:text-[12px] text-[#737D75] mt-1">Active directory</div>
        </div>
      </div>

      {/* Recent Invoices & Recent Transactions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-5">
        {/* Recent Invoices */}
        <div className="lg:col-span-2 bg-[#FFFFFF] border border-[#E5EAE6] rounded-[8px] overflow-hidden">
          <div className="px-4 py-3 border-b border-[#E5EAE6] flex items-center justify-between">
            <h2 className="text-[15px] font-semibold text-[#202923]">Recent Invoices</h2>
            <button
              type="button"
              onClick={() => onNavigate('billing-history')}
              className="inline-flex items-center gap-1 text-[12.5px] font-medium text-[#16A34A] hover:text-[#15803D] cursor-pointer"
            >
              View all
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Mobile Card List (< sm) */}
          <div className="sm:hidden divide-y divide-[#E5EAE6]">
            {!data || data.recentInvoices.length === 0 ? (
              <div className="py-8 px-4 text-center text-[13px] text-[#737D75]">
                No invoices yet. Create your first bill to get started.
              </div>
            ) : (
              data.recentInvoices.map((inv) => (
                <button
                  key={inv.id}
                  type="button"
                  onClick={() => onPreviewInvoice(inv)}
                  className="w-full text-left px-4 py-3 hover:bg-[#F8FAF9] flex items-center justify-between gap-3 cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="text-[13.5px] font-semibold text-[#202923] tabular-nums">
                      {inv.invoiceNumber}
                    </div>
                    <div className="text-[12.5px] text-[#737D75] truncate">
                      {inv.customerName} &middot; {formatDate(inv.date)}
                    </div>
                  </div>
                  <div className="text-right shrink-0 space-y-1">
                    <div className="text-[13.5px] font-semibold text-[#202923] tabular-nums">
                      {formatCurrency(inv.grandTotal)}
                    </div>
                    <StatusBadge status={inv.paymentStatus} />
                  </div>
                </button>
              ))
            )}
          </div>

          {/* Desktop Table (>= sm) */}
          <div className="hidden sm:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E5EAE6] bg-[#F8FAF9] text-[12px] font-semibold text-[#737D75]">
                  <th className="py-2.5 px-4">Invoice</th>
                  <th className="py-2.5 px-4">Customer</th>
                  <th className="py-2.5 px-4">Date</th>
                  <th className="py-2.5 px-4 text-right">Amount</th>
                  <th className="py-2.5 px-4 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5EAE6] text-[13.5px]">
                {!data || data.recentInvoices.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-[#737D75]">
                      No invoices yet. Create your first bill to get started.
                    </td>
                  </tr>
                ) : (
                  data.recentInvoices.map((inv) => (
                    <tr
                      key={inv.id}
                      onClick={() => onPreviewInvoice(inv)}
                      className="hover:bg-[#F8FAF9] transition-colors cursor-pointer"
                    >
                      <td className="py-2.5 px-4 font-semibold text-[#202923] tabular-nums whitespace-nowrap">
                        {inv.invoiceNumber}
                      </td>
                      <td className="py-2.5 px-4 text-[#202923]">{inv.customerName}</td>
                      <td className="py-2.5 px-4 text-[#737D75] whitespace-nowrap">
                        {formatDate(inv.date)}
                      </td>
                      <td className="py-2.5 px-4 text-right font-semibold text-[#202923] tabular-nums whitespace-nowrap">
                        {formatCurrency(inv.grandTotal)}
                      </td>
                      <td className="py-2.5 px-4 text-right whitespace-nowrap">
                        <StatusBadge status={inv.paymentStatus} />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Transactions */}
        <div className="bg-[#FFFFFF] border border-[#E5EAE6] rounded-[8px] overflow-hidden">
          <div className="px-4 py-3 border-b border-[#E5EAE6] flex items-center justify-between">
            <h2 className="text-[15px] font-semibold text-[#202923]">Recent Transactions</h2>
            <span className="text-[12px] text-[#737D75]">Payments received</span>
          </div>
          <div className="divide-y divide-[#E5EAE6]">
            {!data || data.recentTransactions.length === 0 ? (
              <div className="py-8 px-4 text-center text-[13.5px] text-[#737D75]">
                No payments recorded yet.
              </div>
            ) : (
              data.recentTransactions.map((tx) => (
                <div key={tx.id} className="px-4 py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-[13.5px] font-medium text-[#202923] truncate">
                      {tx.customerName}
                    </div>
                    <div className="text-[12px] text-[#737D75] tabular-nums">
                      {tx.invoiceNumber} &middot; {formatDate(tx.date)}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-[13.5px] font-semibold text-[#16A34A] tabular-nums">
                      + {formatCurrency(tx.amountPaid)}
                    </div>
                    <div className="text-[11.5px] text-[#737D75]">{tx.paymentStatus}</div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
