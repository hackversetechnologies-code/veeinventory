import { useNavigate } from 'react-router-dom';
import {
  Package,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  ShoppingCart,
  ArrowRight,
  Clock,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useDashboard } from '@/hooks/useDashboard';
import { useAuth } from '@/contexts/AuthContext';
import { StockGauge } from '@/components/charts/StockGauge';
import { BarChart } from '@/components/charts/BarChart';
import { LineChart } from '@/components/charts/LineChart';
import { formatCurrency, formatDate } from '@/utils/format';
import type { Alert, StockMovement } from '@/types';

export function Dashboard() {
  const navigate = useNavigate();
  const { business } = useAuth();
  const { stats, isLoading } = useDashboard();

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

  const getMovementIcon = (type: string) => {
    switch (type) {
      case 'in':
        return <TrendingUp className="w-4 h-4 text-green-600" />;
      case 'out':
        return <TrendingDown className="w-4 h-4 text-red-600" />;
      default:
        return <Package className="w-4 h-4 text-gray-600" />;
    }
  };

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  const stockTrendData = stats?.stockTrend.map(t => ({
    name: t.date.slice(5),
    value: t.in,
    value2: t.out,
  })) || [];

  const categoryData = stats?.stockByCategory.map(c => ({
    name: c.name,
    value: c.value,
    label: c.name,
  })) || [];

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Welcome back, {business?.name}
          </h1>
          <p className="text-gray-500 mt-1">
            Here's what's happening with your inventory today
          </p>
        </div>
        <Button
          onClick={() => navigate('/products/new')}
          className="bg-[#4F46E5] hover:bg-[#4338CA] text-white"
        >
          <Package className="w-4 h-4 mr-2" />
          Add Product
        </Button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StockGauge
          label="Total Products"
          sublabel="Active inventory items"
          value={stats?.totalProducts || 0}
          max={Math.max((stats?.totalProducts || 0) * 1.2, 100)}
          color="#4F46E5"
          trend="up"
          trendValue="All systems operational"
        />
        <StockGauge
          label="Stock Value"
          sublabel="Total inventory value"
          value={stats?.totalStockValue || 0}
          max={Math.max((stats?.totalStockValue || 0) * 1.5, 10000)}
          color="#10B981"
          trend="up"
          trendValue={formatCurrency(stats?.totalStockValue || 0)}
        />
        <StockGauge
          label="Low Stock Items"
          sublabel="Below reorder point"
          value={stats?.lowStockCount || 0}
          max={Math.max((stats?.lowStockCount || 0) * 2, 20)}
          color="#F59E0B"
          trend={stats?.lowStockCount && stats.lowStockCount > 0 ? 'down' : 'up'}
          trendValue={stats?.lowStockCount ? `${stats.lowStockCount} need attention` : 'All good'}
        />
        <StockGauge
          label="Critical Stock"
          sublabel="Out of stock items"
          value={stats?.criticalStockCount || 0}
          max={Math.max((stats?.criticalStockCount || 0) * 2, 10)}
          color="#EF4444"
          trend={stats?.criticalStockCount && stats.criticalStockCount > 0 ? 'down' : 'up'}
          trendValue={stats?.criticalStockCount ? 'Immediate action needed' : 'No issues'}
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <BarChart
          title="Stock Value by Category"
          subtitle="Distribution across categories"
          data={categoryData}
          color="#E5E7EB"
          highlightColor="#4F46E5"
          yAxisFormatter={(v) => formatCurrency(v)}
        />
        <LineChart
          title="Stock Movement Trend"
          subtitle="Inflow vs Outflow (last 30 days)"
          data={stockTrendData}
          showSecondLine
          color="#4F46E5"
          color2="#10B981"
        />
      </div>

      {/* Alerts & Activity Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Alerts */}
        <Card className="border-gray-100">
          <CardHeader className="flex flex-row items-center justify-between pb-4">
            <div>
              <CardTitle className="text-base font-semibold">Recent Alerts</CardTitle>
              <p className="text-sm text-gray-500">Items requiring attention</p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate('/alerts')}
              className="text-[#4F46E5] hover:text-[#4338CA]"
            >
              View All
              <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </CardHeader>
          <CardContent className="pt-0">
            {stats?.recentAlerts && stats.recentAlerts.length > 0 ? (
              <div className="space-y-3">
                {stats.recentAlerts.slice(0, 5).map((alert: Alert) => (
                  <div
                    key={alert.id}
                    className="flex items-start gap-3 p-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors cursor-pointer"
                    onClick={() => navigate('/alerts')}
                  >
                    <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0">
                      <AlertTriangle className="w-4 h-4 text-red-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {alert.title}
                      </p>
                      <p className="text-xs text-gray-500 mt-0.5 line-clamp-1">
                        {alert.message}
                      </p>
                      <div className="flex items-center gap-2 mt-2">
                        <Badge
                          variant="outline"
                          className={`text-xs ${getSeverityColor(alert.severity)}`}
                        >
                          {alert.severity}
                        </Badge>
                        <span className="text-xs text-gray-400">
                          {formatDate(alert.created_at)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Package className="w-6 h-6 text-green-600" />
                </div>
                <p className="text-sm text-gray-600">No alerts at the moment</p>
                <p className="text-xs text-gray-400 mt-1">Your inventory is healthy</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card className="border-gray-100">
          <CardHeader className="flex flex-row items-center justify-between pb-4">
            <div>
              <CardTitle className="text-base font-semibold">Recent Activity</CardTitle>
              <p className="text-sm text-gray-500">Latest stock movements</p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate('/products')}
              className="text-[#4F46E5] hover:text-[#4338CA]"
            >
              View All
              <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </CardHeader>
          <CardContent className="pt-0">
            {stats?.recentMovements && stats.recentMovements.length > 0 ? (
              <div className="space-y-3">
                {stats.recentMovements.slice(0, 5).map((movement: StockMovement) => (
                  <div
                    key={movement.id}
                    className="flex items-center gap-3 p-3 rounded-lg bg-gray-50"
                  >
                    <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center flex-shrink-0">
                      {getMovementIcon(movement.movement_type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900">
                        {movement.product?.name || 'Unknown Product'}
                      </p>
                      <p className="text-xs text-gray-500 mt-0.5">
                        {movement.movement_type === 'in' ? 'Stock In' : 'Stock Out'}:{' '}
                        {Math.abs(movement.quantity)} units
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-gray-900">
                        {movement.new_stock}
                      </p>
                      <p className="text-xs text-gray-400">current</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Clock className="w-6 h-6 text-gray-400" />
                </div>
                <p className="text-sm text-gray-600">No recent activity</p>
                <p className="text-xs text-gray-400 mt-1">Stock movements will appear here</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card
          className="border-gray-100 cursor-pointer hover:shadow-md transition-shadow"
          onClick={() => navigate('/products')}
        >
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-10 h-10 rounded-lg bg-[#EEF2FF] flex items-center justify-center">
              <Package className="w-5 h-5 text-[#4F46E5]" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-900">Manage Products</p>
              <p className="text-xs text-gray-500">View and edit inventory</p>
            </div>
          </CardContent>
        </Card>

        <Card
          className="border-gray-100 cursor-pointer hover:shadow-md transition-shadow"
          onClick={() => navigate('/alerts')}
        >
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-10 h-10 rounded-lg bg-red-50 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 text-red-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-900">View Alerts</p>
              <p className="text-xs text-gray-500">
                {stats?.lowStockCount || 0} items need attention
              </p>
            </div>
          </CardContent>
        </Card>

        <Card
          className="border-gray-100 cursor-pointer hover:shadow-md transition-shadow"
          onClick={() => navigate('/analytics')}
        >
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-10 h-10 rounded-lg bg-green-50 flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-900">Analytics</p>
              <p className="text-xs text-gray-500">View detailed reports</p>
            </div>
          </CardContent>
        </Card>

        <Card
          className="border-gray-100 cursor-pointer hover:shadow-md transition-shadow"
          onClick={() => navigate('/suppliers')}
        >
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-10 h-10 rounded-lg bg-amber-50 flex items-center justify-center">
              <ShoppingCart className="w-5 h-5 text-amber-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-900">Suppliers</p>
              <p className="text-xs text-gray-500">Manage suppliers</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-4 w-96 mt-2" />
        </div>
        <Skeleton className="h-10 w-32" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <Skeleton key={i} className="h-32 rounded-2xl" />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Skeleton className="h-80 rounded-2xl" />
        <Skeleton className="h-80 rounded-2xl" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Skeleton className="h-96 rounded-2xl" />
        <Skeleton className="h-96 rounded-2xl" />
      </div>
    </div>
  );
}
