import type { ButtonProps } from './Button.types';

import { Loader } from '@/components/lib/ui/Loader/Loader';

export function Button({
  color,
  filled,
  size,
  icon,
  iconOnly,
  round,
  transparent = false,
  buttonType = 'button',
  buttonText,
  className,
  disabled,
  isLoading = false,
  expanded,
  controls,
  handleClick,
}: ButtonProps) {
  const classes = [
    'btn',
    `btn--${color}`,
    filled && 'btn--filled',
    size === 'md' && 'btn--md',
    icon && `icon--${icon}`,
    iconOnly && 'btn--icon-only',
    round && 'btn--round',
    transparent && 'btn--transparent',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      type={buttonType}
      className={classes}
      disabled={disabled || isLoading}
      aria-busy={isLoading || undefined}
      aria-expanded={expanded}
      aria-controls={controls}
      onClick={handleClick}
    >
      {isLoading && <Loader variant="inline" />}
      <span className={iconOnly ? 'sr-only' : undefined}>{buttonText}</span>
    </button>
  );
}
