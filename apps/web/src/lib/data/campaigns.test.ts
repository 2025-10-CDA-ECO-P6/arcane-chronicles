import { cookies } from 'next/headers';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError, apiFetch } from '@/lib/api/client';
import { verifySession } from '@/lib/data/auth';
import { getCampaign, getMyCampaigns } from './campaigns';

vi.mock('next/headers', () => ({ cookies: vi.fn() }));
vi.mock('@/lib/data/auth', () => ({ verifySession: vi.fn() }));
vi.mock('@/lib/api/client', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/api/client')>()),
  apiFetch: { get: vi.fn() },
}));

const mockCookie = (token?: string) => {
  vi.mocked(cookies).mockResolvedValue({
    get: () => (token ? { name: 'token', value: token } : undefined),
  } as unknown as Awaited<ReturnType<typeof cookies>>);
};

describe('getMyCampaigns', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('returns the campaigns of the GM, forwarding the session cookie', async () => {
    const campaigns = [{ id: '1', title: 'L’archipel du néant' }];
    mockCookie('abc');
    vi.mocked(apiFetch.get).mockResolvedValue(campaigns);

    expect(await getMyCampaigns()).toEqual(campaigns);
    expect(apiFetch.get).toHaveBeenCalledWith('/campaigns?scope=mine', {
      headers: { Cookie: 'token=abc' },
      cache: 'no-store',
    });
  });

  it('checks the session before calling the API', async () => {
    mockCookie('abc');
    vi.mocked(verifySession).mockRejectedValue(new Error('NEXT_REDIRECT'));

    await expect(getMyCampaigns()).rejects.toThrow('NEXT_REDIRECT');
    expect(apiFetch.get).not.toHaveBeenCalled();
  });
});

describe('getCampaign', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    mockCookie('abc');
  });

  it('returns the campaign, forwarding the session cookie', async () => {
    const campaign = { id: 'campaign-1', title: 'L’archipel du néant' };
    vi.mocked(apiFetch.get).mockResolvedValue(campaign);

    expect(await getCampaign('campaign-1')).toEqual(campaign);
    expect(apiFetch.get).toHaveBeenCalledWith('/campaigns/campaign-1', {
      headers: { Cookie: 'token=abc' },
      cache: 'no-store',
    });
  });

  it('returns null when the campaign does not exist or the id is not valid', async () => {
    for (const status of [404, 422]) {
      vi.mocked(apiFetch.get).mockRejectedValue(new ApiError(status, null, '/campaigns/x'));

      expect(await getCampaign('x')).toBeNull();
    }
  });

  it('checks the session before calling the API', async () => {
    vi.mocked(verifySession).mockRejectedValue(new Error('NEXT_REDIRECT'));

    await expect(getCampaign('campaign-1')).rejects.toThrow('NEXT_REDIRECT');
    expect(apiFetch.get).not.toHaveBeenCalled();
  });

  it('lets the other API errors through', async () => {
    vi.mocked(apiFetch.get).mockRejectedValue(new ApiError(500, null, '/campaigns/x'));

    await expect(getCampaign('x')).rejects.toThrow('API error 500');
  });
});
