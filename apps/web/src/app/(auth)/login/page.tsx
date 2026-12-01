import { AuthHeader } from '@/components/auth/AuthHeader/AuthHeader';
import { LoginForm } from '@/components/forms/LoginForm/LoginForm';

import { ROUTES } from '@/lib/config/routes';

interface LoginPageProps {
  searchParams: Promise<{ redirect?: string | string[] }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const { redirect } = await searchParams;

  return (
    <>
      <AuthHeader
        title="Se connecter"
        redirectText="Vous n'avez pas encore de compte ?"
        redirectLabel="Inscription"
        redirectHref={ROUTES.register}
      />
      <LoginForm redirectTo={typeof redirect === 'string' ? redirect : undefined} />
    </>
  );
}
