import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { NavigationLoader } from './NavigationLoader';

vi.mock('next/image', () => ({ default: ({ alt }: { alt: string }) => <img alt={alt} /> }));

describe('NavigationLoader', () => {
  it('shows nothing while no navigation is pending', () => {
    render(<NavigationLoader isPending={false} />);

    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('shows the loader directly in the body, outside its parent, during a navigation', () => {
    const { container } = render(
      <div>
        <NavigationLoader isPending />
      </div>,
    );

    const status = screen.getByRole('status');
    expect(container).not.toContainElement(status);
    expect(document.body).toContainElement(status);
  });
});
