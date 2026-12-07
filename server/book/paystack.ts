import { randomBytes } from 'node:crypto';
import { requireEnv } from './env.js';
import { PRODUCT, totalKobo, type Order } from './order.js';

async function call(path: string, body?: unknown): Promise<any> {
  const response = await fetch(`https://api.paystack.co${path}`, {
    method: body ? 'POST' : 'GET',
    headers: { authorization: `Bearer ${requireEnv('PAYSTACK_SECRET_KEY')}`, 'content-type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  const result = (await response.json()) as { status?: boolean; message?: string; data?: unknown };
  if (!response.ok || !result.status) throw new Error(`Paystack ${path} failed: ${result.message ?? response.status}`);
  return result.data;
}

export async function startPayment(order: Order): Promise<string> {
  // custom_fields makes the delivery details readable in the Paystack dashboard.
  const customFields = Object.entries(order).map(([key, value]) => ({
    display_name: key, variable_name: key, value,
  }));
  const data = await call('/transaction/initialize', {
    email: order.email,
    amount: totalKobo(order.format),
    currency: 'NGN',
    reference: `bb_${randomBytes(12).toString('hex')}`,
    callback_url: `${requireEnv('SITE_URL')}/publishing`,
    metadata: { product: PRODUCT, order, custom_fields: customFields },
  });
  return data.authorization_url as string;
}

export const verifyPayment = (reference: string): Promise<unknown> =>
  call(`/transaction/verify/${encodeURIComponent(reference)}`);

export const listPayments = (page: number, perPage: number): Promise<any[]> =>
  call(`/transaction?status=success&perPage=${perPage}&page=${page}`);

export const isReference = (value: string | null): value is string => !!value && /^bb_[a-f0-9]{24}$/.test(value);
