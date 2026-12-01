import { describe, expect, it } from 'vitest';

import type { CampaignSummary } from '@arcane-chronicles/shared';

import { getCampaignsToResume } from './campaigns';

describe('getCampaignsToResume', () => {
  const campaign = (id: string, status: CampaignSummary['status'], lastSessionAt: string | null) =>
    ({ id, status, lastSessionAt }) as CampaignSummary;

  const ids = (campaigns: CampaignSummary[]) => campaigns.map((item) => item.id);

  it('keeps only the campaigns in progress', () => {
    const campaigns = [
      campaign('new', 'NEW', null),
      campaign('playing', 'IN_PROGRESS', '2026-11-20T18:30:00.000Z'),
      campaign('done', 'COMPLETED', '2026-11-01T18:30:00.000Z'),
    ];

    expect(ids(getCampaignsToResume(campaigns))).toEqual(['playing']);
  });

  it('sorts them from the most recent session to the oldest', () => {
    const campaigns = [
      campaign('october', 'IN_PROGRESS', '2026-10-12T18:30:00.000Z'),
      campaign('november', 'IN_PROGRESS', '2026-11-20T18:30:00.000Z'),
      campaign('september', 'IN_PROGRESS', '2026-09-05T18:30:00.000Z'),
    ];

    expect(ids(getCampaignsToResume(campaigns))).toEqual(['november', 'october', 'september']);
  });

  it('puts a campaign without a session date last', () => {
    const campaigns = [
      campaign('no-date', 'IN_PROGRESS', null),
      campaign('october', 'IN_PROGRESS', '2026-10-12T18:30:00.000Z'),
    ];

    expect(ids(getCampaignsToResume(campaigns))).toEqual(['october', 'no-date']);
  });

  it('returns an empty list when there is nothing to resume', () => {
    expect(getCampaignsToResume([])).toEqual([]);
  });
});
