import { DiscountType, LineItem } from '../types';

export function formatCurrency(amount: number): string {
  const num = Number(amount) || 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(num);
}

export function formatDate(dateStr: string): string {
  if (!dateStr) return '—';
  const d = new Date(dateStr + (dateStr.includes('T') ? '' : 'T00:00:00'));
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function round2(val: number): number {
  return Math.round((val + Number.EPSILON) * 100) / 100;
}

export function calculateDocumentTotals(
  items: LineItem[],
  applyGst: boolean,
  discountType: DiscountType,
  discountValue: number
) {
  const subtotal = round2(
    items.reduce((sum, item) => sum + (Number(item.quantity) || 0) * (Number(item.unitPrice) || 0), 0)
  );

  const rawDiscount = Number(discountValue) || 0;
  let discountAmount =
    discountType === 'percent' ? round2((subtotal * Math.min(100, Math.max(0, rawDiscount))) / 100) : round2(rawDiscount);
  if (discountAmount > subtotal) discountAmount = subtotal;
  if (discountAmount < 0) discountAmount = 0;

  let gstAmount = 0;
  if (applyGst && subtotal > 0) {
    const discountRatio = subtotal > 0 ? (subtotal - discountAmount) / subtotal : 1;
    gstAmount = round2(
      items.reduce((sum, item) => {
        const line = (Number(item.quantity) || 0) * (Number(item.unitPrice) || 0);
        const taxableLine = line * discountRatio;
        const rate = Number(item.gstRate) || 0;
        return sum + (taxableLine * rate) / 100;
      }, 0)
    );
  }

  const grandTotal = round2(subtotal - discountAmount + gstAmount);

  return {
    subtotal,
    discountAmount,
    gstAmount,
    grandTotal,
  };
}
