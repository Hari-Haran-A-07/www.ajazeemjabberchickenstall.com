/**
 * Shared validation and sanitization helpers for Indian retail orders,
 * PIN codes, and wholesale enquiry endpoints.
 */

export function normalizeIndianMobile(raw: string): string {
  const digits = String(raw || "").replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) {
    return digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith("0")) {
    return digits.slice(1);
  }
  return digits;
}

export function isValidIndianMobile(raw: string): boolean {
  const mobile = normalizeIndianMobile(raw);
  return /^[6-9]\d{9}$/.test(mobile);
}

export function normalizePinCode(raw: string): string {
  return String(raw || "").replace(/\D/g, "").slice(0, 6);
}

export function isValidPinCode(raw: string): boolean {
  const pin = normalizePinCode(raw);
  return /^[1-9]\d{5}$/.test(pin);
}

export function clampPositiveNumber(
  value: unknown,
  min = 0.25,
  max = 5000
): number | null {
  const n = Number(value);
  if (!Number.isFinite(n) || n < min || n > max) return null;
  return n;
}

export function sanitizeText(raw: unknown, maxLen = 400): string {
  return String(raw ?? "")
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .trim()
    .slice(0, maxLen);
}
