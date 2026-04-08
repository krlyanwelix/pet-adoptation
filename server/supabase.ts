function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`缺少环境变量 ${name}，请检查项目根目录下的 .env 文件。`);
  }
  return value;
}

function buildUrl(path: string) {
  return `${requireEnv('SUPABASE_URL')}${path}`;
}

async function parseJsonSafely(response: Response) {
  const text = await response.text();
  if (!text) {
    return null;
  }

  try {
    return JSON.parse(text) as Record<string, unknown>;
  } catch {
    return { message: text };
  }
}

async function assertOk(response: Response, fallbackMessage: string) {
  if (response.ok) {
    return;
  }

  const payload = await parseJsonSafely(response);
  const message =
    (typeof payload?.message === 'string' && payload.message) ||
    (typeof payload?.msg === 'string' && payload.msg) ||
    (typeof payload?.error_description === 'string' && payload.error_description) ||
    (typeof payload?.error === 'string' && payload.error) ||
    fallbackMessage;

  throw new Error(message);
}

function getServiceHeaders(extraHeaders?: HeadersInit): HeadersInit {
  const serviceRoleKey = requireEnv('SUPABASE_SERVICE_ROLE_KEY');

  return {
    apikey: serviceRoleKey,
    Authorization: `Bearer ${serviceRoleKey}`,
    Accept: 'application/json',
    ...extraHeaders,
  };
}

function getAnonHeaders(extraHeaders?: HeadersInit): HeadersInit {
  const anonKey = requireEnv('SUPABASE_ANON_KEY');

  return {
    apikey: anonKey,
    Authorization: `Bearer ${anonKey}`,
    ...extraHeaders,
  };
}

export async function queryTable<T>(table: string, query = ''): Promise<T[]> {
  const response = await fetch(buildUrl(`/rest/v1/${table}${query}`), {
    headers: getServiceHeaders(),
  });

  await assertOk(response, `读取 ${table} 失败`);
  return response.json() as Promise<T[]>;
}

export async function insertRow<T>(table: string, data: Record<string, unknown>, prefer = 'return=representation'): Promise<T[]> {
  const response = await fetch(buildUrl(`/rest/v1/${table}`), {
    method: 'POST',
    headers: getServiceHeaders({
      'Content-Type': 'application/json',
      Prefer: prefer,
    }),
    body: JSON.stringify(data),
  });

  await assertOk(response, `写入 ${table} 失败`);
  return response.json() as Promise<T[]>;
}

export async function upsertRow<T>(table: string, data: Record<string, unknown>, onConflict: string): Promise<T[]> {
  const response = await fetch(buildUrl(`/rest/v1/${table}?on_conflict=${encodeURIComponent(onConflict)}`), {
    method: 'POST',
    headers: getServiceHeaders({
      'Content-Type': 'application/json',
      Prefer: 'resolution=merge-duplicates,return=representation',
    }),
    body: JSON.stringify(data),
  });

  await assertOk(response, `更新 ${table} 失败`);
  return response.json() as Promise<T[]>;
}

export async function signUpWithPassword(payload: { email: string; password: string; name: string }) {
  const response = await fetch(buildUrl('/auth/v1/signup'), {
    method: 'POST',
    headers: getAnonHeaders({
      'Content-Type': 'application/json',
    }),
    body: JSON.stringify({
      email: payload.email,
      password: payload.password,
      data: { name: payload.name },
    }),
  });

  await assertOk(response, '注册失败');
  return response.json();
}

export async function signInWithPassword(payload: { email: string; password: string }) {
  const response = await fetch(buildUrl('/auth/v1/token?grant_type=password'), {
    method: 'POST',
    headers: getAnonHeaders({
      'Content-Type': 'application/json',
    }),
    body: JSON.stringify(payload),
  });

  await assertOk(response, '登录失败');
  return response.json();
}
