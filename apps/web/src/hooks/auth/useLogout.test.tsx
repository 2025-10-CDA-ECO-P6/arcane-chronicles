import { act, renderHook } from '@testing-library/react';
import { useRouter } from 'next/navigation';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useArcane } from '@/context/ArcaneContext';
import { apiFetch } from '@/lib/api/client';

import { useLogout } from './useLogout';

vi.mock('next/navigation', () => ({ useRouter: vi.fn() }));
vi.mock('@/context/ArcaneContext', () => ({ useArcane: vi.fn() }));
vi.mock('@/lib/api/client', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/api/client')>()),
  apiFetch: { post: vi.fn() },
}));

const push = vi.fn();
const refresh = vi.fn();
const handleUser = vi.fn();

describe('useLogout', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useRouter).mockReturnValue({ push, refresh } as unknown as ReturnType<
      typeof useRouter
    >);
    vi.mocked(useArcane).mockReturnValue({
      currentUser: null,
      isAuthenticated: false,
      handleUser,
      isSidebarOpen: true,
      toggleSidebar: vi.fn(),
    });
  });

  it('logs out and goes to the login page', async () => {
    vi.mocked(apiFetch.post).mockResolvedValue(undefined);
    const { result } = renderHook(() => useLogout());

    await act(() => result.current.logout());

    expect(apiFetch.post).toHaveBeenCalledWith('/auth/logout');
    expect(handleUser).toHaveBeenCalledWith(null);
    expect(push).toHaveBeenCalledWith('/login');
  });

  it('stays logged in and shows an error when the logout call fails', async () => {
    vi.mocked(apiFetch.post).mockRejectedValue(new Error('network'));
    const { result } = renderHook(() => useLogout());

    await act(() => result.current.logout());

    expect(result.current.error).toBe('La déconnexion a échoué, réessayez plus tard');
    expect(handleUser).not.toHaveBeenCalled();
    expect(push).not.toHaveBeenCalled();
  });
});
