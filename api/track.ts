import { recordVisit } from '../server/admin/audience.js';

export async function POST(request: Request): Promise<Response> {
  const body = (await request.json().catch(() => null)) as { path?: unknown } | null;
  try {
    await recordVisit(body?.path, request);
  } catch (error) {
    console.error('visit not recorded', error);
  }
  return new Response(null, { status: 204 });
}
