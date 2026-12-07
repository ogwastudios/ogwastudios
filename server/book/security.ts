import { createHmac, timingSafeEqual } from 'node:crypto';

const matches = (expected: string, given: string): boolean => {
  const a = Buffer.from(expected);
  const b = Buffer.from(given);
  return a.length === b.length && timingSafeEqual(a, b);
};

export const signDownload = (reference: string, expiresAt: number, secret: string): string =>
  createHmac('sha256', secret).update(`${reference}.${expiresAt}`).digest('base64url');

export function verifyDownload(reference: string, expiresAt: number, signature: string, secret: string, now: number): boolean {
  return now <= expiresAt && matches(signDownload(reference, expiresAt, secret), signature);
}

export function verifyWebhook(rawBody: string, signature: string | null, secretKey: string): boolean {
  if (!signature) return false;
  return matches(createHmac('sha512', secretKey).update(rawBody).digest('hex'), signature);
}
