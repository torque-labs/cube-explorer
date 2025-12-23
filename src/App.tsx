import { DndContext, DragOverlay } from '@dnd-kit/core';
import type { DragEndEvent, DragStartEvent } from '@dnd-kit/core';
import { useState } from 'react';
import { CubeProvider, VisualizationProvider, useVisualization } from './context';
import { Header } from './components/layout/Header';
import { MainLayout } from './components/layout/MainLayout';
import { FieldsPanel } from './components/fields/FieldsPanel';
import { ShelvesPanel } from './components/shelves/ShelvesPanel';
import { ChartPanel } from './components/chart/ChartPanel';
import { DraggableField } from './components/fields/DraggableField';
import type { CubeField, EncodingChannel } from './types';

function AppContent() {
  const { setEncoding } = useVisualization();
  const [activeField, setActiveField] = useState<CubeField | null>(null);

  const handleDragStart = (event: DragStartEvent) => {
    const field = event.active.data.current?.field as CubeField | undefined;
    if (field) {
      setActiveField(field);
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveField(null);

    const { active, over } = event;
    if (!over) return;

    const field = active.data.current?.field as CubeField | undefined;
    const channel = over.id as EncodingChannel;

    if (field && ['x', 'y', 'color', 'size', 'row', 'column'].includes(channel)) {
      setEncoding(channel, { field });
    }
  };

  const handleDragCancel = () => {
    setActiveField(null);
  };

  return (
    <DndContext onDragStart={handleDragStart} onDragEnd={handleDragEnd} onDragCancel={handleDragCancel}>
      <div className="flex h-screen flex-col bg-zinc-950">
        <Header />
        <MainLayout
          fieldsPanel={<FieldsPanel />}
          shelvesPanel={<ShelvesPanel />}
          chartPanel={<ChartPanel />}
        />
      </div>

      <DragOverlay dropAnimation={null}>
        {activeField && <DraggableField field={activeField} />}
      </DragOverlay>
    </DndContext>
  );
}

function App() {
  return (
    <CubeProvider>
      <VisualizationProvider>
        <AppContent />
      </VisualizationProvider>
    </CubeProvider>
  );
}

export default App;
