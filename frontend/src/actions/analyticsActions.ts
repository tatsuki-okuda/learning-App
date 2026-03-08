'use server';

import { apiClient } from '@/api/client';
import { ActionResponse, AnalyticsData } from '@/types';

export async function getAnalytics(): Promise<ActionResponse<AnalyticsData>> {
  try {
    const data = await apiClient.get<AnalyticsData>('/analytics');
    return { success: true, data };
  } catch (error: unknown) {
    const errMsg = error instanceof Error ? error.message : 'Failed to load analytics';
    return { success: false, error: errMsg };
  }
}
