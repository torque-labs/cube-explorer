import { useState } from 'react';
import { ChevronDown, ChevronRight, Database, BarChart3, Layers } from 'lucide-react';
import type { CubeMetadata } from '../../types';
import { DraggableField } from './DraggableField';
import { cn } from '../../lib/cn';

interface CubeGroupProps {
  cube: CubeMetadata;
  defaultOpen?: boolean;
  disabled?: boolean;
}

// Convert cube name to readable title
function formatCubeName(name: string): string {
  return name
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

export function CubeGroup({ cube, defaultOpen = false, disabled = false }: CubeGroupProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  const displayName = cube.title || formatCubeName(cube.name);

  return (
    <div className={cn('border-b border-zinc-800/50', disabled && 'opacity-50')}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          'flex w-full items-center gap-2 px-3 py-2.5 text-left text-sm',
          'text-zinc-200 hover:bg-zinc-800/50 transition-colors',
          isOpen && 'bg-zinc-800/30',
          disabled && 'cursor-not-allowed'
        )}
      >
        {isOpen ? (
          <ChevronDown className="h-4 w-4 text-zinc-500 shrink-0" />
        ) : (
          <ChevronRight className="h-4 w-4 text-zinc-500 shrink-0" />
        )}
        <Database className={cn('h-4 w-4 shrink-0', disabled ? 'text-zinc-600' : 'text-blue-400')} />
        <span className="flex-1 font-medium truncate" title={cube.name}>
          {displayName}
        </span>
        {disabled && (
          <span className="text-xs text-zinc-600 mr-1">locked</span>
        )}
        <span className="text-xs text-zinc-500 tabular-nums">
          {cube.measures.length + cube.dimensions.length}
        </span>
      </button>

      {isOpen && (
        <div className="px-3 pb-3 pt-1 space-y-4">
          {cube.measures.length > 0 && (
            <div>
              <div className="flex items-center gap-1.5 mb-2 px-1">
                <BarChart3 className="h-3.5 w-3.5 text-emerald-400" />
                <span className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
                  Measures
                </span>
                <span className="text-xs text-zinc-600">({cube.measures.length})</span>
              </div>
              <div className="space-y-1.5">
                {cube.measures.map((field) => (
                  <DraggableField key={field.fullName} field={field} disabled={disabled} />
                ))}
              </div>
            </div>
          )}

          {cube.dimensions.length > 0 && (
            <div>
              <div className="flex items-center gap-1.5 mb-2 px-1">
                <Layers className="h-3.5 w-3.5 text-blue-400" />
                <span className="text-xs font-semibold uppercase tracking-wider text-blue-400">
                  Dimensions
                </span>
                <span className="text-xs text-zinc-600">({cube.dimensions.length})</span>
              </div>
              <div className="space-y-1.5">
                {cube.dimensions.map((field) => (
                  <DraggableField key={field.fullName} field={field} disabled={disabled} />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
