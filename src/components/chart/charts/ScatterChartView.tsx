import { useMemo } from 'react';
import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ZAxis,
  Legend,
} from 'recharts';
import type { ChartData, VisualizationSpec } from '../../../types';

interface ScatterChartViewProps {
  data: ChartData;
  spec: VisualizationSpec;
}

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#ec4899', '#84cc16', '#f97316', '#6366f1'];

export function ScatterChartView({ data, spec }: ScatterChartViewProps) {
  const xKey = spec.encodings.x?.field.fullName;
  const yKey = spec.encodings.y?.field.fullName;
  const sizeKey = spec.encodings.size?.field.fullName;
  const colorKey = spec.encodings.color?.field.fullName;

  // Group data by color dimension for multiple scatter series
  const { dataByCategory, colorCategories } = useMemo(() => {
    if (!colorKey) {
      return { dataByCategory: { all: data.rows }, colorCategories: [] };
    }

    const groups: Record<string, Record<string, unknown>[]> = {};
    const categories = new Set<string>();

    for (const row of data.rows) {
      const colorVal = String(row[colorKey] ?? 'unknown');
      categories.add(colorVal);

      if (!groups[colorVal]) {
        groups[colorVal] = [];
      }
      groups[colorVal].push(row);
    }

    return {
      dataByCategory: groups,
      colorCategories: Array.from(categories),
    };
  }, [data.rows, colorKey]);

  if (!xKey || !yKey) {
    return (
      <div className="flex h-full items-center justify-center text-zinc-500">
        Add measures to both X and Y axes
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height="100%">
      <ScatterChart margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
        <XAxis
          type="number"
          dataKey={xKey}
          name={spec.encodings.x?.field.title}
          tick={{ fill: '#a1a1aa', fontSize: 12 }}
          tickLine={{ stroke: '#52525b' }}
          axisLine={{ stroke: '#52525b' }}
        />
        <YAxis
          type="number"
          dataKey={yKey}
          name={spec.encodings.y?.field.title}
          tick={{ fill: '#a1a1aa', fontSize: 12 }}
          tickLine={{ stroke: '#52525b' }}
          axisLine={{ stroke: '#52525b' }}
        />
        {sizeKey && <ZAxis type="number" dataKey={sizeKey} range={[50, 400]} />}
        <Tooltip
          cursor={{ strokeDasharray: '3 3' }}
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
              <Scatter
                key={category}
                name={category}
                data={dataByCategory[category]}
                fill={COLORS[index % COLORS.length]}
              />
            ))}
          </>
        ) : (
          <Scatter name="Data" data={data.rows} fill="#3b82f6" />
        )}
      </ScatterChart>
    </ResponsiveContainer>
  );
}
