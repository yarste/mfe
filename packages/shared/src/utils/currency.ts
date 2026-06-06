/**
 * Currency Utility Helpers
 */

export function formatCurrency(amount: number, currency: string = 'UAH', locale: string = 'uk-UA'): string {
  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch (error) {
    return `${amount.toFixed(2)} ${currency}`;
  }
}

export function roundToPrice(amount: number): number {
  return Math.round((amount + Number.EPSILON) * 100) / 100;
}

export function calculateTax(amount: number, taxRatePercent: number, isIncluded: boolean): {
  netAmount: number;
  taxAmount: number;
  grossAmount: number;
} {
  const rate = taxRatePercent / 100;
  if (isIncluded) {
    const netAmount = amount / (1 + rate);
    const taxAmount = amount - netAmount;
    return {
      netAmount: roundToPrice(netAmount),
      taxAmount: roundToPrice(taxAmount),
      grossAmount: roundToPrice(amount),
    };
  } else {
    const taxAmount = amount * rate;
    const grossAmount = amount + taxAmount;
    return {
      netAmount: roundToPrice(amount),
      taxAmount: roundToPrice(taxAmount),
      grossAmount: roundToPrice(grossAmount),
    };
  }
}
