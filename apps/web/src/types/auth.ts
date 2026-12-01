import type { LoginInput, RegisterInput } from '@arcane-chronicles/shared';

export interface AuthUser {
  id: string;
  displayName: string;
  email: string;
  avatarUrl: string | null;
}

export interface RegisterValues extends RegisterInput {
  passwordConfirmation: string;
}

export type AuthField = keyof LoginInput | keyof RegisterValues;

export type AuthFieldErrors = Partial<Record<AuthField, string>>;

export type LoginFailure = 'invalid-credentials' | 'rate-limited' | 'unknown';

export type LoginResult =
  | { ok: true; user: AuthUser }
  | { ok: false; reason: LoginFailure; retryAfter?: number };

export type RegisterFailure = 'email-taken' | 'rate-limited' | 'unknown';

export type RegisterResult = { ok: true; user: AuthUser } | { ok: false; reason: RegisterFailure };

export interface LogoutResult {
  ok: boolean;
}
