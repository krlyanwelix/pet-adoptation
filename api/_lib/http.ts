type RequestLike = {
  body?: unknown;
  method?: string;
  query?: Record<string, string | string[] | undefined>;
  url?: string;
  on?: (event: string, listener: (chunk?: Buffer) => void) => void;
};

type ResponseLike = {
  status: (code: number) => ResponseLike;
  json: (body: unknown) => void;
  setHeader: (name: string, value: string) => void;
  send: (body: string) => void;
};

export function json(response: ResponseLike, statusCode: number, body: unknown) {
  response.status(statusCode).json(body);
}

export function methodNotAllowed(response: ResponseLike, allowed: string[]) {
  response.setHeader('Allow', allowed.join(', '));
  json(response, 405, { error: 'Method not allowed' });
}

export function getQueryParam(request: RequestLike, key: string): string | undefined {
  const fromQuery = request.query?.[key];
  if (typeof fromQuery === 'string') {
    return fromQuery;
  }

  if (Array.isArray(fromQuery)) {
    return fromQuery[0];
  }

  if (!request.url) {
    return undefined;
  }

  const url = new URL(request.url, 'http://localhost');
  return url.searchParams.get(key) ?? undefined;
}

export async function readJsonBody<T>(request: RequestLike): Promise<T> {
  if (request.body && typeof request.body === 'object') {
    return request.body as T;
  }

  if (typeof request.body === 'string') {
    return JSON.parse(request.body) as T;
  }

  const chunks: Buffer[] = [];
  await new Promise<void>((resolve, reject) => {
    if (!request.on) {
      resolve();
      return;
    }

    request.on('data', (chunk) => {
      if (chunk) {
        chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
      }
    });
    request.on('end', () => resolve());
    request.on('error', reject);
  });

  if (chunks.length === 0) {
    return {} as T;
  }

  return JSON.parse(Buffer.concat(chunks).toString('utf8')) as T;
}
