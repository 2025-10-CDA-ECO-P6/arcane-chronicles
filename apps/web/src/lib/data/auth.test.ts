import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError, apiFetch } from '@/lib/api/client';

import { getCurrentUser, verifySession } from './auth';

vi.mock('next/headers', () => ({ cookies: vi.fn() }));
vi.mock('next/navigation', () => ({
  redirect: vi.fn(() => {
    throw new Error('NEXT_REDIRECT');
  }),
}));
vi.mock('@/lib/api/client', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/api/client')>()),
  apiFetch: { get: vi.fn() },
}));

const mockCookie = (token?: string) => {
  vi.mocked(cookies).mockResolvedValue({
    get: () => (token ? { name: 'token', value: token } : undefined),
  } as unknown as Awaited<ReturnType<typeof cookies>>);
};

describe('getCurrentUser', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns null without calling the API when there is no session cookie', async () => {
    mockCookie();

    expect(await getCurrentUser()).toBeNull();
    expect(apiFetch.get).not.toHaveBeenCalled();
  });

  it('returns the user sent by GET /auth/me, forwarding the cookie', async () => {
    const user = { id: '1', displayName: 'Maître Ying', email: 'mj@example.com', avatarUrl: null };
    mockCookie('abc');
    vi.mocked(apiFetch.get).mockResolvedValue(user);

    expect(await getCurrentUser()).toEqual(user);
    expect(apiFetch.get).toHaveBeenCalledWith('/auth/me', {
      headers: { Cookie: 'token=abc' },
      cache: 'no-store',
    });
  });

  it('returns null when the API rejects the session', async () => {
    mockCookie('expired');
    vi.mocked(apiFetch.get).mockRejectedValue(new ApiError(401, null, '/auth/me'));

    expect(await getCurrentUser()).toBeNull();
  });

  it('returns null instead of failing when the API cannot be reached', async () => {
    mockCookie('valid');
    vi.mocked(apiFetch.get).mockRejectedValue(new Error('network'));

    expect(await getCurrentUser()).toBeNull();
  });
});

describe('verifySession', () => {
  const user = { id: '1', displayName: 'Maître Ying', email: 'mj@example.com', avatarUrl: null };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns the user when the session is accepted', async () => {
    mockCookie('valid');
    vi.mocked(apiFetch.get).mockResolvedValue(user);

    expect(await verifySession()).toEqual(user);
    expect(redirect).not.toHaveBeenCalled();
  });

  it('redirects to the login page when there is no session cookie', async () => {
    mockCookie();

    await expect(verifySession()).rejects.toThrow('NEXT_REDIRECT');
    expect(redirect).toHaveBeenCalledWith('/login');
  });

  it('sends a rejected session to the route that clears the cookie', async () => {
    mockCookie('revoked');
    vi.mocked(apiFetch.get).mockRejectedValue(new ApiError(401, null, '/auth/me'));

    await expect(verifySession()).rejects.toThrow('NEXT_REDIRECT');
    expect(redirect).toHaveBeenCalledWith('/session-expired');
  });

  it('fails instead of logging out when the API cannot be reached', async () => {
    mockCookie('valid');
    vi.mocked(apiFetch.get).mockRejectedValue(new Error('network'));

    await expect(verifySession()).rejects.toThrow('API is unavailable');
    expect(redirect).not.toHaveBeenCalled();
  });
});
