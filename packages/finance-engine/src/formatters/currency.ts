/**
 * Currency formatting — pure functions.
 */

/**
 * Format a number as INR with the ₹ symbol and Indian digit grouping
 * (en-IN locale: 12,34,567 — lakh/crore grouping, not western thousands).
 *
 * Decimals are shown only when the amount actually has a fractional part,
 * so "₹250" stays compact while "₹250.50" keeps paise precision. The
 * `Number(abs.toFixed(2)) % 1` dance (instead of `abs % 1`) avoids float
 * artifacts like 0.30000000000000004 being treated as a fraction.
 * Matches the reference UI's `inr()` function.
 */
export function formatINR(value: number): string {
  return formatMoney(value, "INR");
}

/**
 * Formats a monetary value according to ISO currency code (`en-IN` for INR,
 * `Intl.NumberFormat` otherwise).
 */
export function formatMoney(value: number, currency = "INR"): string {
  const sign = value < 0 ? "-" : "";
  const abs = Math.abs(value);
  const showDecimals = Number(abs.toFixed(2)) % 1 !== 0;
  if (currency.toUpperCase() === "INR") {
    return (
      sign +
      "₹" +
      abs.toLocaleString("en-IN", {
        minimumFractionDigits: showDecimals ? 2 : 0,
        maximumFractionDigits: 2,
      })
    );
  }
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency.toUpperCase(),
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(value);
}

/**
 * Compact money for KPI tiles and chart labels using the Indian short scale
 * (k = thousand, L = lakh = 100k, Cr = crore = 10M). Thousands round to a
 * whole k (an extra decimal buys nothing at that scale) while lakhs/crores
 * keep one decimal because precision matters more as magnitudes grow.
 * e.g., 125000 → ₹1.3L, 48200 → ₹48k
 */
export function formatCurrencyShort(value: number): string {
  const abs = Math.abs(value);
  const sign = value < 0 ? "-" : "";

  const formatCompact = (val: number): string => {
    // 2-decimal precision with trimmed trailing zeroes: e.g. 1.16831 -> 1.17L, 1.18 -> 1.18L, 1.20 -> 1.2L
    const rounded = Number(Math.round(Number(val + "e+2")) + "e-2");
    return rounded.toString();
  };

  if (abs >= 10_000_000) {
    return `${sign}₹${formatCompact(abs / 10_000_000)}Cr`;
  }
  if (abs >= 100_000) {
    return `${sign}₹${formatCompact(abs / 100_000)}L`;
  }
  if (abs >= 1_000) {
    return `${sign}₹${formatCompact(abs / 1_000)}k`;
  }
  const showDecimals = Number(abs.toFixed(2)) % 1 !== 0;
  return sign + "₹" + (showDecimals ? abs.toFixed(2) : abs.toString());
}

/**
 * Inverse of formatINR: strip ₹/commas/whitespace and parse. Unparseable
 * input returns 0 (not NaN) so arithmetic callers never poison a total
 * with NaN. Cannot reverse formatCurrencyShort's "L"/"Cr" suffixes.
 */
export function parseCurrencyValue(formatted: string): number {
  const cleaned = formatted.replace(/[₹,\s]/g, "");
  const parsed = parseFloat(cleaned);
  return isNaN(parsed) ? 0 : parsed;
}
