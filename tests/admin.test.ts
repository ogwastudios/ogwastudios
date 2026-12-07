import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GET as listOrders, POST as setDelivery } from '../api/admin/orders.js';
import { POST as signIn } from '../api/admin/session.js';
import { GET as stats } from '../api/admin/stats.js';
import { POST as track } from '../api/track.js';

const now = () => Math.floor(Date.now() / 1000);
const jwt = (method: string, age = 0) =>
  `x.${Buffer.from(JSON.stringify({ amr: [{ method, timestamp: now() - age }] })).toString('base64url')}.y`;
const google = (email: string) => [{ provider: 'google', identity_data: { email, email_verified: true } }];
const boss = { email: 'boss@gmail.com', identities: google('Boss@Gmail.com') };
const tokens = {
  boss: jwt('oauth'),
  stranger: `${jwt('oauth')}stranger`,
  password: jwt('password'),
  stale: jwt('oauth', 3600),
  renamed: `${jwt('oauth')}renamed`,
};
const people: Record<string, unknown> = {
  [tokens.boss]: boss,
  [tokens.stranger]: { email: 'stranger@gmail.com', identities: google('stranger@gmail.com') },
  [tokens.password]: boss,
  [tokens.stale]: boss,
  // The account address was changed to a team address, but the Google account is someone else's.
  [tokens.renamed]: { email: 'team@gmail.com', identities: google('stranger@gmail.com') },
};
const ebookRef = `bb_${'a'.repeat(24)}`;
const paperRef = `bb_${'b'.repeat(24)}`;

const payment = (reference: string, format: 'ebook' | 'paperback', extra = {}) => ({
  reference, status: 'success', currency: 'NGN', amount: 2_751_270, fees: 51_270, paid_at: '2026-12-09T10:00:00.000Z',
  metadata: {
    product: 'blue-biro',
    order: format === 'ebook'
      ? { format, email: 'ada@example.com' }
      : { format, email: 'obi@example.com', name: 'Obi', phone: '0803', address: '4 Allen', city: 'Ikeja', state: 'Lagos', country: 'Nigeria' },
  },
  ...extra,
});

let saved: Record<string, string>;

