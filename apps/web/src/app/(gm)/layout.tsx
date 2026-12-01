import { type ReactNode, Suspense } from 'react';

import { GmSidebar } from '@/components/layout/Sidebar/GmSidebar/GmSidebar';
import { SidebarShell } from '@/components/layout/Sidebar/SidebarShell/SidebarShell';

import styles from './layout.module.scss';

export default function GmLayout({ children }: { children: ReactNode }) {
  return (
    <div className={styles['gm-layout']}>
      <Suspense fallback={<SidebarShell />}>
        <GmSidebar />
      </Suspense>
      <div className={styles['gm-layout__content']}>{children}</div>
    </div>
  );
}
