import { useState } from 'react';

import type { AuthField, AuthFieldErrors } from '@/types/auth';

import { PASSWORD_MISMATCH_MESSAGE } from '@/lib/messages/auth';

export function useFieldErrors() {
  const [fieldErrors, setFieldErrors] = useState<AuthFieldErrors>({});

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
  };

  return { fieldErrors, setFieldErrors, clearFieldError };
}