beforeEach(() => {
  saved = {};
  vi.stubEnv('ADMIN_EMAILS', 'boss@gmail.com, team@gmail.com');
  vi.stubEnv('BOOK_LINK_SECRET', 'secret');
  vi.stubEnv('SITE_URL', 'https://example.org');
  vi.stubEnv('PAYSTACK_SECRET_KEY', 'sk_test_x');
  vi.stubEnv('SUPABASE_URL', 'https://db.example.org');
  vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'service');
  vi.stubGlobal('fetch', async (input: string, init: RequestInit = {}) => {
    const url = new URL(input);
    if (url.pathname === '/auth/v1/user') {
      const user = people[new Headers(init.headers).get('authorization')!.replace('Bearer ', '')];
      return user ? Response.json(user) : new Response('no', { status: 401 });
    }
    if (url.pathname === '/auth/v1/admin/users') {
      return Response.json({ users: [
        { email: 'ada@gmail.com', created_at: new Date().toISOString(), last_sign_in_at: null },
        { email: 'test@example.com', created_at: new Date().toISOString(), last_sign_in_at: null },
      ] });
    }
    if (url.pathname === '/rest/v1/site_visits_daily') return Response.json([{ day: '2026-12-07', visitors: 3, views: 5 }]);
    if (url.pathname === '/rest/v1/site_pages_30d') return Response.json([{ path: '/publishing', views: 4 }]);
    if (url.pathname === '/rest/v1/site_visits') {
      saved.visit = String(init.body);
      return new Response(null, { status: 201 });
    }
    if (url.pathname === '/transaction') {
      const data = [payment(ebookRef, 'ebook'), payment(paperRef, 'paperback'), payment('film_1', 'ebook', { metadata: { film_id: 'zoe' } })];
      return Response.json({ status: true, data });
    }
    if (url.pathname.startsWith('/transaction/verify/')) {
      const reference = url.pathname.split('/').pop()!;
      return Response.json({ status: true, data: payment(reference, reference === ebookRef ? 'ebook' : 'paperback') });
    }
    const object = url.pathname.replace('/storage/v1/object/', '');
    if (init.method === 'POST') {
      saved[object] = String(init.body);
      return Response.json({});
    }
    return saved[object] ? new Response(saved[object]) : new Response('missing', { status: 400 });
  });
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

const post = (path: string, body: unknown, headers: Record<string, string> = {}) =>
  new Request(`https://example.org${path}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...headers },
    body: JSON.stringify(body),
  });

const login = async () => (await signIn(post('/api/admin/session', { accessToken: tokens.boss }))).headers.get('set-cookie')!.split(';')[0];
const orders = async (cookie: string) => listOrders(new Request('https://example.org/api/admin/orders', { headers: { cookie } }));

describe('signing in', () => {
  const attempt = (accessToken: string) => signIn(post('/api/admin/session', { accessToken }));

  it('lets in a team member who came through Google', async () => {
    const cookie = (await attempt(tokens.boss)).headers.get('set-cookie')!;
    expect(cookie).toContain('HttpOnly');
    expect(cookie).toContain('SameSite=Strict');
    expect(cookie).toContain('Secure');
  });

  it('refuses strangers, passwords, old sign-ins, renamed accounts and made-up tokens', async () => {
    for (const token of [tokens.stranger, tokens.password, tokens.stale, tokens.renamed, 'made.up.token', '']) {
      const response = await attempt(token);
      expect(response.status).toBe(403);
      expect(response.headers.get('set-cookie')).toBeNull();
    }
  });

  it('signs a member out as soon as they leave the team list', async () => {
    const cookie = await login();
    vi.stubEnv('ADMIN_EMAILS', 'team@gmail.com');
    expect((await orders(cookie)).status).toBe(401);
  });
});

describe('orders', () => {
  it('shows nothing without a valid session', async () => {
    expect((await orders('')).status).toBe(401);
    expect((await orders(`ogwa_admin=${Date.now() + 999999}.forged`)).status).toBe(401);
  });

  it('lists book orders only, with what OGWA received', async () => {
    const { orders: rows } = await (await orders(await login())).json();
    expect(rows.map((r: { reference: string }) => r.reference)).toEqual([ebookRef, paperRef]);
    expect(rows[0].received).toBe(2_700_000);
    expect(rows[0].download).toContain('/api/book/download?reference=');
    expect(rows[1]).toMatchObject({ delivery: 'to-send', name: 'Obi' });
    expect(rows[1].download).toBeUndefined();
  });

  it('remembers that a paperback was sent', async () => {
    const cookie = await login();
    const response = await setDelivery(post('/api/admin/orders', { reference: paperRef, delivery: 'sent' }, { cookie }));
    expect(response.status).toBe(200);
    const { orders: rows } = await (await orders(cookie)).json();
    expect(rows[1].delivery).toBe('sent');
  });

  it('refuses delivery changes that are signed out, for an e-book, or nonsense', async () => {
    const cookie = await login();
    const attempt = (body: unknown, headers = { cookie }) => setDelivery(post('/api/admin/orders', body, headers));
    expect((await attempt({ reference: paperRef, delivery: 'sent' }, { cookie: '' })).status).toBe(401);
    expect((await attempt({ reference: ebookRef, delivery: 'sent' })).status).toBe(400);
    expect((await attempt({ reference: paperRef, delivery: 'lost' })).status).toBe(400);
    expect((await attempt({ reference: '../blue-biro.pdf', delivery: 'sent' })).status).toBe(400);
    expect(saved).toEqual({});
  });
});

describe('audience', () => {
  const visit = (path: string, agent = 'Mozilla/5.0 Chrome') =>
    track(post('/api/track', { path }, { 'user-agent': agent, 'x-forwarded-for': '102.89.1.1' }));

  it('keeps the numbers private', async () => {
    expect((await stats(new Request('https://example.org/api/admin/stats'))).status).toBe(401);
  });

  it('reports real sign-ups, leaving out test accounts, and visits', async () => {
    const body = await (await stats(new Request('https://example.org/api/admin/stats', { headers: { cookie: await login() } }))).json();
    expect(body.users.total).toBe(1);
    expect(body.users.recent[0].email).toBe('ada@gmail.com');
    expect(body.visits.days[0].visitors).toBe(3);
    expect(body.visits.pages[0].path).toBe('/publishing');
  });

  it('counts a visit without storing the address of the visitor', async () => {
    await visit('/publishing');
    expect(saved.visit).toContain('/publishing');
    expect(saved.visit).not.toContain('102.89.1.1');
  });

  it('does not count the same phone twice when it changes its description', async () => {
    await visit('/publishing', 'Mozilla/5.0 (Linux; Android 10) Chrome/1');
    const first = saved.visit;
    await visit('/publishing', 'Mozilla/5.0 (Linux; Android 99; random-123) Chrome/2');
    expect(saved.visit).toBe(first);
  });

  it('ignores bots and made-up pages', async () => {
    await visit('/publishing', 'Googlebot/2.1');
    await visit('/wp-admin');
    expect(saved.visit).toBeUndefined();
  });
});
