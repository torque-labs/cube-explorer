import { createContext, useContext, useReducer, useEffect, useState, useMemo, type ReactNode } from 'react';
import type {
  VisualizationSpec,
  EncodingChannel,
  FieldEncoding,
  ChartType,
  CubeFilter,
  TimeDimensionConfig,
  ChartData,
  CubeQuery,
} from '../types';
import { createEmptySpec } from '../types';
import { recommendChartType } from '../lib/chart-recommender';
import { buildCubeQuery } from '../lib/query-builder';
import { cubeClient } from '../api/cube-client';
import { useCube } from './CubeContext';

type Action =
  | { type: 'SET_ENCODING'; channel: EncodingChannel; encoding: FieldEncoding | null }
  | { type: 'REMOVE_ENCODING'; channel: EncodingChannel }
  | { type: 'SET_CHART_TYPE'; chartType: ChartType; mode: 'auto' | 'manual' }
  | { type: 'ADD_FILTER'; filter: CubeFilter }
  | { type: 'REMOVE_FILTER'; index: number }
  | { type: 'SET_TIME_DIMENSION'; config: TimeDimensionConfig | null }
  | { type: 'SET_LIMIT'; limit: number }
  | { type: 'CLEAR_ALL' };

function reducer(state: VisualizationSpec, action: Action): VisualizationSpec {
  switch (action.type) {
    case 'SET_ENCODING':
      return {
        ...state,
        encodings: {
          ...state.encodings,
          [action.channel]: action.encoding,
        },
      };
    case 'REMOVE_ENCODING':
      return {
        ...state,
        encodings: {
          ...state.encodings,
          [action.channel]: null,
        },
      };
    case 'SET_CHART_TYPE':
      return {
        ...state,
        chartType: action.chartType,
        chartTypeMode: action.mode,
      };
    case 'ADD_FILTER':
      return {
        ...state,
        filters: [...state.filters, action.filter],
      };
    case 'REMOVE_FILTER':
      return {
        ...state,
        filters: state.filters.filter((_, i) => i !== action.index),
      };
    case 'SET_TIME_DIMENSION':
      return {
        ...state,
        timeDimension: action.config,
      };
    case 'SET_LIMIT':
      return {
        ...state,
        limit: action.limit,
      };
    case 'CLEAR_ALL':
      return createEmptySpec();
    default:
      return state;
  }
}

interface VisualizationContextValue {
  spec: VisualizationSpec;
  data: ChartData | null;
  query: CubeQuery | null;
  isLoading: boolean;
  error: string | null;
  activeCube: string | null; // The cube currently in use (derived from encodings)

  // Actions
  setEncoding: (channel: EncodingChannel, encoding: FieldEncoding | null) => void;
  removeEncoding: (channel: EncodingChannel) => void;
  setChartType: (type: ChartType, mode?: 'auto' | 'manual') => void;
  addFilter: (filter: CubeFilter) => void;
  removeFilter: (index: number) => void;
  setTimeDimension: (config: TimeDimensionConfig | null) => void;
  setLimit: (limit: number) => void;
  clearAll: () => void;
}

const VisualizationContext = createContext<VisualizationContextValue | null>(null);

export function VisualizationProvider({ children }: { children: ReactNode }) {
  const [spec, dispatch] = useReducer(reducer, createEmptySpec());
  const [data, setData] = useState<ChartData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { programId, cubes } = useCube();

  // Build query from spec - memoized to prevent unnecessary recalculations
  const query = useMemo(
    () => buildCubeQuery(spec, programId || undefined, cubes),
    [spec, programId, cubes]
  );

  // Stringify query for dependency tracking (prevents infinite loops)
  const queryString = useMemo(() => JSON.stringify(query), [query]);

  // Derive active cube from encodings (first field's cube wins)
  const activeCube = useMemo(() => {
    for (const channel of ['x', 'y', 'color', 'size', 'row', 'column'] as const) {
      const encoding = spec.encodings[channel];
      if (encoding?.field?.cubeName) {
        return encoding.field.cubeName;
      }
    }
    return null;
  }, [spec.encodings]);

  // Auto-update chart type when encodings change
  useEffect(() => {
    if (spec.chartTypeMode === 'auto') {
      const recommended = recommendChartType(spec);
      if (recommended !== spec.chartType) {
        dispatch({ type: 'SET_CHART_TYPE', chartType: recommended, mode: 'auto' });
      }
    }
  }, [spec.encodings, spec.chartTypeMode, spec.chartType]);

  // Fetch data when query changes
  useEffect(() => {
    if (!query) {
      setData(null);
      return;
    }

    let cancelled = false;

    async function fetchData() {
      setIsLoading(true);
      setError(null);
      try {
        const response = await cubeClient.query(query!);
        if (!cancelled && response.data) {
          // Transform response to ChartData
          // CUBE returns numbers as strings, so we need to parse them
          const rows = response.data.map((row: Record<string, unknown>) => {
            const newRow: Record<string, unknown> = {};
            for (const [key, value] of Object.entries(row)) {
              // Try to parse numeric strings
              if (typeof value === 'string' && !isNaN(Number(value)) && value !== '') {
                newRow[key] = Number(value);
              } else {
                newRow[key] = value;
              }
            }
            return newRow;
          });

          const columns = Object.keys(rows[0] || {}).map((key) => ({
            key,
            label: key.split('.').pop() || key,
            type: typeof rows[0]?.[key] === 'number' ? 'number' : 'string',
          }));
          setData({ rows, columns });
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to fetch data');
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    // Debounce queries
    const timeout = setTimeout(fetchData, 300);
    return () => {
      cancelled = true;
      clearTimeout(timeout);
    };
  }, [queryString]);

  const value: VisualizationContextValue = {
    spec,
    data,
    query,
    isLoading,
    error,
    activeCube,

    setEncoding: (channel, encoding) => dispatch({ type: 'SET_ENCODING', channel, encoding }),
    removeEncoding: (channel) => dispatch({ type: 'REMOVE_ENCODING', channel }),
    setChartType: (chartType, mode = 'manual') => dispatch({ type: 'SET_CHART_TYPE', chartType, mode }),
    addFilter: (filter) => dispatch({ type: 'ADD_FILTER', filter }),
    removeFilter: (index) => dispatch({ type: 'REMOVE_FILTER', index }),
    setTimeDimension: (config) => dispatch({ type: 'SET_TIME_DIMENSION', config }),
    setLimit: (limit) => dispatch({ type: 'SET_LIMIT', limit }),
    clearAll: () => dispatch({ type: 'CLEAR_ALL' }),
  };

  return <VisualizationContext.Provider value={value}>{children}</VisualizationContext.Provider>;
}

export function useVisualization() {
  const context = useContext(VisualizationContext);
  if (!context) {
    throw new Error('useVisualization must be used within a VisualizationProvider');
  }
  return context;
}
