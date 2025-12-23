import { useMemo } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import type { ChartData, VisualizationSpec } from '../../../types';

interface LineChartViewProps {
  data: ChartData;
  spec: VisualizationSpec;
}

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#ec4899', '#84cc16', '#f97316', '#6366f1'];

export function LineChartView({ data, spec }: LineChartViewProps) {
  const xKey = spec.encodings.x?.field.fullName;
  const yKey = spec.encodings.y?.field.fullName;
  const colorKey = spec.encodings.color?.field.fullName;

  // Transform data for multiple lines when color encoding is present
  const { chartData, colorCategories } = useMemo(() => {
    if (!colorKey || !xKey || !yKey) {
      return { chartData: data.rows, colorCategories: [] };
    }

    // Group data by x value, then pivot color values into separate keys
    const grouped = new Map<string, Record<string, unknown>>();
    const categories = new Set<string>();

    for (const row of data.rows) {
      const xVal = String(row[xKey] ?? '');
      const colorVal = String(row[colorKey] ?? 'unknown');
      const yVal = row[yKey];

      categories.add(colorVal);

      if (!grouped.has(xVal)) {
        grouped.set(xVal, { [xKey]: xVal });
      }
      const entry = grouped.get(xVal)!;
      entry[colorVal] = yVal;
    }

    return {
      chartData: Array.from(grouped.values()),
      colorCategories: Array.from(categories),
    };
  }, [data.rows, xKey, yKey, colorKey]);

  if (!yKey) {
    return <div className="flex h-full items-center justify-center text-zinc-500">Add a measure to Y axis</div>;
  }

  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
        <XAxis
          dataKey={xKey}
          tick={{ fill: '#a1a1aa', fontSize: 12 }}
          tickLine={{ stroke: '#52525b' }}
          axisLine={{ stroke: '#52525b' }}
          angle={-45}
          textAnchor="end"
          height={80}
          tickFormatter={(value) => {
            if (typeof value === 'string' && value.includes('T')) {
              return new Date(value).toLocaleDateString();
            }
            const str = String(value);
            return str.length > 12 ? str.slice(0, 12) + '...' : str;
          }}
        />
        <YAxis
          tick={{ fill: '#a1a1aa', fontSize: 12 }}
          tickLine={{ stroke: '#52525b' }}
          axisLine={{ stroke: '#52525b' }}
          tickFormatter={(value) => {
            if (typeof value === 'number') {
              return value >= 1000 ? `${(value / 1000).toFixed(1)}k` : value.toString();
            }
            return value;
          }}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: '#18181b',
            border: '1px solid #27272a',
            borderRadius: '8px',
            color: '#fafafa',
          }}
        />
        {colorCategories.length > 0 ? (
          <>
            <Legend
              wrapperStyle={{ color: '#a1a1aa', fontSize: 12 }}
              formatter={(value) => {
                const str = String(value);
                return str.length > 20 ? str.slice(0, 20) + '...' : str;
              }}
            />
            {colorCategories.map((category, index) => (
              <Line
                key={category}
                type="monotone"
                dataKey={category}
                stroke={COLORS[index % COLORS.length]}
                strokeWidth={2}
                dot={{ fill: COLORS[index % COLORS.length], strokeWidth: 0, r: 3 }}
                activeDot={{ r: 5 }}
              />
            ))}
          </>
        ) : (
          <Line
            type="monotone"
            dataKey={yKey}
            stroke="#3b82f6"
            strokeWidth={2}
            dot={{ fill: '#3b82f6', strokeWidth: 0, r: 4 }}
            activeDot={{ r: 6, fill: '#60a5fa' }}
          />
        )}
      </LineChart>
    </ResponsiveContainer>
  );
}
