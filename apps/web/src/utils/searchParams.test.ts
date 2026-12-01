import { describe, expect, it } from 'vitest';

import { buildUrl, getParam } from './searchParams';

describe('getParam', () => {
  it('returns the value of a single parameter', () => {
    expect(getParam({ status: 'NEW' }, 'status')).toBe('NEW');
  });

  it('ignores a missing or repeated parameter', () => {
    expect(getParam({}, 'status')).toBeUndefined();
    expect(getParam({ status: ['NEW', 'COMPLETED'] }, 'status')).toBeUndefined();
  });
});

describe('buildUrl', () => {
  it('builds the address with the given parameters only', () => {
    expect(buildUrl('/dashboard/campaigns', { status: 'NEW' })).toBe(
      '/dashboard/campaigns?status=NEW',
    );
  });

  it('leaves out a parameter set to undefined or empty', () => {
    expect(buildUrl('/dashboard/campaigns', { status: undefined, search: '' })).toBe(
      '/dashboard/campaigns',
    );
  });

  it('encodes the values', () => {
    expect(buildUrl('/dashboard/campaigns', { search: 'l’île & co' })).toBe(
      '/dashboard/campaigns?search=l%E2%80%99%C3%AEle+%26+co',
    );
  });
});
