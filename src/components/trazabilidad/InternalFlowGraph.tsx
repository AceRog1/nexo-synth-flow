import { useMemo, useState } from 'react';
import { ReactFlow, Controls, Background, MiniMap, useNodesState, useEdgesState, type Node, type Edge, MarkerType } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import type { Lote, Material, Proveedor } from '@/data/types';

const nodeColors: Record<string, string> = {
  Supplier: 'hsl(218 70% 21%)',
  RawBatch: 'hsl(var(--nexo-simulation))',
  Lote: 'hsl(var(--nexo-ia))',
  Production: 'hsl(var(--nexo-warning))',
  QC: 'hsl(var(--nexo-risk))',
  Storage: 'hsl(var(--nexo-success))',
};

const nodeStyle = (type: string) => ({
  background: nodeColors[type],
  color: '#fff',
  border: 'none',
  borderRadius: 8,
  padding: '6px 12px',
  fontSize: 11,
  fontWeight: 500,
  minWidth: 90,
  textAlign: 'center' as const,
});

const lotStyle = (base: ReturnType<typeof nodeStyle>) => ({
  ...base,
  border: '2px solid hsl(var(--foreground))',
  boxShadow: '0 0 0 2px hsl(var(--nexo-ia))',
});

const edgeStyle = { stroke: 'hsl(var(--border))' as const };
const markerEnd = { type: MarkerType.ArrowClosed as const, width: 8, height: 8 };
const addEdge = (edges: Edge[], id: string, source: string, target: string) =>
  edges.push({ id, source, target, style: edgeStyle, markerEnd });

function hashLoteId(id: string): number {
  return id.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0);
}

function getVariantIndex(loteId: string): number {
  return hashLoteId(loteId) % 6;
}

/** Variante 0: Árbol clásico — Supplier → Raw → LOT → Prod | QC | Storage */
function buildTree(
  lote: Lote,
  proveedor: Proveedor | null,
  materiales: Material[]
): { nodes: Node[]; edges: Edge[] } {
  const nodes: Node[] = [];
  const edges: Edge[] = [];
  const vSep = 100;
  const matLabels = lote.trazabilidad.materialesConsumidos
    .map(m => { const mat = materiales.find(x => x.id === m.materialId); return mat ? `${mat.nombre.split(' ')[0]} (${m.cantidad})` : m.materialId; })
    .slice(0, 2);
  const rawLabel = matLabels.length > 0 ? matLabels.join(' + ') : 'Materiales';

  if (proveedor) {
    nodes.push({ id: 'supplier', position: { x: 300, y: 0 }, data: { label: proveedor.nombre.split(' ').slice(0, 2).join(' '), entityType: 'Supplier' }, style: nodeStyle('Supplier') });
  }
  nodes.push({ id: 'raw', position: { x: 280, y: proveedor ? vSep : 0 }, data: { label: rawLabel, entityType: 'RawBatch' }, style: nodeStyle('RawBatch') });
  if (proveedor) addEdge(edges, 'e-sup-raw', 'supplier', 'raw');

  nodes.push({ id: lote.id, position: { x: 280, y: (proveedor ? 2 : 1) * vSep }, data: { label: lote.id, entityType: 'Lote' }, style: lotStyle(nodeStyle('Lote')) });
  addEdge(edges, 'e-raw-lot', 'raw', lote.id);

  const prodY = (proveedor ? 3 : 2) * vSep;
  nodes.push({ id: 'prod', position: { x: 80, y: prodY }, data: { label: `Prod\n${lote.trazabilidad.produccion.maquina}`, entityType: 'Production' }, style: nodeStyle('Production') });
  nodes.push({ id: 'qc', position: { x: 280, y: prodY }, data: { label: `QC\n${lote.trazabilidad.calidad.resultado}`, entityType: 'QC' }, style: nodeStyle('QC') });
  nodes.push({ id: 'storage', position: { x: 480, y: prodY }, data: { label: `Almacén\n${lote.trazabilidad.almacen.ubicacion}`, entityType: 'Storage' }, style: nodeStyle('Storage') });
  addEdge(edges, 'e-lot-prod', lote.id, 'prod');
  addEdge(edges, 'e-lot-qc', lote.id, 'qc');
  addEdge(edges, 'e-lot-storage', lote.id, 'storage');

  return { nodes, edges };
}

