/**
 * Normalizes and validates Indian mobile numbers (+91 / 10-digit starting 6-9).
 * Rejects letters, incomplete digits, or non-Indian formats.
 * Returns canonical E.164 format `+91XXXXXXXXXX` or `null` when invalid.
 */
export function normalizeIndianMobile(raw) {
  if (typeof raw !== 'string' && typeof raw !== 'number') return null;
  const input = String(raw).trim();
  if (!input) return null;

  // Reject any alphabetic characters explicitly
  if (/[a-zA-Z]/.test(input)) return null;

  // Allow only digits, spaces, dashes, parentheses, and a single leading +
  if (!/^\+?[\d\s()-]+$/.test(input)) return null;

  const hasPlus = input.startsWith('+');
  const digits = input.replace(/\D/g, '');

  if (hasPlus) {
    if (/^91[6-9]\d{9}$/.test(digits)) {
      return `+${digits}`;
    }
    return null;
  }

  if (/^[6-9]\d{9}$/.test(digits)) {
    return `+91${digits}`;
  }
  if (/^91[6-9]\d{9}$/.test(digits)) {
    return `+${digits}`;
  }
  if (/^0[6-9]\d{9}$/.test(digits)) {
    return `+91${digits.slice(1)}`;
  }

  return null;
}
