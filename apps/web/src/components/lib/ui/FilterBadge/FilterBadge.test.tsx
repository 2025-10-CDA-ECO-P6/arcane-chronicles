import { fireEvent, render, screen } from '@testing-library/react';
import { useRouter } from 'next/navigation';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { ComponentProps } from 'react';

import { FilterBadge } from './FilterBadge';

vi.mock('next/image', () => ({ default: ({ alt }: { alt: string }) => <img alt={alt} /> }));
vi.mock('next/navigation', () => ({ useRouter: vi.fn() }));
vi.mock('next/link', () => ({
  default: ({
    onNavigate,
    scroll: _scroll,
    ...props
  }: ComponentProps<'a'> & {
    onNavigate: (event: { preventDefault: () => void }) => void;
    scroll?: boolean;
  }) => <a {...props} onClick={() => onNavigate({ preventDefault: () => {} })} />,
}));

const push = vi.fn();

describe('FilterBadge', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useRouter).mockReturnValue({ push } as unknown as ReturnType<typeof useRouter>);
  });

  it('is a link to the filtered address', () => {
    render(<FilterBadge label="En cours" href="/dashboard/campaigns?status=IN_PROGRESS" />);

    expect(screen.getByRole('link', { name: 'En cours' })).toHaveAttribute(
      'href',
      '/dashboard/campaigns?status=IN_PROGRESS',
    );
  });

  it('marks the active filter for screen readers and styles', () => {
    render(<FilterBadge label="En cours" href="/dashboard/campaigns" isActive />);

    const link = screen.getByRole('link', { name: 'En cours' });
    expect(link).toHaveAttribute('aria-current', 'true');
    expect(link).toHaveClass('filter-badge--active');
  });

  it('is not marked when inactive', () => {
    render(<FilterBadge label="Terminée" href="/dashboard/campaigns" />);

    const link = screen.getByRole('link', { name: 'Terminée' });
    expect(link).not.toHaveAttribute('aria-current');
    expect(link).not.toHaveClass('filter-badge--active');
  });

  it('navigates through the loader instead of the default link navigation', () => {
    render(<FilterBadge label="En cours" href="/dashboard/campaigns?status=IN_PROGRESS" />);

    fireEvent.click(screen.getByRole('link', { name: 'En cours' }));

    expect(push).toHaveBeenCalledWith('/dashboard/campaigns?status=IN_PROGRESS', { scroll: false });
  });
});
