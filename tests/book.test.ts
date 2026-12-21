import { createHmac } from 'node:crypto';
import { PDFDocument } from 'pdf-lib';
import { describe, expect, it } from 'vitest';
import { PRICE_KOBO, SALE_ENDS, isSaleOn, parseOrder, priceKobo, readPaidOrder, totalKobo } from '../server/book/order.js';
import { signDownload, verifyDownload, verifyWebhook } from '../server/book/security.js';
import { stampPdf } from '../server/book/stamp.js';

const paperback = {
  format: 'paperback', email: 'ada@example.com', name: 'Ada Obi', phone: '08030000000',
  address: '4 Allen Avenue', city: 'Ikeja', state: 'Lagos', country: 'Nigeria',
};

describe('parseOrder', () => {
  it('accepts an e-book order with only an email', () => {
    expect(parseOrder({ format: 'ebook', email: ' ada@example.com ' })).toEqual({
      ok: true, order: { format: 'ebook', email: 'ada@example.com' },
    });
  });

  it('requires every delivery field for a paperback', () => {
    expect(parseOrder(paperback).ok).toBe(true);
    for (const field of ['name', 'phone', 'address', 'city', 'state', 'country']) {
      expect(parseOrder({ ...paperback, [field]: '  ' }).ok).toBe(false);
    }
  });

  it('rejects a bad email, an unknown format and a non-object', () => {
    expect(parseOrder({ format: 'ebook', email: 'nope' }).ok).toBe(false);
    expect(parseOrder({ format: 'audio', email: 'ada@example.com' }).ok).toBe(false);
    expect(parseOrder(null).ok).toBe(false);
  });
});

describe('readPaidOrder', () => {
  const paid = {
    status: 'success', amount: PRICE_KOBO.ebook, currency: 'NGN',
    metadata: { product: 'blue-biro', order: { format: 'ebook', email: 'ada@example.com' } },
  };

  it('returns the order for a full successful payment', () => {
    expect(readPaidOrder(paid)).toEqual({ format: 'ebook', email: 'ada@example.com' });
  });

  it('refuses unpaid, underpaid, wrong-currency and unrelated transactions', () => {
    expect(readPaidOrder({ ...paid, status: 'abandoned' })).toBeNull();
    expect(readPaidOrder({ ...paid, amount: PRICE_KOBO.ebook - 1 })).toBeNull();
    expect(readPaidOrder({ ...paid, currency: 'USD' })).toBeNull();
    expect(readPaidOrder({ ...paid, metadata: { film_id: 'zoe' } })).toBeNull();
    expect(readPaidOrder(null)).toBeNull();
  });
});

describe('prices', () => {
  const metadata = { product: 'blue-biro', order: paperback };
  const paid = { status: 'success', currency: 'NGN', metadata };

  it('charges 27,000 naira for both the e-book and the paperback', () => {
    expect(PRICE_KOBO).toEqual({ ebook: 2_700_000, paperback: 2_700_000 });
  });

  it('adds Paystack’s charge so OGWA receives the full price', () => {
    expect(totalKobo('ebook', SALE_ENDS)).toBe(2_751_270);
    expect(totalKobo('paperback', SALE_ENDS)).toBe(2_751_270);
    for (const format of ['ebook', 'paperback'] as const) {
      const total = totalKobo(format, SALE_ENDS);
      const paystackFee = Math.round(total * 0.015) + 100_00;
      expect(total - paystackFee).toBeGreaterThanOrEqual(PRICE_KOBO[format]);
      expect(total - paystackFee - PRICE_KOBO[format]).toBeLessThan(100);
    }
  });

  it('honours e-books bought at 21,000 before the price rose, and nothing cheaper since', () => {
    const ebook = { ...paid, amount: 2_100_000, metadata: { product: 'blue-biro', order: { format: 'ebook', email: 'ada@example.com' } } };
    expect(readPaidOrder({ ...ebook, paid_at: '2026-12-07T09:00:00.000Z' })?.format).toBe('ebook');
    expect(readPaidOrder({ ...ebook, paid_at: '2026-12-09T09:00:00.000Z' })).toBeNull();
    expect(readPaidOrder(ebook)).toBeNull();
  });

  it('refuses an underpaid paperback', () => {
    expect(readPaidOrder({ ...paid, amount: 2_100_000, paid_at: '2026-12-07T09:00:00.000Z' })).toBeNull();
    expect(readPaidOrder({ ...paid, amount: 2_700_000 })?.format).toBe('paperback');
  });
});

