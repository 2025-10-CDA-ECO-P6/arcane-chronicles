export type AvatarShape = 'circle' | 'rounded';

export interface AvatarProps {
  name: string;
  src: string | null;
  size: number;
  shape?: AvatarShape;
  className?: string;
}
