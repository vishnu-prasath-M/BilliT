import express from 'express';
import cors from 'cors';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { store, generateId, getNextNumber } from './store.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json({ limit: '5mb' }));

function computePaymentStatus(grandTotal, amountPaid) {
  const paid = Number(amountPaid) || 0;
  const total = Number(grandTotal) || 0;
  if (total <= 0 || paid >= total - 0.01) return 'Paid';
  if (paid > 0) return 'Partial';
  return 'Unpaid';
}

async function deductStockForInvoice(invoice) {
  if (!Array.isArray(invoice.items)) return;
  for (const item of invoice.items) {
    const qty = Number(item.quantity) || 0;
    if (item.productId && qty > 0) {
      await store.adjustStock(
        item.productId,
        -qty,
        `Bill Generated (${invoice.invoiceNumber})`,
        invoice.date
      );
    }
  }
}

const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

app.get('/api/health', (_req, res) => {
  const hasDb = Boolean(
    process.env.DATABASE_URL || process.env.POSTGRES_URL || process.env.NEON_DATABASE_URL
  );
  res.json({
    ok: true,
    service: 'bill-it-api',
    database: hasDb ? 'neon-postgres' : 'local-json',
  });
});

// Dashboard summary
app.get(
  '/api/dashboard',
  asyncHandler(async (_req, res) => {
    const [invoices, customers] = await Promise.all([store.getInvoices(), store.getCustomers()]);
    const totalSales = invoices.reduce((sum, inv) => sum + (Number(inv.grandTotal) || 0), 0);
    const totalInvoices = invoices.length;
    const pendingPayments = invoices.reduce(
      (sum, inv) => sum + Math.max(0, Number(inv.balanceDue) || 0),
      0
    );
    const totalCustomers = customers.length;

    const recentInvoices = invoices.slice(0, 5);
    const recentTransactions = invoices
      .filter((inv) => Number(inv.amountPaid) > 0)
      .slice(0, 5)
      .map((inv) => ({
        id: inv.id,
        invoiceNumber: inv.invoiceNumber,
        customerName: inv.customerName,
        date: inv.date,
        amountPaid: inv.amountPaid,
        grandTotal: inv.grandTotal,
        paymentStatus: inv.paymentStatus,
      }));

    res.json({
      summary: {
        totalSales,
        totalInvoices,
        pendingPayments,
        totalCustomers,
      },
      recentInvoices,
      recentTransactions,
    });
  })
);

// Settings
app.get(
  '/api/settings',
  asyncHandler(async (_req, res) => {
    res.json(await store.getSettings());
  })
);

app.put(
  '/api/settings',
  asyncHandler(async (req, res) => {
    res.json(await store.updateSettings(req.body));
  })
);

// Products
app.get(
  '/api/products',
  asyncHandler(async (_req, res) => {
    res.json(await store.getProducts());
  })
);

app.post(
  '/api/products',
  asyncHandler(async (req, res) => {
    const { name, sku, price, gstRate, stock } = req.body;
    if (!name || price === undefined) {
      return res.status(400).json({ error: 'Product name and price are required.' });
    }
    const product = {
      id: generateId('prod'),
      name: String(name).trim(),
      sku: String(sku || '').trim(),
      price: Number(price) || 0,
      gstRate: gstRate === '' || gstRate === null || gstRate === undefined ? 0 : Number(gstRate),
      stock: Number(stock) || 0,
      createdAt: new Date().toISOString(),
    };
    const created = await store.createProduct(product);
    if (created.stock > 0) {
      await store.adjustStock(created.id, 0, 'Opening Stock');
    }
    res.status(201).json(created);
  })
);

app.put(
  '/api/products/:id',
  asyncHandler(async (req, res) => {
    const { name, sku, price, gstRate, stock } = req.body;
    const patch = {};
    if (name !== undefined) patch.name = String(name).trim();
    if (sku !== undefined) patch.sku = String(sku).trim();
    if (price !== undefined) patch.price = Number(price) || 0;
    if (gstRate !== undefined) {
      patch.gstRate = gstRate === '' || gstRate === null ? 0 : Number(gstRate);
    }
    if (stock !== undefined) patch.stock = Number(stock) || 0;
    const updated = await store.updateProduct(req.params.id, patch);
    if (!updated) return res.status(404).json({ error: 'Product not found.' });
    res.json(updated);
  })
);

