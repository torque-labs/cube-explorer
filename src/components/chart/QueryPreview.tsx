import { useState } from 'react';
import { ChevronDown, ChevronUp, Code2, Copy, Check } from 'lucide-react';
import { useVisualization } from '../../context';
import { queryToString } from '../../lib/query-builder';
import { cn } from '../../lib/cn';

export function QueryPreview() {
  const { query } = useVisualization();
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const queryString = queryToString(query);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(queryString);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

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
          <Code2 className="h-4 w-4" />
          <span>CUBE Query</span>
        </div>
        {isOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
      </button>

      {isOpen && (
        <div className="border-t border-zinc-800">
          <div className="flex items-center justify-end px-2 py-1">
            <button
              onClick={handleCopy}
              className="flex items-center gap-1 rounded px-2 py-1 text-xs text-zinc-500 hover:bg-zinc-800 hover:text-zinc-300"
            >
              {copied ? <Check className="h-3 w-3 text-green-400" /> : <Copy className="h-3 w-3" />}
              {copied ? 'Copied!' : 'Copy'}
            </button>
          </div>
          <pre className="max-h-48 overflow-auto bg-zinc-900/50 p-4 text-xs text-zinc-400">
            <code>{queryString}</code>
          </pre>
        </div>
      )}
    </div>
  );
}
