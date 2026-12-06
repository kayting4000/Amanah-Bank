import crypto from 'crypto';

/**
 * Verify PayMongo webhook signature.
 * Header format: "t=<timestamp>,te=<test_sig>,li=<live_sig>"
 */
export function verifyPayMongoWebhookSignature(
  rawBody:         Buffer,
  signatureHeader: string | undefined,
  secret:          string,
  isLiveMode:      boolean,
): boolean {
  if (!signatureHeader) return false;
  try {
    const parts: Record<string, string> = {};
    for (const part of signatureHeader.split(',')) {
      const idx = part.indexOf('=');
      if (idx !== -1) parts[part.slice(0, idx)] = part.slice(idx + 1);
    }
    const timestamp = parts['t'];
    const sig       = isLiveMode ? parts['li'] : parts['te'];
    if (!timestamp || !sig) return false;

    const payload  = `${timestamp}.${rawBody.toString('utf8')}`;
    const expected = crypto.createHmac('sha256', secret).update(payload).digest('hex');

    const expectedBuf = Buffer.from(expected, 'hex');
    const receivedBuf = Buffer.from(sig,      'hex');
    if (expectedBuf.length !== receivedBuf.length) return false;
    return crypto.timingSafeEqual(expectedBuf, receivedBuf);
  } catch {
    return false;
  }
}

/**
 * Verify Didit webhook signature.
 * Header: x-didit-signature = <hex>
 * Header: x-didit-timestamp = <unix_seconds>
 * Rejects requests older than 5 minutes.
 */
export function verifyDiditWebhookSignature(
  rawBody:         Buffer,
  signatureHeader: string | undefined,
  timestampHeader: string | undefined,
  secret:          string,
): boolean {
  if (!signatureHeader || !timestampHeader) return false;
  try {
    const ts  = parseInt(timestampHeader, 10);
    const now = Math.floor(Date.now() / 1000);
    if (Math.abs(now - ts) > 300) return false;

    const payload  = `${timestampHeader}.${rawBody.toString('utf8')}`;
    const expected = crypto.createHmac('sha256', secret).update(payload).digest('hex');

    const expectedBuf = Buffer.from(expected,        'hex');
    const receivedBuf = Buffer.from(signatureHeader, 'hex');
    if (expectedBuf.length !== receivedBuf.length) return false;
    return crypto.timingSafeEqual(expectedBuf, receivedBuf);
  } catch {
    return false;
  }
}
