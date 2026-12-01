import type { SidebarProfileProps } from './SidebarProfile.types';

import { Avatar } from '@/components/lib/ui/Avatar/Avatar';

import styles from './SidebarProfile.module.scss';

export function SidebarProfile({ user, campaignCount, inProgressCount }: SidebarProfileProps) {
  return (
    <div className={styles['sidebar-profile']}>
      <Avatar name={user.displayName} src={user.avatarUrl} size={74} shape="rounded" />
      <div className={styles['sidebar-profile__info']}>
        <p className={styles['sidebar-profile__name']}>{user.displayName}</p>
        <p>Campagnes&nbsp;: {campaignCount}</p>
        <p>En cours&nbsp;: {inProgressCount}</p>
      </div>
    </div>
  );
}
