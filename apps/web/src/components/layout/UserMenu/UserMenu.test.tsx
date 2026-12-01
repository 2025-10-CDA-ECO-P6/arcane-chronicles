import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { AuthUser } from '@/types/auth';

import { UserMenu } from './UserMenu';

const session = vi.hoisted(() => ({ user: null as AuthUser | null }));

const auth = vi.hoisted(() => ({ logout: vi.fn(), error: undefined as string | undefined }));

vi.mock('@/context/ArcaneContext', () => ({
  useArcane: () => ({ currentUser: session.user, isAuthenticated: Boolean(session.user) }),
}));
vi.mock('@/hooks/auth/useLogout', () => ({
  useLogout: () => ({ logout: auth.logout, error: auth.error }),
}));

const user: AuthUser = {
  id: 'user-1',
  displayName: 'Maître Ying',
  email: 'ying@arcane.fr',
  avatarUrl: null,
};

const menuButton = () => screen.getByRole('button', { name: /Maître Ying/ });

describe('UserMenu', () => {
  beforeEach(() => {
    session.user = user;
    auth.error = undefined;
    vi.clearAllMocks();
  });

  it('shows nothing to a guest', () => {
    session.user = null;
    const { container } = render(<UserMenu />);

    expect(container).toBeEmptyDOMElement();
  });

  it('shows the initial and the name of the signed-in user, closed', () => {
    render(<UserMenu />);

    expect(menuButton()).toHaveTextContent('M');
    expect(menuButton()).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByText('ying@arcane.fr')).not.toBeVisible();
  });

  it('opens the menu it controls and closes it on a second click', async () => {
    render(<UserMenu />);

    await userEvent.click(menuButton());
    expect(menuButton()).toHaveAttribute('aria-expanded', 'true');
    const panelId = menuButton().getAttribute('aria-controls');
    expect(document.getElementById(panelId ?? '')).toBeVisible();
    expect(screen.getByText('ying@arcane.fr')).toBeVisible();

    await userEvent.click(menuButton());
    expect(menuButton()).toHaveAttribute('aria-expanded', 'false');
  });

  it('closes with Escape and gives the focus back to its button', async () => {
    render(<UserMenu />);
    await userEvent.click(menuButton());

    await userEvent.keyboard('{Escape}');

    expect(menuButton()).toHaveAttribute('aria-expanded', 'false');
    expect(menuButton()).toHaveFocus();
  });

  it('closes on a click outside', async () => {
    render(
      <>
        <UserMenu />
        <p>Ailleurs</p>
      </>,
    );
    await userEvent.click(menuButton());

    fireEvent.pointerDown(screen.getByText('Ailleurs'));

    expect(menuButton()).toHaveAttribute('aria-expanded', 'false');
  });

  it('links to the account pages in a navigation named after the account', async () => {
    render(<UserMenu />);
    await userEvent.click(menuButton());

    const nav = screen.getByRole('navigation', { name: 'Mon compte' });
    expect(nav).toContainElement(screen.getByRole('link', { name: 'Mon profil' }));
    expect(screen.getByRole('link', { name: 'Mon profil' })).toHaveAttribute(
      'href',
      '/account/profile',
    );
    expect(screen.getByRole('link', { name: 'Paramètres du compte' })).toHaveAttribute(
      'href',
      '/account/settings',
    );
  });

  it('closes after a click on a link', async () => {
    render(<UserMenu />);
    await userEvent.click(menuButton());

    await userEvent.click(screen.getByRole('link', { name: 'Mon profil' }));

    expect(menuButton()).toHaveAttribute('aria-expanded', 'false');
  });

  it('logs out with the logout button, outside the navigation', async () => {
    render(<UserMenu />);
    await userEvent.click(menuButton());

    const logoutButton = screen.getByRole('button', { name: 'Se déconnecter' });
    expect(screen.getByRole('navigation', { name: 'Mon compte' })).not.toContainElement(
      logoutButton,
    );
    await userEvent.click(logoutButton);

    expect(auth.logout).toHaveBeenCalledOnce();
  });

  it('shows the logout error', async () => {
    auth.error = 'La déconnexion a échoué, réessayez plus tard';
    render(<UserMenu />);
    await userEvent.click(menuButton());

    expect(screen.getByRole('alert')).toHaveTextContent('La déconnexion a échoué');
  });
});
