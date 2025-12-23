import { useDraggable } from '@dnd-kit/core';
import { GripVertical } from 'lucide-react';
import type { CubeField } from '../../types';
import { FieldIcon, getFieldColor } from './FieldIcon';
import { cn } from '../../lib/cn';

interface DraggableFieldProps {
  field: CubeField;
  disabled?: boolean;
}

// Extract just the field name without the cube prefix
function getDisplayName(field: CubeField): string {
  // Use the shortTitle if different from fullName, otherwise extract from name
  if (field.title && !field.title.includes(field.cubeName)) {
    return field.title;
  }
  // Convert snake_case to Title Case
  return field.name
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

export function DraggableField({ field, disabled = false }: DraggableFieldProps) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: field.fullName,
    data: { field },
    disabled,
  });

  const style = transform
    ? {
        transform: `translate(${transform.x}px, ${transform.y}px)`,
      }
    : undefined;

  const displayName = getDisplayName(field);

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...(disabled ? {} : listeners)}
      {...(disabled ? {} : attributes)}
      title={disabled ? 'Clear encodings to use fields from a different cube' : `${field.fullName}\n${field.description || field.kind}`}
      className={cn(
        'flex items-center gap-2 rounded-md border px-2.5 py-2 text-sm',
        'transition-all',
        disabled
          ? 'cursor-not-allowed opacity-50 border-zinc-700 bg-zinc-800/30'
          : cn(
              'cursor-grab hover:scale-[1.02] hover:shadow-md',
              getFieldColor(field),
              isDragging && 'opacity-50 cursor-grabbing scale-105 shadow-lg'
            )
      )}
    >
      <GripVertical className={cn('h-3.5 w-3.5 shrink-0', disabled ? 'text-zinc-600' : 'text-zinc-500')} />
      <FieldIcon field={field} className="h-4 w-4 shrink-0" />
      <span className="font-medium">{displayName}</span>
    </div>
  );
}
