import Image from 'next/image';

import type { CSSProperties } from 'react';
import type { AvatarProps } from './Avatar.types';

import { getInitial } from '@/lib/utils/format';
import styles from './Avatar.module.scss';

export function Avatar({ name, src, size, shape = 'circle', className }: AvatarProps) {
  const classes = [styles.avatar, styles[`avatar--${shape}`], className].filter(Boolean).join(' ');
  const sizeStyle = { '--avatar-size': `${size / 10}rem` } as CSSProperties;

  return (
    <span className={classes} style={sizeStyle}>
      {src ? (
        <Image src={src} alt="" width={size} height={size} unoptimized />
      ) : (
        <span aria-hidden>{getInitial(name)}</span>
      )}
    </span>
  );
}
