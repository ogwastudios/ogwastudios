import { json } from '../../server/book/env.js';
import { fulfil } from '../../server/book/fulfil.js';
import { paidTime, readPaidOrder } from '../../server/book/order.js';
import { isReference, verifyPayment } from '../../server/book/paystack.js';

export async function GET(request: Request): Promise<Response> {
  const reference = new URL(request.url).searchParams.get('reference');
  if (!isReference(reference)) return json({ error: 'Unknown order.' }, 400);
  try {
    const transaction = await verifyPayment(reference);
    const order = readPaidOrder(transaction);
    if (!order) return json({ error: 'We have not received payment for this order.' }, 402);
    return json({ format: order.format, email: order.email, ...(await fulfil(order, reference, paidTime(transaction))) });
  } catch (error) {
    console.error('book confirm failed', reference, error);
    return json({ error: 'We could not check your payment. Refresh to try again.' }, 502);
  }
}
