import { requireEnv } from './env.js';
import type { Order } from './order.js';
import { signDownload } from './security.js';

const LINK_LIFETIME_MS = 7 * 24 * 60 * 60 * 1000;

export function downloadUrl(reference: string, from: number): string {
  const expires = from + LINK_LIFETIME_MS;
  const signature = signDownload(reference, expires, requireEnv('BOOK_LINK_SECRET'));
  return `${requireEnv('SITE_URL')}/api/book/download?reference=${reference}&expires=${expires}&signature=${signature}`;
}

async function send(to: string, subject: string, text: string, key: string): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error(`email not configured; "${subject}" was not sent`);
    return false;
  }
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    // The idempotency key stops the confirm page and the webhook emailing twice.
    headers: { authorization: `Bearer ${apiKey}`, 'content-type': 'application/json', 'idempotency-key': key },
    body: JSON.stringify({ from: requireEnv('EMAIL_FROM'), to, subject, text }),
  });
  if (!response.ok) console.error(`email "${subject}" failed with status ${response.status}`);
  return response.ok;
}

function studioMessage(order: Order, reference: string, link: string): string {
  const details = Object.entries(order).map(([key, value]) => `${key}: ${value}`).join('\n');
  const action =
    order.format === 'paperback'
      ? 'Delivery fee is NOT included. Contact the buyer to arrange it.'
      : `Forward this link to ${order.email} if they have not received it (works for 7 days):\n${link}`;
  return `Paid order for Blue Biro.\n\n${details}\nreference: ${reference}\n\n${action}`;
}

// Emailed links count from the payment time, so a repeat call builds an identical message.
export async function fulfil(order: Order, reference: string, paidAt: number): Promise<{ emailed: boolean; download?: string }> {
  const link = order.format === 'ebook' ? downloadUrl(reference, paidAt) : '';
  const toStudio = await send(
    requireEnv('ORDERS_EMAIL'),
    `Blue Biro ${order.format} order ${reference}`,
    studioMessage(order, reference, link),
    `studio-${reference}`,
  );
  if (order.format === 'paperback') return { emailed: toStudio };

  const toBuyer = await send(
    order.email,
    'Your copy of Blue Biro',
    `Thank you for buying Blue Biro.\n\nDownload your copy (link works for 7 days):\n${link}\n\nReference: ${reference}`,
    `buyer-${reference}`,
  );
  return { emailed: toBuyer, download: downloadUrl(reference, Date.now()) };
}
