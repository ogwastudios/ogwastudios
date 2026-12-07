import { googleSignInUrl, sessionCookie, signedInAs, teamMemberFromToken } from '../../server/admin/session.js';
import { json } from '../../server/book/env.js';

const withCookie = (body: unknown, cookie: string): Response => {
  const response = json(body);
  response.headers.set('set-cookie', cookie);
  return response;
};

export function GET(request: Request): Response {
  return json({ email: signedInAs(request), signInUrl: googleSignInUrl() });
}

export async function POST(request: Request): Promise<Response> {
  const body = (await request.json().catch(() => null)) as { accessToken?: unknown } | null;
  try {
    const email = await teamMemberFromToken(typeof body?.accessToken === 'string' ? body.accessToken : '');
    if (!email) return json({ error: 'That Google account is not on the OGWA team.' }, 403);
    return withCookie({ email }, sessionCookie(email));
  } catch (error) {
    console.error('admin sign-in failed', error);
    return json({ error: 'Sign-in did not finish. Try again.' }, 502);
  }
}

export function DELETE(): Response {
  return withCookie({ email: null }, sessionCookie(null));
}
