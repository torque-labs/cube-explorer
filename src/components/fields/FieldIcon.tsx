import { Hash, Calendar, Type, ToggleLeft, BarChart3 } from 'lucide-react';
import type { CubeField } from '../../types';

interface FieldIconProps {
  field: CubeField;
  className?: string;
}

export function FieldIcon({ field, className = 'h-4 w-4' }: FieldIconProps) {
  // Measures always get the chart icon
  if (field.kind === 'measure') {
    return <BarChart3 className={`${className} text-emerald-400`} />;
  }

  // Dimensions based on type
  switch (field.type) {
    case 'time':
      return <Calendar className={`${className} text-blue-400`} />;
    case 'number':
      return <Hash className={`${className} text-amber-400`} />;
    case 'boolean':
      return <ToggleLeft className={`${className} text-purple-400`} />;
    default:
      return <Type className={`${className} text-zinc-400`} />;
  }
}

export function getFieldColor(field: CubeField): string {
  if (field.kind === 'measure') {
    return 'bg-emerald-500/20 border-emerald-500/30 text-emerald-300';
  }

  switch (field.type) {
    case 'time':
      return 'bg-blue-500/20 border-blue-500/30 text-blue-300';
    case 'number':
      return 'bg-amber-500/20 border-amber-500/30 text-amber-300';
    case 'boolean':
      return 'bg-purple-500/20 border-purple-500/30 text-purple-300';
    default:
      return 'bg-zinc-500/20 border-zinc-500/30 text-zinc-300';
  }
}
