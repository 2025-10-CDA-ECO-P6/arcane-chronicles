import type { CampaignSummary } from '@arcane-chronicles/shared';

const sessionTime = (campaign: CampaignSummary) =>
  campaign.lastSessionAt ? Date.parse(campaign.lastSessionAt) : -Infinity;

export const getCampaignsToResume = (campaigns: CampaignSummary[]) =>
  campaigns
    .filter((campaign) => campaign.status === 'IN_PROGRESS')
    .sort((a, b) => sessionTime(b) - sessionTime(a));
