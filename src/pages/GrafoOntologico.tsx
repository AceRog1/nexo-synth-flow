import { useCallback, useEffect, useMemo, useState } from 'react';
import { 
  ReactFlow, 
  Controls, 
  Background, 
  MiniMap, 
  useNodesState, 
  useEdgesState, 
  addEdge, 
  type Node, 
  type Edge, 
  type Connection, 
  MarkerType, 
  Panel,
  BackgroundVariant
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { useNexo } from '@/data/store';
import { useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { X, Network, Zap, Eye, Link2, Trash2, Factory, Package, Truck, UserCheck, MapPin } from 'lucide-react';

const entityColors: Record<string, string> = {
  Material: '#0E7C61',
  Proveedor: '#0F2A5A',
  Producto: '#5E60CE',
  OrdenProduccion: '#f59e0b',
  Lote: '#06b6d4',
  Cliente: '#ec4899',
  Sucursal: '#8b5cf6',
};

const entityFilters = ['Proveedor', 'Material', 'Producto', 'OrdenProduccion', 'Lote', 'Sucursal', 'Cliente'];

// Configuración de Layout para el impacto visual
const COLUMN_WIDTH = 320;
const VERTICAL_GAP = 90;

function buildGraphData(state: any, activeFilters: string[], impactMode: boolean) {
  const nodes: Node[] = [];
  const edges: Edge[] = [];

  // 1. Filtrar y organizar datos por columnas
  const dataMap = {
    Proveedor: state.proveedores.slice(0, 6),
    Material: state.materiales.slice(0, 10),
    Producto: state.productos.slice(0, 8),
    OrdenProduccion: state.ordenesProduccion.slice(0, 6),
    Lote: state.lotes.slice(0, 8),
    Sucursal: state.sucursales.slice(0, 4),
    Cliente: state.clientes.slice(0, 4),
  };

  // Helper para añadir nodos con posicionamiento centrado
  const addNode = (id: string, label: string, type: string, colIndex: number, rowIndex: number, totalInCol: number) => {
    if (!activeFilters.includes(type)) return;

    // Calculamos el offset vertical para que la columna esté centrada en el eje Y
    const colHeight = (totalInCol - 1) * VERTICAL_GAP;
    const yPos = (rowIndex * VERTICAL_GAP) - (colHeight / 2);

    nodes.push({
      id,
      position: { x: colIndex * COLUMN_WIDTH, y: yPos },
      data: { label, entityType: type },
      // Estilo mejorado: Bordes sutiles y sombras
      style: { 
        background: entityColors[type], 
        color: '#fff', 
        border: '1px solid rgba(255,255,255,0.15)', 
        borderRadius: '10px', 
        padding: '10px 14px', 
        fontSize: '11px', 
        fontWeight: 600, 
        minWidth: 140, 
        textAlign: 'center',
        boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
      },
    });
  };

  // 2. Generar Nodos por columnas (siguiendo el flujo lógico de Supply Chain)
  entityFilters.forEach((type, colIndex) => {
    const items = (dataMap as any)[type] || [];
    items.forEach((item: any, rowIndex: number) => {
      let label = item.nombre || item.id;
      if (type === 'Sucursal') label = label.replace('Planta ', '').replace('CD ', '');
      if (label.length > 20) label = label.split(' ').slice(0, 2).join(' ') + '...';
      
      addNode(item.id, label, type, colIndex, rowIndex, items.length);
    });
  });

  // 3. Generar Edges con estilo "Smoothstep" para evitar cruces bruscos
  const nodeIds = new Set(nodes.map(n => n.id));
  const edgeStyle = {
    type: 'smoothstep',
    animated: impactMode, // Animación solo si el modo impacto está activo
    style: { stroke: impactMode ? '#10b981' : '#94a3b8', strokeWidth: impactMode ? 2 : 1.2 },
    markerEnd: { type: MarkerType.ArrowClosed, width: 10, height: 10, color: impactMode ? '#10b981' : '#94a3b8' }
  };

  // Relaciones: Proveedor -> Material
  state.materiales.forEach((m: any) => {
    if (nodeIds.has(m.proveedorId) && nodeIds.has(m.id)) {
      edges.push({ id: `e-${m.proveedorId}-${m.id}`, source: m.proveedorId, target: m.id, ...edgeStyle });
    }
  });

  // Material -> Producto
  state.productos.forEach((p: any) => {
    p.bom?.forEach((b: any) => {
      if (nodeIds.has(b.materialId) && nodeIds.has(p.id)) {
        edges.push({ id: `e-${b.materialId}-${p.id}`, source: b.materialId, target: p.id, ...edgeStyle });
      }
    });
  });

  // Producto -> OrdenProduccion
  state.ordenesProduccion.forEach((o: any) => {
    if (nodeIds.has(o.productoId) && nodeIds.has(o.id)) {
      edges.push({ id: `e-${o.productoId}-${o.id}`, source: o.productoId, target: o.id, ...edgeStyle });
    }
    // OrdenProduccion -> Sucursal
    if (nodeIds.has(o.id) && nodeIds.has(o.sucursalId)) {
      edges.push({ id: `e-${o.id}-${o.sucursalId}`, source: o.id, target: o.sucursalId, ...edgeStyle });
    }
  });

  // OrdenProduccion -> Lote
  state.lotes.forEach((l: any) => {
    if (nodeIds.has(l.ordenProduccionId) && nodeIds.has(l.id)) {
      edges.push({ id: `e-${l.ordenProduccionId}-${l.id}`, source: l.ordenProduccionId, target: l.id, ...edgeStyle });
    }
  });

  return { nodes, edges };
}

export default function GrafoOntologico() {
  const { state } = useNexo();
  const [activeFilters, setActiveFilters] = useState<string[]>(entityFilters);
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);
  const [selectedEdge, setSelectedEdge] = useState<Edge | null>(null);
  const [impactMode, setImpactMode] = useState(false);

  const { nodes: initialNodes, edges: initialEdges } = useMemo(
    () => buildGraphData(state, activeFilters, impactMode), [state, activeFilters, impactMode]
  );
  
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  useEffect(() => {
    const { nodes: n, edges: e } = buildGraphData(state, activeFilters, impactMode);
    setNodes(n);
    setEdges(e);
  }, [activeFilters, impactMode, state, setNodes, setEdges]);

  const onNodeClick = useCallback((_: any, node: Node) => {
    setSelectedNode(node);
    setSelectedEdge(null);
  }, []);

  return (
    <div className="flex flex-col gap-4 h-[calc(100vh-8rem)]">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold flex items-center gap-2 text-primary">
            <Network className="h-6 w-6 text-nexo-ia" /> Grafo Ontológico de Operaciones
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">Trazabilidad lógica de la cadena de suministro</p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant={impactMode ? 'default' : 'outline'}
            size="sm"
            className={`h-9 text-xs gap-2 transition-all ${impactMode ? 'bg-green-600 hover:bg-green-700 animate-pulse' : ''}`}
            onClick={() => setImpactMode(!impactMode)}
          >
            <Zap className={`h-4 w-4 ${impactMode ? 'fill-current' : ''}`} /> 
            {impactMode ? 'Flujo Activo' : 'Modo Impacto'}
          </Button>
        </div>
      </div>

      <div className="flex gap-2 flex-wrap bg-secondary/20 p-2 rounded-lg border">
        {entityFilters.map(f => (
          <Badge
            key={f}
            variant={activeFilters.includes(f) ? 'default' : 'outline'}
            className="cursor-pointer text-[10px] h-7 px-3 transition-all hover:scale-105"
            style={activeFilters.includes(f) ? { backgroundColor: entityColors[f], borderColor: 'transparent' } : {}}
            onClick={() => setActiveFilters(prev => prev.includes(f) ? prev.filter(x => x !== f) : [...prev, f])}
          >
            {f}
          </Badge>
        ))}
      </div>

      <div className="flex-1 relative rounded-xl border bg-slate-50/50 dark:bg-slate-950/20 overflow-hidden shadow-inner">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onNodeClick={onNodeClick}
          fitView
          minZoom={0.2}
          maxZoom={1.5}
          // Mejoramos el comportamiento de los bordes
          defaultEdgeOptions={{ type: 'smoothstep' }}
        >
          <Controls position="bottom-left" />
          <Background variant={BackgroundVariant.Dots} gap={25} size={1} color="#cbd5e1" />
          <MiniMap
            nodeColor={(n) => entityColors[(n.data as any)?.entityType] || '#94a3b8'}
            className="!rounded-lg !border !shadow-md"
          />
        </ReactFlow>

        {/* Panel lateral de información - Mismo estilo que tenías pero más pulido */}
        {selectedNode && (
          <div className="absolute right-4 top-4 bottom-4 w-72 border bg-card/95 backdrop-blur-sm shadow-2xl z-10 rounded-xl overflow-hidden animate-in slide-in-from-right">
            <div className="flex items-center justify-between border-b p-4 bg-secondary/10">
              <div className="flex items-center gap-2">
                <Eye className="h-4 w-4 text-primary" />
                <span className="text-sm font-bold truncate">{(selectedNode.data as any).label}</span>
              </div>
              <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full" onClick={() => setSelectedNode(null)}>
                <X className="h-4 w-4" />
              </Button>
            </div>
            <ScrollArea className="h-full p-5">
              <div className="flex flex-col gap-5 text-xs">
                <div className="space-y-1">
                  <span className="text-[10px] uppercase tracking-wider font-bold text-muted-foreground">Categoría</span>
                  <div className="flex items-center gap-2">
                     <div className="w-3 h-3 rounded-full" style={{ background: entityColors[(selectedNode.data as any).entityType] }} />
                     <span className="text-sm font-medium">{(selectedNode.data as any).entityType}</span>
                  </div>
                </div>
                
                <div className="space-y-2 border-t pt-4">
                  <Button size="sm" variant="default" className="w-full justify-start gap-2 bg-nexo-ia hover:bg-nexo-ia/90">
                    <Eye className="h-3.5 w-3.5" /> Ver Trazabilidad Completa
                  </Button>
                  <Button size="sm" variant="outline" className="w-full justify-start gap-2">
                    <Zap className="h-3.5 w-3.5 text-amber-500" /> Analizar Cuellos de Botella
                  </Button>
                </div>
              </div>
            </ScrollArea>
          </div>
        )}
      </div>
    </div>
  );
}