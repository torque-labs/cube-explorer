import type { VisualizationSpec, CubeQuery, EncodingChannel, CubeMetadata } from '../types';

export function buildCubeQuery(
  spec: VisualizationSpec,
  programId?: string,
  cubes?: CubeMetadata[]
): CubeQuery | null {
  const measures: string[] = [];
  const dimensions: string[] = [];
  let cubeName: string | null = null;
  let hasTimeDimension = false;
  let timeDimensionField: string | null = null;

  // Collect fields from encodings
  // Process in specific order: x, y first, then grouping channels
  const channelOrder: EncodingChannel[] = ['x', 'y', 'color', 'size', 'row', 'column'];

  for (const channel of channelOrder) {
    const encoding = spec.encodings[channel];
    if (!encoding) continue;

    const field = encoding.field;

    // Track cube name for consistency
    if (!cubeName) {
      cubeName = field.cubeName;
    }

    if (field.kind === 'measure') {
      if (!measures.includes(field.fullName)) {
        measures.push(field.fullName);
      }
    } else if (field.kind === 'dimension') {
      // Check if this is a time dimension on X axis
      if (channel === 'x' && field.isTimeDimension) {
        hasTimeDimension = true;
        timeDimensionField = field.fullName;
      } else {
        if (!dimensions.includes(field.fullName)) {
          dimensions.push(field.fullName);
        }
      }
    }
  }

  // Must have both X and Y encodings to query
  // This prevents broken API requests when only one axis is filled
  if (!spec.encodings.x || !spec.encodings.y) {
    return null;
  }

  // Must have at least one measure to query
  if (measures.length === 0) {
    return null;
  }

  const query: CubeQuery = {
    measures,
    dimensions: dimensions.length > 0 ? dimensions : undefined,
    limit: spec.limit,
  };

  // Add program_id filter if provided AND the cube has a program_id dimension
  if (programId && cubeName && cubes) {
    const cube = cubes.find(c => c.name === cubeName);
    const hasProgramId = cube?.dimensions.some(d => d.name === 'program_id');

    if (hasProgramId) {
      query.filters = [
        {
          member: `${cubeName}.program_id`,
          operator: 'equals',
          values: [programId],
        },
        ...spec.filters,
      ];
    } else if (spec.filters.length > 0) {
      query.filters = spec.filters;
    }
  } else if (spec.filters.length > 0) {
    query.filters = spec.filters;
  }

  // Add time dimension if we have a time field on X axis
  if (hasTimeDimension && timeDimensionField) {
    query.timeDimensions = [
      {
        dimension: timeDimensionField,
        dateRange: 'last 14 days',
        granularity: 'day',
      },
    ];
  }
  // Or use explicit time dimension config
  else if (spec.timeDimension) {
    query.timeDimensions = [
      {
        dimension: spec.timeDimension.field.fullName,
        dateRange: spec.timeDimension.dateRange,
        granularity: spec.timeDimension.granularity,
      },
    ];
  }

  // Add ordering
  if (spec.encodings.x?.field && !spec.encodings.x.field.isTimeDimension) {
    // Order by the Y measure descending for non-time dimensions
    if (measures.length > 0) {
      query.order = { [measures[0]]: 'desc' };
    }
  }

  return query;
}

export function queryToString(query: CubeQuery | null): string {
  if (!query) return '// No query - add a measure to generate';
  return JSON.stringify({ query }, null, 2);
}
