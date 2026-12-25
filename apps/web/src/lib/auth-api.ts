import { apiFetch } from './api-client';

export type AuthUser = {
  id: string;
  email: string;
  role: string;
};

export function fetchMe(): Promise<AuthUser> {
  return apiFetch<AuthUser>('/auth/me');
}

export function login(email: string, password: string): Promise<{ user: AuthUser }> {
  return apiFetch('/auth/login', { method: 'POST', json: { email, password } });
}

export function logout(): Promise<{ ok: true }> {
  return apiFetch('/auth/logout', { method: 'POST', json: {} });
}
