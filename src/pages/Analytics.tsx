import { useState } from 'react';
import {
  BarChart3,
  TrendingUp,
  Package,
  DollarSign,
  Calendar,
  Download,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useDashboard } from '@/hooks/useDashboard';
import { useProducts } from '@/hooks/useProducts';
import { BarChart } from '@/components/charts/BarChart';
import { LineChart } from '@/components/charts/LineChart';
import { PieChart } from '@/components/charts/PieChart';
import { formatCurrency, formatNumber } from '@/utils/format';

export function Analytics() {
  const { stats } = useDashboard();
  const { products } = useProducts();
  const [dateRange, setDateRange] = useState('30');

  const stockByCategory = stats?.stockByCategory.map((c) => ({
    name: c.name,
    value: c.count,
    color: '#' + Math.floor(Math.random() * 16777215).toString(16),
  })) || [];

  const stockValueByCategory = stats?.stockByCategory.map((c) => ({
    name: c.name,
    value: c.value,
  })) || [];

  const topProducts = [...products]
    .sort((a, b) => b.current_stock * b.unit_cost - a.current_stock * a.unit_cost)
    .slice(0, 10)
    .map((p) => ({
      name: p.name.slice(0, 15) + (p.name.length > 15 ? '...' : ''),
      value: p.current_stock * p.unit_cost,
      label: p.name,
    }));

  const lowStockProducts = products
    .filter((p) => p.current_stock <= p.reorder_point)
    .sort((a, b) => a.current_stock - b.current_stock)
    .slice(0, 10);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>
          <p className="text-gray-500 mt-1">
            Insights and reports on your inventory performance
          </p>
        </div>
        <div className="flex gap-3">
          <Select value={dateRange} onValueChange={setDateRange}>
            <SelectTrigger className="w-[140px]">
              <Calendar className="w-4 h-4 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7">Last 7 days</SelectItem>
              <SelectItem value="30">Last 30 days</SelectItem>
              <SelectItem value="90">Last 90 days</SelectItem>
              <SelectItem value="365">Last year</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline">
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-gray-100">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Total Stock Value</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">
                  {formatCurrency(stats?.totalStockValue || 0)}
                </p>
              </div>
              <div className="w-10 h-10 rounded-lg bg-[#EEF2FF] flex items-center justify-center">
                <DollarSign className="w-5 h-5 text-[#4F46E5]" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-gray-100">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Total Products</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">
                  {formatNumber(stats?.totalProducts || 0)}
                </p>
              </div>
              <div className="w-10 h-10 rounded-lg bg-green-50 flex items-center justify-center">
                <Package className="w-5 h-5 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-gray-100">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Avg. Product Value</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">
                  {formatCurrency(
                    stats?.totalProducts
                      ? (stats.totalStockValue || 0) / stats.totalProducts
                      : 0
                  )}
                </p>
              </div>
              <div className="w-10 h-10 rounded-lg bg-amber-50 flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-amber-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-gray-100">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Stock Turnover</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">4.2x</p>
              </div>
              <div className="w-10 h-10 rounded-lg bg-purple-50 flex items-center justify-center">
                <BarChart3 className="w-5 h-5 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <LineChart
          title="Stock Movement Trend"
          subtitle="Daily stock inflow and outflow"
          data={
            stats?.stockTrend.map((t) => ({
              name: t.date.slice(5),
              value: t.in,
              value2: t.out,
            })) || []
          }
          showSecondLine
          color="#4F46E5"
          color2="#10B981"
        />

        <BarChart
          title="Stock Value by Category"
          subtitle="Distribution of inventory value"
          data={stockValueByCategory}
          color="#E5E7EB"
          highlightColor="#4F46E5"
          yAxisFormatter={(v) => formatCurrency(v)}
        />
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <PieChart
          title="Products by Category"
          subtitle="Count distribution"
          data={stockByCategory}
          innerRadius={40}
        />

        <div className="lg:col-span-2">
          <BarChart
            title="Top 10 Products by Value"
            subtitle="Highest value inventory items"
            data={topProducts}
            color="#4F46E5"
            yAxisFormatter={(v) => formatCurrency(v)}
          />
        </div>
      </div>

      {/* Low Stock Table */}
      <Card className="border-gray-100">
        <CardHeader>
          <CardTitle className="text-lg">Low Stock Products</CardTitle>
        </CardHeader>
        <CardContent>
          {lowStockProducts.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-500">No low stock products</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-100">
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">
                      Product
                    </th>
                    <th className="text-right py-3 px-4 text-sm font-medium text-gray-500">
                      Current Stock
                    </th>
                    <th className="text-right py-3 px-4 text-sm font-medium text-gray-500">
                      Reorder Point
                    </th>
                    <th className="text-right py-3 px-4 text-sm font-medium text-gray-500">
                      Unit Cost
                    </th>
                    <th className="text-right py-3 px-4 text-sm font-medium text-gray-500">
                      Value at Risk
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {lowStockProducts.map((product) => (
                    <tr key={product.id} className="border-b border-gray-50 hover:bg-gray-50">
                      <td className="py-3 px-4">
                        <div>
                          <p className="font-medium text-gray-900">{product.name}</p>
                          <p className="text-sm text-gray-500">{product.sku}</p>
                        </div>
                      </td>
                      <td className="text-right py-3 px-4">
                        <span
                          className={
                            product.current_stock === 0
                              ? 'text-red-600 font-medium'
                              : 'text-amber-600 font-medium'
                          }
                        >
                          {formatNumber(product.current_stock)}
                        </span>
                      </td>
                      <td className="text-right py-3 px-4 text-gray-600">
                        {formatNumber(product.reorder_point)}
                      </td>
                      <td className="text-right py-3 px-4 text-gray-600">
                        {formatCurrency(product.unit_cost)}
                      </td>
                      <td className="text-right py-3 px-4 text-gray-900">
                        {formatCurrency(product.current_stock * product.unit_cost)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
