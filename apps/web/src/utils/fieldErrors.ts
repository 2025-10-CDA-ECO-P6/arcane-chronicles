import type { AuthField, AuthFieldErrors } from '@/types/auth';

export const toFieldErrors = (issues: { path: PropertyKey[] }[], messages: AuthFieldErrors) =>
  issues.reduce<AuthFieldErrors>((errors, issue) => {
    const field = issue.path[0] as AuthField;
    return messages[field] ? { ...errors, [field]: messages[field] } : errors;
  }, {});
