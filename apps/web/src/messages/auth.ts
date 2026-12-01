import { DISPLAY_NAME_MAX_LENGTH, DISPLAY_NAME_MIN_LENGTH } from '@arcane-chronicles/shared';

import type { AuthFieldErrors, LoginFailure, RegisterFailure } from '@/types/auth';

export const LOGIN_FIELD_MESSAGES: AuthFieldErrors = {
  email: 'Adresse e-mail invalide',
  password: 'Mot de passe obligatoire',
};

export const REGISTER_FIELD_MESSAGES: AuthFieldErrors = {
  displayName: `Le pseudonyme doit contenir entre ${DISPLAY_NAME_MIN_LENGTH} et ${DISPLAY_NAME_MAX_LENGTH} caractères`,
  email: 'Adresse e-mail invalide',
  password: 'Le mot de passe ne respecte pas toutes les règles',
};

export const PASSWORD_MISMATCH_MESSAGE = 'Les mots de passe ne correspondent pas';

export const LOGIN_ERROR_MESSAGES: Record<LoginFailure, string> = {
  'invalid-credentials': 'Email ou mot de passe incorrect',
  'rate-limited': 'Trop de tentatives de connexion, réessayez plus tard',
  unknown: 'Une erreur est survenue, réessayez plus tard',
};

export const REGISTER_ERROR_MESSAGES: Record<RegisterFailure, string> = {
  'email-taken': 'Un compte existe déjà avec cet e-mail',
  'rate-limited': "Trop de tentatives d'inscription, réessayez plus tard",
  unknown: 'Une erreur est survenue, réessayez plus tard',
};

export const LOGOUT_ERROR_MESSAGE = 'La déconnexion a échoué, réessayez plus tard';
