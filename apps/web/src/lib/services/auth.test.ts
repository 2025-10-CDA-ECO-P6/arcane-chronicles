import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError, apiFetch } from '@/lib/api/client';

import { login, logout, register } from './auth';

vi.mock('@/lib/api/client', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/api/client')>()),
  apiFetch: { post: vi.fn() },
}));

const user = { id: '1', displayName: 'Maître Ying', email: 'mj@example.com', avatarUrl: null };
const credentials = { email: 'mj@example.com', password: 'secret' };
const registration = { displayName: 'Maître Ying', ...credentials };

const failWith = (status: number, data: unknown = null) =>
  vi.mocked(apiFetch.post).mockRejectedValue(new ApiError(status, data, '/auth'));

describe('auth service', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  describe('login', () => {
    it('sends the credentials and returns the user', async () => {
      vi.mocked(apiFetch.post).mockResolvedValue(user);

      expect(await login(credentials)).toEqual({ ok: true, user });
      expect(apiFetch.post).toHaveBeenCalledWith('/auth/login', credentials);
    });

    it('reports invalid credentials on a 401', async () => {
      failWith(401);

      expect(await login(credentials)).toEqual({ ok: false, reason: 'invalid-credentials' });
    });

    it('reports a rate limit with the delay sent by the API', async () => {
      failWith(429, { message: 'Too many', retryAfter: 900 });

      expect(await login(credentials)).toEqual({
        ok: false,
        reason: 'rate-limited',
        retryAfter: 900,
      });
    });

    it.each([null, { retryAfter: 'soon' }, { retryAfter: 0 }])(
      'leaves the delay out when it is not a positive number (%o)',
      async (data) => {
        failWith(429, data);

        const result = await login(credentials);

        expect(result).toMatchObject({ ok: false, reason: 'rate-limited' });
        expect(result.ok === false && result.retryAfter).toBeUndefined();
      },
    );

    it('reports an unknown error for any other failure', async () => {
      vi.mocked(apiFetch.post).mockRejectedValue(new Error('network'));

      expect(await login(credentials)).toEqual({ ok: false, reason: 'unknown' });
    });
  });

  describe('register', () => {
    it('sends the registration and returns the user', async () => {
      vi.mocked(apiFetch.post).mockResolvedValue(user);

      expect(await register(registration)).toEqual({ ok: true, user });
      expect(apiFetch.post).toHaveBeenCalledWith('/auth/register', registration);
    });

    it.each([
      [409, 'email-taken'],
      [429, 'rate-limited'],
      [500, 'unknown'],
    ])('translates a %i into %s', async (status, reason) => {
      failWith(status);

      expect(await register(registration)).toEqual({ ok: false, reason });
    });
  });

  describe('logout', () => {
    it('reports a successful logout', async () => {
      vi.mocked(apiFetch.post).mockResolvedValue(undefined);

      expect(await logout()).toEqual({ ok: true });
      expect(apiFetch.post).toHaveBeenCalledWith('/auth/logout');
    });

    it('reports a failed logout', async () => {
      vi.mocked(apiFetch.post).mockRejectedValue(new Error('network'));

      expect(await logout()).toEqual({ ok: false });
    });
  });
});
