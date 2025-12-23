import { Layers, Search, Database, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { useCube, useVisualization } from '../../context';
import { CubeGroup } from './CubeGroup';
import { cn } from '../../lib/cn';

export function FieldsPanel() {
  const { cubes, isLoading } = useCube();
  const { activeCube } = useVisualization();
  const [search, setSearch] = useState('');

  // Filter cubes based on search
  const filteredCubes = cubes
    .map((cube) => {
      if (!search) return cube;

      const searchLower = search.toLowerCase();
      const matchingDimensions = cube.dimensions.filter(
        (d) => d.title.toLowerCase().includes(searchLower) || d.name.toLowerCase().includes(searchLower)
      );
      const matchingMeasures = cube.measures.filter(
        (m) => m.title.toLowerCase().includes(searchLower) || m.name.toLowerCase().includes(searchLower)
      );

      // Also match cube name
      const cubeMatches = cube.name.toLowerCase().includes(searchLower) ||
                          cube.title.toLowerCase().includes(searchLower);

      if (matchingDimensions.length === 0 && matchingMeasures.length === 0 && !cubeMatches) {
        return null;
      }

      // If cube name matches, show all fields
      if (cubeMatches && matchingDimensions.length === 0 && matchingMeasures.length === 0) {
        return cube;
      }

      return {
        ...cube,
        dimensions: matchingDimensions.length > 0 ? matchingDimensions : cube.dimensions,
        measures: matchingMeasures.length > 0 ? matchingMeasures : cube.measures,
      };
    })
    .filter(Boolean);

  const totalFields = cubes.reduce((sum, cube) => sum + cube.dimensions.length + cube.measures.length, 0);

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-zinc-800 p-4">
        <div className="flex items-center gap-2 mb-3">
          <Layers className="h-5 w-5 text-zinc-400" />
          <span className="font-semibold text-zinc-200">Fields</span>
          {totalFields > 0 && (
            <span className="rounded-full bg-zinc-700/50 px-2 py-0.5 text-xs text-zinc-400">
              {totalFields}
            </span>
          )}
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
          <input
            type="text"
            placeholder="Search fields or cubes..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={cn(
              'w-full rounded-lg border border-zinc-700 bg-zinc-800/80 py-2 pl-9 pr-3 text-sm text-white',
              'placeholder:text-zinc-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20',
              'transition-all'
            )}
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center gap-3 py-12 text-zinc-500">
            <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
            <span className="text-sm">Loading cubes...</span>
          </div>
        ) : cubes.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-4 px-4 py-12 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-zinc-800">
              <Database className="h-7 w-7 text-zinc-600" />
            </div>
            <div>
              <p className="font-medium text-zinc-300">No cubes loaded</p>
              <p className="mt-1 text-sm text-zinc-500">
                Click "Load Cubes" to fetch available data sources
              </p>
            </div>
          </div>
        ) : filteredCubes.length === 0 ? (
          <div className="px-4 py-8 text-center">
            <p className="text-sm text-zinc-500">No fields match "{search}"</p>
          </div>
        ) : (
          filteredCubes.map(
            (cube, index) => cube && (
              <CubeGroup
                key={cube.name}
                cube={cube}
                defaultOpen={index === 0 || filteredCubes.length <= 3}
                disabled={activeCube !== null && activeCube !== cube.name}
              />
            )
          )
        )}
      </div>

      {cubes.length > 0 && (
        <div className="border-t border-zinc-800 px-4 py-2 text-xs text-zinc-500">
          {cubes.length} cubes • {totalFields} fields
        </div>
      )}
    </div>
  );
}
