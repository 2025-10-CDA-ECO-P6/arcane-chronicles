import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError, apiFetch } from '@/lib/api/client';

import { useLogin } from './useLogin';

const changeSession = vi.hoisted(() => vi.fn());

vi.mock('@/hooks/auth/useSessionChange', () => ({ useSessionChange: () => changeSession }));
vi.mock('@/lib/api/client', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/api/client')>()),
  apiFetch: { post: vi.fn() },
}));

const user = { id: '1', displayName: 'Maître Ying', email: 'mj@example.com', avatarUrl: null };
const credentials = { email: 'mj@example.com', password: 'secret' };
const LOCK_KEY = 'arcane-chronicles:login-locked-until';
const tooManyAttempts = (retryAfter?: number) =>
  new ApiError(429, retryAfter ? { message: 'Too many', retryAfter } : null, '/auth/login');

describe('useLogin', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  it('stores the user and goes to the dashboard after a successful login', async () => {
    vi.mocked(apiFetch.post).mockResolvedValue(user);
    const { result } = renderHook(() => useLogin());

    await act(() => result.current.login(credentials));

    expect(apiFetch.post).toHaveBeenCalledWith('/auth/login', credentials);
    expect(changeSession).toHaveBeenCalledWith(user, '/dashboard/campaigns');
  });

  it('goes back to the requested page when it is a local path', async () => {
    vi.mocked(apiFetch.post).mockResolvedValue(user);
    const { result } = renderHook(() => useLogin());

    await act(() => result.current.login(credentials, '/campaigns/42?tab=quests'));

    expect(changeSession).toHaveBeenCalledWith(user, '/campaigns/42?tab=quests');
  });

  it.each([
    'https://evil.example',
    '//evil.example',
    '/\\evil.example',
    '/\t/evil.example',
    '/\n/evil.example',
    'javascript:alert(1)',
  ])('refuses the unsafe redirect target %s', async (target) => {
    vi.mocked(apiFetch.post).mockResolvedValue(user);
    const { result } = renderHook(() => useLogin());

    await act(() => result.current.login(credentials, target));

    expect(changeSession).toHaveBeenCalledWith(user, '/dashboard/campaigns');
  });

  it.each([
    [401, 'Email ou mot de passe incorrect'],
    [429, 'Trop de tentatives de connexion, réessayez plus tard'],
    [500, 'Une erreur est survenue, réessayez plus tard'],
  ])('shows a French message on a %i response', async (status, message) => {
    vi.mocked(apiFetch.post).mockRejectedValue(new ApiError(status, null, '/auth/login'));
    const { result } = renderHook(() => useLogin());

    await act(() => result.current.login(credentials));

    expect(result.current.error).toBe(message);
    expect(result.current.hasInvalidCredentials).toBe(status === 401);
    expect(changeSession).not.toHaveBeenCalled();
  });

  it('lets the user try again after a failed login', async () => {
    vi.mocked(apiFetch.post).mockRejectedValue(new ApiError(401, null, '/auth/login'));
    const { result } = renderHook(() => useLogin());
    await act(() => result.current.login(credentials));

    await act(() => result.current.login(credentials));

    expect(apiFetch.post).toHaveBeenCalledTimes(2);
  });

  it('is loading while the login is sent, then stops when it fails', async () => {
    let answer: (error: unknown) => void = () => {};
    vi.mocked(apiFetch.post).mockReturnValue(
      new Promise((_resolve, reject) => {
        answer = reject;
      }),
    );
    const { result } = renderHook(() => useLogin());

    let pending: Promise<unknown> = Promise.resolve();
    act(() => {
      pending = result.current.login(credentials);
    });
    expect(result.current.isLoading).toBe(true);

    await act(async () => {
      answer(new ApiError(401, null, '/auth/login'));
      await pending;
    });
    expect(result.current.isLoading).toBe(false);
  });

  it('gives French field errors and does not call the API when the login form is invalid', async () => {
    const { result } = renderHook(() => useLogin());

    await act(() => result.current.login({ email: '', password: '' }));

    expect(result.current.fieldErrors).toEqual({
      email: 'Adresse e-mail invalide',
      password: 'Mot de passe obligatoire',
    });
    expect(apiFetch.post).not.toHaveBeenCalled();
  });

  it('sends the cleaned email', async () => {
    vi.mocked(apiFetch.post).mockResolvedValue(user);
    const { result } = renderHook(() => useLogin());

    await act(() => result.current.login({ email: '  MJ@Example.com ', password: 'secret' }));

    expect(apiFetch.post).toHaveBeenCalledWith('/auth/login', credentials);
  });

  it('clears one field error and the API error when that field changes', async () => {
    vi.mocked(apiFetch.post).mockRejectedValue(new ApiError(401, null, '/auth/login'));
    const { result } = renderHook(() => useLogin());
    await act(() => result.current.login({ email: '', password: '' }));
    await act(() => result.current.login(credentials));

    act(() => result.current.clearFieldError('email'));

    expect(result.current.fieldErrors.email).toBeUndefined();
    expect(result.current.error).toBeUndefined();
    expect(result.current.hasInvalidCredentials).toBe(false);
  });

  describe('after too many attempts', () => {
    afterEach(() => {
      vi.useRealTimers();
    });

    it('locks the login, remembers the end time and gives the remaining minutes', async () => {
      vi.mocked(apiFetch.post).mockRejectedValue(tooManyAttempts(842));
      const { result } = renderHook(() => useLogin());

      await act(() => result.current.login(credentials));

      expect(result.current.isLocked).toBe(true);
      expect(result.current.lockedMinutes).toBe(15);
      expect(result.current.error).toBeUndefined();
      expect(Number(localStorage.getItem(LOCK_KEY))).toBeGreaterThan(Date.now());
    });

    it('does not call the API while locked', async () => {
      vi.mocked(apiFetch.post).mockRejectedValue(tooManyAttempts(600));
      const { result } = renderHook(() => useLogin());
      await act(() => result.current.login(credentials));

      await act(() => result.current.login(credentials));

      expect(apiFetch.post).toHaveBeenCalledOnce();
    });

    it('restores the lock with an updated number of minutes after a reload', () => {
      localStorage.setItem(LOCK_KEY, String(Date.now() + 4 * 60 * 1000 + 5000));

      const { result } = renderHook(() => useLogin());

      expect(result.current.isLocked).toBe(true);
      expect(result.current.lockedMinutes).toBe(5);
    });

    it('ignores a lock that has already ended', () => {
      localStorage.setItem(LOCK_KEY, String(Date.now() - 1000));

      const { result } = renderHook(() => useLogin());

      expect(result.current.isLocked).toBe(false);
    });

    it('unlocks by itself at the end time', async () => {
      vi.useFakeTimers({ shouldAdvanceTime: true });
      vi.mocked(apiFetch.post).mockRejectedValue(tooManyAttempts(60));
      const { result } = renderHook(() => useLogin());
      await act(() => result.current.login(credentials));

      await act(() => vi.advanceTimersByTimeAsync(61 * 1000));

      expect(result.current.isLocked).toBe(false);
      expect(localStorage.getItem(LOCK_KEY)).toBeNull();
    });
  });
});
