import { renderHook } from '@testing-library/react';
import { useRouter } from 'next/navigation';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useArcane } from '@/context/ArcaneContext';

import { useSessionChange } from './useSessionChange';

vi.mock('next/navigation', () => ({ useRouter: vi.fn() }));
vi.mock('@/context/ArcaneContext', () => ({ useArcane: vi.fn() }));

const push = vi.fn();
const refresh = vi.fn();
const handleUser = vi.fn();
const user = { id: '1', displayName: 'Maître Ying', email: 'mj@example.com', avatarUrl: null };

describe('useSessionChange', () => {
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

  it('stores the new user, goes to the destination and reloads the server components', () => {
    const { result } = renderHook(() => useSessionChange());

    result.current(user, '/dashboard/campaigns');

    expect(handleUser).toHaveBeenCalledWith(user);
    expect(push).toHaveBeenCalledWith('/dashboard/campaigns');
    expect(refresh).toHaveBeenCalled();
  });

  it('forgets the user when the session ends', () => {
    const { result } = renderHook(() => useSessionChange());

    result.current(null, '/login');

    expect(handleUser).toHaveBeenCalledWith(null);
    expect(push).toHaveBeenCalledWith('/login');
  });
});
