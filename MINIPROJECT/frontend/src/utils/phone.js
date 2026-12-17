/**
 * Validates and normalizes Indian mobile numbers (+91 / 10-digit starting 6-9).
 * Returns canonical `+91XXXXXXXXXX` or `null` if invalid.
 */
export function normalizeIndianMobile(raw) {
  if (typeof raw !== 'string' && typeof raw !== 'number') return null;
  const input = String(raw).trim();
  if (!input) return null;
  if (/[a-zA-Z]/.test(input)) return null;
  if (!/^\+?[\d\s()-]+$/.test(input)) return null;

  const hasPlus = input.startsWith('+');
  const digits = input.replace(/\D/g, '');

  if (hasPlus) {
    return /^91[6-9]\d{9}$/.test(digits) ? `+${digits}` : null;
  }
  if (/^[6-9]\d{9}$/.test(digits)) return `+91${digits}`;
  if (/^91[6-9]\d{9}$/.test(digits)) return `+${digits}`;
  if (/^0[6-9]\d{9}$/.test(digits)) return `+91${digits.slice(1)}`;
  return null;
}

/**
 * Extracts a bare 10-digit Indian mobile string cleanly when an account already has +91...
 */
export function extractTenDigits(raw) {
  const norm = normalizeIndianMobile(raw);
  return norm ? norm.slice(3) : String(raw || '').trim();
}

/**
 * Validates raw user input from a +91 prefixed 10-digit mobile field.
 */
export function validateTenDigitIndianPhone(raw) {
  const value = String(raw || '').trim();
  if (!value) {
    return { valid: false, error: 'Please enter your 10-digit mobile number.' };
  }
  if (/[a-zA-Z]/.test(value) || !/^\d+$/.test(value)) {
    return {
      valid: false,
      error: 'Mobile number must contain exactly 10 digits with no letters or symbols.',
    };
  }
  if (value.length !== 10) {
    return { valid: false, error: 'Please enter a complete 10-digit Indian mobile number.' };
  }
  if (!/^[6-9]\d{9}$/.test(value)) {
    return {
      valid: false,
      error: 'Please enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9.',
    };
  }
  return { valid: true, normalized: `+91${value}`, digits: value };
}

export function formatIndianMobile(phone) {
  const norm = normalizeIndianMobile(phone);
  if (!norm) return phone || '';
  return `+91 ${norm.slice(3, 8)} ${norm.slice(8)}`;
}
