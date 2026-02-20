import { useCallback, useMemo } from 'react';
import { ReactFlow, Controls, Background, MiniMap, useNodesState, useEdgesState, addEdge, type Node, type Edge, type Connection, MarkerType, Panel } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { Workflow } from 'lucide-react';
import { Button } from '@/components/ui/button';

const nodeStyles: Record<string, React.CSSProperties> = {
  trigger: { background: '#0E7C61', color: '#fff', border: 'none', borderRadius: 10, padding: '10px 16px', fontSize: 12, fontWeight: 600, minWidth: 140, textAlign: 'center' },
  condition: { background: '#5E60CE', color: '#fff', border: 'none', borderRadius: 10, padding: '10px 16px', fontSize: 12, fontWeight: 500, minWidth: 140, textAlign: 'center' },
  action: { background: '#0F2A5A', color: '#fff', border: 'none', borderRadius: 10, padding: '10px 16px', fontSize: 12, fontWeight: 500, minWidth: 140, textAlign: 'center' },
  impact: { background: '#f59e0b', color: '#fff', border: 'none', borderRadius: 10, padding: '10px 16px', fontSize: 12, fontWeight: 500, minWidth: 140, textAlign: 'center' },
};

const workflow1Nodes: Node[] = [
  { id: 'w1-t', position: { x: 50, y: 50 }, data: { label: '⚡ Stock < Mínimo' }, style: nodeStyles.trigger },
  { id: 'w1-c', position: { x: 280, y: 50 }, data: { label: '❓ ¿Proveedor disponible?' }, style: nodeStyles.condition },
  { id: 'w1-a1', position: { x: 520, y: 0 }, data: { label: '📋 Generar borrador OC' }, style: nodeStyles.action },
  { id: 'w1-a2', position: { x: 520, y: 100 }, data: { label: '🔍 Buscar alternativo' }, style: nodeStyles.action },
  { id: 'w1-i', position: { x: 760, y: 50 }, data: { label: '📊 Actualizar forecast' }, style: nodeStyles.impact },
];
const workflow1Edges: Edge[] = [
  { id: 'w1-e1', source: 'w1-t', target: 'w1-c', animated: true, style: { stroke: '#94a3b8' }, markerEnd: { type: MarkerType.ArrowClosed } },
  { id: 'w1-e2', source: 'w1-c', target: 'w1-a1', label: 'Sí', style: { stroke: '#0E7C61' }, markerEnd: { type: MarkerType.ArrowClosed } },
  { id: 'w1-e3', source: 'w1-c', target: 'w1-a2', label: 'No', style: { stroke: '#C1121F' }, markerEnd: { type: MarkerType.ArrowClosed } },
  { id: 'w1-e4', source: 'w1-a1', target: 'w1-i', style: { stroke: '#94a3b8' }, markerEnd: { type: MarkerType.ArrowClosed } },
  { id: 'w1-e5', source: 'w1-a2', target: 'w1-i', style: { stroke: '#94a3b8' }, markerEnd: { type: MarkerType.ArrowClosed } },
];

const workflow2Nodes: Node[] = [
  { id: 'w2-t', position: { x: 50, y: 250 }, data: { label: '📦 Recepción mercancía' }, style: nodeStyles.trigger },
  { id: 'w2-a1', position: { x: 280, y: 250 }, data: { label: '🏭 Actualizar inventario' }, style: nodeStyles.action },
  { id: 'w2-a2', position: { x: 520, y: 250 }, data: { label: '📈 Recalcular forecast' }, style: nodeStyles.action },
  { id: 'w2-i', position: { x: 760, y: 250 }, data: { label: '📄 Generar reporte SUNAT' }, style: nodeStyles.impact },
];
const workflow2Edges: Edge[] = [
  { id: 'w2-e1', source: 'w2-t', target: 'w2-a1', animated: true, style: { stroke: '#94a3b8' }, markerEnd: { type: MarkerType.ArrowClosed } },
  { id: 'w2-e2', source: 'w2-a1', target: 'w2-a2', style: { stroke: '#94a3b8' }, markerEnd: { type: MarkerType.ArrowClosed } },
  { id: 'w2-e3', source: 'w2-a2', target: 'w2-i', style: { stroke: '#94a3b8' }, markerEnd: { type: MarkerType.ArrowClosed } },
];

const initialNodes = [...workflow1Nodes, ...workflow2Nodes];
const initialEdges = [...workflow1Edges, ...workflow2Edges];

export default function WorkflowEngine() {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  const onConnect = useCallback((params: Connection) => {
    setEdges(eds => addEdge({ ...params, animated: true, style: { stroke: '#94a3b8' }, markerEnd: { type: MarkerType.ArrowClosed } }, eds));
  }, [setEdges]);

  return (
    <div className="flex flex-col gap-4 h-[calc(100vh-8rem)]">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold flex items-center gap-2"><Workflow className="h-5 w-5 text-nexo-ia" /> Motor de Workflows</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Automatización visual con drag & drop</p>
        </div>
        <div className="flex gap-2">
          <div className="flex items-center gap-1.5 text-[10px]">
            <div className="h-3 w-3 rounded" style={{ background: '#0E7C61' }} /> Trigger
            <div className="h-3 w-3 rounded ml-2" style={{ background: '#5E60CE' }} /> Condición
            <div className="h-3 w-3 rounded ml-2" style={{ background: '#0F2A5A' }} /> Acción
            <div className="h-3 w-3 rounded ml-2" style={{ background: '#f59e0b' }} /> Impacto
          </div>
        </div>
      </div>

      <div className="flex-1 rounded-xl border bg-card overflow-hidden">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          fitView
          minZoom={0.5}
          maxZoom={2}
        >
          <Controls position="bottom-left" className="!rounded-lg !border !shadow-sm" />
          <Background color="hsl(var(--border))" gap={20} />
        </ReactFlow>
      </div>
    </div>
  );
}
