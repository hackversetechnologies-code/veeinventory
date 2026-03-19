import {
  BarChart as RechartsBarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';

interface BarChartProps {
  data: { name: string; value: number; label?: string }[];
  title: string;
  subtitle?: string;
  color?: string;
  highlightColor?: string;
  highlightIndex?: number;
  showTooltip?: boolean;
  className?: string;
  yAxisFormatter?: (value: number) => string;
  xAxisFormatter?: (value: string) => string;
}

export function BarChart({
  data,
  title,
  subtitle,
  color = '#E5E7EB',
  highlightColor = '#4F46E5',
  highlightIndex,
  showTooltip = true,
  className,
  yAxisFormatter = (v) => v.toLocaleString(),
}: BarChartProps) {
  const CustomTooltip = ({ active, payload, label }: {
    active?: boolean;
    payload?: Array<{ value: number }>;
    label?: string;
  }) => {
    if (active && payload && payload.length) {
      const item = data.find(d => d.name === label);
      return (
        <div className="bg-gray-900 text-white px-3 py-2 rounded-lg text-sm">
          <p className="font-medium">{item?.label || label}</p>
          <p className="text-gray-300">{yAxisFormatter(payload[0].value)}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className={`bg-white rounded-2xl p-5 border border-gray-100 ${className || ''}`}>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-base font-semibold text-gray-900">{title}</h3>
          {subtitle && <p className="text-sm text-gray-500 mt-0.5">{subtitle}</p>}
        </div>
      </div>

      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <RechartsBarChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
            <XAxis
              dataKey="name"
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#9CA3AF', fontSize: 12 }}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#9CA3AF', fontSize: 12 }}
              tickFormatter={yAxisFormatter}
            />
            {showTooltip && <Tooltip content={<CustomTooltip />} cursor={{ fill: '#F3F4F6' }} />}
            <Bar dataKey="value" radius={[4, 4, 0, 0]} maxBarSize={40}>
              {data.map((_entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={highlightIndex === index ? highlightColor : color}
                />
              ))}
            </Bar>
          </RechartsBarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
