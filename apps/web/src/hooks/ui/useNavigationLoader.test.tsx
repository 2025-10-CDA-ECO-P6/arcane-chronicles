import { act, renderHook } from '@testing-library/react';
import { useRouter } from 'next/navigation';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useNavigationLoader } from './useNavigationLoader';

vi.mock('next/navigation', () => ({ useRouter: vi.fn() }));

const push = vi.fn();

describe('useNavigationLoader', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useRouter).mockReturnValue({ push } as unknown as ReturnType<typeof useRouter>);
  });

  it('is not pending before any navigation', () => {
    const { result } = renderHook(() => useNavigationLoader());

    expect(result.current.isPending).toBe(false);
  });

  it('goes to the address with the given options', () => {
    const { result } = renderHook(() => useNavigationLoader());

    act(() =>
      result.current.navigate('/dashboard/campaigns?status=IN_PROGRESS', { scroll: false }),
    );

    expect(push).toHaveBeenCalledWith('/dashboard/campaigns?status=IN_PROGRESS', { scroll: false });
  });
});
