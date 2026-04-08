import { listPets } from './_lib/backend';
import { getQueryParam, json, methodNotAllowed } from './_lib/http';

export default async function handler(
  request: { method?: string; query?: Record<string, string | string[] | undefined>; url?: string },
  response: { status: (code: number) => { json: (body: unknown) => void } },
) {
  if (request.method !== 'GET') {
    methodNotAllowed(response as never, ['GET']);
    return;
  }

  try {
    const pets = await listPets({
      featured: getQueryParam(request, 'featured'),
      species: getQueryParam(request, 'species'),
      q: getQueryParam(request, 'q'),
    });
    json(response as never, 200, pets);
  } catch (error) {
    json(response as never, 500, { error: error instanceof Error ? error.message : 'Failed to load pets' });
  }
}
