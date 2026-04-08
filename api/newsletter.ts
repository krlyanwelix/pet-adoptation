import { subscribeNewsletter } from './_lib/backend';
import { json, methodNotAllowed, readJsonBody } from './_lib/http';

export default async function handler(
  request: { method?: string; body?: unknown; on?: (event: string, listener: (chunk?: Buffer) => void) => void },
  response: { status: (code: number) => { json: (body: unknown) => void }; setHeader: (name: string, value: string) => void },
) {
  if (request.method !== 'POST') {
    methodNotAllowed(response as never, ['POST']);
    return;
  }

  try {
    const body = await readJsonBody<{ email?: string }>(request);
    const result = await subscribeNewsletter(body);
    json(response as never, 201, result);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to subscribe';
    const statusCode = message === 'Email is required' ? 400 : 500;
    json(response as never, statusCode, { error: message });
  }
}
