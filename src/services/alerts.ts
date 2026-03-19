import { supabase } from '@/lib/supabase';
import type { Alert } from '@/types';

export async function getAlerts(
  businessId: string,
  options?: {
    isRead?: boolean;
    isResolved?: boolean;
    severity?: string;
    limit?: number;
  }
): Promise<Alert[]> {
  let query = supabase
    .from('alerts')
    .select(`
      *,
      product:products(*)
    `)
    .eq('business_id', businessId)
    .order('created_at', { ascending: false });

  if (options?.isRead !== undefined) {
    query = query.eq('is_read', options.isRead);
  }

  if (options?.isResolved !== undefined) {
    query = query.eq('is_resolved', options.isResolved);
  }

  if (options?.severity) {
    query = query.eq('severity', options.severity);
  }

  if (options?.limit) {
    query = query.limit(options.limit);
  }

  const { data, error } = await query;

  if (error) throw error;
  return (data as unknown as Alert[]) || [];
}

export async function getUnreadAlertsCount(businessId: string): Promise<number> {
  const { count, error } = await supabase
    .from('alerts')
    .select('*', { count: 'exact', head: true })
    .eq('business_id', businessId)
    .eq('is_read', false)
    .eq('is_resolved', false);

  if (error) throw error;
  return count || 0;
}

export async function markAlertAsRead(alertId: string): Promise<void> {
  const { error } = await supabase
    .from('alerts')
    .update({ is_read: true } as Record<string, unknown>)
    .eq('id', alertId);

  if (error) throw error;
}

export async function markAlertAsResolved(
  alertId: string,
  userId: string,
  actionTaken?: string
): Promise<void> {
  const { error } = await supabase
    .from('alerts')
    .update({
      is_resolved: true,
      resolved_at: new Date().toISOString(),
      resolved_by: userId,
      action_taken: actionTaken,
    } as Record<string, unknown>)
    .eq('id', alertId);

  if (error) throw error;
}

export async function resolveAllAlerts(businessId: string, userId: string): Promise<void> {
  const { error } = await supabase
    .from('alerts')
    .update({
      is_resolved: true,
      resolved_at: new Date().toISOString(),
      resolved_by: userId,
    } as Record<string, unknown>)
    .eq('business_id', businessId)
    .eq('is_resolved', false);

  if (error) throw error;
}

export async function createAlert(alert: Partial<Alert>): Promise<Alert> {
  const { data, error } = await supabase
    .from('alerts')
    .insert(alert as Record<string, unknown>)
    .select()
    .single();

  if (error) throw error;
  return data as unknown as Alert;
}

export async function deleteAlert(alertId: string): Promise<void> {
  const { error } = await supabase
    .from('alerts')
    .delete()
    .eq('id', alertId);

  if (error) throw error;
}

export async function getAlertStats(businessId: string): Promise<{
  total: number;
  unread: number;
  critical: number;
  high: number;
  medium: number;
  low: number;
}> {
  const { data, error } = await supabase
    .from('alerts')
    .select('severity, is_read')
    .eq('business_id', businessId)
    .eq('is_resolved', false);

  if (error) throw error;

  const stats = {
    total: data?.length || 0,
    unread: 0,
    critical: 0,
    high: 0,
    medium: 0,
    low: 0,
  };

  const alerts = data as unknown as Array<{ is_read: boolean; severity: string }>;
  alerts?.forEach((alert) => {
    if (!alert.is_read) stats.unread++;
    switch (alert.severity) {
      case 'critical':
        stats.critical++;
        break;
      case 'high':
        stats.high++;
        break;
      case 'medium':
        stats.medium++;
        break;
      case 'low':
        stats.low++;
        break;
    }
  });

  return stats;
}
