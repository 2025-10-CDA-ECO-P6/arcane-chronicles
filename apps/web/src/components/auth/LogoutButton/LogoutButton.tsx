'use client';

import { Button } from '@/components/lib/Button/Button';

import { useLogout } from '@/hooks/auth/useLogout';

export function LogoutButton() {
  const { logout, error } = useLogout();

  return (
    <>
      <Button color="neutral" buttonText="Se déconnecter" handleClick={logout} />
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
    </>
  );
}
