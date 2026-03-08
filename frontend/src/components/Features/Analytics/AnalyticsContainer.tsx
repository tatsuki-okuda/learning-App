'use client';

import React, { useEffect, useState, useTransition } from 'react';

import { getAnalytics } from '@/actions/analyticsActions';
import { AnalyticsData } from '@/types';

import AnalyticsDashboard from './AnalyticsDashboard';

export default function AnalyticsContainer() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [isPending, startTransition] = useTransition();

  const fetchAnalytics = () => {
    startTransition(async () => {
      const res = await getAnalytics();
      if (res.success && res.data) {
        setData(res.data);
      } else {
        console.error('Failed to load analytics:', res.error);
      }
    });
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const isLoading = data === null || isPending;

  return <AnalyticsDashboard data={data} isLoading={isLoading} onRefresh={fetchAnalytics} />;
}
