import { listArticles } from './_lib/backend';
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
    const articles = await listArticles({
      category: getQueryParam(request, 'category'),
      q: getQueryParam(request, 'q'),
    });
    json(response as never, 200, articles);
  } catch (error) {
    json(response as never, 500, { error: error instanceof Error ? error.message : 'Failed to load articles' });
  }
}
