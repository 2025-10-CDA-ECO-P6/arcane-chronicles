import { Sidebar } from '@/components/layout/Sidebar/Sidebar/Sidebar';
import { SidebarShell } from '@/components/layout/Sidebar/SidebarShell/SidebarShell';

import { getCurrentUser } from '@/data/auth';
import { getMyCampaigns } from '@/data/campaigns';

export async function GmSidebar() {
  const user = await getCurrentUser();

  if (!user) {
    return null;
  }

  const campaigns = await getMyCampaigns();

  return (
    <SidebarShell>
      <Sidebar user={user} campaigns={campaigns} />
    </SidebarShell>
  );
}
