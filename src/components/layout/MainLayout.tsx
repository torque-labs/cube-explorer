import type { ReactNode } from 'react';

interface MainLayoutProps {
  fieldsPanel: ReactNode;
  shelvesPanel: ReactNode;
  chartPanel: ReactNode;
}

export function MainLayout({ fieldsPanel, shelvesPanel, chartPanel }: MainLayoutProps) {
  return (
    <div className="flex flex-1 overflow-hidden">
      {/* Left sidebar - Fields (wider for readability) */}
      <div className="w-80 shrink-0 overflow-y-auto border-r border-zinc-800 bg-zinc-900/50">
        {fieldsPanel}
      </div>

      {/* Middle - Shelves */}
      <div className="w-80 shrink-0 overflow-y-auto border-r border-zinc-800 bg-zinc-900/30">
        {shelvesPanel}
      </div>

      {/* Right - Chart */}
      <div className="flex-1 overflow-hidden bg-zinc-950">{chartPanel}</div>
    </div>
  );
}
