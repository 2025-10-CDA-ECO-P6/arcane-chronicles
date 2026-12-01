import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Avatar } from './Avatar';

describe('Avatar', () => {
  it('shows the initial of the name when there is no image', () => {
    const { container } = render(<Avatar name="lubin" src={null} size={40} />);

    expect(screen.getByText('L')).toBeInTheDocument();
    expect(container.querySelector('img')).not.toBeInTheDocument();
  });

  it('shows the image, hidden from screen readers, when there is one', () => {
    const { container } = render(<Avatar name="Lubin" src="/avatars/lubin.webp" size={40} />);

    expect(container.querySelector('img')).toHaveAttribute('alt', '');
    expect(screen.queryByText('L')).not.toBeInTheDocument();
  });

  it('takes its size and its shape from the props', () => {
    const { container } = render(<Avatar name="Lubin" src={null} size={74} shape="rounded" />);
    const avatar = container.firstElementChild as HTMLElement;

    expect(avatar.style.getPropertyValue('--avatar-size')).toBe('7.4rem');
    expect(avatar).toHaveClass('avatar--rounded');
  });
});
