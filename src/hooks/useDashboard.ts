import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import * as dashboardService from '@/services/dashboard';
import type { DashboardStats } from '@/types';

export function useDashboard() {
  const { business } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchStats = useCallback(async () => {
    if (!business?.id) return;
    
    setIsLoading(true);
    setError(null);
    
    try {
      const data = await dashboardService.getDashboardStats(business.id);
      setStats(data);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to fetch dashboard stats'));
    } finally {
      setIsLoading(false);
    }
  }, [business?.id]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  return {
    stats,
    isLoading,
    error,
    refresh: fetchStats,
  };
}
