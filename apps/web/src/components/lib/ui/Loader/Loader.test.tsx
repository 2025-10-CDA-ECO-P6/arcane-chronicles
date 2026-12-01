import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { Loader } from './Loader';

vi.mock('next/image', () => ({ default: ({ alt }: { alt: string }) => <img alt={alt} /> }));

describe('Loader', () => {
  it('announces the loading to screen readers by default', () => {
    render(<Loader />);

    expect(screen.getByRole('status')).toHaveTextContent(/^Chargement/);
  });

  it('hides the decorative rings and emblem from screen readers', () => {
    const { container } = render(<Loader />);

    container.querySelectorAll('svg').forEach((ring) => {
      expect(ring).toHaveAttribute('aria-hidden', 'true');
    });
    expect(container.querySelector('img')).toHaveAttribute('alt', '');
  });

  it('announces nothing in the inline variant, the parent carries the state', () => {
    const { container } = render(<Loader variant="inline" />);

    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    expect(container.firstChild).toHaveAttribute('aria-hidden', 'true');
  });
});
