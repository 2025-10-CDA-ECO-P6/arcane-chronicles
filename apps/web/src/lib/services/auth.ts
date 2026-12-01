import type { LoginInput, RegisterInput } from '@arcane-chronicles/shared';

import type { AuthUser, LoginResult, LogoutResult, RegisterResult } from '@/types/auth';

import { ApiError, apiFetch } from '@/lib/api/client';

const getStatus = (error: unknown) => (error instanceof ApiError ? error.status : undefined);

const getRetryAfter = (error: unknown) => {
  const data = error instanceof ApiError ? (error.data as { retryAfter?: unknown } | null) : null;
  const retryAfter = data?.retryAfter;
  return typeof retryAfter === 'number' && retryAfter > 0 ? retryAfter : undefined;
};

export const login = async (credentials: LoginInput): Promise<LoginResult> => {
  try {
    return { ok: true, user: await apiFetch.post<AuthUser>('/auth/login', credentials) };
  } catch (error) {
    const status = getStatus(error);
    if (status === 401) {
      return { ok: false, reason: 'invalid-credentials' };
    }
    if (status === 429) {
      return { ok: false, reason: 'rate-limited', retryAfter: getRetryAfter(error) };
    }
    return { ok: false, reason: 'unknown' };
  }
};

export const register = async (registration: RegisterInput): Promise<RegisterResult> => {
  try {
    return { ok: true, user: await apiFetch.post<AuthUser>('/auth/register', registration) };
  } catch (error) {
    const status = getStatus(error);
    if (status === 409) {
      return { ok: false, reason: 'email-taken' };
    }
    if (status === 429) {
      return { ok: false, reason: 'rate-limited' };
    }
    return { ok: false, reason: 'unknown' };
  }
};

export const logout = async (): Promise<LogoutResult> => {
  try {
    await apiFetch.post('/auth/logout');
    return { ok: true };
  } catch {
    return { ok: false };
  }
};
