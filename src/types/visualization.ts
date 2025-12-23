import type { CubeField, CubeFilter } from './cube';

export type EncodingChannel = 'x' | 'y' | 'color' | 'size' | 'row' | 'column';

export type ChartType = 'bar' | 'line' | 'scatter' | 'pie' | 'area';

export type AggregationType = 'sum' | 'avg' | 'count' | 'min' | 'max' | 'countDistinct';

export interface FieldEncoding {
  field: CubeField;
  aggregation?: AggregationType;
  sortOrder?: 'asc' | 'desc';
}

export interface TimeDimensionConfig {
  field: CubeField;
  granularity: 'hour' | 'day' | 'week' | 'month' | 'quarter' | 'year';
  dateRange: string | [string, string];
}

export interface VisualizationSpec {
  encodings: Record<EncodingChannel, FieldEncoding | null>;
  chartType: ChartType;
  chartTypeMode: 'auto' | 'manual';
  filters: CubeFilter[];
  timeDimension: TimeDimensionConfig | null;
  limit: number;
}

export interface ChartData {
  rows: Record<string, unknown>[];
  columns: { key: string; label: string; type: string }[];
}

export const ENCODING_CHANNELS: EncodingChannel[] = ['x', 'y', 'color', 'size', 'row', 'column'];

export const CHART_TYPES: { type: ChartType; label: string; icon: string }[] = [
  { type: 'bar', label: 'Bar', icon: 'BarChart3' },
  { type: 'line', label: 'Line', icon: 'LineChart' },
  { type: 'scatter', label: 'Scatter', icon: 'ScatterChart' },
  { type: 'pie', label: 'Pie', icon: 'PieChart' },
  { type: 'area', label: 'Area', icon: 'AreaChart' },
];

export function createEmptySpec(): VisualizationSpec {
  return {
    encodings: {
      x: null,
      y: null,
      color: null,
      size: null,
      row: null,
      column: null,
    },
    chartType: 'bar',
    chartTypeMode: 'auto',
    filters: [],
    timeDimension: null,
    limit: 1000,
  };
}
