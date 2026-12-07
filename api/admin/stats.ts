import { audience } from '../../server/admin/audience.js';
import { signedInAs } from '../../server/admin/session.js';
import { json } from '../../server/book/env.js';

export async function GET(request: Request): Promise<Response> {
  if (!signedInAs(request)) return json({ error: 'Sign in to continue.' }, 401);
  try {
    return json(await audience());
  } catch (error) {
    console.error('admin stats failed', error);
    return json({ error: 'Could not load visitors and sign-ups.' }, 502);
  }
}
