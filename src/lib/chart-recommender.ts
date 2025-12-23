import type { VisualizationSpec, ChartType } from '../types';

export function recommendChartType(spec: VisualizationSpec): ChartType {
  const x = spec.encodings.x?.field;
  const y = spec.encodings.y?.field;

  // No encodings - default to bar
  if (!x && !y) {
    return 'bar';
  }

  // Time dimension on X + measure on Y → Line Chart
  if (x?.isTimeDimension && y?.kind === 'measure') {
    return 'line';
  }

  // Two measures → Scatter Plot
  if (x?.kind === 'measure' && y?.kind === 'measure') {
    return 'scatter';
  }

  // Dimension on X + measure on Y → Bar Chart
  if (x?.kind === 'dimension' && y?.kind === 'measure') {
    return 'bar';
  }

  // Only a measure (no dimensions) → Pie Chart
  if (y?.kind === 'measure' && !x) {
    return 'pie';
  }

  // Time on X with area encoding preference
  if (x?.isTimeDimension) {
    return 'area';
  }

  // Default to bar
  return 'bar';
}

export function getChartTypeDescription(type: ChartType): string {
  switch (type) {
    case 'bar':
      return 'Compare values across categories';
    case 'line':
      return 'Show trends over time';
    case 'scatter':
      return 'Show relationships between two measures';
    case 'pie':
      return 'Show parts of a whole';
    case 'area':
      return 'Show cumulative trends over time';
    default:
      return '';
  }
}
