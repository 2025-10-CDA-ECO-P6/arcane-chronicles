import { useState } from 'react';

import { useSessionChange } from '@/hooks/auth/useSessionChange';
import { ROUTES } from '@/config/routes';
import { LOGOUT_ERROR_MESSAGE } from '@/messages/auth';
import * as authService from '@/services/auth';

export function useLogout() {
  const changeSession = useSessionChange();
  const [error, setError] = useState<string>();

  const logout = async () => {
    setError(undefined);

    const response = await authService.logout();

    if (!response.ok) {
      setError(LOGOUT_ERROR_MESSAGE);
      return false;
    }

    changeSession(null, ROUTES.login);
    return true;
  };

  return { logout, error };
}
