import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { CampaignSummary } from '@arcane-chronicles/shared';
import type { SidebarProps } from '@/components/layout/Sidebar/Sidebar/Sidebar.types';
import type { SidebarShellProps } from '@/components/layout/Sidebar/SidebarShell/SidebarShell.types';

import { GmSidebar } from './GmSidebar';

import { getCurrentUser } from '@/lib/data/auth';
import { getMyCampaigns } from '@/lib/data/campaigns';

vi.mock('@/lib/data/auth', () => ({ getCurrentUser: vi.fn() }));
vi.mock('@/lib/data/campaigns', () => ({ getMyCampaigns: vi.fn() }));
vi.mock('@/components/layout/Sidebar/SidebarShell/SidebarShell', () => ({
  SidebarShell: ({ children }: SidebarShellProps) => <aside>{children}</aside>,
}));
vi.mock('@/components/layout/Sidebar/Sidebar/Sidebar', () => ({
  Sidebar: ({ user, campaigns }: SidebarProps) => (
    <p>
      {user.displayName} : {campaigns.length} campagnes
    </p>
  ),
}));

const user = { id: '1', displayName: 'Maître Ying', email: 'mj@example.com', avatarUrl: null };

describe('GmSidebar', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('shows nothing and does not ask for the campaigns without a user', async () => {
    vi.mocked(getCurrentUser).mockResolvedValue(null);

    const { container } = render(await GmSidebar());

    expect(container).toBeEmptyDOMElement();
    expect(getMyCampaigns).not.toHaveBeenCalled();
  });

  it('gives the user and their campaigns to the sidebar', async () => {
    vi.mocked(getCurrentUser).mockResolvedValue(user);
    vi.mocked(getMyCampaigns).mockResolvedValue([{ id: 'a' }, { id: 'b' }] as CampaignSummary[]);

    render(await GmSidebar());

    expect(screen.getByRole('complementary')).toHaveTextContent('Maître Ying : 2 campagnes');
  });
});
