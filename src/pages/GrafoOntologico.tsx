import { useCallback, useEffect, useMemo, useState } from 'react';
import { ReactFlow, Controls, Background, MiniMap, useNodesState, useEdgesState, addEdge, type Node, type Edge, type Connection, MarkerType, Panel } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { useNexo } from '@/data/store';
import { useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { X, Network, Zap, Eye, Link2, Trash2 } from 'lucide-react';

const entityColors: Record<string, string> = {
  Material: '#0E7C61',
  Proveedor: '#0F2A5A',
  Producto: '#5E60CE',
  OrdenProduccion: '#f59e0b',
  Lote: '#06b6d4',
  Cliente: '#ec4899',
  Sucursal: '#8b5cf6',
};

const entityFilters = ['Material', 'Proveedor', 'Producto', 'OrdenProduccion', 'Lote', 'Cliente', 'Sucursal'];

function buildGraphData(state: any, activeFilters: string[]) {
  const nodes: Node[] = [];
  const edges: Edge[] = [];
  let y = 0;

  const addNode = (id: string, label: string, type: string, x: number, yPos: number) => {
    if (!activeFilters.includes(type)) return;
    nodes.push({
      id, position: { x: x + (Math.random() - 0.5) * 60, y: yPos + (Math.random() - 0.5) * 40 },
      data: { label, entityType: type },
      style: { background: entityColors[type], color: '#fff', border: 'none', borderRadius: 8, padding: '6px 12px', fontSize: 11, fontWeight: 500, minWidth: 100, textAlign: 'center' as const },
    });
  };

  // Add nodes
  state.proveedores.slice(0, 6).forEach((p: any, i: number) => { addNode(p.id, p.nombre.split(' ').slice(0, 2).join(' '), 'Proveedor', 50, i * 100); });
  state.materiales.slice(0, 10).forEach((m: any, i: number) => { addNode(m.id, m.nombre.split(' ').slice(0, 2).join(' '), 'Material', 350, i * 80); });
  state.productos.slice(0, 8).forEach((p: any, i: number) => { addNode(p.id, p.nombre.split(' ').slice(0, 3).join(' '), 'Producto', 650, i * 90); });
  state.ordenesProduccion.slice(0, 6).forEach((o: any, i: number) => { addNode(o.id, o.id, 'OrdenProduccion', 950, i * 100 + 50); });
  state.lotes.slice(0, 8).forEach((l: any, i: number) => { addNode(l.id, l.id, 'Lote', 1200, i * 80 + 20); });
  state.sucursales.slice(0, 4).forEach((s: any, i: number) => { addNode(s.id, s.nombre.replace('Planta ', '').replace('CD ', ''), 'Sucursal', 1500, i * 120 + 100); });
  state.clientes.slice(0, 4).forEach((c: any, i: number) => { addNode(c.id, c.nombre.split(' ').slice(0, 2).join(' '), 'Cliente', 1500, i * 120 + 500); });

  // Add edges
  const nodeIds = new Set(nodes.map(n => n.id));
  state.materiales.slice(0, 10).forEach((m: any) => {
    if (nodeIds.has(m.proveedorId) && nodeIds.has(m.id)) {
      edges.push({ id: `${m.proveedorId}-${m.id}`, source: m.proveedorId, target: m.id, animated: false, style: { stroke: '#94a3b8', strokeWidth: 1 }, markerEnd: { type: MarkerType.ArrowClosed, width: 8, height: 8 } });
    }
  });
  state.productos.slice(0, 8).forEach((p: any) => {
    p.bom.forEach((b: any) => {
      if (nodeIds.has(b.materialId) && nodeIds.has(p.id)) {
        edges.push({ id: `${b.materialId}-${p.id}`, source: b.materialId, target: p.id, style: { stroke: '#94a3b8', strokeWidth: 1 }, markerEnd: { type: MarkerType.ArrowClosed, width: 8, height: 8 } });
      }
    });
  });
  state.ordenesProduccion.slice(0, 6).forEach((o: any) => {
    if (nodeIds.has(o.productoId) && nodeIds.has(o.id)) {
      edges.push({ id: `${o.productoId}-${o.id}`, source: o.productoId, target: o.id, style: { stroke: '#94a3b8', strokeWidth: 1 }, markerEnd: { type: MarkerType.ArrowClosed, width: 8, height: 8 } });
    }
    if (nodeIds.has(o.id) && nodeIds.has(o.sucursalId)) {
      edges.push({ id: `${o.id}-${o.sucursalId}`, source: o.id, target: o.sucursalId, style: { stroke: '#94a3b8', strokeWidth: 1 }, markerEnd: { type: MarkerType.ArrowClosed, width: 8, height: 8 } });
    }
  });
  state.lotes.slice(0, 8).forEach((l: any) => {
    if (nodeIds.has(l.ordenProduccionId) && nodeIds.has(l.id)) {
      edges.push({ id: `${l.ordenProduccionId}-${l.id}`, source: l.ordenProduccionId, target: l.id, style: { stroke: '#94a3b8', strokeWidth: 1 }, markerEnd: { type: MarkerType.ArrowClosed, width: 8, height: 8 } });
    }
  });

  return { nodes, edges };
}

export default function GrafoOntologico() {
  const { state } = useNexo();
  const location = useLocation();
  const [activeFilters, setActiveFilters] = useState<string[]>(entityFilters);
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);
  const [selectedEdge, setSelectedEdge] = useState<Edge | null>(null);
  const [impactMode, setImpactMode] = useState(false);

  const { nodes: initialNodes, edges: initialEdges } = useMemo(
    () => buildGraphData(state, activeFilters), [state, activeFilters]
  );
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  // Update nodes when filters change
  useMemo(() => {
    const { nodes: n, edges: e } = buildGraphData(state, activeFilters);
    setNodes(n);
    setEdges(e);
  }, [activeFilters]);

  const toggleFilter = (f: string) => {
    setActiveFilters(prev => prev.includes(f) ? prev.filter(x => x !== f) : [...prev, f]);
  };

  const onNodeClick = useCallback((_: any, node: Node) => {
    setSelectedNode(node);
    setSelectedEdge(null);
  }, []);

  const onEdgeClick = useCallback((_: any, edge: Edge) => {
    setSelectedEdge(edge);
    setSelectedNode(null);
  }, []);

  const onConnect = useCallback((params: Connection) => {
    setEdges(eds =>
      addEdge(
        {
          ...params,
          style: { stroke: '#94a3b8', strokeWidth: 1 },
          markerEnd: { type: MarkerType.ArrowClosed, width: 8, height: 8 },
        },
        eds
      )
    );
  }, [setEdges]);

  const onRemoveEdge = useCallback(() => {
    if (selectedEdge) {
      setEdges(eds => eds.filter(e => e.id !== selectedEdge.id));
      setSelectedEdge(null);
    }
  }, [selectedEdge, setEdges]);

  // Limpiar selectedEdge si la arista fue eliminada por teclado
  useEffect(() => {
    if (selectedEdge && !edges.some(e => e.id === selectedEdge.id)) {
      setSelectedEdge(null);
    }
  }, [edges, selectedEdge]);

  return (
    <div className="flex flex-col gap-4 h-[calc(100vh-8rem)]">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold flex items-center gap-2"><Network className="h-5 w-5 text-nexo-ia" /> Grafo Ontológico</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Visualización de relaciones entre entidades</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] text-muted-foreground hidden sm:inline">
            <Link2 className="inline h-3 w-3 mr-0.5" /> Arrastra entre nodos para conectar · Supr para eliminar
          </span>
          <Button
            variant={impactMode ? 'default' : 'outline'}
            size="sm"
            className="h-8 text-xs gap-1.5"
            onClick={() => setImpactMode(!impactMode)}
          >
            <Zap className="h-3 w-3" /> Modo Impacto
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-2 flex-wrap">
        {entityFilters.map(f => (
          <Badge
            key={f}
            variant={activeFilters.includes(f) ? 'default' : 'outline'}
            className="cursor-pointer text-[10px] h-6"
            style={activeFilters.includes(f) ? { backgroundColor: entityColors[f] } : {}}
            onClick={() => toggleFilter(f)}
          >
            {f}
          </Badge>
        ))}
      </div>

      <div className="flex-1 relative rounded-xl border bg-card overflow-hidden">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onNodeClick={onNodeClick}
          onEdgeClick={onEdgeClick}
          onConnect={onConnect}
          fitView
          minZoom={0.3}
          maxZoom={2}
        >
          <Controls position="bottom-left" className="!rounded-lg !border !shadow-sm" />
          <Background color="hsl(var(--border))" gap={20} />
          <MiniMap
            nodeColor={(n) => entityColors[(n.data as any)?.entityType] || '#94a3b8'}
            className="!rounded-lg !border !shadow-sm"
            maskColor="rgba(0,0,0,0.05)"
          />
        </ReactFlow>

        {/* Sidepanel */}
        {(selectedNode || selectedEdge) && (
          <div className="absolute right-0 top-0 h-full w-80 border-l bg-card shadow-lg z-10">
            <div className="flex items-center justify-between border-b p-3">
              <div className="flex items-center gap-2">
                {selectedNode ? (
                  <>
                    <Eye className="h-4 w-4" />
                    <span className="text-sm font-semibold">{(selectedNode.data as any).label}</span>
                  </>
                ) : (
                  <>
                    <Link2 className="h-4 w-4" />
                    <span className="text-sm font-semibold">Relación</span>
                  </>
                )}
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                onClick={() => { setSelectedNode(null); setSelectedEdge(null); }}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
            <ScrollArea className="h-[calc(100%-48px)] p-4">
              {selectedNode ? (
                <div className="flex flex-col gap-4 text-xs">
                  <div>
                    <span className="font-semibold text-muted-foreground">Tipo</span>
                    <Badge className="ml-2 text-[10px]" style={{ backgroundColor: entityColors[(selectedNode.data as any).entityType] }}>
                      {(selectedNode.data as any).entityType}
                    </Badge>
                  </div>
                  <div>
                    <span className="font-semibold text-muted-foreground">ID</span>
                    <p className="font-mono mt-0.5">{selectedNode.id}</p>
                  </div>
                  <div>
                    <span className="font-semibold text-muted-foreground">Relaciones</span>
                    <p className="mt-0.5">{edges.filter(e => e.source === selectedNode.id || e.target === selectedNode.id).length} conexiones</p>
                  </div>
                  <div className="border-t pt-3 flex flex-col gap-2">
                    <Button size="sm" variant="outline" className="text-xs h-7 w-full justify-start gap-2">
                      <Eye className="h-3 w-3" /> Ver trazabilidad
                    </Button>
                    <Button size="sm" variant="outline" className="text-xs h-7 w-full justify-start gap-2 text-nexo-simulation border-nexo-simulation/30">
                      <Zap className="h-3 w-3" /> Simular impacto
                    </Button>
                    <Button size="sm" variant="outline" className="text-xs h-7 w-full justify-start gap-2 text-nexo-ia border-nexo-ia/30">
                      <Network className="h-3 w-3" /> Consultar IA
                    </Button>
                  </div>
                </div>
              ) : selectedEdge ? (
                <div className="flex flex-col gap-4 text-xs">
                  <div>
                    <span className="font-semibold text-muted-foreground">Origen</span>
                    <p className="font-mono mt-0.5">{(nodes.find(n => n.id === selectedEdge.source)?.data as any)?.label ?? selectedEdge.source}</p>
                  </div>
                  <div>
                    <span className="font-semibold text-muted-foreground">Destino</span>
                    <p className="font-mono mt-0.5">{(nodes.find(n => n.id === selectedEdge.target)?.data as any)?.label ?? selectedEdge.target}</p>
                  </div>
                  <div className="border-t pt-3">
                    <Button
                      size="sm"
                      variant="outline"
                      className="text-xs h-7 w-full justify-start gap-2 text-destructive border-destructive/30 hover:bg-destructive/10"
                      onClick={onRemoveEdge}
                    >
                      <Trash2 className="h-3 w-3" /> Quitar relación
                    </Button>
                  </div>
                </div>
              ) : null}
            </ScrollArea>
          </div>
        )}
      </div>
    </div>
  );
}
