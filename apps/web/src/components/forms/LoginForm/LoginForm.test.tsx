import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { AuthFieldErrors } from '@/types/auth';

import { LoginForm } from './LoginForm';

import { useLogin } from '@/hooks/auth/useLogin';

vi.mock('@/hooks/auth/useLogin', () => ({ useLogin: vi.fn() }));

const login = vi.fn();
const clearFieldError = vi.fn();

const mockAuth = (
  error?: string,
  lockedMinutes = 0,
  hasInvalidCredentials = false,
  fieldErrors: AuthFieldErrors = {},
) => {
  vi.mocked(useLogin).mockReturnValue({
    login,
    isLoading: false,
    error,
    fieldErrors,
    clearFieldError,
    hasInvalidCredentials,
    isLocked: lockedMinutes > 0,
    lockedMinutes,
  });
};

describe('LoginForm', () => {
  beforeEach(() => {
    login.mockReset();
    clearFieldError.mockReset();
    mockAuth();
  });

  it('shows the field errors given by useLogin', () => {
    mockAuth(undefined, 0, false, {
      email: 'Adresse e-mail invalide',
      password: 'Mot de passe obligatoire',
    });
    render(<LoginForm />);

    expect(screen.getByLabelText('Email')).toHaveAccessibleDescription('Adresse e-mail invalide');
    expect(screen.getByLabelText('Mot de passe')).toHaveAccessibleDescription(
      'Mot de passe obligatoire',
    );
  });

  it('asks useLogin to clear the error of the field being typed in', async () => {
    render(<LoginForm />);

    await userEvent.type(screen.getByLabelText('Email'), 'm');

    expect(clearFieldError).toHaveBeenCalledWith('email');
  });

  it('sends the credentials and the redirect target', async () => {
    render(<LoginForm redirectTo="/dashboard" />);

    await userEvent.type(screen.getByLabelText('Email'), 'mj@example.com');
    await userEvent.type(screen.getByLabelText('Mot de passe'), 'secret');
    await userEvent.click(screen.getByRole('button', { name: 'Se connecter' }));

    expect(login).toHaveBeenCalledWith(
      { email: 'mj@example.com', password: 'secret' },
      '/dashboard',
    );
  });

  it('shows the login error returned by useLogin', () => {
    mockAuth('Email ou mot de passe incorrect');
    render(<LoginForm />);

    expect(screen.getByRole('alert')).toHaveTextContent('Email ou mot de passe incorrect');
  });

  it('locks the fields and the button and tells how long to wait after too many attempts', async () => {
    mockAuth(undefined, 12);
    render(<LoginForm />);

    expect(screen.getByRole('status')).toHaveTextContent(
      'Trop de tentatives de connexion. Vous pourrez réessayer dans 12 min.',
    );
    expect(screen.getByLabelText('Email')).toBeDisabled();
    expect(screen.getByLabelText('Mot de passe')).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Se connecter' })).toBeDisabled();
  });

  it('marks both fields as invalid when the credentials are wrong', () => {
    mockAuth('Email ou mot de passe incorrect', 0, true);
    render(<LoginForm />);

    expect(screen.getByLabelText('Email')).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByLabelText('Mot de passe')).toHaveAttribute('aria-invalid', 'true');
  });

  it('turns the button red while locked', () => {
    mockAuth(undefined, 12);
    render(<LoginForm />);

    expect(screen.getByRole('button', { name: 'Se connecter' })).toHaveClass('btn--hostile');
  });

  it('shows the button as busy while the login is sent', () => {
    vi.mocked(useLogin).mockReturnValue({
      login,
      isLoading: true,
      error: undefined,
      fieldErrors: {},
      clearFieldError,
      hasInvalidCredentials: false,
      isLocked: false,
      lockedMinutes: 0,
    });
    render(<LoginForm />);

    const button = screen.getByRole('button', { name: 'Se connecter' });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('aria-busy', 'true');
  });
});
