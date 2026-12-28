// Klien REST API My Recipe.
// Alamat dasar dibaca dari EXPO_PUBLIC_API_URL (.env).
import { Platform } from 'react-native';
import { getToken } from './session';
import type { Category, PickedImage, Recipe, RecipeDetail, RecipePayload, User } from './types';

function resolveBaseUrl(): string {
  const configured = process.env.EXPO_PUBLIC_API_URL?.trim();
  if (configured) return configured.replace(/\/+$/, '');
  return Platform.OS === 'android' ? 'http://10.0.2.2:3000/api' : 'http://localhost:3000/api';
}

export const API_BASE_URL = resolveBaseUrl();

export class ApiError extends Error {
  status: number;
  errors?: Record<string, string>;

  constructor(status: number, message: string, errors?: Record<string, string>) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  body?: unknown;
  formData?: FormData;
  auth?: boolean;
  tokenOverride?: string | null;
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, formData, auth = true, tokenOverride } = options;
  const headers: Record<string, string> = {};

  if (auth) {
    const token = tokenOverride !== undefined ? tokenOverride : await getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  let fetchBody: BodyInit | undefined;
  if (formData) {
    fetchBody = formData;
  } else if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    fetchBody = JSON.stringify(body);
  }

  let res: Response;
  try {
    res = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: fetchBody,
    });
  } catch {
    throw new ApiError(
      0,
      'Tidak dapat terhubung ke server. Pastikan backend berjalan dan alamat API sesuai.',
    );
  }

  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiError(
      res.status,
      typeof json.message === 'string' ? json.message : `Permintaan gagal (${res.status})`,
      json.errors,
    );
  }
  return json as T;
}

export function extractErrorMessage(err: unknown): string {
  if (err instanceof ApiError) return err.message;
  if (err instanceof Error) return err.message;
  return 'Terjadi kesalahan yang tidak diketahui';
}

export const authApi = {
  register(payload: { name: string; email: string; password: string }) {
    return request<{ message: string; data: { token: string; user: User } }>('/auth/register', {
      method: 'POST',
      body: payload,
      auth: false,
    });
  },
  login(payload: { email: string; password: string }) {
    return request<{ message: string; data: { token: string; user: User } }>('/auth/login', {
      method: 'POST',
      body: payload,
      auth: false,
    });
  },
  logout() {
    return request<{ message: string }>('/auth/logout', { method: 'POST' });
  },
  me(tokenOverride?: string) {
    return request<{ data: User }>('/auth/me', { tokenOverride });
  },
  updateMe(payload: {
    name?: string;
    email?: string;
    current_password?: string;
    new_password?: string;
  }) {
    return request<{ message: string; data: User }>('/auth/me', {
      method: 'PUT',
      body: payload,
    });
  },
};

export const categoriesApi = {
  list() {
    return request<{ data: Category[] }>('/categories');
  },
};

export const recipesApi = {
  list(params?: { q?: string; category_id?: number | null; mine?: boolean; page?: number; limit?: number }) {
    const query = new URLSearchParams();
    if (params?.q?.trim()) query.set('q', params.q.trim());
    if (params?.category_id) query.set('category_id', String(params.category_id));
    if (params?.mine) query.set('mine', 'true');
    if (params?.page) query.set('page', String(params.page));
    if (params?.limit) query.set('limit', String(params.limit));
    const qs = query.toString();
    return request<{
      data: Recipe[];
      meta: { page: number; limit: number; total: number; total_pages: number };
    }>(`/recipes${qs ? `?${qs}` : ''}`);
  },
  detail(id: number) {
    return request<{ data: RecipeDetail }>(`/recipes/${id}`);
  },
  create(payload: RecipePayload) {
    return request<{ message: string; data: RecipeDetail }>('/recipes', {
      method: 'POST',
      body: payload,
    });
  },
  update(id: number, payload: Partial<RecipePayload>) {
    return request<{ message: string; data: RecipeDetail }>(`/recipes/${id}`, {
      method: 'PUT',
      body: payload,
    });
  },
  remove(id: number) {
    return request<{ message: string }>(`/recipes/${id}`, { method: 'DELETE' });
  },
  async uploadPhoto(id: number, image: PickedImage) {
    const formData = new FormData();
    if (Platform.OS === 'web') {
      const response = await fetch(image.uri);
      const blob = await response.blob();
      formData.append('photo', blob, image.name);
    } else {
      formData.append('photo', {
        uri: image.uri,
        name: image.name,
        type: image.type,
      } as unknown as Blob);
    }
    return request<{ message: string; data: RecipeDetail }>(`/recipes/${id}/photo`, {
      method: 'POST',
      formData,
    });
  },
  deletePhoto(id: number) {
    return request<{ message: string; data: RecipeDetail }>(`/recipes/${id}/photo`, {
      method: 'DELETE',
    });
  },
};

export const favoritesApi = {
  list() {
    return request<{ data: Recipe[] }>('/favorites');
  },
  add(recipeId: number) {
    return request<{ message: string; data: { recipe_id: number; is_favorite: boolean } }>(
      '/favorites',
      { method: 'POST', body: { recipe_id: recipeId } },
    );
  },
  remove(recipeId: number) {
    return request<{ message: string; data: { recipe_id: number; is_favorite: boolean } }>(
      `/favorites/${recipeId}`,
      { method: 'DELETE' },
    );
  },
};
