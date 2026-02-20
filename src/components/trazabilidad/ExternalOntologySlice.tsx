import { useMemo } from 'react';
import { ReactFlow, Controls, Background, MiniMap, useNodesState, useEdgesState, type Node, type Edge, MarkerType } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import type { Lote, Sucursal } from '@/data/types';

const nodeColors: Record<string, string> = {
  Lote: 'hsl(var(--nexo-ia))',
  Sucursal: 'hsl(173 80% 40%)',
  Etapa: 'hsl(var(--nexo-simulation))',
  EtapaDone: 'hsl(var(--nexo-success))',
  EtapaCurrent: 'hsl(var(--nexo-warning))',
  EtapaPending: 'hsl(var(--muted-foreground))',
};

const nodeStyle = (type: string) => ({
  background: nodeColors[type] ?? 'hsl(var(--muted))',
  color: '#fff',
  border: 'none',
  borderRadius: 8,
  padding: '6px 10px',
  fontSize: 10,
  fontWeight: 500,
  minWidth: 80,
  textAlign: 'center' as const,
});

function buildExternalSlice(lote: Lote, sucursales: Sucursal[]): { nodes: Node[]; edges: Edge[] } {
  const nodes: Node[] = [];
  const edges: Edge[] = [];
  const sx = 180;
  const y = 80;

  const sucOrigen = sucursales.find(s => s.id === lote.sucursalOrigenId);
  const sucDestino = sucursales.find(s => s.id === lote.sucursalDestinoId);

  nodes.push({
    id: 'origen',
    position: { x: 0, y },
    data: { label: sucOrigen?.nombre.replace('Planta ', '').replace('CD ', '') ?? lote.sucursalOrigenId, entityType: 'Sucursal' },
    style: nodeStyle('Sucursal'),
  });

  nodes.push({
    id: lote.id,
    position: { x: sx, y },
    data: { label: lote.id, entityType: 'Lote' },
    style: { ...nodeStyle('Lote'), border: '2px solid hsl(var(--foreground))' },
  });
  edges.push({ id: 'e-origen-lot', source: 'origen', target: lote.id, style: { stroke: 'hsl(var(--border))' }, markerEnd: { type: MarkerType.ArrowClosed, width: 8, height: 8 } });

  lote.logistica.etapas.forEach((etapa, i) => {
    const prevId = i === 0 ? lote.id : `etapa-${i - 1}`;
    const id = `etapa-${i}`;
    const type = etapa.estado === 'completado' ? 'EtapaDone' : etapa.estado === 'en_curso' ? 'EtapaCurrent' : 'EtapaPending';
    nodes.push({
      id,
      position: { x: sx + (i + 1) * sx, y },
      data: { label: etapa.nombre, entityType: type },
      style: nodeStyle(type),
    });
    edges.push({ id: `e-${prevId}-${id}`, source: prevId, target: id, style: { stroke: 'hsl(var(--border))' }, markerEnd: { type: MarkerType.ArrowClosed, width: 8, height: 8 } });
  });

  const lastEtapa = lote.logistica.etapas.length - 1;
  const lastId = lastEtapa >= 0 ? `etapa-${lastEtapa}` : lote.id;
  nodes.push({
    id: 'destino',
    position: { x: sx + (lote.logistica.etapas.length + 1) * sx, y },
    data: { label: sucDestino?.nombre.replace('Planta ', '').replace('CD ', '') ?? lote.sucursalDestinoId, entityType: 'Sucursal' },
    style: nodeStyle('Sucursal'),
  });
  edges.push({ id: 'e-destino', source: lastId, target: 'destino', style: { stroke: 'hsl(var(--border))' }, markerEnd: { type: MarkerType.ArrowClosed, width: 8, height: 8 } });

  return { nodes, edges };
}

interface ExternalOntologySliceProps {
  lote: Lote;
  sucursales: Sucursal[];
  className?: string;
}

export function ExternalOntologySlice({ lote, sucursales, className = '' }: ExternalOntologySliceProps) {
  const { nodes: initialNodes, edges: initialEdges } = useMemo(
    () => buildExternalSlice(lote, sucursales),
    [lote, sucursales]
  );
  const [nodes, , onNodesChange] = useNodesState(initialNodes);
  const [edges, , onEdgesChange] = useEdgesState(initialEdges);

  return (
    <div className={`h-[260px] rounded-lg border bg-card overflow-hidden ${className}`}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        fitView
        fitViewOptions={{ padding: 0.2 }}
        minZoom={0.3}
        maxZoom={1.5}
      >
        <Controls position="bottom-left" className="!rounded-lg !border !shadow-sm !bg-card !text-xs" />
        <Background color="hsl(var(--border))" gap={20} />
        <MiniMap
          nodeColor={n => nodeColors[(n.data as { entityType?: string })?.entityType ?? ''] ?? 'hsl(var(--muted-foreground))'}
          className="!rounded-lg !border !shadow-sm !bg-card"
          maskColor="rgba(0,0,0,0.05)"
        />
      </ReactFlow>
    </div>
  );
}
