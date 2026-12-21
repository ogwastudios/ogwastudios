export const PRODUCT = 'blue-biro';
export const PRICE_KOBO = { ebook: 27_000 * 100, paperback: 27_000 * 100 };

// Christmas sale: 40% off both formats, closing as 26 December begins in Lagos.
export const SALE_STARTS = Date.parse('2026-12-21T00:00:00+01:00');
export const SALE_ENDS = Date.parse('2026-12-26T00:00:00+01:00');
export const SALE_PERCENT = 40;

export const isSaleOn = (at = Date.now()): boolean => at >= SALE_STARTS && at < SALE_ENDS;

export const priceKobo = (format: keyof typeof PRICE_KOBO, at = Date.now()): number =>
  isSaleOn(at) ? (PRICE_KOBO[format] * (100 - SALE_PERCENT)) / 100 : PRICE_KOBO[format];

// The e-book was 21,000 until this moment; those buyers keep their download.
const EBOOK_PRICE_RAISED = Date.parse('2026-12-08T00:00:00Z');
const OLD_EBOOK_KOBO = 21_000 * 100;

// The buyer covers Paystack's local fee of 1.5% + ₦100 (its ₦2,000 cap is far above these prices).
export const totalKobo = (format: keyof typeof PRICE_KOBO, at = Date.now()): number =>
  Math.ceil((priceKobo(format, at) + 100_00) / (1 - 0.015));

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
    paid_at?: string;
    created_at?: string;
    status?: string;
    amount?: number;
    currency?: string;
    metadata?: { product?: string; order?: unknown };
  };
  if (data.status !== 'success' || data.currency !== 'NGN') return null;
  if (data.metadata?.product !== PRODUCT) return null;
  const parsed = parseOrder(data.metadata.order);
  if (parsed.ok === false) return null;
  const boughtAtOldPrice = parsed.order.format === 'ebook' && Date.parse(data.paid_at ?? '') < EBOOK_PRICE_RAISED;
  // The price is fixed when checkout starts, so a sale checkout paid late still counts.
  const orderedAt = Date.parse(data.created_at ?? data.paid_at ?? '');
  const minimum = boughtAtOldPrice ? OLD_EBOOK_KOBO : priceKobo(parsed.order.format, orderedAt);
  return (data.amount ?? 0) >= minimum ? parsed.order : null;
}

export function paidTime(transaction: unknown): number {
  const paidAt = Date.parse((transaction as { paid_at?: string } | null)?.paid_at ?? '');
  return Number.isNaN(paidAt) ? Date.now() : paidAt;
}
