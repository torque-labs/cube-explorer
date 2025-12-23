import { ChartCanvas } from './ChartCanvas';
import { DataPreview } from './DataPreview';
import { QueryPreview } from './QueryPreview';

export function ChartPanel() {
  return (
    <div className="flex h-full flex-col">
      {/* Chart area */}
      <div className="flex-1 p-4">
        <ChartCanvas />
      </div>

      {/* Collapsible panels */}
      <DataPreview />
      <QueryPreview />
    </div>
  );
}
