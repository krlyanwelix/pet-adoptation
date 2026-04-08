import { json, methodNotAllowed } from './_lib/http';

export default function handler(request: { method?: string }, response: { status: (code: number) => { json: (body: unknown) => void } }) {
  if (request.method !== 'GET') {
    methodNotAllowed(response as never, ['GET']);
    return;
  }

  json(response as never, 200, { ok: true, date: new Date().toISOString() });
}
