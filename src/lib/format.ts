export const FREE_SHIPPING_THRESHOLD_PKR = 5000;
export const FLAT_SHIPPING_PKR = 250;

export function formatPkr(amount: number): string {
  return `Rs. ${Math.round(amount).toLocaleString("en-PK")}`;
}

export function calculateShippingPkr(subtotalPkr: number): number {
  if (subtotalPkr <= 0) return 0;
  return subtotalPkr >= FREE_SHIPPING_THRESHOLD_PKR ? 0 : FLAT_SHIPPING_PKR;
}

/**
 * Normalizes Pakistani mobile numbers (e.g., 0349-5000618, +92 349 5000618, 03495000618)
 * to canonical 03XXXXXXXXX form for validation and order-tracking lookup.
 */
export function normalizePakistaniPhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.startsWith("92") && digits.length === 12) {
    return `0${digits.slice(2)}`;
  }
  if (digits.startsWith("0092") && digits.length === 14) {
    return `0${digits.slice(4)}`;
  }
  return digits;
}

export function isValidPakistaniPhone(raw: string): boolean {
  const normalized = normalizePakistaniPhone(raw);
  return /^03\d{9}$/.test(normalized);
}

export function formatPakistaniPhone(raw: string): string {
  const normalized = normalizePakistaniPhone(raw);
  if (/^03\d{9}$/.test(normalized)) {
    return `${normalized.slice(0, 4)}-${normalized.slice(4)}`;
  }
  return raw.trim();
}

export function normalizeOrderCode(raw: string): string {
  return raw.trim().toUpperCase().replace(/^#/, "");
}
