import { X } from 'lucide-react';
import type { FieldEncoding } from '../../types';
import { FieldIcon, getFieldColor } from '../fields/FieldIcon';
import { cn } from '../../lib/cn';

interface EncodedFieldChipProps {
  encoding: FieldEncoding;
  onRemove: () => void;
}

// Extract just the field name without the cube prefix
function getDisplayName(field: { name: string; title: string; cubeName: string }): string {
  if (field.title && !field.title.includes(field.cubeName)) {
    return field.title;
  }
  return field.name
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

export function EncodedFieldChip({ encoding, onRemove }: EncodedFieldChipProps) {
  const { field } = encoding;
  const displayName = getDisplayName(field);

  return (
    <div
      title={field.fullName}
      className={cn(
        'flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm font-medium',
        'shadow-sm',
        getFieldColor(field)
      )}
    >
      <FieldIcon field={field} className="h-4 w-4 shrink-0" />
      <span>{displayName}</span>
      <button
        onClick={(e) => {
          e.stopPropagation();
          onRemove();
        }}
        className="ml-1 rounded-full p-0.5 hover:bg-zinc-700/50 transition-colors"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
