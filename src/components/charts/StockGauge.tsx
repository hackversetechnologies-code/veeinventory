import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { cn } from '@/lib/utils';

interface StockGaugeProps {
  value: number;
  max: number;
  label: string;
  sublabel?: string;
  trend?: 'up' | 'down' | 'neutral';
  trendValue?: string;
  color?: string;
  className?: string;
}

export function StockGauge({
  value,
  max,
  label,
  sublabel,
  trend,
  trendValue,
  color = '#4F46E5',
  className,
}: StockGaugeProps) {
  const percentage = Math.min((value / max) * 100, 100);
  const remaining = 100 - percentage;

  const data = [
    { name: 'filled', value: percentage },
    { name: 'empty', value: remaining },
  ];

  const getTrendColor = () => {
    if (trend === 'up') return 'text-green-600';
    if (trend === 'down') return 'text-red-600';
    return 'text-gray-500';
  };

  const getTrendIcon = () => {
    if (trend === 'up') return '↑';
    if (trend === 'down') return '↓';
    return '→';
  };

  return (
    <div className={cn('bg-white rounded-2xl p-5 border border-gray-100', className)}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{label}</p>
          {sublabel && <p className="text-xs text-gray-400 mt-0.5">{sublabel}</p>}
        </div>
      </div>

      <div className="flex items-center gap-4 mt-4">
        <div className="flex-1">
          <p className="text-2xl font-bold text-gray-900">
            {value.toLocaleString()}
          </p>
          {trend && trendValue && (
            <p className={cn('text-xs font-medium mt-1 flex items-center gap-1', getTrendColor())}>
              <span>{getTrendIcon()}</span>
              <span>{trendValue}</span>
            </p>
          )}
        </div>

        <div className="w-20 h-12">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="100%"
                startAngle={180}
                endAngle={0}
                innerRadius={25}
                outerRadius={35}
                paddingAngle={0}
                dataKey="value"
                stroke="none"
              >
                <Cell fill={color} />
                <Cell fill="#E5E7EB" />
              </Pie>
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
