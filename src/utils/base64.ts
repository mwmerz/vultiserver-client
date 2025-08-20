/**
 * Base64 encoding/decoding utilities
 */

/**
 * Encode a string to base64
 */
export function encodeBase64(str: string): string {
  if (typeof window !== 'undefined' && window.btoa) {
    return window.btoa(str);
  } else if (typeof Buffer !== 'undefined') {
    return Buffer.from(str).toString('base64');
  }
  throw new Error('No base64 encoding method available');
}

/**
 * Decode a base64 string
 */
export function decodeBase64(base64: string): string {
  if (typeof window !== 'undefined' && window.atob) {
    return window.atob(base64);
  } else if (typeof Buffer !== 'undefined') {
    return Buffer.from(base64, 'base64').toString('utf-8');
  }
  throw new Error('No base64 decoding method available');
}

/**
 * Check if a string is valid base64
 */
export function isValidBase64(str: string): boolean {
  try {
    const decoded = decodeBase64(str);
    const reencoded = encodeBase64(decoded);
    return reencoded === str;
  } catch {
    return false;
  }
}