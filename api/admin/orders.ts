import { bookOrders, DELIVERY_STATES, saveDelivery, type Delivery } from '../../server/admin/orders.js';
import { signedInAs } from '../../server/admin/session.js';
import { json } from '../../server/book/env.js';
import { readPaidOrder } from '../../server/book/order.js';
import { isReference, verifyPayment } from '../../server/book/paystack.js';

const signedOut = () => json({ error: 'Sign in to continue.' }, 401);

export async function GET(request: Request): Promise<Response> {
  if (!signedInAs(request)) return signedOut();
  try {
    return json({ orders: await bookOrders() });
  } catch (error) {
    console.error('admin orders failed', error);
    return json({ error: 'Could not load the orders. Refresh to try again.' }, 502);
  }
}

export async function POST(request: Request): Promise<Response> {
  if (!signedInAs(request)) return signedOut();
  const body = (await request.json().catch(() => null)) as { reference?: string; delivery?: Delivery } | null;
  const reference = body?.reference ?? null;
  const delivery = body?.delivery;
  if (!isReference(reference) || !delivery || !DELIVERY_STATES.includes(delivery)) {
    return json({ error: 'That change is not valid.' }, 400);
  }
  try {
    if (readPaidOrder(await verifyPayment(reference))?.format !== 'paperback') {
      return json({ error: 'No paperback order found.' }, 400);
    }
    await saveDelivery(reference, delivery);
    return json({ ok: true });
  } catch (error) {
    console.error('admin delivery update failed', reference, error);
    return json({ error: 'Could not save. Try again.' }, 502);
  }
}
