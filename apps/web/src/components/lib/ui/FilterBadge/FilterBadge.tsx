'use client';

import Link from 'next/link';

import type { FilterBadgeProps } from './FilterBadge.types';

import { NavigationLoader } from '@/components/lib/ui/NavigationLoader/NavigationLoader';

import { useNavigationLoader } from '@/hooks/ui/useNavigationLoader';
import styles from './FilterBadge.module.scss';

export function FilterBadge({ label, href, count, isActive = false, className }: FilterBadgeProps) {
  const { isPending, navigate } = useNavigationLoader();
  const classes = [styles['filter-badge'], isActive && styles['filter-badge--active'], className]
    .filter(Boolean)
    .join(' ');

  return (
    <>
      <Link
        href={href}
        scroll={false}
        className={classes}
        aria-current={isActive ? 'true' : undefined}
        onNavigate={(event) => {
          event.preventDefault();
          navigate(href, { scroll: false });
        }}
      >
        {label}
        {count !== undefined && (
          <>
            {' '}
            <span className={styles['filter-badge__count']}>{count}</span>
          </>
        )}
      </Link>
      <NavigationLoader isPending={isPending} />
    </>
  );
}
