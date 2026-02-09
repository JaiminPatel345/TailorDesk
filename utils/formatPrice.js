/**
 * Safely formats a price value to 2 decimal places
 * Handles string, number, null, and undefined inputs
 * @param {number|string|null|undefined} value - The price value to format
 * @returns {string} Formatted price with 2 decimal places
 */
export const formatPrice = (value) => {
  if (typeof value === 'number' && !isNaN(value)) {
    return value.toFixed(2);
  }
  
  const parsed = parseFloat(value);
  return (isNaN(parsed) ? 0 : parsed).toFixed(2);
};

/**
 * Formats a price with currency symbol
 * @param {number|string|null|undefined} value - The price value to format
 * @param {string} symbol - Currency symbol (default: ₹)
 * @returns {string} Formatted price with currency symbol
 */
export const formatCurrency = (value, symbol = '₹') => {
  return `${symbol}${formatPrice(value)}`;
};
