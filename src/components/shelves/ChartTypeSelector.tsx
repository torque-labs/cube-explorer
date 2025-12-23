import { BarChart3, LineChart, ScatterChart, PieChart, AreaChart, Sparkles } from 'lucide-react';
import type { ChartType } from '../../types';
import { useVisualization } from '../../context';
import { cn } from '../../lib/cn';

const CHART_OPTIONS: { type: ChartType; label: string; Icon: typeof BarChart3 }[] = [
  { type: 'bar', label: 'Bar', Icon: BarChart3 },
  { type: 'line', label: 'Line', Icon: LineChart },
  { type: 'area', label: 'Area', Icon: AreaChart },
  { type: 'scatter', label: 'Scatter', Icon: ScatterChart },
  { type: 'pie', label: 'Pie', Icon: PieChart },
];

export function ChartTypeSelector() {
  const { spec, setChartType } = useVisualization();

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold text-zinc-300">Chart Type</span>
        {spec.chartTypeMode === 'auto' && (
          <span className="flex items-center gap-1.5 rounded-full bg-blue-500/10 px-2 py-0.5 text-xs font-medium text-blue-400">
            <Sparkles className="h-3 w-3" />
            Auto
          </span>
        )}
      </div>
      <div className="grid grid-cols-5 gap-1.5">
        {CHART_OPTIONS.map(({ type, label, Icon }) => (
          <button
            key={type}
            onClick={() => setChartType(type, 'manual')}
            className={cn(
              'flex flex-col items-center gap-1.5 rounded-lg p-2.5 text-xs font-medium',
              'transition-all',
              spec.chartType === type
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20'
                : 'text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200'
            )}
            title={label}
          >
            <Icon className="h-5 w-5" />
            <span>{label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
