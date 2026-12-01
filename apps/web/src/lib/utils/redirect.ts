import { ROUTES } from '@/lib/config/routes';

export const DEFAULT_REDIRECT = ROUTES.campaigns;

export const getSafeRedirect = (redirectTo: string | undefined, origin: string) => {
  if (!redirectTo?.startsWith('/')) {
    return DEFAULT_REDIRECT;
  }

  try {
    const url = new URL(redirectTo, origin);
    return url.origin === origin ? `${url.pathname}${url.search}${url.hash}` : DEFAULT_REDIRECT;
  } catch {
    return DEFAULT_REDIRECT;
  }
};
