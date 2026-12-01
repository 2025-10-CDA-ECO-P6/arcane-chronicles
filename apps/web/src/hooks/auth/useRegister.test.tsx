import { act, renderHook } from '@testing-library/react';
import { useRouter } from 'next/navigation';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useArcane } from '@/context/ArcaneContext';
import { ApiError, apiFetch } from '@/lib/api/client';

import { useRegister } from './useRegister';

vi.mock('next/navigation', () => ({ useRouter: vi.fn() }));
vi.mock('@/context/ArcaneContext', () => ({ useArcane: vi.fn() }));
vi.mock('@/lib/api/client', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/api/client')>()),
  apiFetch: { post: vi.fn() },
}));

const push = vi.fn();
const refresh = vi.fn();
const handleUser = vi.fn();
const user = { id: '1', displayName: 'Maître Ying', email: 'mj@example.com', avatarUrl: null };
const registerValues = {
  displayName: 'Maître Ying',
  email: 'mj@example.com',
  password: 'Archipel-du-n3ant',
  passwordConfirmation: 'Archipel-du-n3ant',
};

describe('useRegister', () => {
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

  const registration = {
    displayName: 'Maître Ying',
    email: 'mj@example.com',
    password: 'Archipel-du-n3ant',
  };

  it('gives French field errors and does not call the API when the form is invalid', async () => {
    const { result } = renderHook(() => useRegister());

    await act(() =>
      result.current.register({
        displayName: 'Y',
        email: 'ying',
        password: 'court',
        passwordConfirmation: 'autre',
      }),
    );

    expect(result.current.fieldErrors).toEqual({
      displayName: 'Le pseudonyme doit contenir entre 2 et 50 caractères',
      email: 'Adresse e-mail invalide',
      password: 'Le mot de passe ne respecte pas toutes les règles',
      passwordConfirmation: 'Les mots de passe ne correspondent pas',
    });
    expect(apiFetch.post).not.toHaveBeenCalled();
  });

  it('refuses a confirmation that does not match a valid password', async () => {
    const { result } = renderHook(() => useRegister());

    await act(() =>
      result.current.register({ ...registerValues, passwordConfirmation: 'Archipel-du-n3ont' }),
    );

    expect(result.current.fieldErrors).toEqual({
      passwordConfirmation: 'Les mots de passe ne correspondent pas',
    });
    expect(apiFetch.post).not.toHaveBeenCalled();
  });

  it('clears the mismatch when the password changes', async () => {
    const { result } = renderHook(() => useRegister());

    await act(() =>
      result.current.register({ ...registerValues, passwordConfirmation: 'Archipel-du-n3ont' }),
    );
    act(() => result.current.clearFieldError('password'));

    expect(result.current.fieldErrors.passwordConfirmation).toBeUndefined();
  });

  it('keeps the same field errors when the changed field has none', async () => {
    const { result } = renderHook(() => useRegister());

    await act(() => result.current.register({ ...registerValues, displayName: 'Y' }));
    const fieldErrors = result.current.fieldErrors;
    act(() => result.current.clearFieldError('email'));

    expect(result.current.fieldErrors).toBe(fieldErrors);
  });

  it('stores the new user and goes to the dashboard', async () => {
    vi.mocked(apiFetch.post).mockResolvedValue(user);
    const { result } = renderHook(() => useRegister());

    await act(() => result.current.register(registerValues));

    expect(apiFetch.post).toHaveBeenCalledWith('/auth/register', registration);
    expect(result.current.fieldErrors).toEqual({});
    expect(handleUser).toHaveBeenCalledWith(user);
    expect(push).toHaveBeenCalledWith('/dashboard/campaigns');
    expect(refresh).toHaveBeenCalled();
  });

  it.each([
    [409, 'Un compte existe déjà avec cet e-mail'],
    [429, "Trop de tentatives d'inscription, réessayez plus tard"],
    [500, 'Une erreur est survenue, réessayez plus tard'],
  ])('shows a French message on a %i response', async (status, message) => {
    vi.mocked(apiFetch.post).mockRejectedValue(new ApiError(status, null, '/auth/register'));
    const { result } = renderHook(() => useRegister());

    await act(() => result.current.register(registerValues));

    expect(result.current.error).toBe(message);
    expect(handleUser).not.toHaveBeenCalled();
    expect(push).not.toHaveBeenCalled();
  });
});
