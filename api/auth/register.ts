import { registerUser } from '../_lib/backend';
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
    const body = await readJsonBody<{ name?: string; email?: string; password?: string }>(request);
    const user = await registerUser(body);
    json(response as never, 201, user);
  } catch (error) {
    json(response as never, 400, { error: error instanceof Error ? error.message : 'Registration failed' });
  }
}
