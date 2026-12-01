import { registerSchema } from '@arcane-chronicles/shared';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

import type { AuthField, RegisterValues } from '@/types/auth';

import { useArcane } from '@/context/ArcaneContext';
import { useFieldErrors } from '@/hooks/auth/useFieldErrors';
import {
  PASSWORD_MISMATCH_MESSAGE,
  REGISTER_ERROR_MESSAGES,
  REGISTER_FIELD_MESSAGES,
} from '@/lib/messages/auth';
import * as authService from '@/lib/services/auth';
import { toFieldErrors } from '@/lib/utils/fieldErrors';
import { DEFAULT_REDIRECT } from '@/lib/utils/redirect';

export function useRegister() {
  const router = useRouter();
  const { handleUser } = useArcane();
  const { fieldErrors, setFieldErrors, clearFieldError: clearField } = useFieldErrors();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string>();

  const clearFieldError = (field: AuthField) => {
    clearField(field);
    setError(undefined);
  };

  const register = async ({ passwordConfirmation, ...registration }: RegisterValues) => {
    if (isLoading) {
      return null;
    }

    setError(undefined);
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

  return { register, isLoading, error, fieldErrors, clearFieldError };
}
