import { createHmac, timingSafeEqual } from 'node:crypto';
import { requireEnv } from '../book/env.js';

const COOKIE = 'ogwa_admin';
const LIFETIME_SECONDS = 7 * 24 * 60 * 60;
const FRESH_SECONDS = 5 * 60;

export const isTeamMember = (email: string): boolean =>
  (process.env.ADMIN_EMAILS ?? '')
    .split(',')
    .map((entry) => entry.trim().toLowerCase())
    .filter(Boolean)
    .includes(email.toLowerCase());

export const googleSignInUrl = (): string =>
  `${requireEnv('SUPABASE_URL')}/auth/v1/authorize?provider=google&redirect_to=${encodeURIComponent(`${requireEnv('SITE_URL')}/admin`)}`;

// Supabase checks the token itself; the claims are only read after it accepts it.
export async function teamMemberFromToken(token: string): Promise<string | null> {
  if (!token) return null;
  const response = await fetch(`${requireEnv('SUPABASE_URL')}/auth/v1/user`, {
    headers: { apikey: requireEnv('SUPABASE_SERVICE_ROLE_KEY'), authorization: `Bearer ${token}` },
  });
  if (!response.ok) return null;
  const user = (await response.json()) as {
    identities?: { provider: string; identity_data?: { email?: string; email_verified?: boolean } }[];
  };
  const claims = JSON.parse(Buffer.from(token.split('.')[1] ?? '', 'base64url').toString() || '{}') as {
    amr?: { method?: string; timestamp?: number }[];
  };
  // Only a Google sign-in made just now counts, not a password or a token saved from another app.
  const fresh = claims.amr?.some((a) => a.method === 'oauth' && Date.now() / 1000 - (a.timestamp ?? 0) < FRESH_SECONDS);
  // The Google identity decides, because the account's own email address can be changed.
  const google = user.identities?.filter((i) => i.provider === 'google') ?? [];
  const email = google.length === 1 && google[0].identity_data?.email_verified ? google[0].identity_data.email : undefined;
  return fresh && email && isTeamMember(email) ? email.toLowerCase() : null;
}

const sign = (payload: string): string =>
  createHmac('sha256', requireEnv('BOOK_LINK_SECRET')).update(`admin.${payload}`).digest('base64url');

export function sessionCookie(email: string | null, now = Date.now()): string {
  const payload = email ? `${now + LIFETIME_SECONDS * 1000}.${Buffer.from(email).toString('base64url')}` : '';
  const secure = requireEnv('SITE_URL').startsWith('https://') ? '; Secure' : '';
  const value = email ? `${payload}.${sign(payload)}` : '';
  return `${COOKIE}=${value}; Path=/api/admin; HttpOnly; SameSite=Strict; Max-Age=${email ? LIFETIME_SECONDS : 0}${secure}`;
}

export function signedInAs(request: Request, now = Date.now()): string | null {
  const value = (request.headers.get('cookie') ?? '').match(new RegExp(`(?:^|;\\s*)${COOKIE}=([^;]+)`))?.[1];
  const [expiresAt, encoded, signature] = value?.split('.') ?? [];
  if (!signature) return null;
  const expected = Buffer.from(sign(`${expiresAt}.${encoded}`));
  const given = Buffer.from(signature);
  if (given.length !== expected.length || !timingSafeEqual(given, expected) || Number(expiresAt) <= now) return null;
  const email = Buffer.from(encoded, 'base64url').toString();
  return isTeamMember(email) ? email : null;
}
