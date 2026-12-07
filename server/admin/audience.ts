import { createHmac } from 'node:crypto';
import { requireEnv } from '../book/env.js';

const PAGES = ['/', '/about', '/services', '/publishing', '/studios', '/projects', '/impact', '/foundation', '/stories', '/partners', '/contact'];
const BOTS = /bot|crawl|spider|preview|headless|curl|monitor/i;
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

// Coarse on purpose, so one address cannot invent endless "new visitors".
const device = (agent: string): string =>
  [/Android|iPhone|iPad|Windows|Macintosh|Linux/, /Edg|OPR|Firefox|Chrome|Safari/].map((kind) => agent.match(kind)?.[0] ?? '').join('/');

async function supabase(path: string, init: RequestInit = {}): Promise<Response> {
  const key = requireEnv('SUPABASE_SERVICE_ROLE_KEY');
  const response = await fetch(`${requireEnv('SUPABASE_URL')}${path}`, {
    ...init,
    headers: { apikey: key, authorization: `Bearer ${key}`, ...init.headers },
  });
  if (!response.ok) throw new Error(`Supabase ${path.split('?')[0]} failed: ${response.status}`);
  return response;
}

export async function recordVisit(path: unknown, request: Request, now = new Date()): Promise<void> {
  const agent = request.headers.get('user-agent') ?? '';
  if (typeof path !== 'string' || !PAGES.includes(path) || !agent || BOTS.test(agent)) return;
  const day = now.toISOString().slice(0, 10);
  const address = request.headers.get('x-forwarded-for')?.split(',')[0].trim() ?? '';
  // A one-day fingerprint: it cannot be traced back or followed from day to day.
  const visitor = createHmac('sha256', requireEnv('BOOK_LINK_SECRET')).update(`${day}|${address}|${device(agent)}`).digest('hex').slice(0, 32);
  await supabase('/rest/v1/site_visits?on_conflict=day,path,visitor', {
    method: 'POST',
    headers: { 'content-type': 'application/json', prefer: 'resolution=ignore-duplicates' },
    body: JSON.stringify({ day, path, visitor }),
  });
}

type Account = { email?: string; created_at: string; last_sign_in_at: string | null };

async function signUps() {
  const { users } = (await (await supabase('/auth/v1/admin/users?per_page=1000')).json()) as { users: Account[] };
  const real = users
    .filter((u) => u.email && !u.email.endsWith('@example.com'))
    .sort((a, b) => b.created_at.localeCompare(a.created_at));
  return {
    total: real.length,
    thisWeek: real.filter((u) => Date.now() - Date.parse(u.created_at) < WEEK_MS).length,
    recent: real.slice(0, 20).map((u) => ({ email: u.email, joined: u.created_at, lastSeen: u.last_sign_in_at })),
  };
}

async function visits() {
  const since = new Date(Date.now() - 29 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const [days, pages] = await Promise.all([
    supabase(`/rest/v1/site_visits_daily?select=day,visitors,views&order=day.desc&day=gte.${since}`).then((r) => r.json()),
    supabase('/rest/v1/site_pages_30d?select=path,views&order=views.desc&limit=6').then((r) => r.json()),
  ]);
  return { days, pages };
}

export async function audience() {
  const [users, traffic] = await Promise.all([signUps(), visits()]);
  return { users, visits: traffic };
}
