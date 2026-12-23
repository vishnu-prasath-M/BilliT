import { CompanySettings, Invoice, Quotation } from '../types';
import { formatDate } from './format';

function escapeHtml(str: string): string {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function fmtNum(val: number): string {
  return (Number(val) || 0).toFixed(2);
}

export function printThermal80mm(
  type: 'invoice' | 'quotation',
  doc: Invoice | Quotation,
  settings: CompanySettings
) {
  const isInvoice = type === 'invoice';
  const invoiceDoc = isInvoice ? (doc as Invoice) : null;
  const docNumber = isInvoice
    ? (doc as Invoice).invoiceNumber
    : (doc as Quotation).quotationNumber;

  const itemsRows = doc.items
    .map((item) => {
      const amt = (Number(item.quantity) || 0) * (Number(item.unitPrice) || 0);
      return `
        <tr>
          <td class="item-name">${escapeHtml(item.name)}</td>
          <td class="num">${item.quantity}</td>
          <td class="num">${fmtNum(item.unitPrice)}</td>
          <td class="num">${fmtNum(amt)}</td>
        </tr>
      `;
    })
    .join('');

  const html = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(docNumber)}</title>
  <style>
    @page {
      size: 80mm auto;
      margin: 2mm;
    }
    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }
    body {
      width: 74mm;
      margin: 0 auto;
      font-family: 'Courier New', Courier, monospace;
      font-size: 11.5px;
      line-height: 1.35;
      color: #000000;
      background: #FFFFFF;
      padding: 2mm 1mm;
    }
    .center { text-align: center; }
    .right { text-align: right; }
    .bold { font-weight: 700; }
    .company-name {
      font-size: 14px;
      font-weight: 700;
      text-transform: uppercase;
      margin-bottom: 2px;
    }
    .meta { font-size: 10.5px; }
    .divider {
      border-top: 1px dashed #000000;
      margin: 6px 0;
    }
    .doc-title {
      font-size: 12.5px;
      font-weight: 700;
      letter-spacing: 0.5px;
      margin: 2px 0;
    }
    .info-row {
      display: flex;
      justify-content: space-between;
      font-size: 11px;
      margin-bottom: 2px;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin: 4px 0;
    }
    th {
      font-size: 10.5px;
      font-weight: 700;
      text-align: left;
      border-bottom: 1px dashed #000000;
      padding: 3px 0;
    }
    th.num, td.num {
      text-align: right;
      white-space: nowrap;
      padding-left: 4px;
    }
    td {
      font-size: 11px;
      padding: 3px 0;
      vertical-align: top;
    }
    td.item-name {
      word-break: break-word;
      padding-right: 4px;
    }
    .totals-row {
      display: flex;
      justify-content: space-between;
      font-size: 11.5px;
      margin-bottom: 2px;
    }
    .grand-total {
      display: flex;
      justify-content: space-between;
      font-size: 13.5px;
      font-weight: 700;
      border-top: 1px dashed #000000;
      border-bottom: 1px dashed #000000;
      padding: 4px 0;
      margin: 4px 0;
    }
    .footer {
      text-align: center;
      font-size: 10.5px;
      margin-top: 8px;
    }
  </style>
</head>
<body>
  <div class="center">
    <div class="company-name">${escapeHtml(settings.companyName || 'Bill iT')}</div>
    ${settings.address ? `<div class="meta">${escapeHtml(settings.address)}</div>` : ''}
    ${settings.phone ? `<div class="meta">Ph: ${escapeHtml(settings.phone)}</div>` : ''}
    ${settings.gstin ? `<div class="meta">GSTIN: ${escapeHtml(settings.gstin)}</div>` : ''}
  </div>

  <div class="divider"></div>
  <div class="center doc-title">${isInvoice ? 'TAX INVOICE / BILL' : 'QUOTATION'}</div>
  <div class="divider"></div>

  <div class="info-row">
    <span>Bill No: <span class="bold">${escapeHtml(docNumber)}</span></span>
    <span>${escapeHtml(formatDate(doc.date))}</span>
  </div>
  <div class="info-row">
    <span>Guest: <span class="bold">${escapeHtml(doc.customerName || 'Walk-in')}</span></span>
    ${doc.customerPhone ? `<span>${escapeHtml(doc.customerPhone)}</span>` : ''}
  </div>
  ${
    doc.customerGstin
      ? `<div class="info-row"><span>GSTIN: ${escapeHtml(doc.customerGstin)}</span></div>`
      : ''
  }

  <div class="divider"></div>

  <table>
    <thead>
      <tr>
        <th>Item</th>
        <th class="num">Qty</th>
        <th class="num">Rate</th>
        <th class="num">Amt</th>
      </tr>
    </thead>
    <tbody>
      ${itemsRows}
    </tbody>
  </table>

  <div class="divider"></div>

  <div class="totals-row">
    <span>Subtotal</span>
    <span>${fmtNum(doc.subtotal)}</span>
  </div>
  ${
    doc.discountAmount > 0
      ? `<div class="totals-row"><span>Discount</span><span>-${fmtNum(doc.discountAmount)}</span></div>`
      : ''
  }
  ${
    doc.applyGst
      ? `<div class="totals-row"><span>GST</span><span>${fmtNum(doc.gstAmount)}</span></div>`
      : ''
  }

  <div class="grand-total">
    <span>TOTAL</span>
    <span>Rs. ${fmtNum(doc.grandTotal)}</span>
  </div>

  ${
    invoiceDoc
      ? `
    <div class="totals-row">
      <span>Status</span>
      <span class="bold">${escapeHtml(invoiceDoc.paymentStatus)}</span>
    </div>
    <div class="totals-row">
      <span>Paid</span>
      <span>${fmtNum(invoiceDoc.amountPaid)}</span>
    </div>
    ${
      invoiceDoc.balanceDue > 0
        ? `<div class="totals-row bold"><span>Balance Due</span><span>${fmtNum(invoiceDoc.balanceDue)}</span></div>`
        : ''
    }
  `
      : ''
  }

  ${
    settings.upiId && isInvoice
      ? `<div class="divider"></div><div class="center meta">UPI: ${escapeHtml(settings.upiId)}</div>`
      : ''
  }

  ${
    doc.notes
      ? `<div class="divider"></div><div class="meta">${escapeHtml(doc.notes)}</div>`
      : ''
  }

  <div class="divider"></div>
  <div class="footer">
    <div class="bold">Thank you! Visit Again</div>
    <div>Powered by Bill iT</div>
  </div>
</body>
</html>`;

  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  document.body.appendChild(iframe);

  const iframeDoc = iframe.contentWindow?.document;
  if (!iframeDoc) {
    document.body.removeChild(iframe);
    return;
  }

  iframeDoc.open();
  iframeDoc.write(html);
  iframeDoc.close();

  setTimeout(() => {
    try {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    } finally {
      setTimeout(() => {
        if (iframe.parentNode) {
          iframe.parentNode.removeChild(iframe);
        }
      }, 1500);
    }
  }, 250);
}
