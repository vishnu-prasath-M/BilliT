import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { neon } from '@neondatabase/serverless';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.join(__dirname, 'data');
const DB_PATH = path.join(DATA_DIR, 'db.json');

export const DEFAULT_DB = {
  settings: {
    companyName: 'Bill iT.',
    companyLogo: '/company-logo.svg',
    address: '42, MG Road, Indiranagar, Bengaluru, Karnataka 560038',
    phone: '+91 98450 12345',
    email: 'accounts@billit.in',
    gstin: '29AABCU9603R1ZM',
    invoicePrefix: 'INV',
    quotationPrefix: 'QTN',
    defaultGstEnabled: true,
    defaultGstRate: 18,
    upiId: 'billit@icici',
  },
  products: [
    {
      id: 'prod-1',
      name: 'Cloud Accounting License (Annual)',
      sku: 'BIT-CAL-01',
      price: 12000,
      gstRate: 18,
      createdAt: '2026-11-10T09:00:00.000Z',
    },
    {
      id: 'prod-2',
      name: 'POS Thermal Printer 80mm',
      sku: 'HW-PRT-80',
      price: 6500,
      gstRate: 18,
      createdAt: '2026-11-12T10:30:00.000Z',
    },
    {
      id: 'prod-3',
      name: 'Barcode Scanner Wireless',
      sku: 'HW-BCS-02',
      price: 3200,
      gstRate: 18,
      createdAt: '2026-11-15T11:15:00.000Z',
    },
    {
      id: 'prod-4',
      name: 'Thermal Paper Rolls (Pack of 20)',
      sku: 'SUP-TPR-20',
      price: 850,
      gstRate: 12,
      createdAt: '2026-11-18T14:00:00.000Z',
    },
    {
      id: 'prod-5',
      name: 'On-Site Setup & Training',
      sku: 'SRV-SET-01',
      price: 4500,
      gstRate: 18,
      createdAt: '2026-11-20T16:00:00.000Z',
    },
  ],
  customers: [
    {
      id: 'cust-1',
      name: 'Apex Retail Mart',
      phone: '+91 98112 44556',
      address: '18, Brigade Road, Bengaluru 560001',
      gstin: '29AAACA1234B1Z5',
      createdAt: '2026-11-05T08:30:00.000Z',
    },
    {
      id: 'cust-2',
      name: 'GreenLeaf Organics',
      phone: '+91 99001 77889',
      address: '74, Jayanagar 4th Block, Bengaluru 560011',
      gstin: '29AABCG5678D1Z2',
      createdAt: '2026-11-08T12:00:00.000Z',
    },
    {
      id: 'cust-3',
      name: 'Metro Stationery & Prints',
      phone: '+91 97410 33221',
      address: '5, Commercial Street, Bengaluru 560001',
      gstin: '',
      createdAt: '2026-11-14T15:20:00.000Z',
    },
  ],
  invoices: [
    {
      id: 'inv-1',
      invoiceNumber: 'INV-0001',
      date: '2026-12-08',
      customerId: 'cust-1',
      customerName: 'Apex Retail Mart',
      customerPhone: '+91 98112 44556',
      customerAddress: '18, Brigade Road, Bengaluru 560001',
      customerGstin: '29AAACA1234B1Z5',
      items: [
        {
          id: 'item-101',
          productId: 'prod-1',
          name: 'Cloud Accounting License (Annual)',
          sku: 'BIT-CAL-01',
          quantity: 1,
          unitPrice: 12000,
          gstRate: 18,
          lineTotal: 12000,
        },
        {
          id: 'item-102',
          productId: 'prod-2',
          name: 'POS Thermal Printer 80mm',
          sku: 'HW-PRT-80',
          quantity: 2,
          unitPrice: 6500,
          gstRate: 18,
          lineTotal: 13000,
        },
      ],
      applyGst: true,
      discountType: 'amount',
      discountValue: 0,
      subtotal: 25000,
      discountAmount: 0,
      gstAmount: 4500,
      grandTotal: 29500,
      amountPaid: 29500,
      balanceDue: 0,
      paymentStatus: 'Paid',
      notes: 'Thank you for your business.',
      createdAt: '2026-12-08T10:15:00.000Z',
    },
    {
      id: 'inv-2',
      invoiceNumber: 'INV-0002',
      date: '2026-12-11',
      customerId: 'cust-2',
      customerName: 'GreenLeaf Organics',
      customerPhone: '+91 99001 77889',
      customerAddress: '74, Jayanagar 4th Block, Bengaluru 560011',
      customerGstin: '29AABCG5678D1Z2',
      items: [
        {
          id: 'item-201',
          productId: 'prod-3',
          name: 'Barcode Scanner Wireless',
          sku: 'HW-BCS-02',
          quantity: 3,
          unitPrice: 3200,
          gstRate: 18,
          lineTotal: 9600,
        },
        {
          id: 'item-202',
          productId: 'prod-5',
          name: 'On-Site Setup & Training',
          sku: 'SRV-SET-01',
          quantity: 1,
          unitPrice: 4500,
          gstRate: 18,
          lineTotal: 4500,
        },
      ],
      applyGst: true,
      discountType: 'amount',
      discountValue: 500,
      subtotal: 14100,
      discountAmount: 500,
      gstAmount: 2448,
      grandTotal: 16048,
      amountPaid: 10000,
      balanceDue: 6048,
      paymentStatus: 'Partial',
      notes: 'Balance due within 15 days.',
      createdAt: '2026-12-11T14:30:00.000Z',
    },
    {
      id: 'inv-3',
      invoiceNumber: 'INV-0003',
      date: '2026-12-14',
      customerId: 'cust-3',
      customerName: 'Metro Stationery & Prints',
      customerPhone: '+91 97410 33221',
      customerAddress: '5, Commercial Street, Bengaluru 560001',
      customerGstin: '',
      items: [
        {
          id: 'item-301',
          productId: 'prod-4',
          name: 'Thermal Paper Rolls (Pack of 20)',
          sku: 'SUP-TPR-20',
          quantity: 5,
          unitPrice: 850,
          gstRate: 12,
          lineTotal: 4250,
        },
      ],
      applyGst: true,
      discountType: 'amount',
      discountValue: 0,
      subtotal: 4250,
      discountAmount: 0,
      gstAmount: 510,
      grandTotal: 4760,
      amountPaid: 0,
      balanceDue: 4760,
      paymentStatus: 'Unpaid',
      notes: '',
      createdAt: '2026-12-14T11:45:00.000Z',
    },
  ],
  quotations: [
    {
      id: 'qtn-1',
      quotationNumber: 'QTN-0001',
      date: '2026-12-13',
      validUntil: '2026-12-27',
      customerId: 'cust-2',
      customerName: 'GreenLeaf Organics',
      customerPhone: '+91 99001 77889',
      customerAddress: '74, Jayanagar 4th Block, Bengaluru 560011',
      customerGstin: '29AABCG5678D1Z2',
      items: [
        {
          id: 'qitem-1',
          productId: 'prod-1',
          name: 'Cloud Accounting License (Annual)',
          sku: 'BIT-CAL-01',
          quantity: 2,
          unitPrice: 12000,
          gstRate: 18,
          lineTotal: 24000,
        },
        {
          id: 'qitem-2',
          productId: 'prod-2',
          name: 'POS Thermal Printer 80mm',
          sku: 'HW-PRT-80',
          quantity: 2,
          unitPrice: 6500,
          gstRate: 18,
          lineTotal: 13000,
        },
      ],
      applyGst: true,
      discountType: 'percent',
      discountValue: 5,
      subtotal: 37000,
      discountAmount: 1850,
      gstAmount: 6327,
      grandTotal: 41477,
      status: 'Sent',
      convertedInvoiceId: null,
      convertedInvoiceNumber: null,
      notes: 'Quotation valid for 14 days from issue date.',
      createdAt: '2026-12-13T09:20:00.000Z',
    },
  ],
};