/** Variante 1: Línea recta — todo en secuencia */
function buildLinear(
  lote: Lote,
  proveedor: Proveedor | null,
  materiales: Material[]
): { nodes: Node[]; edges: Edge[] } {
  const nodes: Node[] = [];
  const edges: Edge[] = [];
  const dx = 180;
  let x = 0;

  if (proveedor) {
    nodes.push({ id: 'supplier', position: { x, y: 80 }, data: { label: proveedor.nombre.split(' ').slice(0, 2).join(' '), entityType: 'Supplier' }, style: nodeStyle('Supplier') });
    x += dx;
  }

  const rawLabel = lote.trazabilidad.materialesConsumidos.length > 0 ? 'Materias primas' : 'Materiales';
  nodes.push({ id: 'raw', position: { x, y: 80 }, data: { label: rawLabel, entityType: 'RawBatch' }, style: nodeStyle('RawBatch') });
  if (proveedor) addEdge(edges, 'e1', 'supplier', 'raw');
  x += dx;

  nodes.push({ id: lote.id, position: { x, y: 80 }, data: { label: lote.id, entityType: 'Lote' }, style: lotStyle(nodeStyle('Lote')) });
  addEdge(edges, 'e2', 'raw', lote.id);
  x += dx;

  nodes.push({ id: 'prod', position: { x, y: 80 }, data: { label: `Prod\n${lote.trazabilidad.produccion.maquina}`, entityType: 'Production' }, style: nodeStyle('Production') });
  addEdge(edges, 'e3', lote.id, 'prod');
  x += dx;

  nodes.push({ id: 'qc', position: { x, y: 80 }, data: { label: `QC\n${lote.trazabilidad.calidad.resultado}`, entityType: 'QC' }, style: nodeStyle('QC') });
  addEdge(edges, 'e4', 'prod', 'qc');
  x += dx;

  nodes.push({ id: 'storage', position: { x, y: 80 }, data: { label: `Almacén\n${lote.trazabilidad.almacen.ubicacion}`, entityType: 'Storage' }, style: nodeStyle('Storage') });
  addEdge(edges, 'e5', 'qc', 'storage');

  return { nodes, edges };
}

/** Variante 2: Materiales bifurcados — varios nodos de material → LOT → branches */
function buildBifurcated(
  lote: Lote,
  proveedor: Proveedor | null,
  materiales: Material[]
): { nodes: Node[]; edges: Edge[] } {
  const nodes: Node[] = [];
  const edges: Edge[] = [];
  const mats = lote.trazabilidad.materialesConsumidos.slice(0, 3);
  const vSep = 90;

  if (proveedor) {
    nodes.push({ id: 'supplier', position: { x: 250, y: 0 }, data: { label: proveedor.nombre.split(' ').slice(0, 2).join(' '), entityType: 'Supplier' }, style: nodeStyle('Supplier') });
  }

  mats.forEach((m, i) => {
    const mat = materiales.find(x => x.id === m.materialId);
    const label = mat ? `${mat.nombre.split(' ')[0]} (${m.cantidad})` : m.materialId;
    nodes.push({ id: `mat-${i}`, position: { x: 80 + i * 170, y: vSep }, data: { label, entityType: 'RawBatch' }, style: nodeStyle('RawBatch') });
    if (proveedor) addEdge(edges, `e-sup-${i}`, 'supplier', `mat-${i}`);
  });

  nodes.push({ id: lote.id, position: { x: 250, y: 2 * vSep }, data: { label: lote.id, entityType: 'Lote' }, style: lotStyle(nodeStyle('Lote')) });
  mats.forEach((_, i) => addEdge(edges, `e-mat-${i}`, `mat-${i}`, lote.id));

  const prodY = 3 * vSep;
  nodes.push({ id: 'prod', position: { x: 80, y: prodY }, data: { label: `Prod\n${lote.trazabilidad.produccion.maquina}`, entityType: 'Production' }, style: nodeStyle('Production') });
  nodes.push({ id: 'qc', position: { x: 250, y: prodY }, data: { label: `QC\n${lote.trazabilidad.calidad.resultado}`, entityType: 'QC' }, style: nodeStyle('QC') });
  nodes.push({ id: 'storage', position: { x: 420, y: prodY }, data: { label: `Almacén\n${lote.trazabilidad.almacen.ubicacion}`, entityType: 'Storage' }, style: nodeStyle('Storage') });
  addEdge(edges, 'e-lot-prod', lote.id, 'prod');
  addEdge(edges, 'e-lot-qc', lote.id, 'qc');
  addEdge(edges, 'e-lot-storage', lote.id, 'storage');

  return { nodes, edges };
}

