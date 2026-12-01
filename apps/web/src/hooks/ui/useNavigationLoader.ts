import { useRouter } from 'next/navigation';
import { useTransition } from 'react';

type PushOptions = Parameters<ReturnType<typeof useRouter>['push']>[1];

export function useNavigationLoader() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const navigate = (url: string, options?: PushOptions) => {
    startTransition(() => {
      router.push(url, options);
    });
  };

  return { isPending, navigate };
}
