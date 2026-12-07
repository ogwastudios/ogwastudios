import { requireEnv } from './env.js';
import { stampPdf } from './stamp.js';

const BUCKET = 'books';
const MASTER = 'blue-biro.pdf';
const SIGNED_URL_SECONDS = 600;

export async function storage(path: string, init: RequestInit = {}): Promise<Response> {
  const key = requireEnv('SUPABASE_SERVICE_ROLE_KEY');
  return fetch(`${requireEnv('SUPABASE_URL')}/storage/v1${path}`, {
    ...init,
    headers: { authorization: `Bearer ${key}`, apikey: key, ...init.headers },
  });
}

async function signedUrl(object: string): Promise<string | null> {
  const response = await storage(`/object/sign/${BUCKET}/${object}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ expiresIn: SIGNED_URL_SECONDS }),
  });
  if (!response.ok) return null;
  const { signedURL } = (await response.json()) as { signedURL: string };
  return `${requireEnv('SUPABASE_URL')}/storage/v1${signedURL}&download=Blue-Biro.pdf`;
}

export async function buyerCopyUrl(reference: string, email: string): Promise<string> {
  const copy = `orders/${reference}.pdf`;
  const existing = await signedUrl(copy);
  if (existing) return existing;

  const master = await storage(`/object/${BUCKET}/${MASTER}`);
  if (!master.ok) throw new Error(`Could not read the book: ${master.status}`);
  const stamped = await stampPdf(new Uint8Array(await master.arrayBuffer()), email);
  const upload = await storage(`/object/${BUCKET}/${copy}`, {
    method: 'POST',
    headers: { 'content-type': 'application/pdf', 'x-upsert': 'true' },
    body: Buffer.from(stamped),
  });
  if (!upload.ok) throw new Error(`Could not save the buyer copy: ${upload.status}`);

  const url = await signedUrl(copy);
  if (!url) throw new Error('Could not sign the buyer copy');
  return url;
}
