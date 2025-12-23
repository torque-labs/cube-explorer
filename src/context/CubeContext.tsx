import { createContext, useContext, useState, useCallback, type ReactNode } from 'react';
import type { CubeMetadata, CubeField } from '../types';
import { cubeClient } from '../api/cube-client';

interface CubeContextValue {
  cubes: CubeMetadata[];
  allFields: CubeField[];
  isLoading: boolean;
  error: string | null;
  programId: string;
  setProgramId: (id: string) => void;
  fetchMetadata: () => Promise<void>;
}

const CubeContext = createContext<CubeContextValue | null>(null);

export function CubeProvider({ children }: { children: ReactNode }) {
  const [cubes, setCubes] = useState<CubeMetadata[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [programId, setProgramId] = useState('');

  const fetchMetadata = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const metadata = await cubeClient.fetchMetadata();
      setCubes(metadata);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch metadata');
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Flatten all fields from all cubes
  const allFields = cubes.flatMap((cube) => [...cube.dimensions, ...cube.measures]);

  return (
    <CubeContext.Provider
      value={{
        cubes,
        allFields,
        isLoading,
        error,
        programId,
        setProgramId,
        fetchMetadata,
      }}
    >
      {children}
    </CubeContext.Provider>
  );
}

export function useCube() {
  const context = useContext(CubeContext);
  if (!context) {
    throw new Error('useCube must be used within a CubeProvider');
  }
  return context;
}