// Stocks & Daily Stock Check
app.get(
  '/api/stocks/logs',
  asyncHandler(async (req, res) => {
    const date = typeof req.query.date === 'string' && req.query.date ? req.query.date : undefined;
    res.json(await store.getStockLogs(date));
  })
);

app.post(
  '/api/stocks/add',
  asyncHandler(async (req, res) => {
    const { productId, quantity, date, reason } = req.body;
    const qty = Number(quantity);
    if (!productId || !Number.isFinite(qty) || qty === 0) {
      return res.status(400).json({ error: 'Product and a non-zero quantity are required.' });
    }
    const result = await store.adjustStock(
      productId,
      qty,
      String(reason || 'Daily Stock Add').trim(),
      date || new Date().toISOString().slice(0, 10)
    );
    if (!result) return res.status(404).json({ error: 'Product not found.' });
    res.status(201).json(result);
  })
);

app.delete(
  '/api/products/:id',
  asyncHandler(async (req, res) => {
    const deleted = await store.deleteProduct(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Product not found.' });
    res.json({ deleted: true });
  })
);

// Customers
app.get(
  '/api/customers',
  asyncHandler(async (_req, res) => {
    res.json(await store.getCustomers());
  })
);

app.post(
  '/api/customers',
  asyncHandler(async (req, res) => {
    const { name, phone, address, gstin } = req.body;
    if (!name) {
      return res.status(400).json({ error: 'Customer name is required.' });
    }
    const customer = {
      id: generateId('cust'),
      name: String(name).trim(),
      phone: String(phone || '').trim(),
      address: String(address || '').trim(),
      gstin: String(gstin || '').trim().toUpperCase(),
      createdAt: new Date().toISOString(),
    };
    res.status(201).json(await store.createCustomer(customer));
  })
);

app.put(
  '/api/customers/:id',
  asyncHandler(async (req, res) => {
    const { name, phone, address, gstin } = req.body;
    const patch = {};
    if (name !== undefined) patch.name = String(name).trim();
    if (phone !== undefined) patch.phone = String(phone).trim();
    if (address !== undefined) patch.address = String(address).trim();
    if (gstin !== undefined) patch.gstin = String(gstin).trim().toUpperCase();
    const updated = await store.updateCustomer(req.params.id, patch);
    if (!updated) return res.status(404).json({ error: 'Customer not found.' });
    res.json(updated);
  })
);

app.delete(
  '/api/customers/:id',
  asyncHandler(async (req, res) => {
    const deleted = await store.deleteCustomer(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Customer not found.' });
    res.json({ deleted: true });
  })
);

app.get(
  '/api/customers/:id/history',
  asyncHandler(async (req, res) => {
    const [customer, allInvoices] = await Promise.all([
      store.getCustomerById(req.params.id),
      store.getInvoices(),
    ]);
    if (!customer) return res.status(404).json({ error: 'Customer not found.' });
    const invoices = allInvoices
      .filter(
        (inv) =>
          inv.customerId === customer.id ||
          inv.customerName.toLowerCase() === customer.name.toLowerCase()
      )
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    res.json({ customer, invoices });
  })
);

// Invoices
app.get(
  '/api/invoices/next-number',
  asyncHandler(async (_req, res) => {
    const [settings, invoices] = await Promise.all([store.getSettings(), store.getInvoices()]);
    const prefix = settings.invoicePrefix || 'INV';
    res.json({ invoiceNumber: getNextNumber(invoices, 'invoiceNumber', prefix) });
  })
);

app.get(
  '/api/invoices',
  asyncHandler(async (_req, res) => {
    res.json(await store.getInvoices());
  })
);

app.get(
  '/api/invoices/:id',
  asyncHandler(async (req, res) => {
    const invoice = await store.getInvoiceById(req.params.id);
    if (!invoice) return res.status(404).json({ error: 'Invoice not found.' });
    res.json(invoice);
  })
);

app.post(
  '/api/invoices',
  asyncHandler(async (req, res) => {
    const data = req.body;
    const [settings, invoices, customers, products] = await Promise.all([
      store.getSettings(),
      store.getInvoices(),
      store.getCustomers(),
      store.getProducts(),
    ]);

    const items = Array.isArray(data.items) ? data.items : [];
    for (const item of items) {
      if (item.productId) {
        const prod = products.find((p) => p.id === item.productId);
        if (prod) {
          const available = Number(prod.stock) || 0;
          const requested = Number(item.quantity) || 0;
          if (available <= 0) {
            return res.status(400).json({
              error: `${prod.name} is out of stock (Sold Out). Please add stock before billing.`,
            });
          }
          if (requested > available) {
            return res.status(400).json({
              error: `Only ${available} unit(s) of ${prod.name} available in stock.`,
            });
          }
        }
      }
    }

    const prefix = settings.invoicePrefix || 'INV';
    const invoiceNumber = data.invoiceNumber || getNextNumber(invoices, 'invoiceNumber', prefix);
    const grandTotal = Number(data.grandTotal) || 0;
    const amountPaid = Math.min(grandTotal, Math.max(0, Number(data.amountPaid) || 0));
    const balanceDue = Math.max(0, Number((grandTotal - amountPaid).toFixed(2)));
    const paymentStatus = computePaymentStatus(grandTotal, amountPaid);

    let customerId = data.customerId || null;
    if (!customerId && data.customerName && String(data.customerName).trim()) {
      const existing = customers.find(
        (c) => c.name.toLowerCase() === String(data.customerName).trim().toLowerCase()
      );
      if (existing) {
        customerId = existing.id;
      } else {
        const newCustomer = {
          id: generateId('cust'),
          name: String(data.customerName).trim(),
          phone: String(data.customerPhone || '').trim(),
          address: String(data.customerAddress || '').trim(),
          gstin: String(data.customerGstin || '').trim().toUpperCase(),
          createdAt: new Date().toISOString(),
        };
        await store.createCustomer(newCustomer);
        customerId = newCustomer.id;
      }
    }

    const invoice = {
      id: generateId('inv'),
      invoiceNumber,
      date: data.date || new Date().toISOString().slice(0, 10),
      customerId,
      customerName: String(data.customerName || 'Walk-in Customer').trim(),
      customerPhone: String(data.customerPhone || '').trim(),
      customerAddress: String(data.customerAddress || '').trim(),
      customerGstin: String(data.customerGstin || '').trim().toUpperCase(),
      items,
      applyGst: Boolean(data.applyGst),
      discountType: data.discountType === 'percent' ? 'percent' : 'amount',
      discountValue: Number(data.discountValue) || 0,
      subtotal: Number(data.subtotal) || 0,
      discountAmount: Number(data.discountAmount) || 0,
      gstAmount: Number(data.gstAmount) || 0,
      grandTotal,
      amountPaid,
      balanceDue,
      paymentStatus,
      stockDeducted: true,
      notes: String(data.notes || ''),
      createdAt: new Date().toISOString(),
    };

    const created = await store.createInvoice(invoice);
    await deductStockForInvoice(created);
    res.status(201).json(created);
  })
);

app.put(
  '/api/invoices/:id',
  asyncHandler(async (req, res) => {
    const existing = await store.getInvoiceById(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Invoice not found.' });
    const data = req.body;
    const grandTotal = data.grandTotal !== undefined ? Number(data.grandTotal) : existing.grandTotal;
    const amountPaid =
      data.amountPaid !== undefined
        ? Math.min(grandTotal, Math.max(0, Number(data.amountPaid) || 0))
        : existing.amountPaid;
    const balanceDue = Math.max(0, Number((grandTotal - amountPaid).toFixed(2)));
    const paymentStatus = computePaymentStatus(grandTotal, amountPaid);

    const willDeductNow = paymentStatus === 'Paid' && !existing.stockDeducted;
    const updated = await store.updateInvoice(req.params.id, {
      ...data,
      grandTotal,
      amountPaid,
      balanceDue,
      paymentStatus,
      stockDeducted: existing.stockDeducted || willDeductNow,
    });
    if (willDeductNow && updated) {
      await deductStockForInvoice(updated);
    }
    res.json(updated);
  })
);

app.delete(
  '/api/invoices/:id',
  asyncHandler(async (req, res) => {
    const deleted = await store.deleteInvoice(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Invoice not found.' });
    res.json({ deleted: true });
  })
);

// Quotations
app.get(
  '/api/quotations/next-number',
  asyncHandler(async (_req, res) => {
    const [settings, quotations] = await Promise.all([store.getSettings(), store.getQuotations()]);
    const prefix = settings.quotationPrefix || 'QTN';
    res.json({ quotationNumber: getNextNumber(quotations, 'quotationNumber', prefix) });
  })
);

app.get(
  '/api/quotations',
  asyncHandler(async (_req, res) => {
    res.json(await store.getQuotations());
  })
);

app.post(
  '/api/quotations',
  asyncHandler(async (req, res) => {
    const data = req.body;
    const [settings, quotations] = await Promise.all([store.getSettings(), store.getQuotations()]);
    const prefix = settings.quotationPrefix || 'QTN';
    const quotationNumber = data.quotationNumber || getNextNumber(quotations, 'quotationNumber', prefix);

    const quotation = {
      id: generateId('qtn'),
      quotationNumber,
      date: data.date || new Date().toISOString().slice(0, 10),
      validUntil: data.validUntil || '',
      customerId: data.customerId || null,
      customerName: String(data.customerName || 'Walk-in Customer').trim(),
      customerPhone: String(data.customerPhone || '').trim(),
      customerAddress: String(data.customerAddress || '').trim(),
      customerGstin: String(data.customerGstin || '').trim().toUpperCase(),
      items: Array.isArray(data.items) ? data.items : [],
      applyGst: Boolean(data.applyGst),
      discountType: data.discountType === 'percent' ? 'percent' : 'amount',
      discountValue: Number(data.discountValue) || 0,
      subtotal: Number(data.subtotal) || 0,
      discountAmount: Number(data.discountAmount) || 0,
      gstAmount: Number(data.gstAmount) || 0,
      grandTotal: Number(data.grandTotal) || 0,
      status: data.status || 'Sent',
      convertedInvoiceId: null,
      convertedInvoiceNumber: null,
      notes: String(data.notes || ''),
      createdAt: new Date().toISOString(),
    };

    res.status(201).json(await store.createQuotation(quotation));
  })
);

app.put(
  '/api/quotations/:id',
  asyncHandler(async (req, res) => {
    const updated = await store.updateQuotation(req.params.id, req.body);
    if (!updated) return res.status(404).json({ error: 'Quotation not found.' });
    res.json(updated);
  })
);

app.delete(
  '/api/quotations/:id',
  asyncHandler(async (req, res) => {
    const deleted = await store.deleteQuotation(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Quotation not found.' });
    res.json({ deleted: true });
  })
);

app.post(
  '/api/quotations/:id/convert',
  asyncHandler(async (req, res) => {
    const quotation = await store.getQuotationById(req.params.id);
    if (!quotation) return res.status(404).json({ error: 'Quotation not found.' });

    const [settings, invoices] = await Promise.all([store.getSettings(), store.getInvoices()]);
    const invPrefix = settings.invoicePrefix || 'INV';
    const invoiceNumber = getNextNumber(invoices, 'invoiceNumber', invPrefix);
    const grandTotal = Number(quotation.grandTotal) || 0;

    const invoice = {
      id: generateId('inv'),
      invoiceNumber,
      date: new Date().toISOString().slice(0, 10),
      customerId: quotation.customerId || null,
      customerName: quotation.customerName,
      customerPhone: quotation.customerPhone,
      customerAddress: quotation.customerAddress,
      customerGstin: quotation.customerGstin,
      items: quotation.items.map((item) => ({ ...item, id: generateId('item') })),
      applyGst: quotation.applyGst,
      discountType: quotation.discountType,
      discountValue: quotation.discountValue,
      subtotal: quotation.subtotal,
      discountAmount: quotation.discountAmount,
      gstAmount: quotation.gstAmount,
      grandTotal,
      amountPaid: 0,
      balanceDue: grandTotal,
      paymentStatus: grandTotal <= 0 ? 'Paid' : 'Unpaid',
      notes: quotation.notes || `Converted from ${quotation.quotationNumber}`,
      createdAt: new Date().toISOString(),
    };

    const [createdInvoice, updatedQuotation] = await Promise.all([
      store.createInvoice(invoice),
      store.updateQuotation(quotation.id, {
        status: 'Converted',
        convertedInvoiceId: invoice.id,
        convertedInvoiceNumber: invoice.invoiceNumber,
      }),
    ]);

    res.status(201).json({ invoice: createdInvoice, quotation: updatedQuotation });
  })
);

app.use((err, _req, res, _next) => {
  console.error('API Error:', err);
  res.status(500).json({ error: err?.message || 'Internal server error' });
});

// Serve built frontend when running locally in production mode
if (!process.env.VERCEL) {
  const distDir = path.join(__dirname, '..', 'dist');
  if (fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, () => {
    console.log(`Bill iT server running on http://localhost:${PORT}`);
  });
}

export default app;
