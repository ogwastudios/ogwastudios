import { json } from '../../server/book/env.js';
import { parseOrder } from '../../server/book/order.js';
import { startPayment } from '../../server/book/paystack.js';

export async function POST(request: Request): Promise<Response> {
  const parsed = parseOrder(await request.json().catch(() => null));
  if (parsed.ok === false) return json({ error: parsed.error }, 400);
  try {
    return json({ paymentUrl: await startPayment(parsed.order) });
  } catch (error) {
    console.error('book checkout failed', error);
    return json({ error: 'We could not start your payment. Please try again.' }, 502);
  }
}
