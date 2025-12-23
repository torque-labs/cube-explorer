import { useState } from 'react';
import { ChevronDown, ChevronUp, Table2 } from 'lucide-react';
import { useVisualization } from '../../context';
import { cn } from '../../lib/cn';

export function DataPreview() {
  const { data } = useVisualization();
  const [isOpen, setIsOpen] = useState(false);

  if (!data || data.rows.length === 0) {
    return null;
  }

  return (
    <div className="border-t border-zinc-800">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          'flex w-full items-center justify-between px-4 py-2 text-sm',
          'text-zinc-400 hover:bg-zinc-800/50 transition-colors'
        )}
      >
        <div className="flex items-center gap-2">
          <Table2 className="h-4 w-4" />
          <span>Data Preview</span>
          <span className="text-xs text-zinc-500">({data.rows.length} rows)</span>
        </div>
        {isOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
      </button>

      {isOpen && (
        <div className="max-h-48 overflow-auto border-t border-zinc-800">
          <table className="w-full text-left text-sm">
            <thead className="sticky top-0 bg-zinc-900">
              <tr>
                {data.columns.map((col) => (
                  <th
                    key={col.key}
                    className="border-b border-zinc-800 px-3 py-2 font-medium text-zinc-300"
                  >
                    {col.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.rows.slice(0, 20).map((row, i) => (
                <tr key={i} className="hover:bg-zinc-800/30">
                  {data.columns.map((col) => (
                    <td key={col.key} className="border-b border-zinc-800/50 px-3 py-1.5 text-zinc-400">
                      {formatValue(row[col.key])}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          {data.rows.length > 20 && (
            <div className="px-3 py-2 text-center text-xs text-zinc-500">
              Showing 20 of {data.rows.length} rows
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function formatValue(value: unknown): string {
  if (value === null || value === undefined) return '—';
  if (typeof value === 'number') {
    return value.toLocaleString();
  }
  if (typeof value === 'string' && value.includes('T')) {
    try {
      return new Date(value).toLocaleDateString();
    } catch {
      return value;
    }
  }
  return String(value);
}
