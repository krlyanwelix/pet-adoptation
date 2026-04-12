import type { AdoptionPayload, Article, AuthUser, CommunityPost, Pet } from '@/src/types';

const AZURE_API_BASE = 'https://pet-adopt-api-linux-20260411.azurewebsites.net/api';

const isLocalHost = (hostname: string) => hostname === 'localhost' || hostname === '127.0.0.1';

const defaultApiBase =
  typeof window !== 'undefined' && !isLocalHost(window.location.hostname) ? AZURE_API_BASE : '/api';

const API_BASE = import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, '') || defaultApiBase;

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;

  try {
    response = await fetch(`${API_BASE}${path}`, {
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        ...(init?.headers ?? {}),
      },
      ...init,
    });
  } catch {
    throw new Error('无法连接到后端服务，请确认服务器地址和运行状态。');
  }

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error((payload as { error?: string }).error ?? '请求失败');
  }

  return payload as T;
}

export const api = {
  getFeaturedPets: () => request<Pet[]>('/pets?featured=true'),
  getPets: (params?: { species?: string; q?: string }) => {
    const search = new URLSearchParams();
    if (params?.species) {
      search.set('species', params.species);
    }
    if (params?.q) {
      search.set('q', params.q);
    }

    return request<Pet[]>(`/pets${search.toString() ? `?${search.toString()}` : ''}`);
  },
  getPetById: (id: string) => request<Pet>(`/pets/${id}`),
  getArticles: (params?: { category?: string; q?: string }) => {
    const search = new URLSearchParams();
    if (params?.category) {
      search.set('category', params.category);
    }
    if (params?.q) {
      search.set('q', params.q);
    }

    return request<Article[]>(`/articles${search.toString() ? `?${search.toString()}` : ''}`);
  },
  getPosts: () => request<CommunityPost[]>('/community/posts'),
  createPost: (body: { authorName: string; authorAvatar?: string; content: string; imageUrl?: string; tags?: string[] }) =>
    request<CommunityPost>('/community/posts', {
      method: 'POST',
      body: JSON.stringify(body),
    }),
  register: (body: { name: string; email: string; password: string }) =>
    request<AuthUser>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(body),
    }),
  login: (body: { email: string; password: string }) =>
    request<AuthUser>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(body),
    }),
  submitAdoption: (body: AdoptionPayload) =>
    request<{ success: true; applicationId: string }>('/adoptions', {
      method: 'POST',
      body: JSON.stringify(body),
    }),
  subscribeNewsletter: (email: string) =>
    request<{ success: true }>('/newsletter', {
      method: 'POST',
      body: JSON.stringify({ email }),
    }),
};
