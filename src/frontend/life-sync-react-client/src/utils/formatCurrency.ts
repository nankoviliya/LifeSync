/**
 * Formats a numeric amount as currency via the Intl API. Falls back to a
 * grouped number + raw code if the currency code is invalid.
 *
 * @param amount - The numeric value to format
 * @param currency - ISO 4217 currency code (e.g., 'USD', 'EUR')
 * @returns Formatted currency string
 */
export const formatCurrency = (amount: number, currency: string): string => {
  try {
    return new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    // Unknown/invalid currency code — degrade gracefully to a grouped number + raw code.
    const number = new Intl.NumberFormat(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
    return `${number} ${currency}`.trim();
  }
};

/**
 * Formats a signed amount — positive values get a leading '+', negative values
 * a leading '−'. The magnitude is formatted by formatCurrency.
 *
 * @param amount - The numeric value to format (sign is derived from this)
 * @param currency - ISO 4217 currency code (e.g., 'USD', 'EUR')
 * @returns Formatted signed currency string
 */
export const formatSignedCurrency = (
  amount: number,
  currency: string,
): string => {
  const sign = amount > 0 ? '+' : amount < 0 ? '−' : '';
  return `${sign}${formatCurrency(Math.abs(amount), currency)}`;
};
