import crypto from 'crypto';

const SECRET_KEY = process.env.QR_SECRET || 'qr-attendance-super-secret-key-2026';
// Default window duration: 2 minutes (120 seconds)
export const DEFAULT_WINDOW_SECONDS = 120;

/**
 * Returns current window index for the given interval
 */
export function getCurrentWindow(intervalSeconds: number = DEFAULT_WINDOW_SECONDS): number {
  return Math.floor(Date.now() / (intervalSeconds * 1000));
}

/**
 * Calculates remaining seconds in the current window
 */
export function getRemainingSeconds(intervalSeconds: number = DEFAULT_WINDOW_SECONDS): number {
  const now = Date.now();
  const windowStart = Math.floor(now / (intervalSeconds * 1000)) * (intervalSeconds * 1000);
  const elapsed = (now - windowStart) / 1000;
  return Math.max(0, Math.ceil(intervalSeconds - elapsed));
}

/**
 * Generates an HMAC-SHA256 token for a specific window index
 */
export function generateTokenForWindow(windowIndex: number, eventId: string = 'default'): string {
  const data = `${eventId}:${windowIndex}`;
  return crypto.createHmac('sha256', SECRET_KEY).update(data).digest('hex').substring(0, 16);
}

/**
 * Validates a token against current or previous window (with grace period)
 */
export function validateToken(
  token: string,
  providedWindow: number,
  eventId: string = 'default',
  intervalSeconds: number = DEFAULT_WINDOW_SECONDS
): { valid: boolean; reason?: string } {
  if (!token || typeof providedWindow !== 'number') {
    return { valid: false, reason: 'Missing token or window index.' };
  }

  const currentWindow = getCurrentWindow(intervalSeconds);

  // Accept current window or previous window (to account for scanning near the 2-min boundary)
  // Window difference: 0 = current, 1 = just expired in the previous window (allowed with grace)
  const windowDiff = currentWindow - providedWindow;

  if (windowDiff < 0) {
    return { valid: false, reason: 'Invalid token timestamp.' };
  }

  // If older than 1 window ago (i.e. more than 2-4 minutes ago), reject
  if (windowDiff > 1) {
    return { valid: false, reason: 'QR Code has expired! Please scan the latest QR code on screen.' };
  }

  // Validate cryptographic signature
  const expectedToken = generateTokenForWindow(providedWindow, eventId);
  if (token !== expectedToken) {
    return { valid: false, reason: 'Invalid QR signature or corrupted link.' };
  }

  return { valid: true };
}
