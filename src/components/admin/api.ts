import type { OrderRow } from '../../../server/admin/orders';

export type { OrderRow };

export type Stats = {
  users: { total: number; thisWeek: number; recent: { email: string; joined: string; lastSeen: string | null }[] };
  visits: { days: { day: string; visitors: number; views: number }[]; pages: { path: string; views: number }[] };
};

export class SignedOut extends Error {}

export async function api<T>(path: string, init?: { method: string; body?: unknown }): Promise<T> {
  const response = await fetch(`/api/admin/${path}`, {
    method: init?.method ?? 'GET',
    headers: { 'content-type': 'application/json' },
    body: init?.body ? JSON.stringify(init.body) : undefined,
  });
  const data = await response.json().catch(() => ({}));
  if (response.status === 401) throw new SignedOut();
  if (!response.ok) throw new Error(data.error ?? 'Something went wrong. Try again.');
  return data as T;
}

export const naira = (kobo: number) => `₦${Math.round(kobo / 100).toLocaleString('en-NG')}`;

export const when = (iso: string) =>
  new Date(iso).toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' });

export const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? '' : 's'}`;
