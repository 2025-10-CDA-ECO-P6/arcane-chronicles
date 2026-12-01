import { describe, expect, it } from 'vitest';

import { toFieldErrors } from './fieldErrors';

const messages = { email: 'Adresse e-mail invalide', password: 'Mot de passe obligatoire' };

describe('toFieldErrors', () => {
  it('gives the message of each field that has an issue', () => {
    const issues = [{ path: ['email'] }, { path: ['password'] }];

    expect(toFieldErrors(issues, messages)).toEqual(messages);
  });

  it('keeps a single message when a field has several issues', () => {
    const issues = [{ path: ['password'] }, { path: ['password'] }];

    expect(toFieldErrors(issues, messages)).toEqual({ password: 'Mot de passe obligatoire' });
  });

  it('ignores the fields that have no message', () => {
    const issues = [{ path: ['displayName'] }];

    expect(toFieldErrors(issues, messages)).toEqual({});
  });

  it('returns no error when there is no issue', () => {
    expect(toFieldErrors([], messages)).toEqual({});
  });
});
