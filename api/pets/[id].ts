import { getPet } from '../_lib/backend';
import { json, methodNotAllowed } from '../_lib/http';

export default async function handler(
  request: { method?: string; query?: Record<string, string | string[] | undefined> },
  response: { status: (code: number) => { json: (body: unknown) => void } },
) {
  if (request.method !== 'GET') {
    methodNotAllowed(response as never, ['GET']);
    return;
  }

  try {
    const rawId = request.query?.id;
    const id = typeof rawId === 'string' ? rawId : Array.isArray(rawId) ? rawId[0] : '';
    const pet = await getPet(id);
    if (!pet) {
      json(response as never, 404, { error: 'Pet not found' });
      return;
    }

    json(response as never, 200, pet);
  } catch (error) {
    json(response as never, 500, { error: error instanceof Error ? error.message : 'Failed to load pet details' });
  }
}
