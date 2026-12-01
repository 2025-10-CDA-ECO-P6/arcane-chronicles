import 'server-only';

import { cache } from 'react';

import type { CampaignDetail, CampaignSummary } from '@arcane-chronicles/shared';

import { ApiError } from '@/lib/api/client';
import { serverGet } from '@/lib/api/server';
import { verifySession } from '@/lib/data/auth';

export const getMyCampaigns = cache(async () => {
  await verifySession();
  return serverGet<CampaignSummary[]>('/campaigns?scope=mine');
});

export const getCampaign = cache(async (id: string): Promise<CampaignDetail | null> => {
  await verifySession();

  try {
    return await serverGet<CampaignDetail>(`/campaigns/${encodeURIComponent(id)}`);
  } catch (error) {
    if (error instanceof ApiError && (error.status === 404 || error.status === 422)) {
      return null;
    }
    throw error;
  }
});
