import { AuthHeader } from '@/components/auth/AuthHeader/AuthHeader';
import { RegisterForm } from '@/components/forms/RegisterForm/RegisterForm';

import { ROUTES } from '@/lib/config/routes';

export default function RegisterPage() {
  return (
    <>
      <AuthHeader
        title="Créer un compte"
        redirectText="Vous avez déjà un compte ?"
        redirectLabel="Connexion"
        redirectHref={ROUTES.login}
      />
      <RegisterForm />
    </>
  );
}
