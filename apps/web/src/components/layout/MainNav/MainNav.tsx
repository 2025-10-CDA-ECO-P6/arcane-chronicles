'use client';

import type { MainNavProps } from './MainNav.types';

import { NavLink } from '@/components/lib/NavLink/NavLink';

import { useArcane } from '@/context/ArcaneContext';
import { ROUTES } from '@/lib/config/routes';

export function MainNav({ className }: MainNavProps) {
  const { isAuthenticated } = useArcane();

  return (
    <nav className={className} aria-label="Navigation principale">
      {isAuthenticated ? (
        <NavLink className="link--text-secondary" href={ROUTES.campaigns}>
          Tableau de bord
        </NavLink>
      ) : (
        <>
          <NavLink className="link--text-secondary" href={ROUTES.login}>
            Connexion
          </NavLink>
          <NavLink className="link--text-secondary" href={ROUTES.register}>
            Inscription
          </NavLink>
        </>
      )}
    </nav>
  );
}
