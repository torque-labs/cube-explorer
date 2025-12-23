import { useState } from 'react';
import { Database, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { useCube } from '../../context';
import { cn } from '../../lib/cn';

export function Header() {
  const { programId, setProgramId, fetchMetadata, isLoading, cubes, error } = useCube();
  const [inputValue, setInputValue] = useState(programId);

  const handleLoad = async () => {
    setProgramId(inputValue);
    await fetchMetadata();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleLoad();
    }
  };

  return (
    <header className="flex items-center gap-4 border-b border-zinc-800 bg-zinc-900 px-5 py-3">
      <div className="flex items-center gap-2.5">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600">
          <Database className="h-5 w-5 text-white" />
        </div>
        <div>
          <h1 className="text-lg font-bold text-white">CUBE Explorer</h1>
        </div>
      </div>

      <div className="flex flex-1 items-center gap-3 max-w-2xl">
        <div className="relative flex-1">
          <input
            type="text"
            placeholder="Enter Solana Program ID (e.g., dRiftyHA39MWEi3m9aunc5MzRF1JYuBsbn6VPcn33UH)"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            className={cn(
              'w-full rounded-lg border border-zinc-700 bg-zinc-800/80 px-4 py-2.5 text-sm text-white font-mono',
              'placeholder:text-zinc-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20',
              'transition-all'
            )}
          />
        </div>
        <button
          onClick={handleLoad}
          disabled={isLoading}
          className={cn(
            'flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white',
            'hover:bg-blue-500 transition-colors',
            'disabled:cursor-not-allowed disabled:opacity-50',
            'focus:outline-none focus:ring-2 focus:ring-blue-500/50'
          )}
        >
          {isLoading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Loading...
            </>
          ) : (
            'Load Cubes'
          )}
        </button>
      </div>

      <div className="flex items-center gap-3">
        {cubes.length > 0 && !error && (
          <div className="flex items-center gap-2 rounded-lg bg-emerald-500/10 px-3 py-1.5 text-sm text-emerald-400">
            <CheckCircle2 className="h-4 w-4" />
            <span className="font-medium">{cubes.length} cubes</span>
          </div>
        )}

        {error && (
          <div className="flex items-center gap-2 rounded-lg bg-red-500/10 px-3 py-1.5 text-sm text-red-400">
            <AlertCircle className="h-4 w-4" />
            <span className="font-medium">Error loading</span>
          </div>
        )}
      </div>
    </header>
  );
}
