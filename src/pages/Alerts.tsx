import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Bell,
  CheckCheck,
  Package,
  TrendingDown,
  AlertOctagon,
  TrendingUp,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useAlerts } from '@/hooks/useAlerts';
import { useAuth } from '@/contexts/AuthContext';
import { formatRelativeTime } from '@/utils/format';
import type { Alert } from '@/types';

export function Alerts() {
  const { profile } = useAuth();
  const { alerts, unreadCount, isLoading, markAsRead, markAsResolved, resolveAll } = useAlerts({
    isResolved: false,
  });
  const [filter, setFilter] = useState<'all' | 'unread' | 'critical' | 'high'>('all');
  const [selectedAlert, setSelectedAlert] = useState<Alert | null>(null);
  const [showResolveDialog, setShowResolveDialog] = useState(false);
  const [actionTaken, setActionTaken] = useState('');

  const filteredAlerts = alerts.filter((alert) => {
    switch (filter) {
      case 'unread':
        return !alert.is_read;
      case 'critical':
        return alert.severity === 'critical';
      case 'high':
        return alert.severity === 'high' || alert.severity === 'critical';
      default:
        return true;
    }
  });

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'critical_stock':
        return <AlertOctagon className="w-5 h-5" />;
      case 'low_stock':
        return <TrendingDown className="w-5 h-5" />;
      case 'overstock':
        return <TrendingUp className="w-5 h-5" />;
      case 'expiry':
        return <Package className="w-5 h-5" />;
      default:
        return <Bell className="w-5 h-5" />;
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical':
        return 'bg-red-100 text-red-700 border-red-200';
      case 'high':
        return 'bg-orange-100 text-orange-700 border-orange-200';
      case 'medium':
        return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      default:
        return 'bg-blue-100 text-blue-700 border-blue-200';
    }
  };

  const handleResolve = async () => {
    if (selectedAlert && profile?.id) {
      await markAsResolved(selectedAlert.id, actionTaken);
      setShowResolveDialog(false);
      setSelectedAlert(null);
      setActionTaken('');
    }
  };

  const handleResolveAll = async () => {
    if (profile?.id) {
      await resolveAll();
    }
  };

  if (isLoading) {
    return <AlertsSkeleton />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Alerts</h1>
          <p className="text-gray-500 mt-1">
            {unreadCount > 0
              ? `You have ${unreadCount} unread alert${unreadCount > 1 ? 's' : ''}`
              : 'All caught up! No unread alerts'}
          </p>
        </div>
        {alerts.length > 0 && (
          <Button
            variant="outline"
            onClick={handleResolveAll}
            className="text-gray-600"
          >
            <CheckCheck className="w-4 h-4 mr-2" />
            Mark All Resolved
          </Button>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-gray-100">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-10 h-10 rounded-lg bg-red-50 flex items-center justify-center">
              <AlertOctagon className="w-5 h-5 text-red-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {alerts.filter((a) => a.severity === 'critical').length}
              </p>
              <p className="text-sm text-gray-500">Critical</p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-gray-100">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-10 h-10 rounded-lg bg-orange-50 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 text-orange-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {alerts.filter((a) => a.severity === 'high').length}
              </p>
              <p className="text-sm text-gray-500">High Priority</p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-gray-100">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-10 h-10 rounded-lg bg-yellow-50 flex items-center justify-center">
              <TrendingDown className="w-5 h-5 text-yellow-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {alerts.filter((a) => a.severity === 'medium').length}
              </p>
              <p className="text-sm text-gray-500">Medium Priority</p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-gray-100">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-10 h-10 rounded-lg bg-[#EEF2FF] flex items-center justify-center">
              <Bell className="w-5 h-5 text-[#4F46E5]" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{unreadCount}</p>
              <p className="text-sm text-gray-500">Unread</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex gap-2">
        <Button
          variant={filter === 'all' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setFilter('all')}
          className={filter === 'all' ? 'bg-[#4F46E5]' : ''}
        >
          All Alerts
        </Button>
        <Button
          variant={filter === 'unread' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setFilter('unread')}
          className={filter === 'unread' ? 'bg-[#4F46E5]' : ''}
        >
          Unread
        </Button>
        <Button
          variant={filter === 'critical' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setFilter('critical')}
          className={filter === 'critical' ? 'bg-red-600' : ''}
        >
          Critical
        </Button>
        <Button
          variant={filter === 'high' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setFilter('high')}
          className={filter === 'high' ? 'bg-orange-600' : ''}
        >
          High Priority
        </Button>
      </div>

      {/* Alerts List */}
      <div className="space-y-3">
        {filteredAlerts.length === 0 ? (
          <Card className="border-gray-100">
            <CardContent className="py-12 text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="text-lg font-medium text-gray-900">All caught up!</h3>
              <p className="text-gray-500 mt-1">
                No alerts match your current filters
              </p>
            </CardContent>
          </Card>
        ) : (
          filteredAlerts.map((alert) => (
            <Card
              key={alert.id}
              className={`border-gray-100 hover:shadow-md transition-shadow cursor-pointer ${
                !alert.is_read ? 'bg-[#EEF2FF]/30' : ''
              }`}
              onClick={() => {
                if (!alert.is_read) {
                  markAsRead(alert.id);
                }
              }}
            >
              <CardContent className="p-4">
                <div className="flex items-start gap-4">
                  <div
                    className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
                      getSeverityColor(alert.severity)
                    }`}
                  >
                    {getAlertIcon(alert.alert_type)}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h3 className="font-medium text-gray-900">{alert.title}</h3>
                        <p className="text-sm text-gray-500 mt-1">{alert.message}</p>

                        {alert.suggested_action && (
                          <p className="text-sm text-[#4F46E5] mt-2">
                            Suggested: {alert.suggested_action}
                          </p>
                        )}

                        <div className="flex items-center gap-3 mt-3">
                          <Badge variant="outline" className={getSeverityColor(alert.severity)}>
                            {alert.severity}
                          </Badge>
                          <span className="text-xs text-gray-400">
                            {formatRelativeTime(alert.created_at)}
                          </span>
                          {alert.product && (
                            <span className="text-xs text-gray-500">
                              Product: {alert.product.name}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {!alert.is_read && (
                          <div className="w-2 h-2 bg-[#4F46E5] rounded-full" />
                        )}
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedAlert(alert);
                            setShowResolveDialog(true);
                          }}
                          className="text-green-600 hover:text-green-700 hover:bg-green-50"
                        >
                          <CheckCircle2 className="w-4 h-4 mr-1" />
                          Resolve
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Resolve Dialog */}
      <Dialog open={showResolveDialog} onOpenChange={setShowResolveDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Resolve Alert</DialogTitle>
            <DialogDescription>
              What action did you take to resolve this alert?
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            <textarea
              value={actionTaken}
              onChange={(e) => setActionTaken(e.target.value)}
              placeholder="e.g., Reordered 50 units from Supplier A"
              className="w-full min-h-[100px] p-3 rounded-lg border border-gray-200 focus:border-[#4F46E5] focus:ring-1 focus:ring-[#4F46E5] resize-none"
            />
            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={() => setShowResolveDialog(false)}>
                Cancel
              </Button>
              <Button
                onClick={handleResolve}
                className="bg-green-600 hover:bg-green-700 text-white"
              >
                <CheckCircle2 className="w-4 h-4 mr-2" />
                Mark Resolved
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function AlertsSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="h-8 w-32 bg-gray-200 rounded animate-pulse" />
          <div className="h-4 w-48 bg-gray-200 rounded mt-2 animate-pulse" />
        </div>
        <div className="h-10 w-32 bg-gray-200 rounded animate-pulse" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-24 bg-gray-200 rounded-xl animate-pulse" />
        ))}
      </div>

      <div className="space-y-3">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="h-32 bg-gray-200 rounded-xl animate-pulse" />
        ))}
      </div>
    </div>
  );
}