/** Variante 3: Denso — más nodos y conexiones cruzadas */
function buildDense(
  lote: Lote,
  proveedores: Proveedor[],
  materiales: Material[]
): { nodes: Node[]; edges: Edge[] } {
  const nodes: Node[] = [];
  const edges: Edge[] = [];
  const mats = lote.trazabilidad.materialesConsumidos.slice(0, 3);
  const provs = proveedores.slice(0, 2);

  provs.forEach((p, i) => {
    nodes.push({ id: `sup-${i}`, position: { x: 50 + i * 120, y: 0 }, data: { label: p.nombre.split(' ').slice(0, 2).join(' '), entityType: 'Supplier' }, style: nodeStyle('Supplier') });
  });

  mats.forEach((m, i) => {
    const mat = materiales.find(x => x.id === m.materialId);
    const prov = mat ? proveedores.find(p => p.id === mat.proveedorId) : null;
    const label = mat ? `${mat.nombre.split(' ')[0]} (${m.cantidad})` : m.materialId;
    nodes.push({ id: `mat-${i}`, position: { x: 100 + i * 150, y: 90 }, data: { label, entityType: 'RawBatch' }, style: nodeStyle('RawBatch') });
    provs.forEach((_, j) => addEdge(edges, `e-${j}-${i}`, `sup-${j}`, `mat-${i}`));
  });

  nodes.push({ id: lote.id, position: { x: 250, y: 180 }, data: { label: lote.id, entityType: 'Lote' }, style: lotStyle(nodeStyle('Lote')) });
  mats.forEach((_, i) => addEdge(edges, `e-mat-lot-${i}`, `mat-${i}`, lote.id));

  nodes.push({ id: 'prod', position: { x: 50, y: 280 }, data: { label: `Prod\n${lote.trazabilidad.produccion.maquina}`, entityType: 'Production' }, style: nodeStyle('Production') });
  nodes.push({ id: 'qc', position: { x: 250, y: 280 }, data: { label: `QC\n${lote.trazabilidad.calidad.resultado}`, entityType: 'QC' }, style: nodeStyle('QC') });
  nodes.push({ id: 'storage', position: { x: 450, y: 280 }, data: { label: `Almacén\n${lote.trazabilidad.almacen.ubicacion}`, entityType: 'Storage' }, style: nodeStyle('Storage') });
  addEdge(edges, 'e-lot-prod', lote.id, 'prod');
  addEdge(edges, 'e-lot-qc', lote.id, 'qc');
  addEdge(edges, 'e-lot-storage', lote.id, 'storage');
  addEdge(edges, 'e-qc-storage', 'qc', 'storage');

  return { nodes, edges };
}

