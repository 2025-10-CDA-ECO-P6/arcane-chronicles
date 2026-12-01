'use client';

import Link from 'next/link';
import { useRef } from 'react';

import type { KeyboardEvent } from 'react';
import type { UserMenuProps } from './UserMenu.types';

import { Avatar } from '@/components/lib/ui/Avatar/Avatar';

import { useArcane } from '@/context/ArcaneContext';
import { useLogout } from '@/hooks/auth/useLogout';
import { useDisclosure } from '@/hooks/ui/useDisclosure';
import styles from './UserMenu.module.scss';

const ACCOUNT_LINKS = [
  { href: '/account/profile', label: 'Mon profil' },
  { href: '/account/settings', label: 'Paramètres du compte' },
];

export function UserMenu({ className }: UserMenuProps) {
  const { currentUser } = useArcane();
  const { logout, error } = useLogout();
  const { isOpen, toggle, close, containerRef, panelId } = useDisclosure();
  const buttonRef = useRef<HTMLButtonElement>(null);

  if (!currentUser) {
    return null;
  }

  const closeOnEscape = (event: KeyboardEvent) => {
    if (event.key === 'Escape' && isOpen) {
      close();
      buttonRef.current?.focus();
    }
  };

  const classes = [styles['user-menu'], isOpen && styles['user-menu--open'], className]
    .filter(Boolean)
    .join(' ');

  return (
    <div ref={containerRef} className={classes} onKeyDown={closeOnEscape}>
      <button
        ref={buttonRef}
        type="button"
        className={styles['user-menu__button']}
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={toggle}
      >
        <Avatar
          name={currentUser.displayName}
          src={currentUser.avatarUrl}
          size={32}
          className={styles['user-menu__avatar']}
        />
        <span className={styles['user-menu__name']}>{currentUser.displayName}</span>
        <span className={`${styles['user-menu__chevron']} icon--chevron-down`} aria-hidden />
      </button>
      <div id={panelId} className={styles['user-menu__panel']} hidden={!isOpen}>
        <p className={styles['user-menu__panel-name']}>{currentUser.displayName}</p>
        <p className={styles['user-menu__email']}>{currentUser.email}</p>
        <nav aria-label="Mon compte" className={styles['user-menu__nav']}>
          <ul>
            {ACCOUNT_LINKS.map(({ href, label }) => (
              <li key={href}>
                <Link href={href} className={styles['user-menu__item']} onClick={close}>
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <button
          type="button"
          className={`${styles['user-menu__item']} ${styles['user-menu__logout']}`}
          onClick={logout}
        >
          Se déconnecter
        </button>
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}
