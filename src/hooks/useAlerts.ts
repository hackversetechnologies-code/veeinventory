import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import * as alertService from '@/services/alerts';
import type { Alert } from '@/types';

export function useAlerts(options?: {
  isRead?: boolean;
  isResolved?: boolean;
  limit?: number;
}) {
  const { business } = useAuth();
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchAlerts = useCallback(async () => {
    if (!business?.id) return;
    
    setIsLoading(true);
    setError(null);
    
    try {
      const [data, count] = await Promise.all([
        alertService.getAlerts(business.id, options),
        alertService.getUnreadAlertsCount(business.id),
      ]);
      setAlerts(data);
      setUnreadCount(count);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to fetch alerts'));
    } finally {
      setIsLoading(false);
    }
  }, [business?.id, options]);

  useEffect(() => {
    fetchAlerts();
  }, [fetchAlerts]);

  const markAsRead = async (alertId: string) => {
    await alertService.markAlertAsRead(alertId);
    setAlerts((prev) =>
      prev.map((a) => (a.id === alertId ? { ...a, is_read: true } : a))
    );
    setUnreadCount((prev) => Math.max(0, prev - 1));
  };

  const markAsResolved = async (alertId: string, actionTaken?: string) => {
    if (!business?.id) return;
    
    await alertService.markAlertAsResolved(alertId, business.id, actionTaken);
    setAlerts((prev) =>
      prev.map((a) =>
        a.id === alertId
          ? { ...a, is_resolved: true, is_read: true, action_taken: actionTaken }
          : a
      )
    );
  };

  const resolveAll = async () => {
    if (!business?.id) return;
    
    await alertService.resolveAllAlerts(business.id, business.id);
    setAlerts((prev) =>
      prev.map((a) => ({ ...a, is_resolved: true, is_read: true }))
    );
    setUnreadCount(0);
  };

  return {
    alerts,
    unreadCount,
    isLoading,
    error,
    refresh: fetchAlerts,
    markAsRead,
    markAsResolved,
    resolveAll,
  };
}
