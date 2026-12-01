import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { useArcane } from '@/context/ArcaneContext';
import { ROUTES } from '@/lib/config/routes';
import { LOGOUT_ERROR_MESSAGE } from '@/lib/messages/auth';
import * as authService from '@/lib/services/auth';

export function useLogout() {
  const router = useRouter();
  const { handleUser } = useArcane();
  const [error, setError] = useState<string>();

  const logout = async () => {
    setError(undefined);

    const response = await authService.logout();

    if (!response.ok) {
      setError(LOGOUT_ERROR_MESSAGE);
      return false;
    }

    handleUser(null);
    router.push(ROUTES.login);
    router.refresh();
    return true;
  };

  return { logout, error };
}
