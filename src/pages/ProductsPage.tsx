import React, { useMemo, useState } from 'react';
import { Plus, Search, Pencil, Trash2, X } from 'lucide-react';
import { Product } from '../types';
import { api } from '../api/client';
import { formatCurrency } from '../utils/format';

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
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [price, setPrice] = useState('');
  const [gstRate, setGstRate] = useState('');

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
    setError('');
    setModalOpen(true);
  };

  const openEdit = (product: Product) => {
    setEditing(product);
    setName(product.name);
    setSku(product.sku);
    setPrice(String(product.price));
    setGstRate(String(product.gstRate ?? 0));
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

  const handleDelete = async (product: Product) => {
    if (!window.confirm(`Delete product "${product.name}"?`)) return;
    await api.deleteProduct(product.id);
    await onRefresh();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-[20px] font-bold text-[#202923] tracking-tight">Products</h1>
          <p className="text-[13.5px] text-[#737D75] mt-0.5">
            Manage reusable products and services for invoices and quotations.
          </p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[5px] bg-[#16A34A] hover:bg-[#15803D] text-[#FFFFFF] text-[13.5px] font-medium cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Add Product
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
                <th className="py-2.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5EAE6] text-[13.5px]">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-[#737D75]">
                    {search ? 'No matching products found.' : 'No products added yet.'}
                  </td>
                </tr>
              ) : (
                filtered.map((product) => (
                  <tr key={product.id} className="hover:bg-[#F8FAF9]">
                    <td className="py-2.5 px-4 font-medium text-[#202923]">{product.name}</td>
                    <td className="py-2.5 px-4 text-[#737D75] tabular-nums">
                      {product.sku || '—'}
                    </td>
                    <td className="py-2.5 px-4 text-right font-semibold text-[#202923] tabular-nums">
                      {formatCurrency(product.price)}
                    </td>
                    <td className="py-2.5 px-4 text-right text-[#737D75] tabular-nums">
                      {product.gstRate ? `${product.gstRate}%` : '0%'}
                    </td>
                    <td className="py-2.5 px-4 text-right">
                      <div className="inline-flex items-center gap-1">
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
                          onClick={() => handleDelete(product)}
                          className="p-1.5 rounded-[5px] text-[#737D75] hover:text-[#DC2626] hover:bg-[#FEF2F2] cursor-pointer"
                          title="Delete Product"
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
                  placeholder="e.g. POS Thermal Printer"
                  className="w-full px-3 py-2 rounded-[5px] border border-[#E5EAE6] text-[13.5px] focus:outline-none focus:border-[#16A34A]"
                />
              </div>
              <div>
                <label className="block text-[12.5px] font-medium text-[#202923] mb-1">
                  Product Code / SKU
                </label>
                <input
                  type="text"
                  value={sku}
                  onChange={(e) => setSku(e.target.value)}
                  placeholder="e.g. HW-PRT-80"
                  className="w-full px-3 py-2 rounded-[5px] border border-[#E5EAE6] text-[13.5px] focus:outline-none focus:border-[#16A34A]"
                />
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
    </div>
  );
};
