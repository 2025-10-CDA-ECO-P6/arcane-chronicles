import Image from 'next/image';

import type { LoaderProps } from './Loader.types';

import emblem from '@/assets/images/logo-emblem.webp';
import styles from './Loader.module.scss';

const RUNE_COUNT = 36;
const MAJOR_RUNE_EVERY = 3;

const toPoint = (angle: number, radius: number) => ({
  x: Number((50 + radius * Math.sin(angle)).toFixed(2)),
  y: Number((50 - radius * Math.cos(angle)).toFixed(2)),
});

const RUNES = Array.from({ length: RUNE_COUNT }, (_, index) => {
  const angle = (index * 2 * Math.PI) / RUNE_COUNT;
  const isMajor = index % MAJOR_RUNE_EVERY === 0;
  return {
    id: index,
    start: toPoint(angle, isMajor ? 43 : 46),
    end: toPoint(angle, 50),
    isMajor,
    isPrimary: index >= RUNE_COUNT / 2,
  };
});

const runeClassName = (isMajor: boolean, isPrimary: boolean) =>
  [
    styles.loader__visual__ring__rune,
    isMajor && styles['loader__visual__ring__rune--major'],
    isPrimary && styles['loader__visual__ring__rune--primary'],
  ]
    .filter(Boolean)
    .join(' ');

export function Loader({ variant = 'overlay' }: LoaderProps) {
  if (variant === 'inline') {
    return <span className={styles['loader-inline']} aria-hidden="true" />;
  }

  return (
    <div className={styles['loader-overlay']}>
      <div className={styles.loader} role="status">
        <div className={styles.loader__visual}>
          <svg
            className={`${styles.loader__visual__ring} ${styles['loader__visual__ring--outer']}`}
            viewBox="0 0 100 100"
            aria-hidden="true"
          >
            <circle className={styles.loader__visual__ring__circle} cx="50" cy="50" r="40" />
            {RUNES.map(({ id, start, end, isMajor, isPrimary }) => (
              <line
                key={id}
                className={runeClassName(isMajor, isPrimary)}
                x1={start.x}
                y1={start.y}
                x2={end.x}
                y2={end.y}
              />
            ))}
          </svg>
          <svg
            className={`${styles.loader__visual__ring} ${styles['loader__visual__ring--inner']}`}
            viewBox="0 0 100 100"
            aria-hidden="true"
          >
            <circle className={styles.loader__visual__ring__arc} cx="50" cy="50" r="48" />
            <circle
              className={`${styles.loader__visual__ring__arc} ${styles['loader__visual__ring__arc--secondary']}`}
              cx="50"
              cy="50"
              r="48"
            />
          </svg>
          <Image src={emblem} alt="" className={styles.loader__visual__emblem} sizes="8.4rem" />
        </div>
        <p className={styles.loader__label}>Chargement</p>
      </div>
    </div>
  );
}
