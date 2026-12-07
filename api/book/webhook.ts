import { json, requireEnv } from '../../server/book/env.js';
import { fulfil } from '../../server/book/fulfil.js';
import { paidTime, readPaidOrder } from '../../server/book/order.js';
import { isReference, verifyPayment } from '../../server/book/paystack.js';
import { verifyWebhook } from '../../server/book/security.js';

export async function POST(request: Request): Promise<Response> {
  const body = await request.text();
  if (!verifyWebhook(body, request.headers.get('x-paystack-signature'), requireEnv('PAYSTACK_SECRET_KEY'))) {
    return json({ error: 'bad signature' }, 401);
  }
  const event = JSON.parse(body) as { event?: string; data?: { reference?: string } };
  const reference = event.data?.reference ?? null;
  if (event.event !== 'charge.success' || !isReference(reference)) return json({ ignored: true });

  const transaction = await verifyPayment(reference);
  const order = readPaidOrder(transaction);
  if (order) await fulfil(order, reference, paidTime(transaction));
  return json({ received: true });
}
