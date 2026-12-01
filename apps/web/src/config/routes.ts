export const ROUTES = {
  home: '/',
  login: '/login',
  register: '/register',
  sessionExpired: '/session-expired',
  gmSpace: '/dashboard',
  campaigns: '/dashboard/campaigns',
  campaign: (id: string) => `/dashboard/campaigns/${id}`,
};
