import {
  DISPLAY_NAME_MAX_LENGTH,
  DISPLAY_NAME_MIN_LENGTH,
  type LoginInput,
  loginSchema,
  registerSchema,
} from '@arcane-chronicles/shared';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

import type {
  AuthField,
  AuthFieldErrors,
  LoginFailure,
  RegisterFailure,
  RegisterValues,
} from '@/types/auth';

import { useArcane } from '@/context/ArcaneContext';
import * as authService from '@/lib/services/auth';
import { DEFAULT_REDIRECT, getSafeRedirect } from '@/lib/utils/redirect';

const LOCK_STORAGE_KEY = 'arcane-chronicles:login-locked-until';

const LOGIN_FIELD_MESSAGES: AuthFieldErrors = {
  email: 'Adresse e-mail invalide',
  password: 'Mot de passe obligatoire',
};

const REGISTER_FIELD_MESSAGES: AuthFieldErrors = {
  displayName: `Le pseudonyme doit contenir entre ${DISPLAY_NAME_MIN_LENGTH} et ${DISPLAY_NAME_MAX_LENGTH} caractères`,
  email: 'Adresse e-mail invalide',
  password: 'Le mot de passe ne respecte pas toutes les règles',
};

const PASSWORD_MISMATCH_MESSAGE = 'Les mots de passe ne correspondent pas';

const toFieldErrors = (issues: { path: PropertyKey[] }[], messages: AuthFieldErrors) =>
  issues.reduce<AuthFieldErrors>((errors, issue) => {
    const field = issue.path[0] as AuthField;
    return messages[field] ? { ...errors, [field]: messages[field] } : errors;
  }, {});

const LOGIN_ERROR_MESSAGES: Record<LoginFailure, string> = {
  'invalid-credentials': 'Email ou mot de passe incorrect',
  'rate-limited': 'Trop de tentatives de connexion, réessayez plus tard',
  unknown: 'Une erreur est survenue, réessayez plus tard',
};

const REGISTER_ERROR_MESSAGES: Record<RegisterFailure, string> = {
  'email-taken': 'Un compte existe déjà avec cet e-mail',
  'rate-limited': "Trop de tentatives d'inscription, réessayez plus tard",
  unknown: 'Une erreur est survenue, réessayez plus tard',
};

const readLockedUntil = () => {
  try {
    const value = Number(localStorage.getItem(LOCK_STORAGE_KEY));
    return value > Date.now() ? value : undefined;
  } catch {
    return undefined;
  }
};

const storeLockedUntil = (value?: number) => {
  try {
    if (value) {
      localStorage.setItem(LOCK_STORAGE_KEY, String(value));
    } else {
      localStorage.removeItem(LOCK_STORAGE_KEY);
    }
  } catch {
    return;
  }
};

export function useAuth() {
  const router = useRouter();
  const { handleUser } = useArcane();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string>();
  const [fieldErrors, setFieldErrors] = useState<AuthFieldErrors>({});
  const [hasInvalidCredentials, setHasInvalidCredentials] = useState(false);
  const [lockedUntil, setLockedUntil] = useState<number>();

  useEffect(() => {
    setLockedUntil(readLockedUntil());
  }, []);

  useEffect(() => {
    if (!lockedUntil) {
      return undefined;
    }
    const timer = setTimeout(() => {
      setLockedUntil(undefined);
      storeLockedUntil(undefined);
    }, lockedUntil - Date.now());
    return () => clearTimeout(timer);
  }, [lockedUntil]);

  const clearError = () => {
    setError(undefined);
    setHasInvalidCredentials(false);
  };

  const clearFieldError = (field: AuthField) => {
    setFieldErrors((current) => {
      const clearsMismatch =
        field === 'password' && current.passwordConfirmation === PASSWORD_MISMATCH_MESSAGE;
      if (!current[field] && !clearsMismatch) {
        return current;
      }
      return {
        ...current,
        [field]: undefined,
        ...(clearsMismatch && { passwordConfirmation: undefined }),
      };
    });
    clearError();
  };

  const login = async (values: LoginInput, redirectTo?: string) => {
    if (isLoading || lockedUntil) {
      return null;
    }

    clearError();
    const result = loginSchema.safeParse(values);
    if (!result.success) {
      setFieldErrors(toFieldErrors(result.error.issues, LOGIN_FIELD_MESSAGES));
      return null;
    }

    setFieldErrors({});
    setIsLoading(true);

    const response = await authService.login(result.data);

    if (response.ok) {
      handleUser(response.user);
      router.push(getSafeRedirect(redirectTo, window.location.origin));
      router.refresh();
      return response.user;
    }

    if (response.retryAfter) {
      const until = Date.now() + response.retryAfter * 1000;
      setLockedUntil(until);
      storeLockedUntil(until);
    } else {
      setError(LOGIN_ERROR_MESSAGES[response.reason]);
      setHasInvalidCredentials(response.reason === 'invalid-credentials');
    }
    setIsLoading(false);
    return null;
  };

  const register = async ({ passwordConfirmation, ...registration }: RegisterValues) => {
    if (isLoading) {
      return null;
    }

    clearError();
    const result = registerSchema.safeParse(registration);
    const errors = result.success
      ? {}
      : toFieldErrors(result.error.issues, REGISTER_FIELD_MESSAGES);
    if (passwordConfirmation !== registration.password) {
      errors.passwordConfirmation = PASSWORD_MISMATCH_MESSAGE;
    }
    if (!result.success || errors.passwordConfirmation) {
      setFieldErrors(errors);
      return null;
    }

    setFieldErrors({});
    setIsLoading(true);

    const response = await authService.register(result.data);

    if (response.ok) {
      handleUser(response.user);
      router.push(DEFAULT_REDIRECT);
      router.refresh();
      return response.user;
    }

    setError(REGISTER_ERROR_MESSAGES[response.reason]);
    setIsLoading(false);
    return null;
  };

  const logout = async () => {
    setError(undefined);

    const response = await authService.logout();

    if (!response.ok) {
      setError('La déconnexion a échoué, réessayez plus tard');
      return false;
    }

    handleUser(null);
    router.push('/login');
    router.refresh();
    return true;
  };

  return {
    login,
    register,
    logout,
    isLoading,
    error,
    fieldErrors,
    clearError,
    clearFieldError,
    hasInvalidCredentials,
    isLocked: lockedUntil !== undefined,
    lockedMinutes: lockedUntil ? Math.ceil((lockedUntil - Date.now()) / 60000) : 0,
  };
}
