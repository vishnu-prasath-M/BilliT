import React, { useRef, useState } from 'react';
import { Printer, Download, X } from 'lucide-react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { CompanySettings, Invoice, Quotation } from '../types';
import { formatCurrency, formatDate } from '../utils/format';

interface A4DocumentPreviewProps {
  type: 'invoice' | 'quotation';
  document: Invoice | Quotation;
  settings: CompanySettings;
  onClose: () => void;
}

export const A4DocumentPreview: React.FC<A4DocumentPreviewProps> = ({
  type,
  document,
  settings,
  onClose,
}) => {
  const sheetRef = useRef<HTMLDivElement>(null);
  const [downloading, setDownloading] = useState(false);

  const isInvoice = type === 'invoice';
  const docNumber = isInvoice
    ? (document as Invoice).invoiceNumber
    : (document as Quotation).quotationNumber;

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPdf = async () => {
    if (!sheetRef.current) return;
    setDownloading(true);
    try {
      const canvas = await html2canvas(sheetRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#FFFFFF',
      });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`${docNumber || type}.pdf`);
    } finally {
      setDownloading(false);
    }
  };

  const invoiceDoc = isInvoice ? (document as Invoice) : null;
  const quotationDoc = !isInvoice ? (document as Quotation) : null;

  return (
    <div className="fixed inset-0 z-50 bg-[#202923]/40 flex flex-col items-center overflow-y-auto p-4 sm:p-6 print-only-container">
      {/* Action Toolbar */}
      <div className="no-print w-full max-w-[794px] bg-[#FFFFFF] border border-[#E5EAE6] rounded-[8px] px-4 py-3 mb-4 flex items-center justify-between gap-3">
        <div>
          <span className="text-[14px] font-semibold text-[#202923]">
            {isInvoice ? 'Invoice Preview' : 'Quotation Preview'}
          </span>
          <span className="ml-2 text-[13px] text-[#737D75] tabular-nums">{docNumber}</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[5px] border border-[#E5EAE6] bg-[#FFFFFF] text-[#202923] hover:bg-[#F8FAF9] text-[13px] font-medium cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            Print
          </button>
          <button
            type="button"
            onClick={handleDownloadPdf}
            disabled={downloading}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[5px] bg-[#16A34A] hover:bg-[#15803D] text-[#FFFFFF] text-[13px] font-medium cursor-pointer disabled:opacity-60"
          >
            <Download className="w-3.5 h-3.5" />
            {downloading ? 'Generating...' : 'Download PDF'}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-[5px] border border-[#E5EAE6] text-[#737D75] hover:text-[#202923] hover:bg-[#F8FAF9] cursor-pointer"
            aria-label="Close Preview"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* A4 Printable Sheet (explicit hex styles for crisp PDF export) */}
      <div
        ref={sheetRef}
        className="w-full max-w-[794px] bg-[#FFFFFF] border border-[#E5EAE6] rounded-[6px] p-8 sm:p-10 print-only-container"
        style={{
          backgroundColor: '#FFFFFF',
          color: '#202923',
          minHeight: '1050px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        <div>
          {/* Header */}
          <div
            className="flex flex-col sm:flex-row justify-between items-start gap-6 pb-6"
            style={{ borderBottom: '1px solid #E5EAE6' }}
          >
            <div className="space-y-2">
              <img
                src={settings.companyLogo || '/bill-it-logo.svg'}
                alt={settings.companyName || 'Bill iT'}
                style={{ height: '38px', width: 'auto', objectFit: 'contain' }}
              />
              <div style={{ fontSize: '16px', fontWeight: 700, color: '#202923', marginTop: '8px' }}>
                {settings.companyName}
              </div>
              {settings.address && (
                <div style={{ fontSize: '12.5px', color: '#737D75', maxWidth: '320px' }}>
                  {settings.address}
                </div>
              )}
              <div style={{ fontSize: '12.5px', color: '#737D75' }}>
                {settings.phone && <span>Phone: {settings.phone}</span>}
                {settings.phone && settings.email && <span> &middot; </span>}
                {settings.email && <span>Email: {settings.email}</span>}
              </div>
              {settings.gstin && (
                <div style={{ fontSize: '12.5px', color: '#202923', fontWeight: 500 }}>
                  GSTIN: {settings.gstin}
                </div>
              )}
            </div>

            <div className="sm:text-right space-y-1.5">
              <div
                style={{
                  fontSize: '20px',
                  fontWeight: 700,
                  letterSpacing: '0.02em',
                  color: '#16A34A',
                }}
              >
                {isInvoice ? 'TAX INVOICE' : 'QUOTATION'}
              </div>
              <div style={{ fontSize: '13.5px', fontWeight: 600, color: '#202923' }} className="tabular-nums">
                {docNumber}
              </div>
              <div style={{ fontSize: '12.5px', color: '#737D75' }}>
                Date: <span style={{ color: '#202923', fontWeight: 500 }}>{formatDate(document.date)}</span>
              </div>
              {quotationDoc?.validUntil && (
                <div style={{ fontSize: '12.5px', color: '#737D75' }}>
                  Valid Until:{' '}
                  <span style={{ color: '#202923', fontWeight: 500 }}>
                    {formatDate(quotationDoc.validUntil)}
                  </span>
                </div>
              )}
              {invoiceDoc && (
                <div style={{ fontSize: '12.5px', color: '#737D75' }}>
                  Status:{' '}
                  <span style={{ color: '#202923', fontWeight: 600 }}>
                    {invoiceDoc.paymentStatus}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Bill To */}
          <div className="py-5" style={{ borderBottom: '1px solid #E5EAE6' }}>
            <div
              style={{
                fontSize: '11px',
                fontWeight: 600,
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
                color: '#737D75',
                marginBottom: '6px',
              }}
            >
              {isInvoice ? 'Bill To' : 'Prepared For'}
            </div>
            <div style={{ fontSize: '14.5px', fontWeight: 600, color: '#202923' }}>
              {document.customerName || 'Walk-in Customer'}
            </div>
            {document.customerAddress && (
              <div style={{ fontSize: '12.5px', color: '#737D75', marginTop: '2px' }}>
                {document.customerAddress}
              </div>
            )}
            <div style={{ fontSize: '12.5px', color: '#737D75', marginTop: '2px' }}>
              {document.customerPhone && <span>Phone: {document.customerPhone}</span>}
              {document.customerPhone && document.customerGstin && <span> &middot; </span>}
              {document.customerGstin && (
                <span style={{ color: '#202923', fontWeight: 500 }}>
                  GSTIN: {document.customerGstin}
                </span>
              )}
            </div>
          </div>

          {/* Line Items Table */}
          <div className="py-5">
            <table className="w-full border-collapse" style={{ fontSize: '13px' }}>
              <thead>
                <tr style={{ backgroundColor: '#F8FAF9', borderBottom: '1px solid #E5EAE6' }}>
                  <th
                    className="text-left py-2.5 px-3"
                    style={{ fontWeight: 600, color: '#737D75', fontSize: '12px' }}
                  >
                    #
                  </th>
                  <th
                    className="text-left py-2.5 px-3"
                    style={{ fontWeight: 600, color: '#737D75', fontSize: '12px' }}
                  >
                    Item Description
                  </th>
                  <th
                    className="text-right py-2.5 px-3"
                    style={{ fontWeight: 600, color: '#737D75', fontSize: '12px' }}
                  >
                    Qty
                  </th>
                  <th
                    className="text-right py-2.5 px-3"
                    style={{ fontWeight: 600, color: '#737D75', fontSize: '12px' }}
                  >
                    Unit Price
                  </th>
                  {document.applyGst && (
                    <th
                      className="text-right py-2.5 px-3"
                      style={{ fontWeight: 600, color: '#737D75', fontSize: '12px' }}
                    >
                      GST %
                    </th>
                  )}
                  <th
                    className="text-right py-2.5 px-3"
                    style={{ fontWeight: 600, color: '#737D75', fontSize: '12px' }}
                  >
                    Amount
                  </th>
                </tr>
              </thead>
              <tbody>
                {document.items.map((item, idx) => (
                  <tr key={item.id || idx} style={{ borderBottom: '1px solid #E5EAE6' }}>
                    <td className="py-2.5 px-3 tabular-nums" style={{ color: '#737D75' }}>
                      {idx + 1}
                    </td>
                    <td className="py-2.5 px-3">
                      <div style={{ fontWeight: 500, color: '#202923' }}>{item.name}</div>
                      {item.sku && (
                        <div style={{ fontSize: '11.5px', color: '#737D75' }}>SKU: {item.sku}</div>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-right tabular-nums" style={{ color: '#202923' }}>
                      {item.quantity}
                    </td>
                    <td className="py-2.5 px-3 text-right tabular-nums" style={{ color: '#202923' }}>
                      {formatCurrency(item.unitPrice)}
                    </td>
                    {document.applyGst && (
                      <td className="py-2.5 px-3 text-right tabular-nums" style={{ color: '#737D75' }}>
                        {item.gstRate}%
                      </td>
                    )}
                    <td
                      className="py-2.5 px-3 text-right tabular-nums"
                      style={{ fontWeight: 600, color: '#202923' }}
                    >
                      {formatCurrency(item.quantity * item.unitPrice)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Totals & Payment Info */}
          <div className="flex flex-col sm:flex-row justify-between gap-6 pt-2">
            <div className="space-y-2 max-w-[340px]">
              {settings.upiId && isInvoice && (
                <div
                  className="p-3 rounded-[6px]"
                  style={{ backgroundColor: '#F8FAF9', border: '1px solid #E5EAE6' }}
                >
                  <div style={{ fontSize: '11.5px', fontWeight: 600, color: '#737D75' }}>
                    UPI Payment ID
                  </div>
                  <div style={{ fontSize: '13px', fontWeight: 600, color: '#202923', marginTop: '2px' }}>
                    {settings.upiId}
                  </div>
                </div>
              )}
              {document.notes && (
                <div>
                  <div style={{ fontSize: '11.5px', fontWeight: 600, color: '#737D75' }}>Notes</div>
                  <div style={{ fontSize: '12.5px', color: '#202923', marginTop: '2px' }}>
                    {document.notes}
                  </div>
                </div>
              )}
            </div>

            <div className="w-full sm:w-[270px] space-y-2" style={{ fontSize: '13px' }}>
              <div className="flex justify-between">
                <span style={{ color: '#737D75' }}>Subtotal</span>
                <span className="tabular-nums" style={{ fontWeight: 600, color: '#202923' }}>
                  {formatCurrency(document.subtotal)}
                </span>
              </div>
              {document.discountAmount > 0 && (
                <div className="flex justify-between">
                  <span style={{ color: '#737D75' }}>
                    Discount{document.discountType === 'percent' ? ` (${document.discountValue}%)` : ''}
                  </span>
                  <span className="tabular-nums" style={{ fontWeight: 600, color: '#202923' }}>
                    - {formatCurrency(document.discountAmount)}
                  </span>
                </div>
              )}
              {document.applyGst && (
                <div className="flex justify-between">
                  <span style={{ color: '#737D75' }}>GST</span>
                  <span className="tabular-nums" style={{ fontWeight: 600, color: '#202923' }}>
                    {formatCurrency(document.gstAmount)}
                  </span>
                </div>
              )}
              <div
                className="flex justify-between pt-2"
                style={{ borderTop: '1px solid #E5EAE6', fontSize: '15px' }}
              >
                <span style={{ fontWeight: 700, color: '#202923' }}>Grand Total</span>
                <span className="tabular-nums" style={{ fontWeight: 700, color: '#16A34A' }}>
                  {formatCurrency(document.grandTotal)}
                </span>
              </div>
              {invoiceDoc && (
                <>
                  <div className="flex justify-between pt-1">
                    <span style={{ color: '#737D75' }}>Amount Paid</span>
                    <span className="tabular-nums" style={{ fontWeight: 600, color: '#202923' }}>
                      {formatCurrency(invoiceDoc.amountPaid)}
                    </span>
                  </div>
                  <div
                    className="flex justify-between pt-2"
                    style={{ borderTop: '1px solid #E5EAE6' }}
                  >
                    <span style={{ fontWeight: 600, color: '#202923' }}>Balance Due</span>
                    <span
                      className="tabular-nums"
                      style={{
                        fontWeight: 700,
                        color: invoiceDoc.balanceDue > 0 ? '#DC2626' : '#16A34A',
                      }}
                    >
                      {formatCurrency(invoiceDoc.balanceDue)}
                    </span>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div
          className="pt-6 mt-10 flex justify-between items-end"
          style={{ borderTop: '1px solid #E5EAE6', fontSize: '12px', color: '#737D75' }}
        >
          <div>Generated by Bill iT</div>
          <div className="text-right">
            <div style={{ fontWeight: 600, color: '#202923' }}>{settings.companyName}</div>
            <div style={{ marginTop: '24px', borderTop: '1px solid #E5EAE6', paddingTop: '4px' }}>
              Authorized Signatory
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
