'use client';

import { createPortal } from 'react-dom';

import type { NavigationLoaderProps } from './NavigationLoader.types';

import { Loader } from '@/components/lib/ui/Loader/Loader';

export function NavigationLoader({ isPending }: NavigationLoaderProps) {
  return isPending ? createPortal(<Loader />, document.body) : null;
}
