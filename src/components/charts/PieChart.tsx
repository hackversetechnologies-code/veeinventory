import {
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from 'recharts';
import { cn } from '@/lib/utils';

interface PieChartProps {
  data: { name: string; value: number; color?: string }[];
  title: string;
  subtitle?: string;
  colors?: string[];
  showLegend?: boolean;
  innerRadius?: number;
  className?: string;
}

const DEFAULT_COLORS = ['#4F46E5', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'];

export function PieChart({
  data,
  title,
  subtitle,
  colors = DEFAULT_COLORS,
  showLegend = true,
  innerRadius = 0,
  className,
}: PieChartProps) {
  const CustomTooltip = ({ active, payload }: {
    active?: boolean;
    payload?: Array<{ name: string; value: number; payload: { color?: string } }>;
  }) => {
    if (active && payload && payload.length) {
      const item = payload[0];
      const total = data.reduce((sum, d) => sum + d.value, 0);
      const percentage = ((item.value / total) * 100).toFixed(1);
      return (
        <div className="bg-gray-900 text-white px-3 py-2 rounded-lg text-sm">
          <p className="font-medium">{item.name}</p>
          <p className="text-gray-300">
            {item.value.toLocaleString()} ({percentage}%)
          </p>
        </div>
      );
    }
    return null;
  };

  const dataWithColors = data.map((item, index) => ({
    ...item,
    color: item.color || colors[index % colors.length],
  }));

  return (
    <div className={cn('bg-white rounded-2xl p-5 border border-gray-100', className)}>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-base font-semibold text-gray-900">{title}</h3>
          {subtitle && <p className="text-sm text-gray-500 mt-0.5">{subtitle}</p>}
        </div>
      </div>

      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <RechartsPieChart>
            <Pie
              data={dataWithColors}
              cx="50%"
              cy="50%"
              innerRadius={innerRadius}
              outerRadius={80}
              paddingAngle={2}
              dataKey="value"
              stroke="none"
            >
              {dataWithColors.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
            {showLegend && (
              <Legend
                verticalAlign="bottom"
                height={36}
                iconType="circle"
                iconSize={8}
                formatter={(value) => <span className="text-sm text-gray-600">{value}</span>}
              />
            )}
          </RechartsPieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
