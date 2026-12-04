export function normalizeIndianPhone(raw: string): string {
  const digits = String(raw || '').replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith('0')) return digits.slice(1);
  return digits;
}

export function isValidIndianPhone(raw: string): boolean {
  const phone = normalizeIndianPhone(raw);
  return /^[6-9]\d{9}$/.test(phone);
}

export function isValidFourDigitPin(raw: string): boolean {
  return /^\d{4}$/.test(String(raw || '').trim());
}
