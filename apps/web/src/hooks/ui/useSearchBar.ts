import { flushSync } from 'react-dom';

import type { KeyboardEvent, MouseEvent } from 'react';

import { useDisclosure } from '@/hooks/ui/useDisclosure';

const COLLAPSIBLE_PROPERTY = '--search-bar-collapsible';

export function useSearchBar(hasSearch: boolean) {
  const { isOpen, toggle, close, containerRef } = useDisclosure<HTMLElement>(hasSearch);

  const isCollapsible = () =>
    containerRef.current !== null &&
    getComputedStyle(containerRef.current).getPropertyValue(COLLAPSIBLE_PROPERTY).trim() === '1';

  const openOnFirstClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (isCollapsible() && !isOpen) {
      event.preventDefault();
      flushSync(toggle);
      containerRef.current?.querySelector<HTMLInputElement>('input[type="search"]')?.focus();
    }
  };

  const closeOnEscape = (event: KeyboardEvent) => {
    if (event.key === 'Escape' && isOpen) {
      close();
      containerRef.current?.querySelector<HTMLButtonElement>('button[type="submit"]')?.focus();
    }
  };

  return { isExpanded: isOpen, containerRef, openOnFirstClick, closeOnEscape, close };
}
