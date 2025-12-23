import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import type { ChartData, VisualizationSpec } from '../../../types';

interface PieChartViewProps {
  data: ChartData;
  spec: VisualizationSpec;
}

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#ec4899', '#84cc16'];

export function PieChartView({ data, spec }: PieChartViewProps) {
  const labelKey = spec.encodings.x?.field.fullName || spec.encodings.color?.field.fullName;
  const valueKey = spec.encodings.y?.field.fullName;

  if (!valueKey) {
    return <div className="flex h-full items-center justify-center text-zinc-500">Add a measure to Y axis</div>;
  }

  // Transform data for pie chart
  const pieData = data.rows.map((row, index) => ({
    name: labelKey ? String(row[labelKey]) : `Item ${index + 1}`,
    value: Number(row[valueKey]) || 0,
  }));

  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie
          data={pieData}
          cx="50%"
          cy="50%"
          labelLine={false}
          outerRadius={120}
          innerRadius={60}
          fill="#8884d8"
          dataKey="value"
          label={({ name, percent }) => `${name} (${((percent ?? 0) * 100).toFixed(0)}%)`}
        >
          {pieData.map((_, index) => (
            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip
          contentStyle={{
            backgroundColor: '#18181b',
            border: '1px solid #27272a',
            borderRadius: '8px',
            color: '#fafafa',
          }}
        />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  );
}
