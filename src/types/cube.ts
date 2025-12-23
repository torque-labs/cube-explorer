// CUBE field types
export type FieldType = 'string' | 'number' | 'time' | 'boolean';
export type FieldKind = 'dimension' | 'measure';

export interface CubeField {
  name: string;
  title: string;
  type: FieldType;
  kind: FieldKind;
  cubeName: string;
  fullName: string; // "cube.field"
  isTimeDimension?: boolean;
  description?: string;
}

export interface CubeMetadata {
  name: string;
  title: string;
  description?: string;
  dimensions: CubeField[];
  measures: CubeField[];
}

// CUBE query types
export type CubeOperator =
  | 'equals'
  | 'notEquals'
  | 'contains'
  | 'notContains'
  | 'gt'
  | 'gte'
  | 'lt'
  | 'lte'
  | 'set'
  | 'notSet'
  | 'inDateRange'
  | 'notInDateRange'
  | 'beforeDate'
  | 'afterDate';

export interface CubeFilter {
  member: string;
  operator: CubeOperator;
  values: string[];
}

export interface CubeTimeDimension {
  dimension: string;
  dateRange: string | [string, string];
  granularity?: 'hour' | 'day' | 'week' | 'month' | 'quarter' | 'year';
}

export interface CubeQuery {
  measures: string[];
  dimensions?: string[];
  filters?: CubeFilter[];
  timeDimensions?: CubeTimeDimension[];
  order?: Record<string, 'asc' | 'desc'>;
  limit?: number;
}

export interface CubeResponse<T = Record<string, unknown>> {
  data: T[];
  annotation?: {
    measures: Record<string, { title: string; type: string }>;
    dimensions: Record<string, { title: string; type: string }>;
  };
}

// Map CUBE type strings to our FieldType
export function mapCubeType(cubeType: string): FieldType {
  switch (cubeType) {
    case 'time':
      return 'time';
    case 'number':
      return 'number';
    case 'boolean':
      return 'boolean';
    default:
      return 'string';
  }
}
