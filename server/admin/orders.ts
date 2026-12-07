import { downloadUrl } from '../book/fulfil.js';
import { readPaidOrder, type Order } from '../book/order.js';
import { listPayments } from '../book/paystack.js';
import { storage } from '../book/storage.js';

export const DELIVERY_STATES = ['to-send', 'sent', 'delivered'] as const;
export type Delivery = (typeof DELIVERY_STATES)[number];

export type OrderRow = Order & {
  reference: string;
  paidAt: string;
  received: number;
  delivery?: Delivery;
  download?: string;
};

const PAGE_SIZE = 100;
const MAX_PAGES = 20;
const file = (reference: string) => `books/delivery/${reference}.json`;

async function readDelivery(reference: string): Promise<Delivery> {
  const response = await storage(`/object/${file(reference)}?t=${Date.now()}`);
  // Supabase answers 400 or 404 for a file that was never written.
  if (response.status === 400 || response.status === 404) return 'to-send';
  if (!response.ok) throw new Error(`Could not read delivery status: ${response.status}`);
  const { delivery } = (await response.json()) as { delivery: Delivery };
  return delivery;
}

export async function saveDelivery(reference: string, delivery: Delivery): Promise<void> {
  const response = await storage(`/object/${file(reference)}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-upsert': 'true', 'cache-control': 'no-cache' },
    body: JSON.stringify({ delivery, at: new Date().toISOString() }),
  });
  if (!response.ok) throw new Error(`Could not save delivery status: ${response.status}`);
}

async function allPayments(): Promise<any[]> {
  const all: any[] = [];
  for (let page = 1; page <= MAX_PAGES; page++) {
    const batch = await listPayments(page, PAGE_SIZE);
    all.push(...batch);
    if (batch.length < PAGE_SIZE) break;
  }
  return all;
}

export async function bookOrders(): Promise<OrderRow[]> {
  const paid = (await allPayments()).flatMap((payment) => {
    const order = readPaidOrder(payment);
    return order ? [{ payment, order }] : [];
  });

  return Promise.all(
    paid.map(async ({ payment, order }): Promise<OrderRow> => ({
      ...order,
      reference: payment.reference,
      paidAt: payment.paid_at,
      received: payment.amount - (payment.fees ?? 0),
      ...(order.format === 'paperback'
        ? { delivery: await readDelivery(payment.reference) }
        : { download: downloadUrl(payment.reference, Date.now()) }),
    })),
  );
}