/** Variante 4: Simple — línea mínima */
function buildSimple(
  lote: Lote,
  materiales: Material[]
): { nodes: Node[]; edges: Edge[] } {
  const nodes: Node[] = [];
  const edges: Edge[] = [];
  const dx = 220;

  const rawLabel = lote.trazabilidad.materialesConsumidos.length > 0 ? 'Materias primas' : 'Raw';
  nodes.push({ id: 'raw', position: { x: 0, y: 100 }, data: { label: rawLabel, entityType: 'RawBatch' }, style: nodeStyle('RawBatch') });
  nodes.push({ id: lote.id, position: { x: dx, y: 100 }, data: { label: lote.id, entityType: 'Lote' }, style: lotStyle(nodeStyle('Lote')) });
  nodes.push({ id: 'storage', position: { x: 2 * dx, y: 100 }, data: { label: `Almacén\n${lote.trazabilidad.almacen.ubicacion}`, entityType: 'Storage' }, style: nodeStyle('Storage') });
  addEdge(edges, 'e1', 'raw', lote.id);
  addEdge(edges, 'e2', lote.id, 'storage');

  return { nodes, edges };
}

/** Variante 5: Diamante — Raw se bifurca en 2, convergen en LOT */
function buildDiamond(
  lote: Lote,
  proveedor: Proveedor | null,
  materiales: Material[]
): { nodes: Node[]; edges: Edge[] } {
  const nodes: Node[] = [];
  const edges: Edge[] = [];

  if (proveedor) {
    nodes.push({ id: 'supplier', position: { x: 260, y: 0 }, data: { label: proveedor.nombre.split(' ').slice(0, 2).join(' '), entityType: 'Supplier' }, style: nodeStyle('Supplier') });
  }

  nodes.push({ id: 'raw', position: { x: 260, y: 80 }, data: { label: 'Materias primas', entityType: 'RawBatch' }, style: nodeStyle('RawBatch') });
  if (proveedor) addEdge(edges, 'e-sup-raw', 'supplier', 'raw');

  nodes.push({ id: 'pre-a', position: { x: 120, y: 160 }, data: { label: 'Prep A', entityType: 'RawBatch' }, style: nodeStyle('RawBatch') });
  nodes.push({ id: 'pre-b', position: { x: 400, y: 160 }, data: { label: 'Prep B', entityType: 'RawBatch' }, style: nodeStyle('RawBatch') });
  addEdge(edges, 'e-raw-a', 'raw', 'pre-a');
  addEdge(edges, 'e-raw-b', 'raw', 'pre-b');

  nodes.push({ id: lote.id, position: { x: 260, y: 240 }, data: { label: lote.id, entityType: 'Lote' }, style: lotStyle(nodeStyle('Lote')) });
  addEdge(edges, 'e-a-lot', 'pre-a', lote.id);
  addEdge(edges, 'e-b-lot', 'pre-b', lote.id);

  nodes.push({ id: 'prod', position: { x: 100, y: 340 }, data: { label: `Prod\n${lote.trazabilidad.produccion.maquina}`, entityType: 'Production' }, style: nodeStyle('Production') });
  nodes.push({ id: 'qc', position: { x: 260, y: 340 }, data: { label: `QC\n${lote.trazabilidad.calidad.resultado}`, entityType: 'QC' }, style: nodeStyle('QC') });
  nodes.push({ id: 'storage', position: { x: 420, y: 340 }, data: { label: `Almacén`, entityType: 'Storage' }, style: nodeStyle('Storage') });
  addEdge(edges, 'e-lot-prod', lote.id, 'prod');
  addEdge(edges, 'e-lot-qc', lote.id, 'qc');
  addEdge(edges, 'e-lot-storage', lote.id, 'storage');

  return { nodes, edges };
}

function buildInternalGraph(
  lote: Lote,
  proveedor: Proveedor | null,
  materiales: Material[],
  proveedores: Proveedor[]
): { nodes: Node[]; edges: Edge[] } {
  const variant = getVariantIndex(lote.id);
  switch (variant) {
    case 0: return buildTree(lote, proveedor, materiales);
    case 1: return buildLinear(lote, proveedor, materiales);
    case 2: return buildBifurcated(lote, proveedor, materiales);
    case 3: return buildDense(lote, proveedores, materiales);
    case 4: return buildSimple(lote, materiales);
    case 5: return buildDiamond(lote, proveedor, materiales);
    default: return buildTree(lote, proveedor, materiales);
  }
}

