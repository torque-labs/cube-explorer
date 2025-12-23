import { useVisualization } from '../../context';
import { BarChartView, LineChartView, ScatterChartView, PieChartView, AreaChartView } from './charts';
import { Loader2, BarChart3 } from 'lucide-react';

export function ChartCanvas() {
  const { spec, data, isLoading, error } = useVisualization();

  // Loading state
  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-2 text-red-400">
        <span className="text-lg font-medium">Error loading data</span>
        <span className="text-sm text-zinc-500">{error}</span>
      </div>
    );
  }

  // No data state
  if (!data || data.rows.length === 0) {
    const hasMeasure = spec.encodings.y?.field.kind === 'measure' || spec.encodings.x?.field.kind === 'measure';

    return (
      <div className="flex h-full flex-col items-center justify-center gap-4 text-zinc-500">
        <BarChart3 className="h-16 w-16 text-zinc-700" />
        <div className="text-center">
          <p className="text-lg font-medium text-zinc-400">
            {hasMeasure ? 'No data returned' : 'Drag fields to build your visualization'}
          </p>
          <p className="mt-1 text-sm">
            {hasMeasure
              ? 'Try adjusting your filters or check the program ID'
              : 'Drop a measure on Y axis and a dimension on X axis to start'}
          </p>
        </div>
      </div>
    );
  }

  // Render the appropriate chart
  switch (spec.chartType) {
    case 'bar':
      return <BarChartView data={data} spec={spec} />;
    case 'line':
      return <LineChartView data={data} spec={spec} />;
    case 'scatter':
      return <ScatterChartView data={data} spec={spec} />;
    case 'pie':
      return <PieChartView data={data} spec={spec} />;
    case 'area':
      return <AreaChartView data={data} spec={spec} />;
    default:
      return <BarChartView data={data} spec={spec} />;
  }
}
