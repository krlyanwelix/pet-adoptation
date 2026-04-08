import { loginUser } from '../_lib/backend';
import { json, methodNotAllowed, readJsonBody } from '../_lib/http';

export default async function handler(
  request: { method?: string; body?: unknown; on?: (event: string, listener: (chunk?: Buffer) => void) => void },
  response: { status: (code: number) => { json: (body: unknown) => void }; setHeader: (name: string, value: string) => void },
) {
  if (request.method !== 'POST') {
    methodNotAllowed(response as never, ['POST']);
    return;
  }

  try {
    const body = await readJsonBody<{ email?: string; password?: string }>(request);
    const user = await loginUser(body);
    json(response as never, 200, user);
  } catch (error) {
    json(response as never, 400, { error: error instanceof Error ? error.message : 'Login failed' });
  }
}
