import type { User } from '../types';
import { apiFetch } from './client';

export function login(email: string, password: string, signal?: AbortSignal) {
  return apiFetch<{ user: User }>('/auth/login', {
    method: 'POST',
    body: { email, password },
    signal,
  });
}

export function logout() {
  return apiFetch<void>('/auth/logout', { method: 'POST' });
}

export function fetchMe(signal?: AbortSignal) {
  return apiFetch<{ user: User }>('/me', { signal });
}
