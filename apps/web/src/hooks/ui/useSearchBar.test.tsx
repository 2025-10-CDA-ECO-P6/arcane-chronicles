import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import type { KeyboardEvent, MouseEvent } from 'react';

import { useSearchBar } from './useSearchBar';

const click = () => ({ preventDefault: vi.fn() }) as unknown as MouseEvent<HTMLButtonElement>;
const pressKey = (key: string) => ({ key }) as KeyboardEvent;

const renderSearchBar = (hasSearch: boolean, isCollapsible: boolean) => {
  const hook = renderHook(() => useSearchBar(hasSearch));
  const container = document.createElement('search');
  if (isCollapsible) {
    container.style.setProperty('--search-bar-collapsible', '1');
  }
  document.body.append(container);
  hook.result.current.containerRef.current = container;
  return hook;
};

describe('useSearchBar', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('opens on the first click without submitting when the bar is collapsible', () => {
    const { result } = renderSearchBar(false, true);
    const event = click();

    expect(result.current.isExpanded).toBe(false);
    act(() => result.current.openOnFirstClick(event));

    expect(event.preventDefault).toHaveBeenCalled();
    expect(result.current.isExpanded).toBe(true);
  });

  it('lets the click submit once open', () => {
    const { result } = renderSearchBar(false, true);
    act(() => result.current.openOnFirstClick(click()));
    const event = click();

    act(() => result.current.openOnFirstClick(event));

    expect(event.preventDefault).not.toHaveBeenCalled();
  });

  it('always lets the click submit when the bar is not collapsible', () => {
    const { result } = renderSearchBar(false, false);
    const event = click();

    act(() => result.current.openOnFirstClick(event));

    expect(event.preventDefault).not.toHaveBeenCalled();
  });

  it('starts open when a search is active, and can still be closed', () => {
    const { result } = renderSearchBar(true, true);

    expect(result.current.isExpanded).toBe(true);
    act(() => result.current.close());
    expect(result.current.isExpanded).toBe(false);
  });

  it('closes with Escape only', () => {
    const { result } = renderSearchBar(false, true);
    act(() => result.current.openOnFirstClick(click()));

    act(() => result.current.closeOnEscape(pressKey('Enter')));
    expect(result.current.isExpanded).toBe(true);

    act(() => result.current.closeOnEscape(pressKey('Escape')));
    expect(result.current.isExpanded).toBe(false);
  });
});
