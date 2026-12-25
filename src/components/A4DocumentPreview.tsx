import React, { useEffect, useRef, useState } from 'react';
import { Printer, Download, X, Receipt } from 'lucide-react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { CompanySettings, Invoice, Quotation } from '../types';
import { formatCurrency, formatDate } from '../utils/format';
import { printThermal80mm } from '../utils/thermalPrint';

interface A4DocumentPreviewProps {
  type: 'invoice' | 'quotation';
  document: Invoice | Quotation;
  settings: CompanySettings;
  onClose: () => void;
}

interface SheetContentProps {
  type: 'invoice' | 'quotation';
  document: Invoice | Quotation;
  settings: CompanySettings;
  forceDesktop?: boolean;
}

const SheetContent: React.FC<SheetContentProps> = ({
  type,
  document,
  settings,
  forceDesktop = false,
}) => {
  const isInvoice = type === 'invoice';
  const docNumber = isInvoice
    ? (document as Invoice).invoiceNumber
    : (document as Quotation).quotationNumber;

  const invoiceDoc = isInvoice ? (document as Invoice) : null;
  const quotationDoc = !isInvoice ? (document as Quotation) : null;

  return (
    <div
      style={{
        backgroundColor: '#FFFFFF',
        color: '#202923',
        minHeight: forceDesktop ? '1122px' : 'auto',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
      }}
      className={forceDesktop ? 'p-10' : 'p-4 sm:p-10'}
    >
      <div>
        {/* Header */}
        <div
          className={
            forceDesktop
              ? 'flex flex-row justify-between items-start gap-6 pb-6'
              : 'flex flex-col sm:flex-row justify-between items-start gap-4 sm:gap-6 pb-5 sm:pb-6'
          }
          style={{ borderBottom: '1px solid #E5EAE6' }}
        >
          <div className="space-y-1.5">
            <img
              src={settings.companyLogo || '/company-logo.svg'}
              alt={settings.companyName || 'Company Logo'}
              style={{ height: '64px', width: 'auto', maxWidth: '180px', objectFit: 'contain' }}
            />
            <div style={{ fontSize: '15.5px', fontWeight: 700, color: '#202923', marginTop: '8px' }}>
              {settings.companyName}
            </div>
            {settings.address && (
              <div style={{ fontSize: '12.5px', color: '#737D75', maxWidth: '320px' }}>
                {settings.address}
              </div>
            )}
            <div style={{ fontSize: '12px', color: '#737D75' }}>
              {settings.phone && <span>Phone: {settings.phone}</span>}
              {settings.phone && settings.email && <span> &middot; </span>}
              {settings.email && <span>Email: {settings.email}</span>}
            </div>
            {settings.gstin && (
              <div style={{ fontSize: '12px', color: '#202923', fontWeight: 500 }}>
                GSTIN: {settings.gstin}
              </div>
            )}
          </div>

          <div className={forceDesktop ? 'text-right space-y-1.5' : 'sm:text-right space-y-1'}>
            <div
              style={{
                fontSize: '19px',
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
        <div className="py-4 sm:py-5" style={{ borderBottom: '1px solid #E5EAE6' }}>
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

        {/* Line Items Table (scrollable on narrow mobile preview, full width on desktop/PDF) */}
        <div className={forceDesktop ? 'py-5' : 'py-4 sm:py-5 overflow-x-auto'}>
          <table className="w-full border-collapse min-w-[460px] sm:min-w-0" style={{ fontSize: '13px' }}>
            <thead>
              <tr style={{ backgroundColor: '#F8FAF9', borderBottom: '1px solid #E5EAE6' }}>
                <th
                  className="text-left py-2.5 px-2.5 sm:px-3"
                  style={{ fontWeight: 600, color: '#737D75', fontSize: '12px' }}
                >
                  #
                </th>
                <th
                  className="text-left py-2.5 px-2.5 sm:px-3"
                  style={{ fontWeight: 600, color: '#737D75', fontSize: '12px' }}
                >
                  Item Description
                </th>
                <th
                  className="text-right py-2.5 px-2.5 sm:px-3"
                  style={{ fontWeight: 600, color: '#737D75', fontSize: '12px' }}
                >
                  Qty
                </th>
                <th
                  className="text-right py-2.5 px-2.5 sm:px-3"
                  style={{ fontWeight: 600, color: '#737D75', fontSize: '12px' }}
                >
                  Unit Price
                </th>
                {document.applyGst && (
                  <th
                    className="text-right py-2.5 px-2.5 sm:px-3"
                    style={{ fontWeight: 600, color: '#737D75', fontSize: '12px' }}
                  >
                    GST %
                  </th>
                )}
                <th
                  className="text-right py-2.5 px-2.5 sm:px-3"
                  style={{ fontWeight: 600, color: '#737D75', fontSize: '12px' }}
                >
                  Amount
                </th>
              </tr>
            </thead>
            <tbody>
              {document.items.map((item, idx) => (
                <tr key={item.id || idx} style={{ borderBottom: '1px solid #E5EAE6' }}>
                  <td className="py-2.5 px-2.5 sm:px-3 tabular-nums" style={{ color: '#737D75' }}>
                    {idx + 1}
                  </td>
                  <td className="py-2.5 px-2.5 sm:px-3">
                    <div style={{ fontWeight: 500, color: '#202923' }}>{item.name}</div>
                    {item.sku && (
                      <div style={{ fontSize: '11.5px', color: '#737D75' }}>SKU: {item.sku}</div>
                    )}
                  </td>
                  <td className="py-2.5 px-2.5 sm:px-3 text-right tabular-nums" style={{ color: '#202923' }}>
                    {item.quantity}
                  </td>
                  <td className="py-2.5 px-2.5 sm:px-3 text-right tabular-nums whitespace-nowrap" style={{ color: '#202923' }}>
                    {formatCurrency(item.unitPrice)}
                  </td>
                  {document.applyGst && (
                    <td className="py-2.5 px-2.5 sm:px-3 text-right tabular-nums" style={{ color: '#737D75' }}>
                      {item.gstRate}%
                    </td>
                  )}
                  <td
                    className="py-2.5 px-2.5 sm:px-3 text-right tabular-nums whitespace-nowrap"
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
        <div
          className={
            forceDesktop
              ? 'flex flex-row justify-between gap-6 pt-2'
              : 'flex flex-col sm:flex-row justify-between gap-5 sm:gap-6 pt-2'
          }
        >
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

          <div
            className={forceDesktop ? 'w-[270px] space-y-2' : 'w-full sm:w-[270px] space-y-2'}
            style={{ fontSize: '13px' }}
          >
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
  );
};

const WhatsAppIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M12.031 2c-5.516 0-9.969 4.453-9.969 9.969 0 1.766.469 3.484 1.344 5l-1.406 5.156 5.281-1.375c1.469.797 3.109 1.219 4.75 1.219 5.516 0 9.969-4.453 9.969-9.969S17.547 2 12.031 2zm5.813 14.125c-.25.703-1.438 1.344-2 1.422-.531.078-1.203.109-1.938-.125-.453-.141-1.031-.328-1.766-.656-3.094-1.344-5.109-4.469-5.266-4.672-.156-.203-1.266-1.688-1.266-3.219s.797-2.281 1.078-2.594c.281-.313.609-.391.813-.391.203 0 .406 0 .578.016.188.016.438-.078.688.516.25.609.859 2.094.938 2.25.078.156.125.344.016.547-.109.203-.156.344-.313.516-.156.188-.328.406-.469.547-.156.156-.328.328-.141.656.188.328.828 1.359 1.781 2.203 1.219 1.094 2.25 1.438 2.578 1.594.328.156.516.141.703-.078.188-.219.813-.953 1.031-1.281.219-.328.438-.266.734-.156.297.109 1.891.891 2.219 1.047.328.156.547.234.625.375.078.141.078.813-.172 1.516z" />
  </svg>
);

export const A4DocumentPreview: React.FC<A4DocumentPreviewProps> = ({
  type,
  document,
  settings,
  onClose,
}) => {
  const pdfSheetRef = useRef<HTMLDivElement>(null);
  const [downloading, setDownloading] = useState(false);
  const [sharing, setSharing] = useState(false);

  useEffect(() => {
    const prevOverflow = window.document.body.style.overflow;
    window.document.body.style.overflow = 'hidden';
    return () => {
      window.document.body.style.overflow = prevOverflow;
    };
  }, []);

  const isInvoice = type === 'invoice';
  const docNumber = isInvoice
    ? (document as Invoice).invoiceNumber
    : (document as Quotation).quotationNumber;

  const handlePrintA4 = () => {
    window.print();
  };

  const handlePrint80mm = () => {
    printThermal80mm(type, document, settings);
  };

  const buildPdf = async () => {
    if (!pdfSheetRef.current) return null;
    const canvas = await html2canvas(pdfSheetRef.current, {
      scale: 2,
      useCORS: true,
      backgroundColor: '#FFFFFF',
      width: 794,
      windowWidth: 1024,
    });
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
    });
    const pageWidth = pdf.internal.pageSize.getWidth(); // 210mm
    const pageHeight = pdf.internal.pageSize.getHeight(); // 297mm
    const imgHeight = (canvas.height * pageWidth) / canvas.width;

    let heightLeft = imgHeight;
    let position = 0;

    pdf.addImage(imgData, 'PNG', 0, position, pageWidth, imgHeight);
    heightLeft -= pageHeight;

    while (heightLeft > 1) {
      position = heightLeft - imgHeight;
      pdf.addPage();
      pdf.addImage(imgData, 'PNG', 0, position, pageWidth, imgHeight);
      heightLeft -= pageHeight;
    }
    return pdf;
  };

  const handleDownloadPdf = async () => {
    setDownloading(true);
    try {
      const pdf = await buildPdf();
      if (pdf) {
        pdf.save(`${docNumber || type}.pdf`);
      }
    } finally {
      setDownloading(false);
    }
  };

  const handleWhatsAppShare = async () => {
    setSharing(true);
    try {
      const pdf = await buildPdf();
      if (!pdf) return;
      const fileName = `${docNumber || type}.pdf`;
      const blob = pdf.output('blob');
      const file = new File([blob], fileName, { type: 'application/pdf' });

      const summaryText = `${settings.companyName || 'Bill iT'} - ${
        isInvoice ? 'Invoice' : 'Quotation'
      } ${docNumber}\nCustomer: ${document.customerName || 'Walk-in'}\nDate: ${formatDate(
        document.date
      )}\nTotal: ${formatCurrency(document.grandTotal)}`;

      if (typeof navigator !== 'undefined' && navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: fileName,
          text: summaryText,
        });
        return;
      }

      // Desktop / unsupported browser fallback: download PDF & open WhatsApp
      pdf.save(fileName);
      const rawPhone = (document.customerPhone || '').replace(/[^\d]/g, '');
      const waPhone = rawPhone.length === 10 ? `91${rawPhone}` : rawPhone;
      const waUrl = waPhone
        ? `https://wa.me/${waPhone}?text=${encodeURIComponent(summaryText)}`
        : `https://wa.me/?text=${encodeURIComponent(summaryText)}`;
      window.open(waUrl, '_blank', 'noopener,noreferrer');
    } catch (err) {
      if ((err as Error)?.name !== 'AbortError') {
        console.error('WhatsApp share failed:', err);
      }
    } finally {
      setSharing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#202923]/40 overflow-y-auto overscroll-contain p-3 sm:p-6 print-only-container">
      {/* Action Toolbar */}
      <div className="no-print w-full max-w-[794px] mx-auto bg-[#FFFFFF] border border-[#E5EAE6] rounded-[8px] px-3.5 sm:px-4 py-2.5 sm:py-3 mb-3 sm:mb-4 flex flex-wrap items-center justify-between gap-2.5">
        <div className="min-w-0">
          <div className="text-[13.5px] sm:text-[14px] font-semibold text-[#202923] truncate">
            {isInvoice ? 'Invoice Preview' : 'Quotation Preview'}
          </div>
          <div className="text-[12px] sm:text-[13px] text-[#737D75] tabular-nums">{docNumber}</div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handlePrint80mm}
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-[5px] border border-[#E5EAE6] bg-[#FFFFFF] text-[#202923] hover:bg-[#F8FAF9] text-[12.5px] sm:text-[13px] font-medium cursor-pointer"
            title="Print 80mm Thermal Receipt"
          >
            <Receipt className="w-3.5 h-3.5" />
            80mm Print
          </button>
          <button
            type="button"
            onClick={handlePrintA4}
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-[5px] border border-[#E5EAE6] bg-[#FFFFFF] text-[#202923] hover:bg-[#F8FAF9] text-[12.5px] sm:text-[13px] font-medium cursor-pointer"
            title="Print A4"
          >
            <Printer className="w-3.5 h-3.5" />
            A4 Print
          </button>
          <button
            type="button"
            onClick={handleWhatsAppShare}
            disabled={sharing}
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-[5px] border border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D] hover:bg-[#DCFCE7] text-[12.5px] sm:text-[13px] font-medium cursor-pointer disabled:opacity-60"
            title="Share PDF via WhatsApp"
          >
            <WhatsAppIcon className="w-3.5 h-3.5" />
            {sharing ? 'Preparing...' : 'WhatsApp'}
          </button>
          <button
            type="button"
            onClick={handleDownloadPdf}
            disabled={downloading}
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-[5px] bg-[#16A34A] hover:bg-[#15803D] text-[#FFFFFF] text-[12.5px] sm:text-[13px] font-medium cursor-pointer disabled:opacity-60 whitespace-nowrap"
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

      {/* Responsive Visible Preview Sheet */}
      <div className="w-full max-w-[794px] mx-auto mb-6 bg-[#FFFFFF] border border-[#E5EAE6] rounded-[6px] print-only-container">
        <SheetContent type={type} document={document} settings={settings} />
      </div>

      {/* Offscreen Fixed-A4 Container for Crisp PDF Export on All Devices */}
      <div
        className="no-print fixed top-0 pointer-events-none"
        style={{ left: '-9999px', width: '794px' }}
        aria-hidden="true"
      >
        <div ref={pdfSheetRef} style={{ width: '794px', backgroundColor: '#FFFFFF' }}>
          <SheetContent type={type} document={document} settings={settings} forceDesktop />
        </div>
      </div>
    </div>
  );
};
