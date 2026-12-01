import { type LoginInput, loginSchema } from '@arcane-chronicles/shared';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

import type { AuthField } from '@/types/auth';

import { useArcane } from '@/context/ArcaneContext';
import { useFieldErrors } from '@/hooks/auth/useFieldErrors';
import { useLoginLock } from '@/hooks/auth/useLoginLock';
import { LOGIN_ERROR_MESSAGES, LOGIN_FIELD_MESSAGES } from '@/lib/messages/auth';
import * as authService from '@/lib/services/auth';
import { toFieldErrors } from '@/lib/utils/fieldErrors';
import { getSafeRedirect } from '@/lib/utils/redirect';

export function useLogin() {
  const router = useRouter();
  const { handleUser } = useArcane();
  const { lock, isLocked, lockedMinutes } = useLoginLock();
  const { fieldErrors, setFieldErrors, clearFieldError: clearField } = useFieldErrors();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string>();
  const [hasInvalidCredentials, setHasInvalidCredentials] = useState(false);

  const clearError = () => {
    setError(undefined);
    setHasInvalidCredentials(false);
  };

  const clearFieldError = (field: AuthField) => {
    clearField(field);
    clearError();
  };

  const login = async (values: LoginInput, redirectTo?: string) => {
    if (isLoading || isLocked) {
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
      lock(response.retryAfter);
    } else {
      setError(LOGIN_ERROR_MESSAGES[response.reason]);
      setHasInvalidCredentials(response.reason === 'invalid-credentials');
    }
    setIsLoading(false);
    return null;
  };

  return {
    login,
    error,
    fieldErrors,
    clearFieldError,
    hasInvalidCredentials,
    isLocked,
    lockedMinutes,
  };
}
