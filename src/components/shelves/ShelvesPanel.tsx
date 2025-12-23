import { Settings2, Trash2 } from 'lucide-react';
import type { EncodingChannel } from '../../types';
import { useVisualization } from '../../context';
import { EncodingShelf } from './EncodingShelf';
import { ChartTypeSelector } from './ChartTypeSelector';
import { PresetExamples } from './PresetExamples';

const SHELF_CONFIG: { channel: EncodingChannel; label: string }[] = [
  { channel: 'x', label: 'X Axis' },
  { channel: 'y', label: 'Y Axis' },
  { channel: 'color', label: 'Color' },
  { channel: 'size', label: 'Size' },
  { channel: 'row', label: 'Row' },
  { channel: 'column', label: 'Column' },
];

export function ShelvesPanel() {
  const { spec, removeEncoding, clearAll } = useVisualization();

  const hasEncodings = Object.values(spec.encodings).some(Boolean);
  const encodingCount = Object.values(spec.encodings).filter(Boolean).length;

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-zinc-800 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Settings2 className="h-5 w-5 text-zinc-400" />
            <span className="font-semibold text-zinc-200">Encodings</span>
            {encodingCount > 0 && (
              <span className="rounded-full bg-blue-500/20 px-2 py-0.5 text-xs font-medium text-blue-400">
                {encodingCount}
              </span>
            )}
          </div>
          {hasEncodings && (
            <button
              onClick={clearAll}
              className="flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200 transition-colors"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear All
            </button>
          )}
        </div>
        <p className="mt-1 text-xs text-zinc-500">
          Drag fields here to build your visualization
        </p>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto p-4">
        {!hasEncodings && <PresetExamples />}

        {SHELF_CONFIG.map(({ channel, label }) => (
          <EncodingShelf
            key={channel}
            channel={channel}
            label={label}
            encoding={spec.encodings[channel]}
            onRemove={() => removeEncoding(channel)}
          />
        ))}
      </div>

      <div className="border-t border-zinc-800 p-4">
        <ChartTypeSelector />
      </div>
    </div>
  );
}
