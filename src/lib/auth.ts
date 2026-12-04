import * as Crypto from 'expo-crypto';

/**
 * Demo-mode auth helpers. Nothing leaves the device: codes are shown on screen instead of
 * being sent, and passwords are checked against a local hash. When a backend is added, these
 * calls are replaced by the provider's (e.g. Supabase `signInWithOtp` / `signInWithPassword`).
 */

export const CODE_LENGTH = 6;
export const CODE_TTL_MS = 10 * 60 * 1000;
export const RESEND_AFTER_S = 30;
export const MAX_CODE_ATTEMPTS = 5;
export const MIN_PASSWORD = 8;

export function normalizeEmail(raw: string) {
  return raw.trim().toLowerCase();
}

export function isValidEmail(raw: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(normalizeEmail(raw));
}

/** Builds an E.164-style number from a country code and local digits, e.g. "+1" + "(415) 555-0100". */
export function normalizePhone(countryCode: string, local: string) {
  const cc = countryCode.replace(/\D/g, '');
  const digits = local.replace(/\D/g, '').replace(/^0+/, '');
  return `+${cc}${digits}`;
}

export function isValidPhone(countryCode: string, local: string) {
  const cc = countryCode.replace(/\D/g, '');
  const digits = local.replace(/\D/g, '').replace(/^0+/, '');
  const total = cc.length + digits.length;
  return cc.length >= 1 && cc.length <= 3 && digits.length >= 6 && total <= 15;
}

export const accountId = {
  email: (email: string) => `email:${normalizeEmail(email)}`,
  phone: (e164: string) => `phone:${e164}`,
  apple: () => 'apple:demo-user',
  google: () => 'google:demo-user',
};

const toHex = (bytes: Uint8Array) => Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');

export function generateCode() {
  const bytes = Crypto.getRandomBytes(4);
  const n = ((bytes[0] << 24) | (bytes[1] << 16) | (bytes[2] << 8) | bytes[3]) >>> 0;
  return String(n % 10 ** CODE_LENGTH).padStart(CODE_LENGTH, '0');
}

export async function hashPassword(password: string, salt = toHex(Crypto.getRandomBytes(16))) {
  const hash = await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, `${salt}:${password}`);
  return { salt, hash };
}

export async function checkPassword(password: string, stored: { salt: string; hash: string }) {
  const { hash } = await hashPassword(password, stored.salt);
  return hash === stored.hash;
}

export const METHOD_LABEL = {
  apple: 'Apple',
  google: 'Google',
  phone: 'phone number',
  email: 'email',
} as const;
