import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fulfil } from '../server/book/fulfil.js';

const sent: { to: string; text: string }[] = [];
const paidAt = Date.parse('2026-12-07T10:00:00Z');
const order = { format: 'ebook' as const, email: 'ada@example.com' };

beforeEach(() => {
  sent.length = 0;
  vi.stubEnv('SITE_URL', 'https://example.org');
  vi.stubEnv('BOOK_LINK_SECRET', 'secret');
  vi.stubEnv('ORDERS_EMAIL', 'studio@example.org');
  vi.stubEnv('EMAIL_FROM', 'shop@example.org');
  vi.stubEnv('RESEND_API_KEY', 'key');
  vi.stubGlobal('fetch', async (_url: string, init: RequestInit) => {
    sent.push(JSON.parse(String(init.body)));
    return new Response('{}');
  });
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe('fulfil', () => {
  it('puts the buyer address and download link in the studio email so it can be forwarded', async () => {
    await fulfil(order, 'bb_1', paidAt);
    const studio = sent.find((m) => m.to === 'studio@example.org')!;
    expect(studio.text).toContain('Forward this link to ada@example.com');
    expect(studio.text).toContain('https://example.org/api/book/download?reference=bb_1&');
  });

  it('sends identical emails when called twice, so the idempotency key holds', async () => {
    await fulfil(order, 'bb_1', paidAt);
    await new Promise((resolve) => setTimeout(resolve, 5));
    await fulfil(order, 'bb_1', paidAt);
    expect(sent[2]).toEqual(sent[0]);
    expect(sent[3]).toEqual(sent[1]);
  });
});
