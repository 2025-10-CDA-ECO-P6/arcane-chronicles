import { describe, expect, it } from 'vitest';

import { DEFAULT_REDIRECT, getSafeRedirect } from './redirect';

const ORIGIN = 'https://arcane.example';

describe('getSafeRedirect', () => {
  it('keeps a local path with its query and hash', () => {
    expect(getSafeRedirect('/dashboard/campaigns/42?tab=notes#top', ORIGIN)).toBe(
      '/dashboard/campaigns/42?tab=notes#top',
    );
  });

  it('falls back to the default page when there is no target', () => {
    expect(getSafeRedirect(undefined, ORIGIN)).toBe(DEFAULT_REDIRECT);
  });

  it.each([
    ['an absolute address', 'https://evil.example/steal'],
    ['a path without a leading slash', 'dashboard'],
    ['a protocol-relative address', '//evil.example'],
    ['a backslash after the slash', '/\\evil.example'],
    ['a tab inside the address', '/\t/evil.example'],
    ['a line break inside the address', '/\n/evil.example'],
  ])('refuses %s', (_label, redirectTo) => {
    expect(getSafeRedirect(redirectTo, ORIGIN)).toBe(DEFAULT_REDIRECT);
  });
});