export function generateId(prefix) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function getNextNumber(items, field, prefix) {
  let maxNum = 0;
  const escaped = prefix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`^${escaped}-(\\d+)$`, 'i');
  for (const item of items) {
    const val = item[field] || '';
    const match = val.match(regex);
    if (match) {
      const n = parseInt(match[1], 10);
      if (n > maxNum) maxNum = n;
    } else {
      const fallback = val.match(/(\d+)$/);
      if (fallback) {
        const n = parseInt(fallback[1], 10);
        if (n > maxNum) maxNum = n;
      }
    }
  }
  return `${prefix}-${String(maxNum + 1).padStart(4, '0')}`;
}

// --- Local JSON File Fallback (when DATABASE_URL is not set) ---
function ensureLocalDb() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    fs.writeFileSync(DB_PATH, JSON.stringify(DEFAULT_DB, null, 2), 'utf-8');
  }
}

function readLocalDb() {
  ensureLocalDb();
  return JSON.parse(fs.readFileSync(DB_PATH, 'utf-8'));
}

function writeLocalDb(data) {
  ensureLocalDb();
  const tmpPath = `${DB_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf-8');
  fs.renameSync(tmpPath, DB_PATH);
}

// --- Neon Postgres Store (when DATABASE_URL is set) ---
let schemaPromise = null;

function getDatabaseUrl() {
  return (
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL ||
    process.env.NEON_DATABASE_URL ||
    ''
  );
}

function getSql() {
  const url = getDatabaseUrl();
  if (!url) {
    if (process.env.VERCEL) {
      throw new Error(
        'DATABASE_URL is not configured in Vercel Environment Variables. Add DATABASE_URL and redeploy.'
      );
    }
    return null;
  }
  return neon(url);
}

async function ensureNeonSchema(sql) {
  if (!schemaPromise) {
    schemaPromise = (async () => {
      await sql`
        CREATE TABLE IF NOT EXISTS settings (
          id INTEGER PRIMARY KEY,
          company_name TEXT NOT NULL DEFAULT '',
          company_logo TEXT NOT NULL DEFAULT '/bill-it-logo.svg',
          address TEXT NOT NULL DEFAULT '',
          phone TEXT NOT NULL DEFAULT '',
          email TEXT NOT NULL DEFAULT '',
          gstin TEXT NOT NULL DEFAULT '',
          invoice_prefix TEXT NOT NULL DEFAULT 'INV',
          quotation_prefix TEXT NOT NULL DEFAULT 'QTN',
          default_gst_enabled BOOLEAN NOT NULL DEFAULT TRUE,
          default_gst_rate NUMERIC NOT NULL DEFAULT 18,
          upi_id TEXT NOT NULL DEFAULT ''
        )
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS products (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          sku TEXT NOT NULL DEFAULT '',
          price NUMERIC NOT NULL DEFAULT 0,
          gst_rate NUMERIC NOT NULL DEFAULT 0,
          stock NUMERIC NOT NULL DEFAULT 0,
          created_at TEXT NOT NULL
        )
      `;
      await sql`ALTER TABLE products ADD COLUMN IF NOT EXISTS stock NUMERIC NOT NULL DEFAULT 0`;
      await sql`
        CREATE TABLE IF NOT EXISTS stock_logs (
          id TEXT PRIMARY KEY,
          product_id TEXT NOT NULL,
          product_name TEXT NOT NULL,
          change_qty NUMERIC NOT NULL,
          previous_stock NUMERIC NOT NULL,
          new_stock NUMERIC NOT NULL,
          reason TEXT NOT NULL,
          date TEXT NOT NULL,
          created_at TEXT NOT NULL
        )
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS customers (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          phone TEXT NOT NULL DEFAULT '',
          address TEXT NOT NULL DEFAULT '',
          gstin TEXT NOT NULL DEFAULT '',
          created_at TEXT NOT NULL
        )
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS invoices (
          id TEXT PRIMARY KEY,
          invoice_number TEXT NOT NULL,
          date TEXT NOT NULL,
          customer_id TEXT,
          customer_name TEXT NOT NULL,
          customer_phone TEXT NOT NULL DEFAULT '',
          customer_address TEXT NOT NULL DEFAULT '',
          customer_gstin TEXT NOT NULL DEFAULT '',
          items JSONB NOT NULL DEFAULT '[]'::jsonb,
          apply_gst BOOLEAN NOT NULL DEFAULT TRUE,
          discount_type TEXT NOT NULL DEFAULT 'amount',
          discount_value NUMERIC NOT NULL DEFAULT 0,
          subtotal NUMERIC NOT NULL DEFAULT 0,
          discount_amount NUMERIC NOT NULL DEFAULT 0,
          gst_amount NUMERIC NOT NULL DEFAULT 0,
          grand_total NUMERIC NOT NULL DEFAULT 0,
          amount_paid NUMERIC NOT NULL DEFAULT 0,
          balance_due NUMERIC NOT NULL DEFAULT 0,
          payment_status TEXT NOT NULL DEFAULT 'Unpaid',
          stock_deducted BOOLEAN NOT NULL DEFAULT FALSE,
          notes TEXT NOT NULL DEFAULT '',
          created_at TEXT NOT NULL
        )
      `;
      await sql`ALTER TABLE invoices ADD COLUMN IF NOT EXISTS stock_deducted BOOLEAN NOT NULL DEFAULT FALSE`;
      await sql`
        CREATE TABLE IF NOT EXISTS quotations (
          id TEXT PRIMARY KEY,
          quotation_number TEXT NOT NULL,
          date TEXT NOT NULL,
          valid_until TEXT NOT NULL DEFAULT '',
          customer_id TEXT,
          customer_name TEXT NOT NULL,
          customer_phone TEXT NOT NULL DEFAULT '',
          customer_address TEXT NOT NULL DEFAULT '',
          customer_gstin TEXT NOT NULL DEFAULT '',
          items JSONB NOT NULL DEFAULT '[]'::jsonb,
          apply_gst BOOLEAN NOT NULL DEFAULT TRUE,
          discount_type TEXT NOT NULL DEFAULT 'amount',
          discount_value NUMERIC NOT NULL DEFAULT 0,
          subtotal NUMERIC NOT NULL DEFAULT 0,
          discount_amount NUMERIC NOT NULL DEFAULT 0,
          gst_amount NUMERIC NOT NULL DEFAULT 0,
          grand_total NUMERIC NOT NULL DEFAULT 0,
          status TEXT NOT NULL DEFAULT 'Sent',
          converted_invoice_id TEXT,
          converted_invoice_number TEXT,
          notes TEXT NOT NULL DEFAULT '',
          created_at TEXT NOT NULL
        )
      `;

      // Seed default data once if settings table is empty
      const existing = await sql`SELECT id FROM settings WHERE id = 1`;
      if (existing.length === 0) {
        const s = DEFAULT_DB.settings;
        await sql`
          INSERT INTO settings (
            id, company_name, company_logo, address, phone, email, gstin,
            invoice_prefix, quotation_prefix, default_gst_enabled, default_gst_rate, upi_id
          ) VALUES (
            1, ${s.companyName}, ${s.companyLogo}, ${s.address}, ${s.phone}, ${s.email}, ${s.gstin},
            ${s.invoicePrefix}, ${s.quotationPrefix}, ${s.defaultGstEnabled}, ${s.defaultGstRate}, ${s.upiId}
          )
        `;
        for (const p of DEFAULT_DB.products) {
          await sql`
            INSERT INTO products (id, name, sku, price, gst_rate, created_at)
            VALUES (${p.id}, ${p.name}, ${p.sku}, ${p.price}, ${p.gstRate}, ${p.createdAt})
            ON CONFLICT (id) DO NOTHING
          `;
        }
        for (const c of DEFAULT_DB.customers) {
          await sql`
            INSERT INTO customers (id, name, phone, address, gstin, created_at)
            VALUES (${c.id}, ${c.name}, ${c.phone}, ${c.address}, ${c.gstin}, ${c.createdAt})
            ON CONFLICT (id) DO NOTHING
          `;
        }
        for (const inv of DEFAULT_DB.invoices) {
          await sql`
            INSERT INTO invoices (
              id, invoice_number, date, customer_id, customer_name, customer_phone,
              customer_address, customer_gstin, items, apply_gst, discount_type, discount_value,
              subtotal, discount_amount, gst_amount, grand_total, amount_paid, balance_due,
              payment_status, notes, created_at
            ) VALUES (
              ${inv.id}, ${inv.invoiceNumber}, ${inv.date}, ${inv.customerId}, ${inv.customerName},
              ${inv.customerPhone}, ${inv.customerAddress}, ${inv.customerGstin},
              ${JSON.stringify(inv.items)}::jsonb, ${inv.applyGst}, ${inv.discountType},
              ${inv.discountValue}, ${inv.subtotal}, ${inv.discountAmount}, ${inv.gstAmount},
              ${inv.grandTotal}, ${inv.amountPaid}, ${inv.balanceDue}, ${inv.paymentStatus},
              ${inv.notes}, ${inv.createdAt}
            ) ON CONFLICT (id) DO NOTHING
          `;
        }
        for (const q of DEFAULT_DB.quotations) {
          await sql`
            INSERT INTO quotations (
              id, quotation_number, date, valid_until, customer_id, customer_name,
              customer_phone, customer_address, customer_gstin, items, apply_gst,
              discount_type, discount_value, subtotal, discount_amount, gst_amount,
              grand_total, status, converted_invoice_id, converted_invoice_number, notes, created_at
            ) VALUES (
              ${q.id}, ${q.quotationNumber}, ${q.date}, ${q.validUntil}, ${q.customerId},
              ${q.customerName}, ${q.customerPhone}, ${q.customerAddress}, ${q.customerGstin},
              ${JSON.stringify(q.items)}::jsonb, ${q.applyGst}, ${q.discountType},
              ${q.discountValue}, ${q.subtotal}, ${q.discountAmount}, ${q.gstAmount},
              ${q.grandTotal}, ${q.status}, ${q.convertedInvoiceId}, ${q.convertedInvoiceNumber},
              ${q.notes}, ${q.createdAt}
            ) ON CONFLICT (id) DO NOTHING
          `;
        }
      }
    })().catch((err) => {
      schemaPromise = null;
      throw err;
    });
  }
  await schemaPromise;
}

function mapSettings(row) {
  return {
    companyName: row.company_name,
    companyLogo: row.company_logo,
    address: row.address,
    phone: row.phone,
    email: row.email,
    gstin: row.gstin,
    invoicePrefix: row.invoice_prefix,
    quotationPrefix: row.quotation_prefix,
    defaultGstEnabled: Boolean(row.default_gst_enabled),
    defaultGstRate: Number(row.default_gst_rate),
    upiId: row.upi_id,
  };
}

function mapProduct(row) {
  return {
    id: row.id,
    name: row.name,
    sku: row.sku,
    price: Number(row.price),
    gstRate: Number(row.gst_rate),
    stock: Number(row.stock) || 0,
    createdAt: row.created_at,
  };
}

function mapCustomer(row) {
  return {
    id: row.id,
    name: row.name,
    phone: row.phone,
    address: row.address,
    gstin: row.gstin,
    createdAt: row.created_at,
  };
}

function mapInvoice(row) {
  return {
    id: row.id,
    invoiceNumber: row.invoice_number,
    date: row.date,
    customerId: row.customer_id,
    customerName: row.customer_name,
    customerPhone: row.customer_phone,
    customerAddress: row.customer_address,
    customerGstin: row.customer_gstin,
    items: typeof row.items === 'string' ? JSON.parse(row.items) : row.items,
    applyGst: Boolean(row.apply_gst),
    discountType: row.discount_type,
    discountValue: Number(row.discount_value),
    subtotal: Number(row.subtotal),
    discountAmount: Number(row.discount_amount),
    gstAmount: Number(row.gst_amount),
    grandTotal: Number(row.grand_total),
    amountPaid: Number(row.amount_paid),
    balanceDue: Number(row.balance_due),
    paymentStatus: row.payment_status,
    stockDeducted: Boolean(row.stock_deducted),
    notes: row.notes,
    createdAt: row.created_at,
  };
}

function mapStockLog(row) {
  return {
    id: row.id,
    productId: row.product_id,
    productName: row.product_name,
    changeQty: Number(row.change_qty),
    previousStock: Number(row.previous_stock),
    newStock: Number(row.new_stock),
    reason: row.reason,
    date: row.date,
    createdAt: row.created_at,
  };
}

function mapQuotation(row) {
  return {
    id: row.id,
    quotationNumber: row.quotation_number,
    date: row.date,
    validUntil: row.valid_until,
    customerId: row.customer_id,
    customerName: row.customer_name,
    customerPhone: row.customer_phone,
    customerAddress: row.customer_address,
    customerGstin: row.customer_gstin,
    items: typeof row.items === 'string' ? JSON.parse(row.items) : row.items,
    applyGst: Boolean(row.apply_gst),
    discountType: row.discount_type,
    discountValue: Number(row.discount_value),
    subtotal: Number(row.subtotal),
    discountAmount: Number(row.discount_amount),
    gstAmount: Number(row.gst_amount),
    grandTotal: Number(row.grand_total),
    status: row.status,
    convertedInvoiceId: row.converted_invoice_id,
    convertedInvoiceNumber: row.converted_invoice_number,
    notes: row.notes,
    createdAt: row.created_at,
  };
}

export const store = {
  async getSettings() {
    const sql = getSql();
    if (!sql) return readLocalDb().settings;
    await ensureNeonSchema(sql);
    const rows = await sql`SELECT * FROM settings WHERE id = 1`;
    return rows[0] ? mapSettings(rows[0]) : DEFAULT_DB.settings;
  },

  async updateSettings(patch) {
    const sql = getSql();
    if (!sql) {
      const db = readLocalDb();
      db.settings = { ...db.settings, ...patch };
      writeLocalDb(db);
      return db.settings;
    }
    await ensureNeonSchema(sql);
    const current = await this.getSettings();
    const next = { ...current, ...patch };
    await sql`
      UPDATE settings SET
        company_name = ${next.companyName},
        company_logo = ${next.companyLogo},
        address = ${next.address},
        phone = ${next.phone},
        email = ${next.email},
        gstin = ${next.gstin},
        invoice_prefix = ${next.invoicePrefix},
        quotation_prefix = ${next.quotationPrefix},
        default_gst_enabled = ${Boolean(next.defaultGstEnabled)},
        default_gst_rate = ${Number(next.defaultGstRate) || 0},
        upi_id = ${next.upiId}
      WHERE id = 1
    `;
    return next;
  },

  async getProducts() {
    const sql = getSql();
    if (!sql) return readLocalDb().products;
    await ensureNeonSchema(sql);
    const rows = await sql`SELECT * FROM products ORDER BY created_at DESC`;
    return rows.map(mapProduct);
  },

  async createProduct(product) {
    const sql = getSql();
    if (!sql) {
      const db = readLocalDb();
      db.products.unshift(product);
      writeLocalDb(db);
      return product;
    }
    await ensureNeonSchema(sql);
    await sql`
      INSERT INTO products (id, name, sku, price, gst_rate, stock, created_at)
      VALUES (${product.id}, ${product.name}, ${product.sku}, ${product.price}, ${product.gstRate}, ${Number(product.stock) || 0}, ${product.createdAt})
    `;
    return product;
  },

  async updateProduct(id, patch) {
    const sql = getSql();
    if (!sql) {
      const db = readLocalDb();
      const idx = db.products.findIndex((p) => p.id === id);
      if (idx === -1) return null;
      db.products[idx] = { ...db.products[idx], ...patch };
      writeLocalDb(db);
      return db.products[idx];
    }
    await ensureNeonSchema(sql);
    const rows = await sql`SELECT * FROM products WHERE id = ${id}`;
    if (rows.length === 0) return null;
    const next = { ...mapProduct(rows[0]), ...patch };
    await sql`
      UPDATE products SET name = ${next.name}, sku = ${next.sku}, price = ${next.price}, gst_rate = ${next.gstRate}, stock = ${Number(next.stock) || 0}
      WHERE id = ${id}
    `;
    return next;
  },

  async getStockLogs(date) {
    const sql = getSql();
    if (!sql) {
      const logs = readLocalDb().stockLogs || [];
      return date ? logs.filter((l) => l.date === date) : logs;
    }
    await ensureNeonSchema(sql);
    const rows = date
      ? await sql`SELECT * FROM stock_logs WHERE date = ${date} ORDER BY created_at DESC`
      : await sql`SELECT * FROM stock_logs ORDER BY created_at DESC LIMIT 200`;
    return rows.map(mapStockLog);
  },

  async adjustStock(productId, delta, reason, date) {
    const change = Number(delta) || 0;
    const logDate = date || new Date().toISOString().slice(0, 10);
    const now = new Date().toISOString();
    const sql = getSql();

    if (!sql) {
      const db = readLocalDb();
      const idx = db.products.findIndex((p) => p.id === productId);
      if (idx === -1) return null;
      const prev = Number(db.products[idx].stock) || 0;
      const nextStock = Math.max(0, Number((prev + change).toFixed(2)));
      db.products[idx].stock = nextStock;
      db.stockLogs = db.stockLogs || [];
      const log = {
        id: generateId('stk'),
        productId,
        productName: db.products[idx].name,
        changeQty: change,
        previousStock: prev,
        newStock: nextStock,
        reason,
        date: logDate,
        createdAt: now,
      };
      db.stockLogs.unshift(log);
      writeLocalDb(db);
      return { product: db.products[idx], log };
    }

    await ensureNeonSchema(sql);
    const rows = await sql`SELECT * FROM products WHERE id = ${productId}`;
    if (rows.length === 0) return null;
    const product = mapProduct(rows[0]);
    const prev = Number(product.stock) || 0;
    const nextStock = Math.max(0, Number((prev + change).toFixed(2)));

    await sql`UPDATE products SET stock = ${nextStock} WHERE id = ${productId}`;
    const log = {
      id: generateId('stk'),
      productId,
      productName: product.name,
      changeQty: change,
      previousStock: prev,
      newStock: nextStock,
      reason,
      date: logDate,
      createdAt: now,
    };
    await sql`
      INSERT INTO stock_logs (id, product_id, product_name, change_qty, previous_stock, new_stock, reason, date, created_at)
      VALUES (${log.id}, ${log.productId}, ${log.productName}, ${log.changeQty}, ${log.previousStock}, ${log.newStock}, ${log.reason}, ${log.date}, ${log.createdAt})
    `;
    return { product: { ...product, stock: nextStock }, log };
  },

  async deleteProduct(id) {
    const sql = getSql();
    if (!sql) {
      const db = readLocalDb();
      const next = db.products.filter((p) => p.id !== id);
      if (next.length === db.products.length) return false;
      db.products = next;
      writeLocalDb(db);
      return true;
    }
    await ensureNeonSchema(sql);
    const rows = await sql`DELETE FROM products WHERE id = ${id} RETURNING id`;
    return rows.length > 0;
  },

  async getCustomers() {
    const sql = getSql();
    if (!sql) return readLocalDb().customers;
    await ensureNeonSchema(sql);
    const rows = await sql`SELECT * FROM customers ORDER BY created_at DESC`;
    return rows.map(mapCustomer);
  },

  async getCustomerById(id) {
    const sql = getSql();
    if (!sql) return readLocalDb().customers.find((c) => c.id === id) || null;
    await ensureNeonSchema(sql);
    const rows = await sql`SELECT * FROM customers WHERE id = ${id}`;
    return rows[0] ? mapCustomer(rows[0]) : null;
  },

  async createCustomer(customer) {
    const sql = getSql();
    if (!sql) {
      const db = readLocalDb();
      db.customers.unshift(customer);
      writeLocalDb(db);
      return customer;
    }
    await ensureNeonSchema(sql);
    await sql`
      INSERT INTO customers (id, name, phone, address, gstin, created_at)
      VALUES (${customer.id}, ${customer.name}, ${customer.phone}, ${customer.address}, ${customer.gstin}, ${customer.createdAt})
    `;
    return customer;
  },

  async updateCustomer(id, patch) {
    const sql = getSql();
    if (!sql) {
      const db = readLocalDb();
      const idx = db.customers.findIndex((c) => c.id === id);
      if (idx === -1) return null;
      db.customers[idx] = { ...db.customers[idx], ...patch };
      writeLocalDb(db);
      return db.customers[idx];
    }
    await ensureNeonSchema(sql);
    const rows = await sql`SELECT * FROM customers WHERE id = ${id}`;
    if (rows.length === 0) return null;
    const next = { ...mapCustomer(rows[0]), ...patch };
    await sql`
      UPDATE customers SET name = ${next.name}, phone = ${next.phone}, address = ${next.address}, gstin = ${next.gstin}
      WHERE id = ${id}
    `;
    return next;
  },

  async deleteCustomer(id) {
    const sql = getSql();
    if (!sql) {
      const db = readLocalDb();
      const next = db.customers.filter((c) => c.id !== id);
      if (next.length === db.customers.length) return false;
      db.customers = next;
      writeLocalDb(db);
      return true;
    }
    await ensureNeonSchema(sql);
    const rows = await sql`DELETE FROM customers WHERE id = ${id} RETURNING id`;
    return rows.length > 0;
  },

  async getInvoices() {
    const sql = getSql();
    if (!sql) {
      return [...readLocalDb().invoices].sort(
        (a, b) => new Date(b.createdAt || b.date).getTime() - new Date(a.createdAt || a.date).getTime()
      );
    }
    await ensureNeonSchema(sql);
    const rows = await sql`SELECT * FROM invoices ORDER BY created_at DESC`;
    return rows.map(mapInvoice);
  },

  async getInvoiceById(id) {
    const sql = getSql();
    if (!sql) return readLocalDb().invoices.find((i) => i.id === id) || null;
    await ensureNeonSchema(sql);
    const rows = await sql`SELECT * FROM invoices WHERE id = ${id}`;
    return rows[0] ? mapInvoice(rows[0]) : null;
  },

  async createInvoice(invoice) {
    const sql = getSql();
    if (!sql) {
      const db = readLocalDb();
      db.invoices.unshift(invoice);
      writeLocalDb(db);
      return invoice;
    }
    await ensureNeonSchema(sql);
    await sql`
      INSERT INTO invoices (
        id, invoice_number, date, customer_id, customer_name, customer_phone,
        customer_address, customer_gstin, items, apply_gst, discount_type, discount_value,
        subtotal, discount_amount, gst_amount, grand_total, amount_paid, balance_due,
        payment_status, stock_deducted, notes, created_at
      ) VALUES (
        ${invoice.id}, ${invoice.invoiceNumber}, ${invoice.date}, ${invoice.customerId},
        ${invoice.customerName}, ${invoice.customerPhone}, ${invoice.customerAddress},
        ${invoice.customerGstin}, ${JSON.stringify(invoice.items)}::jsonb, ${invoice.applyGst},
        ${invoice.discountType}, ${invoice.discountValue}, ${invoice.subtotal},
        ${invoice.discountAmount}, ${invoice.gstAmount}, ${invoice.grandTotal},
        ${invoice.amountPaid}, ${invoice.balanceDue}, ${invoice.paymentStatus},
        ${Boolean(invoice.stockDeducted)}, ${invoice.notes}, ${invoice.createdAt}
      )
    `;
    return invoice;
  },

  async updateInvoice(id, patch) {
    const sql = getSql();
    if (!sql) {
      const db = readLocalDb();
      const idx = db.invoices.findIndex((i) => i.id === id);
      if (idx === -1) return null;
      db.invoices[idx] = { ...db.invoices[idx], ...patch };
      writeLocalDb(db);
      return db.invoices[idx];
    }
    await ensureNeonSchema(sql);
    const existing = await this.getInvoiceById(id);
    if (!existing) return null;
    const next = { ...existing, ...patch };
    await sql`
      UPDATE invoices SET
        invoice_number = ${next.invoiceNumber},
        date = ${next.date},
        customer_id = ${next.customerId},
        customer_name = ${next.customerName},
        customer_phone = ${next.customerPhone},
        customer_address = ${next.customerAddress},
        customer_gstin = ${next.customerGstin},
        items = ${JSON.stringify(next.items)}::jsonb,
        apply_gst = ${next.applyGst},
        discount_type = ${next.discountType},
        discount_value = ${next.discountValue},
        subtotal = ${next.subtotal},
        discount_amount = ${next.discountAmount},
        gst_amount = ${next.gstAmount},
        grand_total = ${next.grandTotal},
        amount_paid = ${next.amountPaid},
        balance_due = ${next.balanceDue},
        payment_status = ${next.paymentStatus},
        stock_deducted = ${Boolean(next.stockDeducted)},
        notes = ${next.notes}
      WHERE id = ${id}
    `;
    return next;
  },

  async deleteInvoice(id) {
    const sql = getSql();
    if (!sql) {
      const db = readLocalDb();
      const next = db.invoices.filter((i) => i.id !== id);
      if (next.length === db.invoices.length) return false;
      db.invoices = next;
      writeLocalDb(db);
      return true;
    }
    await ensureNeonSchema(sql);
    const rows = await sql`DELETE FROM invoices WHERE id = ${id} RETURNING id`;
    return rows.length > 0;
  },

  async getQuotations() {
    const sql = getSql();
    if (!sql) {
      return [...readLocalDb().quotations].sort(
        (a, b) => new Date(b.createdAt || b.date).getTime() - new Date(a.createdAt || a.date).getTime()
      );
    }
    await ensureNeonSchema(sql);
    const rows = await sql`SELECT * FROM quotations ORDER BY created_at DESC`;
    return rows.map(mapQuotation);
  },

  async getQuotationById(id) {
    const sql = getSql();
    if (!sql) return readLocalDb().quotations.find((q) => q.id === id) || null;
    await ensureNeonSchema(sql);
    const rows = await sql`SELECT * FROM quotations WHERE id = ${id}`;
    return rows[0] ? mapQuotation(rows[0]) : null;
  },

  async createQuotation(q) {
    const sql = getSql();
    if (!sql) {
      const db = readLocalDb();
      db.quotations.unshift(q);
      writeLocalDb(db);
      return q;
    }
    await ensureNeonSchema(sql);
    await sql`
      INSERT INTO quotations (
        id, quotation_number, date, valid_until, customer_id, customer_name,
        customer_phone, customer_address, customer_gstin, items, apply_gst,
        discount_type, discount_value, subtotal, discount_amount, gst_amount,
        grand_total, status, converted_invoice_id, converted_invoice_number, notes, created_at
      ) VALUES (
        ${q.id}, ${q.quotationNumber}, ${q.date}, ${q.validUntil}, ${q.customerId},
        ${q.customerName}, ${q.customerPhone}, ${q.customerAddress}, ${q.customerGstin},
        ${JSON.stringify(q.items)}::jsonb, ${q.applyGst}, ${q.discountType},
        ${q.discountValue}, ${q.subtotal}, ${q.discountAmount}, ${q.gstAmount},
        ${q.grandTotal}, ${q.status}, ${q.convertedInvoiceId}, ${q.convertedInvoiceNumber},
        ${q.notes}, ${q.createdAt}
      )
    `;
    return q;
  },

  async updateQuotation(id, patch) {
    const sql = getSql();
    if (!sql) {
      const db = readLocalDb();
      const idx = db.quotations.findIndex((q) => q.id === id);
      if (idx === -1) return null;
      db.quotations[idx] = { ...db.quotations[idx], ...patch };
      writeLocalDb(db);
      return db.quotations[idx];
    }
    await ensureNeonSchema(sql);
    const existing = await this.getQuotationById(id);
    if (!existing) return null;
    const next = { ...existing, ...patch };
    await sql`
      UPDATE quotations SET
        status = ${next.status},
        converted_invoice_id = ${next.convertedInvoiceId},
        converted_invoice_number = ${next.convertedInvoiceNumber},
        notes = ${next.notes}
      WHERE id = ${id}
    `;
    return next;
  },

  async deleteQuotation(id) {
    const sql = getSql();
    if (!sql) {
      const db = readLocalDb();
      const next = db.quotations.filter((q) => q.id !== id);
      if (next.length === db.quotations.length) return false;
      db.quotations = next;
      writeLocalDb(db);
      return true;
    }
    await ensureNeonSchema(sql);
    const rows = await sql`DELETE FROM quotations WHERE id = ${id} RETURNING id`;
    return rows.length > 0;
  },
};