describe('Christmas sale', () => {
  const during = Date.parse('2026-12-24T12:00:00+01:00');
  const sale = { status: 'success', currency: 'NGN', amount: 1_654_823, metadata: { product: 'blue-biro', order: paperback } };

  it('ends at midnight in Lagos as the 26th begins', () => {
    expect(SALE_ENDS).toBe(Date.parse('2026-12-25T23:00:00Z'));
    expect(isSaleOn(SALE_ENDS - 1)).toBe(true);
    expect(isSaleOn(SALE_ENDS)).toBe(false);
  });

  it('takes 40% off both formats and still adds Paystack\u2019s charge', () => {
    for (const format of ['ebook', 'paperback'] as const) {
      expect(priceKobo(format, during)).toBe(1_620_000);
      expect(totalKobo(format, during)).toBe(1_654_823);
      expect(priceKobo(format, SALE_ENDS)).toBe(2_700_000);
    }
  });

  it('honours a sale checkout that was paid after the sale closed', () => {
    const late = { ...sale, created_at: '2026-12-25T22:59:00.000Z', paid_at: '2026-12-25T23:05:00.000Z' };
    expect(readPaidOrder(late)?.format).toBe('paperback');
  });

  it('refuses the sale price before the sale, after it, or with no date', () => {
    expect(readPaidOrder({ ...sale, created_at: '2026-12-20T12:00:00.000Z' })).toBeNull();
    expect(readPaidOrder({ ...sale, created_at: '2026-12-26T12:00:00.000Z' })).toBeNull();
    expect(readPaidOrder(sale)).toBeNull();
  });
});

describe('download links', () => {
  const now = 1_000_000;
  const sig = signDownload('ref1', now + 100, 'secret');

  it('accepts an untouched link before it expires', () => {
    expect(verifyDownload('ref1', now + 100, sig, 'secret', now)).toBe(true);
  });

  it('refuses an expired, edited or forged link', () => {
    expect(verifyDownload('ref1', now + 100, sig, 'secret', now + 101)).toBe(false);
    expect(verifyDownload('ref2', now + 100, sig, 'secret', now)).toBe(false);
    expect(verifyDownload('ref1', now + 999, sig, 'secret', now)).toBe(false);
    expect(verifyDownload('ref1', now + 100, 'abc', 'secret', now)).toBe(false);
  });
});

describe('verifyWebhook', () => {
  it('only accepts Paystack’s HMAC of the exact body', () => {
    const body = '{"event":"charge.success"}';
    const good = createHmac('sha512', 'sk_test_x').update(body).digest('hex');
    expect(verifyWebhook(body, good, 'sk_test_x')).toBe(true);
    expect(verifyWebhook(body + ' ', good, 'sk_test_x')).toBe(false);
    expect(verifyWebhook(body, null, 'sk_test_x')).toBe(false);
  });
});

describe('stampPdf', () => {
  it('keeps every page and changes the file', async () => {
    const doc = await PDFDocument.create();
    doc.addPage();
    doc.addPage();
    const original = await doc.save();
    const stamped = await stampPdf(original, 'ada@example.com');
    expect((await PDFDocument.load(stamped)).getPageCount()).toBe(2);
    expect(stamped.length).toBeGreaterThan(original.length);
  });
});
