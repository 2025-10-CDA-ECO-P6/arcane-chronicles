import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { apiFetch } from '@/lib/api/client';

import { useLogout } from './useLogout';

const changeSession = vi.hoisted(() => vi.fn());

vi.mock('@/hooks/auth/useSessionChange', () => ({ useSessionChange: () => changeSession }));
vi.mock('@/lib/api/client', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/api/client')>()),
  apiFetch: { post: vi.fn() },
}));

describe('useLogout', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('logs out and goes to the login page', async () => {
    vi.mocked(apiFetch.post).mockResolvedValue(undefined);
    const { result } = renderHook(() => useLogout());

    await act(() => result.current.logout());

    expect(apiFetch.post).toHaveBeenCalledWith('/auth/logout');
    expect(changeSession).toHaveBeenCalledWith(null, '/login');
  });

  it('stays logged in and shows an error when the logout call fails', async () => {
    vi.mocked(apiFetch.post).mockRejectedValue(new Error('network'));
    const { result } = renderHook(() => useLogout());

    await act(() => result.current.logout());

    expect(result.current.error).toBe('La déconnexion a échoué, réessayez plus tard');
    expect(changeSession).not.toHaveBeenCalled();
  });
});
