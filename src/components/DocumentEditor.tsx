import React, { useEffect, useMemo, useState } from 'react';
import { Plus, Search, Trash2, Eye, Save, RotateCcw, Printer, AlertTriangle, X } from 'lucide-react';
import {
  CompanySettings,
  Customer,
  DiscountType,
  Invoice,
  LineItem,
  Product,
  Quotation,
} from '../types';
import { api } from '../api/client';
import { calculateDocumentTotals, formatCurrency, round2 } from '../utils/format';
import { printThermal80mm } from '../utils/thermalPrint';
import { StatusBadge } from './StatusBadge';

interface DocumentEditorProps {
  mode: 'invoice' | 'quotation';
  customers: Customer[];
  products: Product[];
  settings: CompanySettings;
  onSaved: (doc: Invoice | Quotation) => Promise<void>;
  onPreview: (doc: Invoice | Quotation) => void;
  onCancel?: () => void;
}

export const DocumentEditor: React.FC<DocumentEditorProps> = ({
  mode,
  customers,
  products,
  settings,
  onSaved,
  onPreview,
  onCancel,
}) => {
  const isInvoice = mode === 'invoice';

  const [docNumber, setDocNumber] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [validUntil, setValidUntil] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 14);
    return d.toISOString().slice(0, 10);
  });

  const [customerId, setCustomerId] = useState<string | null>(null);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [customerGstin, setCustomerGstin] = useState('');
  const [customerSearch, setCustomerSearch] = useState('');
  const [showCustomerList, setShowCustomerList] = useState(false);

  const [productSearch, setProductSearch] = useState('');
  const [showProductList, setShowProductList] = useState(false);

  const [items, setItems] = useState<LineItem[]>([]);
  const [applyGst, setApplyGst] = useState<boolean>(settings.defaultGstEnabled);
  const [discountType, setDiscountType] = useState<DiscountType>('amount');
  const [discountValue, setDiscountValue] = useState<number>(0);
  const [paymentMode, setPaymentMode] = useState<'Paid' | 'Unpaid' | 'Partial'>('Unpaid');
  const [amountPaid, setAmountPaid] = useState<number>(0);
  const [notes, setNotes] = useState('');

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [stockAlert, setStockAlert] = useState<{ title: string; message: string } | null>(null);

  const loadNextNumber = async () => {
    if (isInvoice) {
      const res = await api.getNextInvoiceNumber();
      setDocNumber(res.invoiceNumber);
    } else {
      const res = await api.getNextQuotationNumber();
      setDocNumber(res.quotationNumber);
    }
  };

  useEffect(() => {
    loadNextNumber();
    setApplyGst(settings.defaultGstEnabled);
  }, [mode, settings.defaultGstEnabled, settings.invoicePrefix, settings.quotationPrefix]);

  const filteredCustomers = useMemo(() => {
    const q = customerSearch.trim().toLowerCase();
    if (!q) return customers.slice(0, 8);
    return customers
      .filter((c) => c.name.toLowerCase().includes(q) || c.phone.toLowerCase().includes(q))
      .slice(0, 8);
  }, [customers, customerSearch]);

  const filteredProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase();
    if (!q) return products.slice(0, 10);
    return products
      .filter((p) => p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q))
      .slice(0, 10);
  }, [products, productSearch]);

  const totals = useMemo(
    () => calculateDocumentTotals(items, applyGst, discountType, discountValue),
    [items, applyGst, discountType, discountValue]
  );

  // Keep amountPaid synced when paymentMode is Paid or Unpaid
  useEffect(() => {
    if (!isInvoice) return;
    if (paymentMode === 'Paid') {
      setAmountPaid(totals.grandTotal);
    } else if (paymentMode === 'Unpaid') {
      setAmountPaid(0);
    }
  }, [isInvoice, paymentMode, totals.grandTotal]);

  const clampedPaid =
    paymentMode === 'Paid'
      ? totals.grandTotal
      : paymentMode === 'Unpaid'
      ? 0
      : Math.min(totals.grandTotal, Math.max(0, Number(amountPaid) || 0));

  const balanceDue = round2(Math.max(0, totals.grandTotal - clampedPaid));
  const paymentStatus =
    totals.grandTotal <= 0 || clampedPaid >= totals.grandTotal - 0.01
      ? 'Paid'
      : clampedPaid > 0
      ? 'Partial'
      : 'Unpaid';

  const selectCustomer = (c: Customer) => {
    setCustomerId(c.id);
    setCustomerName(c.name);
    setCustomerPhone(c.phone);
    setCustomerAddress(c.address);
    setCustomerGstin(c.gstin);
    setCustomerSearch('');
    setShowCustomerList(false);
  };

  const addProductItem = (product: Product) => {
    const available = Number(product.stock) || 0;
    if (isInvoice && available <= 0) {
      setProductSearch('');
      setShowProductList(false);
      setStockAlert({
        title: 'No Stock Available',
        message: `"${product.name}" is currently Sold Out (0 in stock). Please add stock in Products before generating a bill.`,
      });
      return;
    }

    const existingItem = items.find((i) => i.productId === product.id);
    if (isInvoice && existingItem && existingItem.quantity + 1 > available) {
      setProductSearch('');
      setShowProductList(false);
      setStockAlert({
        title: 'Insufficient Stock',
        message: `Only ${available} unit(s) of "${product.name}" available in stock.`,
      });
      return;
    }

    setItems((prev) => {
      const existingIdx = prev.findIndex((i) => i.productId === product.id);
      if (existingIdx !== -1) {
        const updated = [...prev];
        const qty = updated[existingIdx].quantity + 1;
        updated[existingIdx] = {
          ...updated[existingIdx],
          quantity: qty,
          lineTotal: round2(qty * updated[existingIdx].unitPrice),
        };
        return updated;
      }
      return [
        ...prev,
        {
          id: `row-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          productId: product.id,
          name: product.name,
          sku: product.sku,
          quantity: 1,
          unitPrice: product.price,
          gstRate: product.gstRate ?? settings.defaultGstRate ?? 18,
          lineTotal: product.price,
        },
      ];
    });
    setProductSearch('');
    setShowProductList(false);
  };

  const addCustomItem = () => {
    setItems((prev) => [
      ...prev,
      {
        id: `row-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        productId: null,
        name: '',
        sku: '',
        quantity: 1,
        unitPrice: 0,
        gstRate: settings.defaultGstRate ?? 18,
        lineTotal: 0,
      },
    ]);
  };

  const updateItem = (id: string, patch: Partial<LineItem>) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        let nextPatch = { ...patch };
        if (isInvoice && item.productId && patch.quantity !== undefined) {
          const prod = products.find((p) => p.id === item.productId);
          const available = Number(prod?.stock) || 0;
          if (patch.quantity > available) {
            setStockAlert({
              title: 'Insufficient Stock',
              message:
                available <= 0
                  ? `"${item.name}" is Sold Out (0 in stock).`
                  : `Only ${available} unit(s) of "${item.name}" available in stock.`,
            });
            nextPatch.quantity = Math.max(0, available);
          }
        }
        const next = { ...item, ...nextPatch };
        next.lineTotal = round2((Number(next.quantity) || 0) * (Number(next.unitPrice) || 0));
        return next;
      })
    );
  };

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  const resetForm = async () => {
    setCustomerId(null);
    setCustomerName('');
    setCustomerPhone('');
    setCustomerAddress('');
    setCustomerGstin('');
    setItems([]);
    setDiscountValue(0);
    setPaymentMode('Unpaid');
    setAmountPaid(0);
    setNotes('');
    setError('');
    await loadNextNumber();
  };

  const buildDraftDocument = (): Invoice | Quotation => {
    const base = {
      id: 'preview',
      date,
      customerId,
      customerName: customerName.trim() || 'Walk-in Customer',
      customerPhone: customerPhone.trim(),
      customerAddress: customerAddress.trim(),
      customerGstin: customerGstin.trim().toUpperCase(),
      items,
      applyGst,
      discountType,
      discountValue,
      subtotal: totals.subtotal,
      discountAmount: totals.discountAmount,
      gstAmount: totals.gstAmount,
      grandTotal: totals.grandTotal,
      notes,
    };
    if (isInvoice) {
      return {
        ...base,
        invoiceNumber: docNumber,
        amountPaid: clampedPaid,
        balanceDue,
        paymentStatus,
      } as Invoice;
    }
    return {
      ...base,
      quotationNumber: docNumber,
      validUntil,
      status: 'Sent',
    } as Quotation;
  };

  const handleSave = async () => {
    setError('');
    setSuccessMsg('');
    if (!customerName.trim()) {
      setError('Please enter or select a customer name.');
      return;
    }
    if (items.length === 0) {
      setError('Please add at least one product or line item.');
      return;
    }
    if (items.some((i) => !i.name.trim())) {
      setError('All line items must have a product or item name.');
      return;
    }

    if (isInvoice) {
      for (const item of items) {
        if (item.productId) {
          const prod = products.find((p) => p.id === item.productId);
          const available = Number(prod?.stock) || 0;
          if (available <= 0) {
            setStockAlert({
              title: 'No Stock Available',
              message: `"${item.name}" is Sold Out (0 in stock). Please remove it or add stock first.`,
            });
            return;
          }
          if (item.quantity > available) {
            setStockAlert({
              title: 'Insufficient Stock',
              message: `Only ${available} unit(s) of "${item.name}" available in stock.`,
            });
            return;
          }
        }
      }
    }

    setSaving(true);
    try {
      let saved: Invoice | Quotation;
      if (isInvoice) {
        saved = await api.createInvoice({
          invoiceNumber: docNumber,
          date,
          customerId,
          customerName: customerName.trim(),
          customerPhone: customerPhone.trim(),
          customerAddress: customerAddress.trim(),
          customerGstin: customerGstin.trim().toUpperCase(),
          items,
          applyGst,
          discountType,
          discountValue,
          subtotal: totals.subtotal,
          discountAmount: totals.discountAmount,
          gstAmount: totals.gstAmount,
          grandTotal: totals.grandTotal,
          amountPaid: clampedPaid,
          notes,
        });
      } else {
        saved = await api.createQuotation({
          quotationNumber: docNumber,
          date,
          validUntil,
          customerId,
          customerName: customerName.trim(),
          customerPhone: customerPhone.trim(),
          customerAddress: customerAddress.trim(),
          customerGstin: customerGstin.trim().toUpperCase(),
          items,
          applyGst,
          discountType,
          discountValue,
          subtotal: totals.subtotal,
          discountAmount: totals.discountAmount,
          gstAmount: totals.gstAmount,
          grandTotal: totals.grandTotal,
          status: 'Sent',
          notes,
        });
      }
      await onSaved(saved);
      setSuccessMsg(`${isInvoice ? 'Invoice' : 'Quotation'} ${docNumber} saved.`);
      setTimeout(() => setSuccessMsg(''), 3500);
      await resetForm();
      if (isInvoice) {
        printThermal80mm('invoice', saved as Invoice, settings);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to save';
      if (msg.toLowerCase().includes('stock') || msg.toLowerCase().includes('sold out')) {
        setStockAlert({ title: 'No Stock Available', message: msg });
      } else {
        setError(msg);
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-[19px] sm:text-[20px] font-bold text-[#202923] tracking-tight">
            {isInvoice ? 'Create Bill' : 'Create Quotation'}
          </h1>
          <p className="text-[13px] sm:text-[13.5px] text-[#737D75] mt-0.5">
            {isInvoice
              ? 'Generate a GST-ready tax invoice and set payment status.'
              : 'Prepare a quotation that can be printed, downloaded, or converted to an invoice.'}
          </p>
        </div>

        <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="px-3 py-2 rounded-[5px] border border-[#E5EAE6] bg-[#FFFFFF] text-[13px] font-medium text-[#202923] hover:bg-[#F8FAF9] cursor-pointer"
            >
              Back to List
            </button>
          )}
          <button
            type="button"
            onClick={resetForm}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-[5px] border border-[#E5EAE6] bg-[#FFFFFF] text-[13px] font-medium text-[#737D75] hover:text-[#202923] hover:bg-[#F8FAF9] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
          <button
            type="button"
            onClick={() => onPreview(buildDraftDocument())}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-[5px] border border-[#E5EAE6] bg-[#FFFFFF] text-[13px] font-medium text-[#202923] hover:bg-[#F8FAF9] cursor-pointer"
          >
            <Eye className="w-4 h-4 text-[#737D75]" />
            Preview / PDF
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="col-span-2 sm:col-span-1 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-[5px] bg-[#16A34A] hover:bg-[#15803D] text-[#FFFFFF] text-[13.5px] font-medium cursor-pointer disabled:opacity-60"
          >
            {isInvoice ? <Printer className="w-4 h-4" /> : <Save className="w-4 h-4" />}
            {saving ? 'Saving...' : isInvoice ? 'Print' : 'Save Quotation'}
          </button>
        </div>
      </div>

      {error && (
        <div className="px-4 py-2.5 rounded-[6px] bg-[#FEF2F2] border border-[#FECACA] text-[#DC2626] text-[13px]">
          {error}
        </div>
      )}
      {successMsg && (
        <div className="px-4 py-2.5 rounded-[6px] bg-[#F0FDF4] border border-[#BBF7D0] text-[#15803D] text-[13px] font-medium">
          {successMsg}
        </div>
      )}

      {/* Document & Customer Details */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-5">
        <div className="bg-[#FFFFFF] border border-[#E5EAE6] rounded-[8px] p-4 space-y-3.5">
          <h2 className="text-[14.5px] font-semibold text-[#202923]">
            {isInvoice ? 'Invoice Details' : 'Quotation Details'}
          </h2>
          <div className="grid grid-cols-2 lg:grid-cols-1 gap-3">
            <div>
              <label className="block text-[12.5px] font-medium text-[#737D75] mb-1">
                {isInvoice ? 'Invoice Number' : 'Quotation Number'}
              </label>
              <input
                type="text"
                value={docNumber}
                onChange={(e) => setDocNumber(e.target.value)}
                className="w-full px-3 py-2 rounded-[5px] border border-[#E5EAE6] text-[13.5px] font-semibold tabular-nums focus:outline-none focus:border-[#16A34A]"
              />
            </div>
            <div>
              <label className="block text-[12.5px] font-medium text-[#737D75] mb-1">
                {isInvoice ? 'Invoice Date' : 'Quotation Date'}
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2 rounded-[5px] border border-[#E5EAE6] text-[13.5px] focus:outline-none focus:border-[#16A34A]"
              />
            </div>
            {!isInvoice && (
              <div className="col-span-2 lg:col-span-1">
                <label className="block text-[12.5px] font-medium text-[#737D75] mb-1">
                  Valid Until
                </label>
                <input
                  type="date"
                  value={validUntil}
                  onChange={(e) => setValidUntil(e.target.value)}
                  className="w-full px-3 py-2 rounded-[5px] border border-[#E5EAE6] text-[13.5px] focus:outline-none focus:border-[#16A34A]"
                />
              </div>
            )}
          </div>
        </div>

        {/* Customer Details */}
        <div className="lg:col-span-2 bg-[#FFFFFF] border border-[#E5EAE6] rounded-[8px] p-4 space-y-3.5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <h2 className="text-[14.5px] font-semibold text-[#202923]">Customer Information</h2>
            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 text-[#737D75] absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={customerSearch}
                onFocus={() => setShowCustomerList(true)}
                onBlur={() => setTimeout(() => setShowCustomerList(false), 180)}
                onChange={(e) => {
                  setCustomerSearch(e.target.value);
                  setShowCustomerList(true);
                }}
                placeholder="Select saved customer..."
                className="w-full pl-8 pr-3 py-2 sm:py-1.5 rounded-[5px] border border-[#E5EAE6] text-[13px] focus:outline-none focus:border-[#16A34A]"
              />
              {showCustomerList && filteredCustomers.length > 0 && (
                <div className="absolute z-20 left-0 right-0 mt-1 bg-[#FFFFFF] border border-[#E5EAE6] rounded-[6px] max-h-52 overflow-y-auto divide-y divide-[#E5EAE6]">
                  {filteredCustomers.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onMouseDown={() => selectCustomer(c)}
                      className="w-full text-left px-3 py-2.5 hover:bg-[#F0FDF4] cursor-pointer"
                    >
                      <div className="text-[13px] font-medium text-[#202923]">{c.name}</div>
                      <div className="text-[11.5px] text-[#737D75]">
                        {c.phone || 'No phone'} {c.gstin ? `· ${c.gstin}` : ''}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[12.5px] font-medium text-[#737D75] mb-1">
                Customer Name *
              </label>
              <input
                type="text"
                value={customerName}
                onChange={(e) => {
                  setCustomerName(e.target.value);
                  setCustomerId(null);
                }}
                placeholder="Customer or business name"
                className="w-full px-3 py-2 rounded-[5px] border border-[#E5EAE6] text-[13.5px] focus:outline-none focus:border-[#16A34A]"
              />
            </div>
            <div>
              <label className="block text-[12.5px] font-medium text-[#737D75] mb-1">
                Phone Number
              </label>
              <input
                type="text"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="+91 98..."
                className="w-full px-3 py-2 rounded-[5px] border border-[#E5EAE6] text-[13.5px] focus:outline-none focus:border-[#16A34A]"
              />
            </div>
            <div>
              <label className="block text-[12.5px] font-medium text-[#737D75] mb-1">
                Address
              </label>
              <input
                type="text"
                value={customerAddress}
                onChange={(e) => setCustomerAddress(e.target.value)}
                placeholder="Billing address"
                className="w-full px-3 py-2 rounded-[5px] border border-[#E5EAE6] text-[13.5px] focus:outline-none focus:border-[#16A34A]"
              />
            </div>
            <div>
              <label className="block text-[12.5px] font-medium text-[#737D75] mb-1">
                GSTIN (Optional)
              </label>
              <input
                type="text"
                value={customerGstin}
                onChange={(e) => setCustomerGstin(e.target.value.toUpperCase())}
                placeholder="Customer GSTIN"
                className="w-full px-3 py-2 rounded-[5px] border border-[#E5EAE6] text-[13.5px] uppercase focus:outline-none focus:border-[#16A34A]"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Product Selection & Line Items */}
      <div className="bg-[#FFFFFF] border border-[#E5EAE6] rounded-[8px]">
        <div className="p-4 border-b border-[#E5EAE6] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-[14.5px] font-semibold text-[#202923]">Products &amp; Line Items</h2>

          <div className="flex flex-col sm:flex-row sm:items-center gap-2">
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-[#737D75] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={productSearch}
                onFocus={() => setShowProductList(true)}
                onBlur={() => setTimeout(() => setShowProductList(false), 180)}
                onChange={(e) => {
                  setProductSearch(e.target.value);
                  setShowProductList(true);
                }}
                placeholder="Search products by name or SKU..."
                className="w-full pl-9 pr-3 py-2 sm:py-1.5 rounded-[5px] border border-[#E5EAE6] text-[13.5px] focus:outline-none focus:border-[#16A34A]"
              />
              {showProductList && filteredProducts.length > 0 && (
                <div className="absolute z-20 left-0 right-0 mt-1 bg-[#FFFFFF] border border-[#E5EAE6] rounded-[6px] max-h-60 overflow-y-auto divide-y divide-[#E5EAE6]">
                  {filteredProducts.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onMouseDown={() => addProductItem(p)}
                      className="w-full text-left px-3 py-2.5 hover:bg-[#F0FDF4] flex items-center justify-between gap-2 cursor-pointer"
                    >
                      <div className="min-w-0">
                        <div className="text-[13px] font-medium text-[#202923] truncate">
                          {p.name}
                        </div>
                        <div className="text-[11.5px] text-[#737D75] flex items-center gap-1.5 flex-wrap">
                          <span>{p.sku || 'No SKU'} &middot; GST {p.gstRate || 0}%</span>
                          {(Number(p.stock) || 0) <= 0 ? (
                            <span className="px-1.5 py-0.2 rounded-[4px] bg-[#FEF2F2] text-[#DC2626] border border-[#FECACA] text-[10.5px] font-semibold">
                              Sold Out
                            </span>
                          ) : (
                            <span className="text-[#15803D] font-medium">
                              Stock: {p.stock}
                            </span>
                          )}
                        </div>
                      </div>
                      <span className="text-[13px] font-semibold text-[#16A34A] tabular-nums shrink-0">
                        {formatCurrency(p.price)}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={addCustomItem}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 sm:py-1.5 rounded-[5px] border border-[#E5EAE6] bg-[#FFFFFF] hover:bg-[#F8FAF9] text-[13px] font-medium text-[#202923] cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 text-[#16A34A]" />
              Custom Item
            </button>
          </div>
        </div>

        {/* Mobile Card View (< md) */}
        <div className="md:hidden divide-y divide-[#E5EAE6]">
          {items.length === 0 ? (
            <div className="py-8 px-4 text-center text-[13px] text-[#737D75]">
              Search and select products above, or tap &ldquo;Custom Item&rdquo; to add rows.
            </div>
          ) : (
            items.map((item) => {
              const isFixedProduct = Boolean(item.productId);
              return (
                <div key={item.id} className="p-4 space-y-3">
                  <div className="flex items-start gap-2">
                    <div className="flex-1 min-w-0">
                      <label className="block text-[11.5px] font-medium text-[#737D75] mb-1">
                        Item Description
                      </label>
                      {isFixedProduct ? (
                        <div className="px-3 py-2 rounded-[5px] border border-[#E5EAE6] bg-[#F8FAF9] text-[13.5px] font-medium text-[#202923]">
                          {item.name}
                        </div>
                      ) : (
                        <input
                          type="text"
                          value={item.name}
                          onChange={(e) => updateItem(item.id, { name: e.target.value })}
                          placeholder="Enter item name"
                          className="w-full px-3 py-2 rounded-[5px] border border-[#E5EAE6] text-[13.5px] focus:outline-none focus:border-[#16A34A]"
                        />
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      className="mt-6 p-2 rounded-[5px] border border-[#E5EAE6] text-[#737D75] hover:text-[#DC2626] hover:bg-[#FEF2F2] cursor-pointer"
                      title="Remove item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className={`grid ${applyGst ? 'grid-cols-3' : 'grid-cols-2'} gap-2.5`}>
                    <div>
                      <label className="block text-[11.5px] font-medium text-[#737D75] mb-1">
                        Qty
                      </label>
                      <input
                        type="number"
                        min="1"
                        step="1"
                        value={item.quantity}
                        onChange={(e) =>
                          updateItem(item.id, { quantity: Math.max(0, Number(e.target.value) || 0) })
                        }
                        className="w-full px-2.5 py-2 rounded-[5px] border border-[#E5EAE6] text-[13.5px] text-right tabular-nums focus:outline-none focus:border-[#16A34A]"
                      />
                    </div>

                    <div>
                      <label className="block text-[11.5px] font-medium text-[#737D75] mb-1">
                        Unit Price
                      </label>
                      {isFixedProduct ? (
                        <div className="w-full px-2.5 py-2 rounded-[5px] border border-[#E5EAE6] bg-[#F8FAF9] text-[13.5px] text-right font-medium text-[#202923] tabular-nums">
                          {formatCurrency(item.unitPrice)}
                        </div>
                      ) : (
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={item.unitPrice}
                          onChange={(e) =>
                            updateItem(item.id, {
                              unitPrice: Math.max(0, Number(e.target.value) || 0),
                            })
                          }
                          className="w-full px-2.5 py-2 rounded-[5px] border border-[#E5EAE6] text-[13.5px] text-right tabular-nums focus:outline-none focus:border-[#16A34A]"
                        />
                      )}
                    </div>

                    {applyGst && (
                      <div>
                        <label className="block text-[11.5px] font-medium text-[#737D75] mb-1">
                          GST %
                        </label>
                        {isFixedProduct ? (
                          <div className="w-full px-2.5 py-2 rounded-[5px] border border-[#E5EAE6] bg-[#F8FAF9] text-[13.5px] text-right text-[#737D75] tabular-nums">
                            {item.gstRate}%
                          </div>
                        ) : (
                          <input
                            type="number"
                            min="0"
                            max="100"
                            step="0.01"
                            value={item.gstRate}
                            onChange={(e) =>
                              updateItem(item.id, {
                                gstRate: Math.max(0, Number(e.target.value) || 0),
                              })
                            }
                            className="w-full px-2.5 py-2 rounded-[5px] border border-[#E5EAE6] text-[13.5px] text-right tabular-nums focus:outline-none focus:border-[#16A34A]"
                          />
                        )}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-1 text-[13px]">
                    <span className="text-[#737D75]">Line Subtotal</span>
                    <span className="font-semibold text-[#202923] tabular-nums">
                      {formatCurrency(item.quantity * item.unitPrice)}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Desktop Table View (>= md) */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E5EAE6] bg-[#F8FAF9] text-[12px] font-semibold text-[#737D75]">
                <th className="py-2.5 px-4">Item Description</th>
                <th className="py-2.5 px-3 w-24 text-right">Qty</th>
                <th className="py-2.5 px-3 w-36 text-right">Unit Price</th>
                {applyGst && <th className="py-2.5 px-3 w-24 text-right">GST %</th>}
                <th className="py-2.5 px-4 w-36 text-right">Subtotal</th>
                <th className="py-2.5 px-3 w-12"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5EAE6] text-[13.5px]">
              {items.length === 0 ? (
                <tr>
                  <td colSpan={applyGst ? 6 : 5} className="py-8 text-center text-[#737D75]">
                    Search and select products above, or click &ldquo;Custom Item&rdquo; to add rows.
                  </td>
                </tr>
              ) : (
                items.map((item) => {
                  const isFixedProduct = Boolean(item.productId);
                  return (
                    <tr key={item.id}>
                      <td className="py-2 px-4">
                        {isFixedProduct ? (
                          <div className="px-2.5 py-1.5 rounded-[5px] bg-[#F8FAF9] border border-[#E5EAE6] text-[13.5px] font-medium text-[#202923]">
                            {item.name}
                          </div>
                        ) : (
                          <input
                            type="text"
                            value={item.name}
                            onChange={(e) => updateItem(item.id, { name: e.target.value })}
                            placeholder="Item name"
                            className="w-full px-2.5 py-1.5 rounded-[5px] border border-[#E5EAE6] text-[13.5px] focus:outline-none focus:border-[#16A34A]"
                          />
                        )}
                      </td>
                      <td className="py-2 px-3">
                        <input
                          type="number"
                          min="1"
                          step="1"
                          value={item.quantity}
                          onChange={(e) =>
                            updateItem(item.id, {
                              quantity: Math.max(0, Number(e.target.value) || 0),
                            })
                          }
                          className="w-full px-2.5 py-1.5 rounded-[5px] border border-[#E5EAE6] text-[13.5px] text-right tabular-nums focus:outline-none focus:border-[#16A34A]"
                        />
                      </td>
                      <td className="py-2 px-3">
                        {isFixedProduct ? (
                          <div className="w-full px-2.5 py-1.5 rounded-[5px] bg-[#F8FAF9] border border-[#E5EAE6] text-[13.5px] text-right font-medium text-[#202923] tabular-nums">
                            {formatCurrency(item.unitPrice)}
                          </div>
                        ) : (
                          <input
                            type="number"
                            min="0"
                            step="0.01"
                            value={item.unitPrice}
                            onChange={(e) =>
                              updateItem(item.id, {
                                unitPrice: Math.max(0, Number(e.target.value) || 0),
                              })
                            }
                            className="w-full px-2.5 py-1.5 rounded-[5px] border border-[#E5EAE6] text-[13.5px] text-right tabular-nums focus:outline-none focus:border-[#16A34A]"
                          />
                        )}
                      </td>
                      {applyGst && (
                        <td className="py-2 px-3">
                          {isFixedProduct ? (
                            <div className="w-full px-2.5 py-1.5 rounded-[5px] bg-[#F8FAF9] border border-[#E5EAE6] text-[13.5px] text-right text-[#737D75] tabular-nums">
                              {item.gstRate}%
                            </div>
                          ) : (
                            <input
                              type="number"
                              min="0"
                              max="100"
                              step="0.01"
                              value={item.gstRate}
                              onChange={(e) =>
                                updateItem(item.id, {
                                  gstRate: Math.max(0, Number(e.target.value) || 0),
                                })
                              }
                              className="w-full px-2.5 py-1.5 rounded-[5px] border border-[#E5EAE6] text-[13.5px] text-right tabular-nums focus:outline-none focus:border-[#16A34A]"
                            />
                          )}
                        </td>
                      )}
                      <td className="py-2 px-4 text-right font-semibold text-[#202923] tabular-nums">
                        {formatCurrency(item.quantity * item.unitPrice)}
                      </td>
                      <td className="py-2 px-3 text-right">
                        <button
                          type="button"
                          onClick={() => removeItem(item.id)}
                          className="p-1.5 rounded-[5px] text-[#737D75] hover:text-[#DC2626] hover:bg-[#FEF2F2] cursor-pointer"
                          title="Remove item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Billing Calculations & Notes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5">
        <div className="bg-[#FFFFFF] border border-[#E5EAE6] rounded-[8px] p-4 space-y-3">
          <h3 className="text-[14px] font-semibold text-[#202923]">Options &amp; Notes</h3>

          <label className="flex items-center gap-2.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={applyGst}
              onChange={(e) => setApplyGst(e.target.checked)}
              className="w-4 h-4 accent-[#16A34A]"
            />
            <span className="text-[13.5px] font-medium text-[#202923]">
              Apply GST to this {isInvoice ? 'invoice' : 'quotation'}
            </span>
          </label>

          <div>
            <label className="block text-[12.5px] font-medium text-[#737D75] mb-1">
              Notes / Terms
            </label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Payment terms, delivery notes, or remarks..."
              className="w-full px-3 py-2 rounded-[5px] border border-[#E5EAE6] text-[13.5px] focus:outline-none focus:border-[#16A34A]"
            />
          </div>
        </div>

        <div className="bg-[#FFFFFF] border border-[#E5EAE6] rounded-[8px] p-4 space-y-3">
          <div className="flex items-center justify-between text-[13.5px]">
            <span className="text-[#737D75]">Subtotal</span>
            <span className="font-semibold text-[#202923] tabular-nums">
              {formatCurrency(totals.subtotal)}
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-[13.5px]">
            <span className="text-[#737D75]">Discount</span>
            <div className="flex items-center gap-2">
              <select
                value={discountType}
                onChange={(e) => setDiscountType(e.target.value as DiscountType)}
                className="px-2 py-1.5 rounded-[5px] border border-[#E5EAE6] text-[12.5px] bg-[#FFFFFF] focus:outline-none focus:border-[#16A34A]"
              >
                <option value="amount">₹</option>
                <option value="percent">%</option>
              </select>
              <input
                type="number"
                min="0"
                step="0.01"
                value={discountValue}
                onChange={(e) => setDiscountValue(Math.max(0, Number(e.target.value) || 0))}
                className="w-20 sm:w-24 px-2.5 py-1.5 rounded-[5px] border border-[#E5EAE6] text-[13px] text-right tabular-nums focus:outline-none focus:border-[#16A34A]"
              />
              <span className="min-w-[76px] text-right font-medium text-[#202923] tabular-nums">
                - {formatCurrency(totals.discountAmount)}
              </span>
            </div>
          </div>

          {applyGst && (
            <div className="flex items-center justify-between text-[13.5px]">
              <span className="text-[#737D75]">GST</span>
              <span className="font-semibold text-[#202923] tabular-nums">
                {formatCurrency(totals.gstAmount)}
              </span>
            </div>
          )}

          <div className="pt-2.5 border-t border-[#E5EAE6] flex items-center justify-between">
            <span className="text-[15px] font-bold text-[#202923]">Grand Total</span>
            <span className="text-[18px] font-bold text-[#16A34A] tabular-nums">
              {formatCurrency(totals.grandTotal)}
            </span>
          </div>

          {isInvoice && (
            <div className="pt-3 border-t border-[#E5EAE6] space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <span className="text-[13px] font-medium text-[#202923]">Payment Status</span>
                <div className="grid grid-cols-3 gap-1.5 sm:w-auto">
                  {(['Paid', 'Unpaid', 'Partial'] as const).map((status) => {
                    const active = paymentMode === status;
                    return (
                      <button
                        key={status}
                        type="button"
                        onClick={() => {
                          setPaymentMode(status);
                          if (status === 'Paid') setAmountPaid(totals.grandTotal);
                          if (status === 'Unpaid') setAmountPaid(0);
                        }}
                        className={`px-3 py-1.5 rounded-[5px] text-[12.5px] font-medium border cursor-pointer transition-colors ${
                          active
                            ? status === 'Unpaid'
                              ? 'bg-[#FEF2F2] text-[#DC2626] border-[#FECACA]'
                              : 'bg-[#F0FDF4] text-[#16A34A] border-[#16A34A]'
                            : 'bg-[#FFFFFF] text-[#737D75] border-[#E5EAE6] hover:bg-[#F8FAF9]'
                        }`}
                      >
                        {status}
                      </button>
                    );
                  })}
                </div>
              </div>

              {paymentMode === 'Partial' && (
                <div className="flex items-center justify-between gap-3 text-[13.5px]">
                  <span className="text-[#737D75]">Amount Paid</span>
                  <input
                    type="number"
                    min="0"
                    max={totals.grandTotal}
                    step="0.01"
                    value={amountPaid}
                    onChange={(e) => setAmountPaid(Math.max(0, Number(e.target.value) || 0))}
                    className="w-32 px-2.5 py-1.5 rounded-[5px] border border-[#E5EAE6] text-[13.5px] text-right font-semibold tabular-nums focus:outline-none focus:border-[#16A34A]"
                  />
                </div>
              )}

              <div className="flex items-center justify-between text-[13.5px]">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-[#202923]">Balance Due</span>
                  <StatusBadge status={paymentStatus} />
                </div>
                <span
                  className={`text-[15px] font-bold tabular-nums ${
                    balanceDue > 0 ? 'text-[#DC2626]' : 'text-[#16A34A]'
                  }`}
                >
                  {formatCurrency(balanceDue)}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* No Stock / Insufficient Stock Modal */}
      {stockAlert && (
        <div
          className="fixed inset-0 z-50 bg-[#202923]/30 flex items-center justify-center p-4"
          onClick={() => setStockAlert(null)}
        >
          <div
            className="w-full max-w-sm bg-[#FFFFFF] border border-[#E5EAE6] rounded-[8px] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
          >
            <div className="px-5 py-3.5 border-b border-[#E5EAE6] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-[6px] bg-[#FEF2F2] border border-[#FECACA] text-[#DC2626] flex items-center justify-center">
                  <AlertTriangle className="w-4 h-4" />
                </span>
                <h2 className="text-[15px] font-semibold text-[#202923]">{stockAlert.title}</h2>
              </div>
              <button
                type="button"
                onClick={() => setStockAlert(null)}
                className="p-1 rounded-[5px] text-[#737D75] hover:text-[#202923] cursor-pointer"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="px-5 py-4">
              <p className="text-[13.5px] text-[#737D75] leading-relaxed">{stockAlert.message}</p>
            </div>
            <div className="px-5 py-3 bg-[#F8FAF9] border-t border-[#E5EAE6] flex justify-end">
              <button
                type="button"
                onClick={() => setStockAlert(null)}
                className="px-4 py-1.5 rounded-[5px] bg-[#16A34A] hover:bg-[#15803D] text-[#FFFFFF] text-[13px] font-medium cursor-pointer"
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
