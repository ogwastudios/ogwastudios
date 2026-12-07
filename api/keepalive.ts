import { json, requireEnv } from '../server/book/env.js';

// Called daily by the cron in vercel.json so the free Supabase project is not paused for inactivity.
export async function GET(): Promise<Response> {
  const key = requireEnv('SUPABASE_SERVICE_ROLE_KEY');
  const response = await fetch(`${requireEnv('SUPABASE_URL')}/rest/v1/films?select=id&limit=1`, {
    headers: { apikey: key, authorization: `Bearer ${key}` },
  });
  if (!response.ok) console.error(`keepalive query failed with status ${response.status}`);
  return json({ ok: response.ok }, response.ok ? 200 : 502);
}