interface InternalFlowGraphProps {
  lote: Lote;
  proveedor: Proveedor | null;
  materiales: Material[];
  proveedores: Proveedor[];
  compact?: boolean;
  className?: string;
}

export function InternalFlowGraph({ lote, proveedor, materiales, proveedores, compact = false, className = '' }: InternalFlowGraphProps) {
  const { nodes: initialNodes, edges: initialEdges } = useMemo(
    () => buildInternalGraph(lote, proveedor, materiales, proveedores),
    [lote, proveedor, materiales, proveedores]
  );
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);
  const height = compact ? 200 : 360;

  // Cuando cambia el lote, sincronizamos nodos y aristas
  useMemo(() => {
    setNodes(initialNodes);
    setEdges(initialEdges);
    setSelectedNode(null);
  }, [initialNodes, initialEdges, setNodes, setEdges]);

  const relatedInfo = useMemo(() => {
    if (!selectedNode) return { degree: 0, vecinos: [] as { id: string; label: string }[] };
    const relEdges = edges.filter(e => e.source === selectedNode.id || e.target === selectedNode.id);
    const vecinosMap = new Map<string, { id: string; label: string }>();
    relEdges.forEach(e => {
      const otherId = e.source === selectedNode.id ? e.target : e.source;
      const n = nodes.find(nn => nn.id === otherId);
      if (n) {
        const label = (n.data as any)?.label ?? n.id;
        vecinosMap.set(otherId, { id: otherId, label });
      }
    });
    return { degree: relEdges.length, vecinos: Array.from(vecinosMap.values()) };
  }, [selectedNode, nodes, edges]);

  return (
    <div className={`rounded-lg border bg-card overflow-hidden flex ${className}`} style={{ height }}>
      <div className="flex-1">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onNodeClick={(_, node) => setSelectedNode(node)}
          onPaneClick={() => setSelectedNode(null)}
          fitView
          fitViewOptions={{ padding: compact ? 0.1 : 0.2 }}
          minZoom={compact ? 0.5 : 0.4}
          maxZoom={compact ? 1.2 : 1.5}
        >
          <Background color="hsl(var(--border))" gap={20} />
          {!compact && (
            <>
              <Controls position="bottom-left" className="!rounded-lg !border !shadow-sm !bg-card !text-xs" />
              <MiniMap
                nodeColor={n => nodeColors[(n.data as { entityType?: string })?.entityType ?? ''] ?? 'hsl(var(--muted-foreground))'}
                className="!rounded-lg !border !shadow-sm !bg-card"
                maskColor="rgba(0,0,0,0.05)"
              />
            </>
          )}
        </ReactFlow>
      </div>

      {!compact && selectedNode && (
        <div className="w-64 border-l bg-card px-3 py-3 text-xs flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-[11px]">Nodo seleccionado</span>
            <button
              type="button"
              onClick={() => setSelectedNode(null)}
              className="text-[10px] text-muted-foreground hover:text-foreground"
            >
              Limpiar
            </button>
          </div>
          <div>
            <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wide">Tipo</p>
            <p className="text-xs mt-0.5">
              {(selectedNode.data as any)?.entityType ?? '—'}
            </p>
          </div>
          <div>
            <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wide">Label</p>
            <p className="text-xs mt-0.5">
              {(selectedNode.data as any)?.label ?? selectedNode.id}
            </p>
          </div>
          <div>
            <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wide">ID</p>
            <p className="text-[11px] mt-0.5 font-mono break-all">
              {selectedNode.id}
            </p>
          </div>
          <div>
            <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wide">Relaciones</p>
            <p className="text-[11px] mt-0.5 mb-1">
              {relatedInfo.degree} enlaces
            </p>
            <ul className="space-y-1 max-h-24 overflow-auto pr-1">
              {relatedInfo.vecinos.map(v => (
                <li key={v.id} className="text-[11px] text-muted-foreground">
                  • {v.label}
                </li>
              ))}
              {relatedInfo.vecinos.length === 0 && (
                <li className="text-[11px] text-muted-foreground">Sin vecinos directos</li>
              )}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
