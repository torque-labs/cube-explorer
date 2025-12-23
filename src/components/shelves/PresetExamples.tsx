import { Sparkles } from 'lucide-react';
import { useVisualization, useCube } from '../../context';
import type { ChartType, CubeField } from '../../types';

interface PresetExample {
  id: string;
  name: string;
  description: string;
  cubeName: string;
  chartType: ChartType;
  category: 'acquisition' | 'retention' | 'segmentation' | 'token';
  encodings: {
    x?: string;  // field short name
    y?: string;
    color?: string;
    size?: string;
  };
}

const CATEGORY_LABELS: Record<PresetExample['category'], string> = {
  acquisition: '📈 Acquisition',
  retention: '🔄 Retention',
  segmentation: '👥 Segmentation',
  token: '🪙 Token',
};

const PRESETS: PresetExample[] = [
  // User Acquisition & Growth
  {
    id: 'new-user-acquisition',
    name: 'New Users',
    description: 'Daily new user signups',
    cubeName: 'user_first_transaction',
    chartType: 'bar',
    category: 'acquisition',
    encodings: {
      x: 'first_tx_date',
      y: 'count',
    },
  },
  {
    id: 'dau-trend',
    name: 'DAU Trend',
    description: 'Daily active users',
    cubeName: 'instruction_program_user_agg',
    chartType: 'line',
    category: 'acquisition',
    encodings: {
      x: 'aggregation_date',
      y: 'count',
    },
  },
  {
    id: 'activation-rate',
    name: 'Activation',
    description: '7-day activation by cohort',
    cubeName: 'user_first_transaction',
    chartType: 'bar',
    category: 'acquisition',
    encodings: {
      x: 'cohort_month',
      y: 'activation_rate_7_days',
    },
  },
  // Retention & Engagement
  {
    id: 'user-retention-streaks',
    name: 'Streaks',
    description: 'Users by streak length',
    cubeName: 'user_active_streak',
    chartType: 'bar',
    category: 'retention',
    encodings: {
      x: 'active_days_count',
      y: 'count_users',
    },
  },
  {
    id: 'churn-risk',
    name: 'Churn Risk',
    description: 'Days since last activity',
    cubeName: 'user_inactivity',
    chartType: 'bar',
    category: 'retention',
    encodings: {
      x: 'inactivity_bucket',
      y: 'count',
    },
  },
  {
    id: 'feature-usage',
    name: 'Features',
    description: 'Instruction usage over time',
    cubeName: 'instruction_user_program_name_agg',
    chartType: 'line',
    category: 'retention',
    encodings: {
      x: 'aggregation_date',
      y: 'instruction_count',
      color: 'instruction_name',
    },
  },
  // User Segmentation
  {
    id: 'user-segments',
    name: 'Value Tiers',
    description: 'Users by value tier',
    cubeName: 'user_segmentation',
    chartType: 'bar',
    category: 'segmentation',
    encodings: {
      x: 'value_tier',
      y: 'unique_users',
    },
  },
  {
    id: 'power-users',
    name: 'Percentiles',
    description: 'Users by activity level',
    cubeName: 'instruction_daily_percentile',
    chartType: 'bar',
    category: 'segmentation',
    encodings: {
      x: 'percentile',
      y: 'count',
    },
  },
  // Token Metrics
  {
    id: 'holder-growth',
    name: 'Holders',
    description: 'Token holders over time',
    cubeName: 'tokenbalance_rankings_agg',
    chartType: 'line',
    category: 'token',
    encodings: {
      x: 'aggregation_date',
      y: 'count_holders',
    },
  },
  {
    id: 'new-holders',
    name: 'New Holders',
    description: 'New vs existing by date',
    cubeName: 'tokenbalance_rankings_agg',
    chartType: 'bar',
    category: 'token',
    encodings: {
      x: 'aggregation_date',
      y: 'count',
      color: 'is_new_holder',
    },
  },
];

export function PresetExamples() {
  const { cubes } = useCube();
  const { setEncoding, setChartType, clearAll } = useVisualization();

  const applyPreset = (preset: PresetExample) => {
    // Find the cube
    const cube = cubes.find(c => c.name === preset.cubeName);
    if (!cube) {
      console.warn(`Cube ${preset.cubeName} not found`);
      return;
    }

    // Helper to find field by short name
    const findField = (shortName: string): CubeField | undefined => {
      return [...cube.dimensions, ...cube.measures].find(f => f.name === shortName);
    };

    // Clear existing encodings
    clearAll();

    // Small delay to ensure clear completes
    setTimeout(() => {
      // Apply encodings
      if (preset.encodings.x) {
        const field = findField(preset.encodings.x);
        if (field) setEncoding('x', { field });
      }
      if (preset.encodings.y) {
        const field = findField(preset.encodings.y);
        if (field) setEncoding('y', { field });
      }
      if (preset.encodings.color) {
        const field = findField(preset.encodings.color);
        if (field) setEncoding('color', { field });
      }
      if (preset.encodings.size) {
        const field = findField(preset.encodings.size);
        if (field) setEncoding('size', { field });
      }

      // Set chart type
      setChartType(preset.chartType, 'manual');
    }, 50);
  };

  // Only show presets for cubes that are loaded
  const availablePresets = PRESETS.filter(p =>
    cubes.some(c => c.name === p.cubeName)
  );

  // Group by category
  const presetsByCategory = availablePresets.reduce((acc, preset) => {
    if (!acc[preset.category]) {
      acc[preset.category] = [];
    }
    acc[preset.category].push(preset);
    return acc;
  }, {} as Record<string, PresetExample[]>);

  const categories = Object.keys(presetsByCategory) as PresetExample['category'][];

  if (categories.length === 0) {
    return null;
  }

  return (
    <div className="space-y-4 mb-4 pb-4 border-b border-zinc-800">
      <div className="flex items-center gap-2">
        <Sparkles className="h-4 w-4 text-amber-400" />
        <span className="text-sm font-semibold text-zinc-300">Growth Metrics</span>
      </div>
      {categories.map((category) => (
        <div key={category} className="space-y-2">
          <div className="text-xs font-medium text-zinc-500 uppercase tracking-wider">
            {CATEGORY_LABELS[category]}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {presetsByCategory[category].map((preset) => (
              <button
                key={preset.id}
                onClick={() => applyPreset(preset)}
                className="group rounded-md border border-zinc-700/50 bg-zinc-800/30 px-2.5 py-1.5 text-left transition-all hover:border-blue-500/50 hover:bg-zinc-800"
                title={preset.description}
              >
                <div className="text-xs font-medium text-zinc-300 group-hover:text-blue-400">
                  {preset.name}
                </div>
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
