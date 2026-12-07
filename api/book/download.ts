import { json, requireEnv } from '../../server/book/env.js';
import { readPaidOrder } from '../../server/book/order.js';
import { isReference, verifyPayment } from '../../server/book/paystack.js';
import { verifyDownload } from '../../server/book/security.js';
import { buyerCopyUrl } from '../../server/book/storage.js';

export async function GET(request: Request): Promise<Response> {
  const query = new URL(request.url).searchParams;
  const reference = query.get('reference');
  try {
    const allowed =
      isReference(reference) &&
      verifyDownload(reference, Number(query.get('expires')), query.get('signature') ?? '', requireEnv('BOOK_LINK_SECRET'), Date.now());
    if (!allowed) return json({ error: 'This download link is invalid or has expired.' }, 403);

    const order = readPaidOrder(await verifyPayment(reference));
    if (order?.format !== 'ebook') return json({ error: 'No e-book purchase found for this link.' }, 403);
    return Response.redirect(await buyerCopyUrl(reference, order.email), 302);
  } catch (error) {
    console.error('book download failed', reference, error);
    return json({ error: 'The download failed. Please try again in a moment.' }, 502);
  }
}
