import { useRouter } from 'next/navigation';

import type { AuthUser } from '@/types/auth';

import { useArcane } from '@/context/ArcaneContext';

export function useSessionChange() {
  const router = useRouter();
  const { handleUser } = useArcane();

  return (user: AuthUser | null, destination: string) => {
    handleUser(user);
    router.push(destination);
    router.refresh();
  };
}
