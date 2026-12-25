import React, { useEffect, useMemo, useState } from 'react';
import { Plus, Search, Pencil, Trash2, X, PackagePlus } from 'lucide-react';
import { Product, StockLog } from '../types';
import { api } from '../api/client';
import { formatCurrency, formatDate } from '../utils/format';
import { ConfirmModal } from '../components/ConfirmModal';

interface ProductsPageProps {
  products: Product[];
  onRefresh: () => Promise<void>;
  defaultGstRate: number;
}

export const ProductsPage: React.FC<ProductsPageProps> = ({
  products,
  onRefresh,
  defaultGstRate,
}) => {
  const [activeTab, setActiveTab] = useState<'products' | 'daily-stock'>('products');
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [price, setPrice] = useState('');
  const [gstRate, setGstRate] = useState('');
  const [stock, setStock] = useState('');

  // Quick Add Stock modal
  const [stockModalProduct, setStockModalProduct] = useState<Product | null>(null);
  const [addQty, setAddQty] = useState('');
  const [addDate, setAddDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [addReason, setAddReason] = useState('Daily Stock Add');
  const [addingStock, setAddingStock] = useState(false);

  // Daily Stock Check tab
  const [stockLogs, setStockLogs] = useState<StockLog[]>([]);
  const [logsLoading, setLogsLoading] = useState(false);
  const [logDateFilter, setLogDateFilter] = useState(() => new Date().toISOString().slice(0, 10));
  const [dailyProductId, setDailyProductId] = useState('');
  const [dailyQty, setDailyQty] = useState('');
  const [dailyReason, setDailyReason] = useState('Daily Stock Add');
  const [dailySaving, setDailySaving] = useState(false);

  const loadLogs = async (dateVal?: string) => {
    setLogsLoading(true);
    try {
      const logs = await api.getStockLogs(dateVal || undefined);
      setStockLogs(logs);
    } finally {
      setLogsLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'daily-stock') {
      loadLogs(logDateFilter);
    }
  }, [activeTab, logDateFilter]);

  useEffect(() => {
    if (!dailyProductId && products.length > 0) {
      setDailyProductId(products[0].id);
    }
  }, [products, dailyProductId]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) => p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q)
    );
  }, [products, search]);

  const openAdd = () => {
    setEditing(null);
    setName('');
    setSku('');
    setPrice('');
    setGstRate(String(defaultGstRate ?? 18));
    setStock('0');
    setError('');
    setModalOpen(true);
  };

  const openEdit = (product: Product) => {
    setEditing(product);
    setName(product.name);
    setSku(product.sku);
    setPrice(String(product.price));
    setGstRate(String(product.gstRate ?? 0));
    setStock(String(product.stock ?? 0));
    setError('');
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Product name is required.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const payload = {
        name: name.trim(),
        sku: sku.trim(),
        price: Number(price) || 0,
        gstRate: gstRate === '' ? 0 : Number(gstRate) || 0,
        stock: Number(stock) || 0,
      };
      if (editing) {
        await api.updateProduct(editing.id, payload);
      } else {
        await api.createProduct(payload);
      }
      await onRefresh();
      setModalOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save product');
    } finally {
      setSaving(false);
    }
  };

  const handleQuickAddStock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stockModalProduct) return;
    const qty = Number(addQty);
    if (!qty) return;
    setAddingStock(true);
    try {
      await api.addDailyStock({
        productId: stockModalProduct.id,
        quantity: qty,
        date: addDate,
        reason: addReason.trim() || 'Daily Stock Add',
      });
      await onRefresh();
      if (activeTab === 'daily-stock') {
        await loadLogs(logDateFilter);
      }
      setStockModalProduct(null);
      setAddQty('');
    } finally {
      setAddingStock(false);
    }
  };

  const handleDailyStockSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const qty = Number(dailyQty);
    if (!dailyProductId || !qty) return;
    setDailySaving(true);
    try {
      await api.addDailyStock({
        productId: dailyProductId,
        quantity: qty,
        date: logDateFilter || new Date().toISOString().slice(0, 10),
        reason: dailyReason.trim() || 'Daily Stock Add',
      });
      setDailyQty('');
      await Promise.all([onRefresh(), loadLogs(logDateFilter)]);
    } finally {
      setDailySaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.deleteProduct(deleteTarget.id);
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
          <h1 className="text-[20px] font-bold text-[#202923] tracking-tight">
            Products &amp; Stocks
          </h1>
          <p className="text-[13.5px] text-[#737D75] mt-0.5">
            Manage products, daily stock additions, and automatic stock reduction on paid bills.
          </p>
        </div>
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <div className="inline-flex rounded-[6px] border border-[#E5EAE6] bg-[#FFFFFF] p-0.5">
            <button
              type="button"
              onClick={() => setActiveTab('products')}
              className={`px-3 py-1.5 rounded-[5px] text-[13px] font-medium cursor-pointer ${
                activeTab === 'products'
                  ? 'bg-[#F0FDF4] text-[#16A34A] font-semibold'
                  : 'text-[#737D75] hover:text-[#202923]'
              }`}
            >
              Products
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('daily-stock')}
              className={`px-3 py-1.5 rounded-[5px] text-[13px] font-medium cursor-pointer ${
                activeTab === 'daily-stock'
                  ? 'bg-[#F0FDF4] text-[#16A34A] font-semibold'
                  : 'text-[#737D75] hover:text-[#202923]'
              }`}
            >
              Daily Stock Check
            </button>
          </div>

          <button
            type="button"
            onClick={openAdd}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[5px] bg-[#16A34A] hover:bg-[#15803D] text-[#FFFFFF] text-[13.5px] font-medium cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Product
          </button>
        </div>
      </div>

      {activeTab === 'products' ? (
        <>
          {/* Search */}
          <div className="bg-[#FFFFFF] border border-[#E5EAE6] rounded-[8px] p-3">
            <div className="relative max-w-sm">
              <Search className="w-4 h-4 text-[#737D75] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by product name or SKU..."
                className="w-full pl-9 pr-3 py-1.5 rounded-[5px] border border-[#E5EAE6] text-[13.5px] text-[#202923] placeholder-[#737D75] focus:outline-none focus:border-[#16A34A]"
              />
            </div>
          </div>

          {/* Product Table */}
          <div className="bg-[#FFFFFF] border border-[#E5EAE6] rounded-[8px] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E5EAE6] bg-[#F8FAF9] text-[12px] font-semibold text-[#737D75] whitespace-nowrap">
                    <th className="py-2.5 px-4">Product Name</th>
                    <th className="py-2.5 px-4">Code / SKU</th>
                    <th className="py-2.5 px-4 text-right">Price</th>
                    <th className="py-2.5 px-4 text-right">GST %</th>
                    <th className="py-2.5 px-4 text-right">Stock</th>
                    <th className="py-2.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5EAE6] text-[13.5px]">
                  {filtered.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-[#737D75]">
                        {search ? 'No matching products found.' : 'No products added yet.'}
                      </td>
                    </tr>
                  ) : (
                    filtered.map((product) => {
                      const qty = Number(product.stock) || 0;
                      return (
                        <tr key={product.id} className="hover:bg-[#F8FAF9]">
                          <td className="py-2.5 px-4 font-medium text-[#202923]">{product.name}</td>
                          <td className="py-2.5 px-4 text-[#737D75] tabular-nums">
                            {product.sku || '—'}
                          </td>
                          <td className="py-2.5 px-4 text-right font-semibold text-[#202923] tabular-nums whitespace-nowrap">
                            {formatCurrency(product.price)}
                          </td>
                          <td className="py-2.5 px-4 text-right text-[#737D75] tabular-nums">
                            {product.gstRate ? `${product.gstRate}%` : '0%'}
                          </td>
                          <td className="py-2.5 px-4 text-right tabular-nums whitespace-nowrap">
                            <span
                              className={`inline-flex items-center px-2 py-0.5 rounded-[5px] text-[12px] font-semibold border ${
                                qty <= 0
                                  ? 'bg-[#FEF2F2] text-[#DC2626] border-[#FECACA]'
                                  : qty <= 5
                                  ? 'bg-[#FEFCE8] text-[#854D0E] border-[#FEF08A]'
                                  : 'bg-[#F0FDF4] text-[#15803D] border-[#BBF7D0]'
                              }`}
                            >
                              {qty <= 0 ? '0 · Sold Out' : qty <= 5 ? `${qty} · Low` : qty}
                            </span>
                          </td>
                          <td className="py-2.5 px-4 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => {
                                  setStockModalProduct(product);
                                  setAddQty('');
                                  setAddDate(new Date().toISOString().slice(0, 10));
                                  setAddReason('Daily Stock Add');
                                }}
                                className="inline-flex items-center gap-1 px-2 py-1 rounded-[5px] text-[12px] font-medium text-[#16A34A] hover:bg-[#F0FDF4] cursor-pointer"
                                title="Add Daily Stock"
                              >
                                <PackagePlus className="w-3.5 h-3.5" />
                                + Stock
                              </button>
                              <button
                                type="button"
                                onClick={() => openEdit(product)}
                                className="p-1.5 rounded-[5px] text-[#737D75] hover:text-[#202923] hover:bg-[#F0FDF4] cursor-pointer"
                                title="Edit Product"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleteTarget(product)}
                                className="p-1.5 rounded-[5px] text-[#737D75] hover:text-[#DC2626] hover:bg-[#FEF2F2] cursor-pointer"
                                title="Delete Product"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : (
        /* Daily Stock Check & Add View */
        <div className="space-y-4">
          {/* Quick Daily Stock Add Form */}
          <form
            onSubmit={handleDailyStockSubmit}
            className="bg-[#FFFFFF] border border-[#E5EAE6] rounded-[8px] p-4 space-y-3"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <h2 className="text-[14.5px] font-semibold text-[#202923]">Daily Stock Entry</h2>
              <div className="flex items-center gap-2">
                <span className="text-[12.5px] text-[#737D75]">Date:</span>
                <input
                  type="date"
                  value={logDateFilter}
                  onChange={(e) => setLogDateFilter(e.target.value)}
                  className="px-2.5 py-1 rounded-[5px] border border-[#E5EAE6] text-[13px] focus:outline-none focus:border-[#16A34A]"
                />
                {logDateFilter && (
                  <button
                    type="button"
                    onClick={() => setLogDateFilter('')}
                    className="text-[12px] text-[#737D75] hover:text-[#202923] cursor-pointer"
                  >
                    Show all
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-[12px] font-medium text-[#737D75] mb-1">
                  Product
                </label>
                <select
                  value={dailyProductId}
                  onChange={(e) => setDailyProductId(e.target.value)}
                  className="w-full px-3 py-2 rounded-[5px] border border-[#E5EAE6] bg-[#FFFFFF] text-[13.5px] focus:outline-none focus:border-[#16A34A]"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} (Current: {p.stock ?? 0})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#737D75] mb-1">
                  Add Quantity
                </label>
                <input
                  type="number"
                  step="1"
                  required
                  value={dailyQty}
                  onChange={(e) => setDailyQty(e.target.value)}
                  placeholder="e.g. 20"
                  className="w-full px-3 py-2 rounded-[5px] border border-[#E5EAE6] text-[13.5px] tabular-nums focus:outline-none focus:border-[#16A34A]"
                />
              </div>
              <div className="flex items-end">
                <button
                  type="submit"
                  disabled={dailySaving || products.length === 0}
                  className="w-full px-4 py-2 rounded-[5px] bg-[#16A34A] hover:bg-[#15803D] text-[#FFFFFF] text-[13.5px] font-medium cursor-pointer disabled:opacity-60"
                >
                  {dailySaving ? 'Adding...' : 'Add Stock'}
                </button>
              </div>
            </div>
          </form>

          {/* Daily Stock Check Table */}
          <div className="bg-[#FFFFFF] border border-[#E5EAE6] rounded-[8px] overflow-hidden">
            <div className="px-4 py-3 border-b border-[#E5EAE6] flex items-center justify-between">
              <h2 className="text-[14.5px] font-semibold text-[#202923]">
                Stock Activity {logDateFilter ? `(${formatDate(logDateFilter)})` : '(All Dates)'}
              </h2>
              <span className="text-[12px] text-[#737D75]">{stockLogs.length} entries</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E5EAE6] bg-[#F8FAF9] text-[12px] font-semibold text-[#737D75] whitespace-nowrap">
                    <th className="py-2.5 px-4">Date</th>
                    <th className="py-2.5 px-4">Product</th>
                    <th className="py-2.5 px-4">Reason</th>
                    <th className="py-2.5 px-4 text-right">Change</th>
                    <th className="py-2.5 px-4 text-right">Stock (Before → After)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5EAE6] text-[13.5px]">
                  {logsLoading ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-[#737D75]">
                        Loading stock history...
                      </td>
                    </tr>
                  ) : stockLogs.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-[#737D75]">
                        No stock movements recorded for this date.
                      </td>
                    </tr>
                  ) : (
                    stockLogs.map((log) => (
                      <tr key={log.id} className="hover:bg-[#F8FAF9]">
                        <td className="py-2.5 px-4 text-[#737D75] whitespace-nowrap">
                          {formatDate(log.date)}
                        </td>
                        <td className="py-2.5 px-4 font-medium text-[#202923]">
                          {log.productName}
                        </td>
                        <td className="py-2.5 px-4 text-[#737D75]">{log.reason}</td>
                        <td
                          className={`py-2.5 px-4 text-right font-semibold tabular-nums whitespace-nowrap ${
                            log.changeQty >= 0 ? 'text-[#16A34A]' : 'text-[#DC2626]'
                          }`}
                        >
                          {log.changeQty > 0 ? `+${log.changeQty}` : log.changeQty}
                        </td>
                        <td className="py-2.5 px-4 text-right tabular-nums whitespace-nowrap text-[#202923]">
                          {log.previousStock} &rarr;{' '}
                          <span className="font-semibold">{log.newStock}</span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Product Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-40 bg-[#202923]/30 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#FFFFFF] border border-[#E5EAE6] rounded-[8px] overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#E5EAE6] flex items-center justify-between">
              <h2 className="text-[15px] font-semibold text-[#202923]">
                {editing ? 'Edit Product' : 'Add Product'}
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
                  Product Name *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Masala Dosa"
                  className="w-full px-3 py-2 rounded-[5px] border border-[#E5EAE6] text-[13.5px] focus:outline-none focus:border-[#16A34A]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12.5px] font-medium text-[#202923] mb-1">
                    Product Code / SKU
                  </label>
                  <input
                    type="text"
                    value={sku}
                    onChange={(e) => setSku(e.target.value)}
                    placeholder="e.g. HTL-01"
                    className="w-full px-3 py-2 rounded-[5px] border border-[#E5EAE6] text-[13.5px] focus:outline-none focus:border-[#16A34A]"
                  />
                </div>
                <div>
                  <label className="block text-[12.5px] font-medium text-[#202923] mb-1">
                    Current Stock
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                    placeholder="0"
                    className="w-full px-3 py-2 rounded-[5px] border border-[#E5EAE6] text-[13.5px] tabular-nums focus:outline-none focus:border-[#16A34A]"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12.5px] font-medium text-[#202923] mb-1">
                    Price *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="0.00"
                    className="w-full px-3 py-2 rounded-[5px] border border-[#E5EAE6] text-[13.5px] tabular-nums focus:outline-none focus:border-[#16A34A]"
                  />
                </div>
                <div>
                  <label className="block text-[12.5px] font-medium text-[#202923] mb-1">
                    GST % (Optional)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    max="100"
                    value={gstRate}
                    onChange={(e) => setGstRate(e.target.value)}
                    placeholder="18"
                    className="w-full px-3 py-2 rounded-[5px] border border-[#E5EAE6] text-[13.5px] tabular-nums focus:outline-none focus:border-[#16A34A]"
                  />
                </div>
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
                  {saving ? 'Saving...' : editing ? 'Save Changes' : 'Add Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Quick Add Stock Modal */}
      {stockModalProduct && (
        <div className="fixed inset-0 z-40 bg-[#202923]/30 flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-[#FFFFFF] border border-[#E5EAE6] rounded-[8px] overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#E5EAE6] flex items-center justify-between">
              <h2 className="text-[15px] font-semibold text-[#202923]">
                Add Stock — {stockModalProduct.name}
              </h2>
              <button
                type="button"
                onClick={() => setStockModalProduct(null)}
                className="p-1 rounded-[5px] text-[#737D75] hover:text-[#202923] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleQuickAddStock} className="p-5 space-y-4">
              <div className="flex justify-between text-[13px]">
                <span className="text-[#737D75]">Current Stock</span>
                <span className="font-semibold text-[#202923] tabular-nums">
                  {stockModalProduct.stock ?? 0}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12.5px] font-medium text-[#202923] mb-1">
                    Add Quantity *
                  </label>
                  <input
                    type="number"
                    step="1"
                    required
                    value={addQty}
                    onChange={(e) => setAddQty(e.target.value)}
                    placeholder="e.g. 25"
                    className="w-full px-3 py-2 rounded-[5px] border border-[#E5EAE6] text-[13.5px] tabular-nums focus:outline-none focus:border-[#16A34A]"
                  />
                </div>
                <div>
                  <label className="block text-[12.5px] font-medium text-[#202923] mb-1">
                    Date
                  </label>
                  <input
                    type="date"
                    value={addDate}
                    onChange={(e) => setAddDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-[5px] border border-[#E5EAE6] text-[13.5px] focus:outline-none focus:border-[#16A34A]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[12.5px] font-medium text-[#202923] mb-1">
                  Note / Reason
                </label>
                <input
                  type="text"
                  value={addReason}
                  onChange={(e) => setAddReason(e.target.value)}
                  className="w-full px-3 py-2 rounded-[5px] border border-[#E5EAE6] text-[13.5px] focus:outline-none focus:border-[#16A34A]"
                />
              </div>
              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setStockModalProduct(null)}
                  className="px-3.5 py-2 rounded-[5px] border border-[#E5EAE6] text-[13.5px] font-medium text-[#202923] hover:bg-[#F8FAF9] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={addingStock}
                  className="px-4 py-2 rounded-[5px] bg-[#16A34A] hover:bg-[#15803D] text-[#FFFFFF] text-[13.5px] font-medium cursor-pointer disabled:opacity-60"
                >
                  {addingStock ? 'Saving...' : 'Update Stock'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Product"
        message={`Are you sure you want to delete "${deleteTarget?.name || ''}"? This action cannot be undone.`}
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
