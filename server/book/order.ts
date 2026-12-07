export const PRODUCT = 'blue-biro';
export const PRICE_KOBO = 21_000 * 100;

export const DELIVERY_FIELDS = ['name', 'phone', 'address', 'city', 'state', 'country'] as const;
type DeliveryField = (typeof DELIVERY_FIELDS)[number];

export type Order =
  | { format: 'ebook'; email: string }
  | ({ format: 'paperback'; email: string } & Record<DeliveryField, string>);

type Parsed = { ok: true; order: Order } | { ok: false; error: string };

const EMAIL = /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/;
const MAX_LENGTH = 200;

const clean = (value: unknown): string =>
  typeof value === 'string' ? value.replace(/\s+/g, ' ').trim().slice(0, MAX_LENGTH) : '';

export function parseOrder(input: unknown): Parsed {
  const body = (input ?? {}) as Record<string, unknown>;
  const email = clean(body.email);
  if (!EMAIL.test(email)) return { ok: false, error: 'Enter a valid email address.' };
  if (body.format === 'ebook') return { ok: true, order: { format: 'ebook', email } };
  if (body.format !== 'paperback') return { ok: false, error: 'Choose e-book or paperback.' };

  const delivery = Object.fromEntries(DELIVERY_FIELDS.map((f) => [f, clean(body[f])])) as Record<DeliveryField, string>;
  const missing = DELIVERY_FIELDS.find((f) => !delivery[f]);
  if (missing) return { ok: false, error: `Enter your ${missing} for delivery.` };
  return { ok: true, order: { format: 'paperback', email, ...delivery } };
}

export function readPaidOrder(transaction: unknown): Order | null {
  const data = (transaction ?? {}) as {
    status?: string;
    amount?: number;
    currency?: string;
    metadata?: { product?: string; order?: unknown };
  };
  if (data.status !== 'success' || data.currency !== 'NGN' || !((data.amount ?? 0) >= PRICE_KOBO)) return null;
  if (data.metadata?.product !== PRODUCT) return null;
  const parsed = parseOrder(data.metadata.order);
  return parsed.ok ? parsed.order : null;
}

export function paidTime(transaction: unknown): number {
  const paidAt = Date.parse((transaction as { paid_at?: string } | null)?.paid_at ?? '');
  return Number.isNaN(paidAt) ? Date.now() : paidAt;
}
