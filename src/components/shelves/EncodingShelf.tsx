import { useDroppable } from '@dnd-kit/core';
import { Plus, ArrowRight, Palette, Maximize2, Grid3X3, Columns } from 'lucide-react';
import type { EncodingChannel, FieldEncoding } from '../../types';
import { EncodedFieldChip } from './EncodedFieldChip';
import { cn } from '../../lib/cn';

interface EncodingShelfProps {
  channel: EncodingChannel;
  label: string;
  encoding: FieldEncoding | null;
  onRemove: () => void;
}

const CHANNEL_CONFIG: Record<EncodingChannel, { description: string; Icon: typeof ArrowRight }> = {
  x: { description: 'Horizontal axis', Icon: ArrowRight },
  y: { description: 'Vertical axis', Icon: ArrowRight },
  color: { description: 'Color by field', Icon: Palette },
  size: { description: 'Size by value', Icon: Maximize2 },
  row: { description: 'Split into rows', Icon: Grid3X3 },
  column: { description: 'Split into columns', Icon: Columns },
};

export function EncodingShelf({ channel, label, encoding, onRemove }: EncodingShelfProps) {
  const { setNodeRef, isOver } = useDroppable({
    id: channel,
    data: { channel },
  });

  const config = CHANNEL_CONFIG[channel];

  return (
    <div className="group">
      <div className="flex items-center gap-3 mb-1.5">
        <div className="flex items-center gap-1.5 w-20">
          <config.Icon className="h-4 w-4 text-zinc-500" />
          <span className="text-sm font-semibold text-zinc-300">{label}</span>
        </div>
      </div>
      <div
        ref={setNodeRef}
        className={cn(
          'flex min-h-[44px] items-center rounded-lg border-2 border-dashed px-3 py-2',
          'transition-all duration-150',
          encoding
            ? 'border-zinc-700/50 bg-zinc-800/40'
            : isOver
              ? 'border-blue-500 bg-blue-500/10 scale-[1.02]'
              : 'border-zinc-700/30 bg-zinc-800/20 hover:border-zinc-600/50 hover:bg-zinc-800/30'
        )}
      >
        {encoding ? (
          <EncodedFieldChip encoding={encoding} onRemove={onRemove} />
        ) : (
          <div className="flex items-center gap-2 text-sm text-zinc-500">
            <Plus className="h-4 w-4" />
            <span>{config.description}</span>
          </div>
        )}
      </div>
    </div>
  );
}
