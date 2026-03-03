```ts
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ReactFlow, Controls, Background, MiniMap,
  useNodesState, useEdgesState, addEdge,
  type Node, type Edge, type Connection,
  MarkerType, BackgroundVariant,
  Handle, Position, type NodeProps, type EdgeProps,
  getBezierPath, ReactFlowProvider, Panel,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { useNexo } from '@/data/store';
import {
  Network, Zap, Search, X, Link2, Trash2,
  AlertTriangle, Package, Factory, Truck,
  Users, MapPin, Database, GitBranch, Activity,
  Bell, ChevronRight, ChevronDown, Bot, Loader,
  CheckCircle, Layers, Route, Info,
} from 'lucide-react';

// ─── TOKENS ───────────────────────────────────────────────────────────────
const T = {
  canvas:      '#EFF3F7',
  panel:       '#FFFFFF',
  panelAlt:    '#F6F8FA',
  border:      '#D1DEE8',
  borderMed:   '#A8BFCE',
  text:        '#1A2B3C',
  textSub:     '#4A6070',
  textMuted:   '#8AA0B0',
  accent:      '#1B5EBF',
  accentBg:    '#EBF2FF',
  nexoGreen:   '#0E7C61',
  nexoGreenBg: '#E6F7F3',
  danger:      '#DC2626',
  dangerBg:    '#FEF2F2',
  warning:     '#D97706',
  warningBg:   '#FFFBEB',
  success:     '#059669',
  successBg:   '#ECFDF5',
  eProveedor: '#2563EB',
  eMaterial:  '#0E7F6A',
  eProducto:  '#7C3AED',
  eOrden:     '#D97706',
  eLote:      '#059669',
  eSucursal:  '#DC2626',
  eCliente:   '#EA580C',
  edge: {
    'Proveedor->Material':       '#3B82F6',
    'Material->Producto':        '#8B5CF6',
    'Producto->OrdenProduccion': '#F59E0B',
    'OrdenProduccion->Lote':     '#10B981',
    'OrdenProduccion->Sucursal': '#EF4444',
    'Lote->Sucursal':            '#06B6D4',
    'custom':                    '#A855F7',
  } as Record<string, string>,
};

const ENTITY_CFG: Record<string, { color: string; icon: any; colIndex: number }> = {
  Proveedor:       { color: T.eProveedor, icon: Truck,     colIndex: 0 },
  Material:        { color: T.eMaterial,  icon: Database,  colIndex: 1 },
  Producto:        { color: T.eProducto,  icon: Package,   colIndex: 2 },
  OrdenProduccion: { color: T.eOrden,     icon: Factory,   colIndex: 3 },
  Lote:            { color: T.eLote,      icon: GitBranch, colIndex: 4 },
  Sucursal:        { color: T.eSucursal,  icon: MapPin,    colIndex: 5 },
  Cliente:         { color: T.eCliente,   icon: Users,     colIndex: 6 },
};
const ENTITY_TYPES = Object.keys(ENTITY_CFG);

const RELATION_LABELS: Record<string, string> = {
  'Proveedor->Material':       'SUMINISTRA',
  'Material->Producto':        'COMPONE',
  'Producto->OrdenProduccion': 'GENERA',
  'OrdenProduccion->Lote':     'PRODUCE',
  'OrdenProduccion->Sucursal': 'ASIGNADA_A',
  'Lote->Sucursal':            'ENVIADO_A',
  'custom':                    'CUSTOM',
};

const COL_W = 390;
const ROW_H = 118;

// ─── CUSTOM NODE ─────────────────────────────────────────────────────────
function BPNode({ data, selected }: NodeProps) {
  const cfg = ENTITY_CFG[data.entityType as string];
  if (!cfg) return null;
  const Icon     = cfg.icon;
  const hasAlert = data.hasAlert as boolean;
  const metric   = data.metric as number | undefined;
  const dimmed   = data.dimmed as boolean;
  const lit      = data.highlighted as boolean;

  return (
    <div style={{
      width: 228,
      background: lit ? `${cfg.color}09` : T.panel,
      border: `1.5px solid ${lit || selected ? cfg.color : T.border}`,
      borderTop: `3px solid ${cfg.color}`,
      borderRadius: 3,
      fontFamily: "'IBM Plex Mono','Courier New',monospace",
      boxShadow: lit
        ? `0 0 0 2.5px ${cfg.color}30, 0 4px 22px ${cfg.color}22`
        : selected
          ? `0 0 0 2px ${cfg.color}22, 0 4px 14px rgba(0,0,0,0.1)`
          : `0 1px 4px rgba(0,0,0,0.07)`,
      opacity: dimmed ? 0.16 : 1,
      transition: 'all 0.18s ease',
      cursor: 'pointer',
      position: 'relative',
    }}>
      <Handle type="target" position={Position.Left} style={{
        background: cfg.color, border: `2px solid ${T.panel}`,
        width: 10, height: 10, left: -5, opacity: 1,
        boxShadow: `0 0 0 1px ${cfg.color}55`,
      }} />
      <Handle type="source" position={Position.Right} style={{
        background: cfg.color, border: `2px solid ${T.panel}`,
        width: 10, height: 10, right: -5, opacity: 1,
        boxShadow: `0 0 0 1px ${cfg.color}55`,
      }} />

      {hasAlert && (
        <div style={{
          position: 'absolute', top: -8, right: 8,
          background: T.danger, color: '#fff',
          fontSize: 7, fontWeight: 700, padding: '1px 5px', borderRadius: 2,
          letterSpacing: '0.06em',
        }}>ALERTA</div>
      )}

      {/* Header */}
      <div style={{
        padding: '5px 10px 4px', borderBottom: `1px solid ${T.border}`,
        background: `${cfg.color}0b`,
        display: 'flex', alignItems: 'center', gap: 6,
      }}>
        <div style={{
          width: 18, height: 18, borderRadius: 3,
          background: `${cfg.color}18`, border: `1px solid ${cfg.color}35`,
          display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
        }}>
          <Icon size={10} style={{ color: cfg.color }} />
        </div>
        <span style={{ fontSize: 8, color: cfg.color, fontWeight: 700, letterSpacing: '0.14em', flex: 1 }}>
          {data.entityType as string}
        </span>
        <span style={{ fontSize: 7, color: T.textMuted }}>{data.id as string}</span>
      </div>

      {/* Body */}
      <div style={{ padding: '7px 10px 6px' }}>
        <div style={{
          fontSize: 11, color: T.text, fontWeight: 600,
          lineHeight: 1.3, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
        }}>{data.label as string}</div>
        {data.subInfo && (
          <div style={{ fontSize: 8, color: T.textMuted, marginTop: 2, letterSpacing: '0.04em' }}>
            {data.subInfo as string}
          </div>
        )}
      </div>

      {/* Metric */}
      {metric !== undefined && (
        <div style={{ padding: '0 10px 7px', borderTop: `1px dashed ${T.border}`, paddingTop: 5 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 3 }}>
            <span style={{ fontSize: 7, color: T.textMuted, letterSpacing: '0.1em' }}>
              {data.metricLabel as string || 'NIVEL'}
            </span>
            <span style={{ fontSize: 7, fontWeight: 700, color: metric > 75 ? T.success : metric > 45 ? T.warning : T.danger }}>
              {metric}%
            </span>
          </div>
          <div style={{ height: 3, background: T.border }}>
            <div style={{
              height: '100%', width: `${metric}%`,
              background: metric > 75 ? T.success : metric > 45 ? T.warning : T.danger,
              transition: 'width 0.3s',
            }} />
          </div>
        </div>
      )}
    </div>
  );
}

// ─── CUSTOM EDGE ─────────────────────────────────────────────────────────
function BPEdge({
  id, sourceX, sourceY, targetX, targetY,
  sourcePosition, targetPosition, selected, data, markerEnd,
}: EdgeProps) {
  const [path, lx, ly] = getBezierPath({ sourceX, sourceY, sourcePosition, targetX, targetY, targetPosition });
  const relKey   = (data?.relType as string) || 'custom';
  const col      = T.edge[relKey] || T.edge['custom'];
  const lit      = data?.highlighted as boolean;
  const dim      = data?.dimmed as boolean;
  const isCustom = relKey === 'custom';
  const strokeW  = selected || lit ? 2.5 : 2;
  const opacity  = dim ? 0.06 : selected || lit ? 1 : 0.72;

  return (
    <>
      {/* Wide transparent hit area */}
      <path d={path} fill="none" stroke="transparent" strokeWidth={16} style={{ cursor: 'pointer' }} />
      {/* Glow */}
      {(selected || lit) && (
        <path d={path} fill="none" stroke={col} strokeWidth={7} strokeOpacity={0.13} />
      )}
      {/* Visible stroke */}
      <path
        id={id} d={path} fill="none"
        stroke={col} strokeWidth={strokeW} strokeOpacity={opacity}
        strokeDasharray={isCustom ? '6 3' : 'none'}
        markerEnd={markerEnd as string}
        style={{ transition: 'all 0.18s ease', cursor: 'pointer' }}
      />
      {/* Label on select */}
      {selected && (
        <foreignObject x={lx - 48} y={ly - 12} width={96} height={24} style={{ pointerEvents: 'none', overflow: 'visible' }}>
          <div style={{
            background: T.panel, border: `1.5px solid ${col}`,
            padding: '2px 7px', fontSize: 7.5, color: col,
            fontFamily: 'monospace', letterSpacing: '0.1em',
            textAlign: 'center', whiteSpace: 'nowrap',
            borderRadius: 2, fontWeight: 700,
            boxShadow: '0 2px 6px rgba(0,0,0,0.1)',
          }}>
            {RELATION_LABELS[relKey] || 'RELACIÓN'}
          </div>
        </foreignObject>
      )}
    </>
  );
}

const nodeTypes = { bp: BPNode };
const edgeTypes = { bp: BPEdge };

// ─── GRAPH BUILD ──────────────────────────────────────────────────────────
/**
 * Builds nodes and edges.
 * When highlightedOpId is set:
 *   - Computes the full path (proveedor→mat→prod→orden→lote→sucursal)
 *   - Marks path nodes as highlighted, non-path as dimmed
 *   - Marks path edges as highlighted, non-path as dimmed
 *   - ALSO injects any missing path edges (e.g. op→lote that might not be
 *     in the visible pool) so the flow is always fully connected.
 */
function buildGraph(state: any, filters: string[], highlightedOpId: string | null) {
  // ── 1. Compute path IDs ──────────────────────────────────────────────
  const pathNodeIds = new Set<string>();
  // Track explicit path edges as {src, tgt, relKey} so we can inject them
  const pathEdgeDefs: Array<{ src: string; tgt: string; relKey: string }> = [];

  if (highlightedOpId) {
    const op = state.ordenesProduccion.find((o: any) => o.id === highlightedOpId);
    if (op) {
      pathNodeIds.add(op.id);

      // Op → Sucursal
      if (op.sucursalId) {
        pathNodeIds.add(op.sucursalId);
        pathEdgeDefs.push({ src: op.id, tgt: op.sucursalId, relKey: 'OrdenProduccion->Sucursal' });
      }

      // Producto → Op
      if (op.productoId) {
        pathNodeIds.add(op.productoId);
        pathEdgeDefs.push({ src: op.productoId, tgt: op.id, relKey: 'Producto->OrdenProduccion' });

        const prod = state.productos.find((p: any) => p.id === op.productoId);
        if (prod?.bom) {
          for (const b of prod.bom) {
            pathNodeIds.add(b.materialId);
            pathEdgeDefs.push({ src: b.materialId, tgt: op.productoId, relKey: 'Material->Producto' });

            const mat = state.materiales.find((m: any) => m.id === b.materialId);
            if (mat?.proveedorId) {
              pathNodeIds.add(mat.proveedorId);
              pathEdgeDefs.push({ src: mat.proveedorId, tgt: mat.id, relKey: 'Proveedor->Material' });
            }
          }
        }
      }

      // Op → Lotes
      const opLotes = state.lotes.filter((l: any) => l.ordenProduccionId === op.id);
      for (const l of opLotes) {
        pathNodeIds.add(l.id);
        pathEdgeDefs.push({ src: op.id, tgt: l.id, relKey: 'OrdenProduccion->Lote' });
        if (l.sucursalDestinoId) {
          pathNodeIds.add(l.sucursalDestinoId);
          pathEdgeDefs.push({ src: l.id, tgt: l.sucursalDestinoId, relKey: 'Lote->Sucursal' });
        }
      }
    }
  }

  // ── 2. Build visible node pools ──────────────────────────────────────
  // When an op is highlighted we make sure all its path nodes are in the pool
  const pathArr = Array.from(pathNodeIds);

  const ensureInPool = (arr: any[], ids: string[], maxBase: number) => {
    const base = arr.slice(0, maxBase);
    const present = new Set(base.map((x: any) => x.id));
    const extras = ids
      .filter(id => !present.has(id))
      .map(id => arr.find((x: any) => x.id === id))
      .filter(Boolean);
    return [...base, ...extras];
  };

  const pool: Record<string, any[]> = {
    Proveedor:       ensureInPool(state.proveedores,       pathArr, 5),
    Material:        ensureInPool(state.materiales,        pathArr, 8),
    Produto:         [], // unused key guard
    Producto:        ensureInPool(state.productos,         pathArr, 7),
    OrdenProduccion: ensureInPool(state.ordenesProduccion, pathArr, 6),
    Lote:            ensureInPool(state.lotes,             pathArr, 7),
    Sucursal:        ensureInPool(state.sucursales,        pathArr, 4),
    Cliente:         ensureInPool(state.clientes,          pathArr, 4),
  };

  // ── 3. Build nodes ───────────────────────────────────────────────────
  const nodes: Node[] = [];

  ENTITY_TYPES.forEach((type) => {
    if (!filters.includes(type)) return;
    const cfg   = ENTITY_CFG[type];
    const items = pool[type] || [];
    const colH  = (items.length - 1) * ROW_H;

    items.forEach((item: any, ri: number) => {
      let label = item.nombre || item.id;
      if (label.length > 26) label = label.slice(0, 24) + '…';

      let metric: number | undefined, metricLabel = '', hasAlert = false, subInfo = '';

      if (type === 'Proveedor') {
        metric = item.confiabilidad; metricLabel = 'CONFIABILIDAD';
        hasAlert = item.esCritico;
        subInfo = `${item.pais} · ${item.leadTimeDias}d lead time`;
      }
      if (type === 'Material') {
        const pct = Math.round((item.stockActual / Math.max(1, item.stockMinimo * 3)) * 100);
        metric = Math.min(100, pct); metricLabel = 'STOCK';
        hasAlert = item.stockActual < item.stockMinimo;
        subInfo = `${item.stockActual} ${item.unidad} disponibles`;
      }
      if (type === 'OrdenProduccion') {
        metric = item.progreso; metricLabel = 'PROGRESO';
        hasAlert = item.estado === 'retrasada';
        subInfo = `${item.cantidad} uds · ${item.estado}`;
      }
      if (type === 'Lote') {
        hasAlert = item.trazabilidad?.calidad?.resultado === 'pendiente';
        subInfo  = `${item.cantidad} uds · ${item.estado}`;
      }
      if (type === 'Sucursal') subInfo = `${item.ciudad} · ${item.region}`;
      if (type === 'Producto')  subInfo = item.categoria;
      if (type === 'Cliente')   subInfo = item.ciudad;

      const inPath = highlightedOpId ? pathNodeIds.has(item.id) : false;
      const dimmed = highlightedOpId ? !inPath : false;

      nodes.push({
        id: item.id, type: 'bp',
        position: { x: cfg.colIndex * COL_W, y: ri * ROW_H - colH / 2 },
        data: { label, id: item.id, entityType: type, raw: item, metric, metricLabel, hasAlert, subInfo, highlighted: inPath, dimmed },
      });
    });
  });

  // ── 4. Build edges ───────────────────────────────────────────────────
  const edges: Edge[] = [];
  const nodeIds = new Set(nodes.map(n => n.id));
  const seen    = new Set<string>();

  // Path edge IDs (for quick lookup)
  const pathEdgeIds = new Set(
    pathEdgeDefs.map(d => `e__${d.src}__${d.tgt}`)
  );

  const mkEdge = (src: string, tgt: string, relKey: string, forceHighlight = false) => {
    const eid = `e__${src}__${tgt}`;
    if (seen.has(eid)) return;
    seen.add(eid);
    const col     = T.edge[relKey] || T.edge['custom'];
    const inPath  = forceHighlight || (highlightedOpId ? pathEdgeIds.has(eid) : false);
    const dimmed  = highlightedOpId ? !inPath : false;
    edges.push({
      id: eid, source: src, target: tgt, type: 'bp',
      data: { relType: relKey, highlighted: inPath, dimmed },
      markerEnd: { type: MarkerType.ArrowClosed, width: 10, height: 10, color: dimmed ? `${col}25` : col },
    });
  };

  // Standard edges from data
  state.materiales.forEach((m: any) => {
    if (nodeIds.has(m.proveedorId) && nodeIds.has(m.id))
      mkEdge(m.proveedorId, m.id, 'Proveedor->Material');
  });
  state.productos.forEach((p: any) => {
    p.bom?.forEach((b: any) => {
      if (nodeIds.has(b.materialId) && nodeIds.has(p.id))
        mkEdge(b.materialId, p.id, 'Material->Produto'); // will be matched by ENTITY label
    });
  });
  state.ordenesProduccion.forEach((o: any) => {
    if (nodeIds.has(o.productoId) && nodeIds.has(o.id))
      mkEdge(o.productoId, o.id, 'Producto->OrdenProduccion');
    if (nodeIds.has(o.id) && nodeIds.has(o.sucursalId))
      mkEdge(o.id, o.sucursalId, 'OrdenProduccion->Sucursal');
  });
  state.lotes.forEach((l: any) => {
    if (nodeIds.has(l.ordenProduccionId) && nodeIds.has(l.id))
      mkEdge(l.ordenProduccionId, l.id, 'OrdenProduccion->Lote');
    if (l.sucursalDestinoId && nodeIds.has(l.id) && nodeIds.has(l.sucursalDestinoId))
      mkEdge(l.id, l.sucursalDestinoId, 'Lote->Sucursal');
  });

  // Fix key for Material→Producto
  edges.forEach(e => {
    if ((e.data as any)?.relType === 'Material->Produto') {
      (e.data as any).relType = 'Material->Producto';
    }
  });

  // Inject any path edges not already present (e.g. lote→sucursal that wasn't in pool)
  if (highlightedOpId) {
    for (const def of pathEdgeDefs) {
      if (nodeIds.has(def.src) && nodeIds.has(def.tgt)) {
        const eid = `e__${def.src}__${def.tgt}`;
        if (!seen.has(eid)) {
          mkEdge(def.src, def.tgt, def.relKey, true);
        } else {
          // Update existing edge to be highlighted
          const existing = edges.find(e => e.id === eid);
          if (existing) {
            (existing.data as any).highlighted = true;
            (existing.data as any).dimmed = false;
            const col = T.edge[def.relKey] || T.edge['custom'];
            existing.markerEnd = { type: MarkerType.ArrowClosed, width: 10, height: 10, color: col };
          }
        }
      }
    }
  }

  return { nodes, edges };
}

// ─── STATS helpers ────────────────────────────────────────────────────────
function getRelCounts(edges: Edge[]) {
  const c: Record<string, number> = {};
  edges.forEach(e => {
    const k = (e.data?.relType as string) || 'custom';
    c[k] = (c[k] || 0) + 1;
  });
  return c;
}
function getEntityCounts(nodes: Node[]) {
  const c: Record<string, number> = {};
  nodes.forEach(n => {
    const t = n.data?.entityType as string;
    if (t) c[t] = (c[t] || 0) + 1;
  });
  return c;
}

// ─── COMBINED LEGEND ─────────────────────────────────────────────────────
function CombinedLegend({ nodes, edges }: { nodes: Node[]; edges: Edge[] }) {
  const [openN, setOpenN] = useState(true);
  const [openR, setOpenR] = useState(true);
  const nodeCounts = useMemo(() => getEntityCounts(nodes), [nodes]);
  const relCounts  = useMemo(() => getRelCounts(edges),   [edges]);
  const mono = { fontFamily: "'IBM Plex Mono',monospace" as const };

  return (
    <div style={{
      background: T.panel, border: `1px solid ${T.border}`, borderRadius: 3,
      minWidth: 202, boxShadow: '0 2px 10px rgba(0,0,0,0.07)', overflow: 'hidden',
    }}>
      {/* NODOS */}
      <button onClick={() => setOpenN(v => !v)} style={{
        width: '100%', padding: '6px 10px', background: T.panelAlt,
        border: 'none', borderBottom: `1px solid ${T.border}`,
        display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer',
      }}>
        <Layers size={9} style={{ color: T.accent }} />
        <span style={{ ...mono, fontSize: 8, color: T.textMuted, letterSpacing: '0.14em', flex: 1, textAlign: 'left' }}>
          NODOS
        </span>
        {openN ? <ChevronDown size={10} style={{ color: T.textMuted }} />
                : <ChevronRight size={10} style={{ color: T.textMuted }} />}
      </button>
      {openN && ENTITY_TYPES.map(type => {
        const cfg = ENTITY_CFG[type];
        const Icon = cfg.icon;
        return (
          <div key={type} style={{
            padding: '4px 10px', display: 'flex', alignItems: 'center', gap: 7,
            borderBottom: `1px solid ${T.canvas}`,
          }}>
            <Icon size={9} style={{ color: cfg.color, flexShrink: 0 }} />
            <span style={{ ...mono, fontSize: 9, color: T.textSub, flex: 1 }}>{type}</span>
            <span style={{ ...mono, fontSize: 9, color: T.text, fontWeight: 700 }}>{nodeCounts[type] || 0}</span>
          </div>
        );
      })}

      {/* RELACIONES */}
      <button onClick={() => setOpenR(v => !v)} style={{
        width: '100%', padding: '6px 10px', background: T.panelAlt,
        border: 'none',
        borderTop: openN ? `1px solid ${T.border}` : 'none',
        borderBottom: `1px solid ${T.border}`,
        display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer',
      }}>
        <GitBranch size={9} style={{ color: T.accent }} />
        <span style={{ ...mono, fontSize: 8, color: T.textMuted, letterSpacing: '0.14em', flex: 1, textAlign: 'left' }}>
          RELACIONES
        </span>
        {openR ? <ChevronDown size={10} style={{ color: T.textMuted }} />
                : <ChevronRight size={10} style={{ color: T.textMuted }} />}
      </button>
      {openR && Object.entries(RELATION_LABELS).map(([relKey, label]) => {
        const col   = T.edge[relKey] || T.edge['custom'];
        const count = relCounts[relKey] || 0;
        return (
          <div key={relKey} style={{
            padding: '4px 10px', display: 'flex', alignItems: 'center', gap: 8,
            borderBottom: `1px solid ${T.canvas}`,
          }}>
            <svg width={26} height={10} style={{ flexShrink: 0 }}>
              <line x1={0} y1={5} x2={18} y2={5} stroke={col} strokeWidth={2.5}
                strokeDasharray={relKey === 'custom' ? '5 3' : 'none'} />
              <polygon points="18,1.5 26,5 18,8.5" fill={col} />
            </svg>
            <span style={{ ...mono, fontSize: 8, color: T.textSub, flex: 1, letterSpacing: '0.06em' }}>{label}</span>
            <span style={{ ...mono, fontSize: 9, color: count > 0 ? T.text : T.textMuted, fontWeight: 700 }}>{count}</span>
          </div>
        );
      })}
    </div>
  );
}

// ─── ALERTS PANEL ─────────────────────────────────────────────────────────
const AI_TEXTS: Record<string, string> = {
  alta:  'Análisis IA: Atención inmediata requerida. El impacto puede propagarse a múltiples nodos aguas abajo. Se recomienda activar proveedor alternativo o reprogramar órdenes afectadas. El impacto financiero proyectado puede escalar un 35% si no se actúa en las próximas 48h.',
  media: 'Análisis IA: Situación bajo monitoreo activo. El riesgo es manejable con acciones correctivas estándar. Evaluar redistribución de stock desde sucursales con excedente. Probabilidad de impacto sistémico: 28% si la tendencia continúa.',
  baja:  'Análisis IA: Oportunidad identificada. La implementación proactiva de esta recomendación puede generar ahorro operativo sostenido. Revisar con el equipo de logística en el próximo ciclo de planificación.',
};
const SEV: Record<string, { color: string; bg: string; border: string }> = {
  alta:  { color: T.danger,  bg: T.dangerBg,  border: '#FECACA' },
  media: { color: T.warning, bg: T.warningBg, border: '#FDE68A' },
  baja:  { color: T.success, bg: T.successBg, border: '#A7F3D0' },
};

function AlertCard({ a, onAI, aiId, aiLoading }: { a: any; onAI: (id: string) => void; aiId: string | null; aiLoading: boolean }) {
  const [open, setOpen] = useState(false);
  const s    = SEV[a.severidad] || SEV.baja;
  const mono = { fontFamily: "'IBM Plex Mono',monospace" as const };
  return (
    <div style={{ borderBottom: `1px solid ${T.border}`, background: open ? `${s.color}04` : T.panel }}>
      <button onClick={() => setOpen(v => !v)} style={{
        width: '100%', padding: '10px 14px', background: 'none', border: 'none',
        display: 'flex', alignItems: 'flex-start', gap: 10, cursor: 'pointer', textAlign: 'left',
      }}>
        <div style={{ width: 22, height: 22, borderRadius: 3, background: s.bg, border: `1px solid ${s.border}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 1 }}>
          <AlertTriangle size={11} style={{ color: s.color }} />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ ...mono, fontSize: 9, color: T.text, fontWeight: 600, lineHeight: 1.4, marginBottom: 3 }}>{a.titulo}</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ ...mono, fontSize: 7, color: s.color, background: s.bg, padding: '1px 4px', borderRadius: 1, fontWeight: 700 }}>{(a.severidad || '').toUpperCase()}</span>
            <span style={{ ...mono, fontSize: 7, color: T.textMuted }}>{a.fecha}</span>
            {a.impactoFinanciero && (
              <span style={{ ...mono, fontSize: 7, color: a.impactoFinanciero > 0 ? T.danger : T.success, marginLeft: 'auto' }}>
                {a.impactoFinanciero > 0 ? '+' : ''}S/ {Math.abs(a.impactoFinanciero).toLocaleString()}
              </span>
            )}
          </div>
        </div>
        <ChevronRight size={11} style={{ color: T.textMuted, transform: open ? 'rotate(90deg)' : 'none', transition: 'transform 0.15s', flexShrink: 0 }} />
      </button>
      {open && (
        <div style={{ padding: '0 14px 14px', paddingLeft: 46 }}>
          <p style={{ ...mono, fontSize: 9, color: T.textSub, lineHeight: 1.65, margin: '0 0 10px' }}>{a.descripcion}</p>
          {aiId === a.id ? (
            <div style={{ padding: '10px 12px', background: T.accentBg, border: `1px solid ${T.accent}35`, borderRadius: 3 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 5 }}>
                <Bot size={11} style={{ color: T.accent }} />
                <span style={{ ...mono, fontSize: 8, color: T.accent, fontWeight: 700, letterSpacing: '0.1em' }}>ANÁLISIS IA</span>
              </div>
              <p style={{ ...mono, fontSize: 8.5, color: T.textSub, lineHeight: 1.6, margin: 0 }}>{AI_TEXTS[a.severidad] || AI_TEXTS.media}</p>
            </div>
          ) : aiLoading ? (
            <div style={{ padding: '8px 12px', background: T.panelAlt, border: `1px solid ${T.border}`, borderRadius: 3, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Loader size={10} style={{ color: T.accent, animation: 'spin 1s linear infinite' }} />
              <span style={{ ...mono, fontSize: 8, color: T.textMuted }}>Analizando con IA…</span>
            </div>
          ) : (
            <button onClick={() => onAI(a.id)} style={{ ...mono, display: 'flex', alignItems: 'center', gap: 6, fontSize: 8, color: T.accent, background: T.accentBg, border: `1px solid ${T.accent}40`, borderRadius: 2, padding: '5px 10px', cursor: 'pointer', fontWeight: 600 }}>
              <Bot size={11} /> ANALIZAR CON IA
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function AlertsPanel({ alerts, onClose }: { alerts: any[]; onClose: () => void }) {
  const [tab, setTab]    = useState<'todos'|'alta'|'media'|'baja'>('todos');
  const [aiId, setAiId]  = useState<string | null>(null);
  const [loading, setL]  = useState(false);
  const mono = { fontFamily: "'IBM Plex Mono',monospace" as const };
  const list = tab === 'todos' ? alerts : alerts.filter(a => a.severidad === tab);
  const runAI = (id: string) => { setL(true); setAiId(null); setTimeout(() => { setL(false); setAiId(id); }, 1100); };

  return (
    <div style={{ position: 'absolute', right: 0, top: 0, bottom: 0, width: 390, background: T.panel, borderLeft: `1px solid ${T.border}`, display: 'flex', flexDirection: 'column', zIndex: 30, boxShadow: '-6px 0 24px rgba(0,0,0,0.1)' }}>
      <div style={{ padding: '10px 14px', borderBottom: `1px solid ${T.border}`, background: T.panelAlt, display: 'flex', alignItems: 'center', gap: 8 }}>
        <Bell size={13} style={{ color: T.danger }} />
        <span style={{ ...mono, fontSize: 10, fontWeight: 700, color: T.text, letterSpacing: '0.12em', flex: 1 }}>ALERTAS · {alerts.length}</span>
        <span style={{ ...mono, fontSize: 8, background: T.dangerBg, color: T.danger, border: `1px solid #FECACA`, padding: '1px 6px', borderRadius: 2, fontWeight: 700 }}>
          {alerts.filter(a => a.severidad === 'alta').length} CRÍTICAS
        </span>
        <button onClick={onClose} style={{ background: 'none', border: 'none', color: T.textMuted, cursor: 'pointer', padding: 2 }}><X size={13} /></button>
      </div>
      <div style={{ display: 'flex', borderBottom: `1px solid ${T.border}` }}>
        {(['todos','alta','media','baja'] as const).map(f => (
          <button key={f} onClick={() => setTab(f)} style={{
            flex: 1, padding: '7px 4px', background: tab === f ? T.panel : T.panelAlt, border: 'none',
            borderBottom: tab === f ? `2px solid ${T.accent}` : `2px solid transparent`,
            ...mono, fontSize: 8, color: tab === f ? T.accent : T.textMuted,
            fontWeight: tab === f ? 700 : 400, cursor: 'pointer', letterSpacing: '0.1em',
          }}>
            {f.toUpperCase()}{f !== 'todos' && ` (${alerts.filter(a => a.severidad === f).length})`}
          </button>
        ))}
      </div>
      <div style={{ flex: 1, overflowY: 'auto' }}>
        {list.length === 0 && <div style={{ padding: 24, textAlign: 'center', color: T.textMuted, ...mono, fontSize: 10 }}>Sin alertas en esta categoría</div>}
        {list.map((a: any) => <AlertCard key={a.id} a={a} onAI={runAI} aiId={aiId} aiLoading={loading} />)}
      </div>
    </div>
  );
}

// ─── DETAIL PANEL ─────────────────────────────────────────────────────────
function DetailPanel({ node, edge, alerts, onClose, onDeleteEdge, onAddEdge, allNodes }: {
  node: Node | null; edge: Edge | null; alerts: any[];
  onClose: () => void; onDeleteEdge: (id: string) => void;
  onAddEdge: (s: string, t: string) => void; allNodes: Node[];
}) {
  const [connectTo, setConnectTo] = useState('');
  const [aiId, setAiId]  = useState<string | null>(null);
  const [loading, setL]  = useState(false);
  if (!node && !edge) return null;
  const mono = { fontFamily: "'IBM Plex Mono',monospace" as const };
  const runAI = (id: string) => { setL(true); setAiId(null); setTimeout(() => { setL(false); setAiId(id); }, 1100); };

  // ── Edge detail ─────────────────────────────────────────────────────
  if (edge) {
    const relKey = (edge.data?.relType as string) || 'custom';
    const col = T.edge[relKey] || T.edge['custom'];
    return (
      <aside style={{ ...panelBase, width: 270 }}>
        <PH label="ARISTA" sub={RELATION_LABELS[relKey]} color={col} onClose={onClose} />
        <div style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 6 }}>
          <FR label="TIPO" value={RELATION_LABELS[relKey]} />
          <FR label="ORIGEN" value={edge.source} mono />
          <FR label="DESTINO" value={edge.target} mono />
          <div style={{ padding: '6px 0 2px', display: 'flex', alignItems: 'center', gap: 6 }}>
            <div style={{ width: 24, height: 8 }}>
              <svg width={24} height={8}>
                <line x1={0} y1={4} x2={16} y2={4} stroke={col} strokeWidth={2.5}
                  strokeDasharray={relKey === 'custom' ? '5 3' : 'none'} />
                <polygon points="16,1 24,4 16,7" fill={col} />
              </svg>
            </div>
            <span style={{ ...mono, fontSize: 8, color: T.textMuted }}>{RELATION_LABELS[relKey]}</span>
          </div>
          <button
            onClick={() => { onDeleteEdge(edge.id); onClose(); }}
            style={{ ...mono, marginTop: 8, background: T.dangerBg, border: `1px solid #FECACA`, color: T.danger, borderRadius: 2, padding: '7px 10px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, justifyContent: 'center', fontSize: 9, fontWeight: 600 }}
          >
            <Trash2 size={11} /> ELIMINAR ARISTA
          </button>
        </div>
      </aside>
    );
  }

  // ── Node detail ─────────────────────────────────────────────────────
  const cfg = ENTITY_CFG[node!.data.entityType as string];
  const rawData = node!.data.raw as any;
  const fields: [string, string][] = rawData
    ? Object.entries(rawData)
        .filter(([k, v]) => !['id','bom','trazabilidad','logistica'].includes(k) && typeof v !== 'object')
        .map(([k, v]) => [k.toUpperCase(), String(v)])
    : [];

  // Find related alerts
  const nodeAlerts = alerts.filter(a => a.entidadRelacionada?.id === node!.id);

  return (
    <aside style={{ ...panelBase, width: 295 }}>
      <PH label={node!.data.entityType as string} sub={node!.data.id as string} color={cfg?.color || T.accent} onClose={onClose} />
      <div style={{ padding: 14, flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div style={{ padding: '9px 11px', background: `${cfg?.color}07`, border: `1px solid ${cfg?.color}22`, borderLeft: `3px solid ${cfg?.color}`, borderRadius: 2 }}>
          <div style={{ ...mono, fontSize: 8, color: cfg?.color, letterSpacing: '0.12em', marginBottom: 3 }}>NOMBRE</div>
          <div style={{ fontSize: 12, color: T.text, fontWeight: 600, lineHeight: 1.4 }}>{node!.data.label as string}</div>
          {node!.data.subInfo && <div style={{ ...mono, fontSize: 9, color: T.textMuted, marginTop: 3 }}>{node!.data.subInfo as string}</div>}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {fields.slice(0, 8).map(([k, v]) => <FR key={k} label={k} value={v} mono />)}
        </div>
        {node!.data.metric !== undefined && (
          <div style={{ borderTop: `1px dashed ${T.border}`, paddingTop: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
              <span style={{ ...mono, fontSize: 8, color: T.textMuted }}>{node!.data.metricLabel as string}</span>
              <span style={{ ...mono, fontSize: 8, fontWeight: 700, color: (node!.data.metric as number) > 75 ? T.success : (node!.data.metric as number) > 45 ? T.warning : T.danger }}>{node!.data.metric}%</span>
            </div>
            <div style={{ height: 4, background: T.border }}>
              <div style={{ height: '100%', width: `${node!.data.metric}%`, background: (node!.data.metric as number) > 75 ? T.success : (node!.data.metric as number) > 45 ? T.warning : T.danger }} />
            </div>
          </div>
        )}

        {/* Node alerts */}
        {nodeAlerts.length > 0 && (
          <div style={{ borderTop: `1px dashed ${T.border}`, paddingTop: 10 }}>
            <div style={{ ...mono, fontSize: 8, color: T.danger, letterSpacing: '0.12em', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 5 }}>
              <AlertTriangle size={10} /> ALERTAS DE ESTE NODO
            </div>
            {nodeAlerts.map((a: any) => {
              const s = SEV[a.severidad] || SEV.baja;
              return (
                <div key={a.id} style={{ marginBottom: 8, padding: '9px 10px', background: s.bg, border: `1px solid ${s.border}`, borderRadius: 3 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginBottom: 3 }}>
                    <span style={{ ...mono, fontSize: 7, color: s.color, fontWeight: 700 }}>{(a.severidad || '').toUpperCase()}</span>
                    {a.impactoFinanciero && (
                      <span style={{ ...mono, fontSize: 7, color: a.impactoFinanciero > 0 ? T.danger : T.success, marginLeft: 'auto' }}>
                        {a.impactoFinanciero > 0 ? '+' : ''}S/ {Math.abs(a.impactoFinanciero).toLocaleString()}
                      </span>
                    )}
                  </div>
                  <div style={{ ...mono, fontSize: 9, color: T.text, fontWeight: 600, marginBottom: 4, lineHeight: 1.4 }}>{a.titulo}</div>
                  <div style={{ ...mono, fontSize: 8, color: T.textSub, lineHeight: 1.5, marginBottom: 8 }}>{a.descripcion}</div>
                  {aiId === a.id ? (
                    <div style={{ padding: '8px 10px', background: T.accentBg, border: `1px solid ${T.accent}35`, borderRadius: 3 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginBottom: 4 }}>
                        <Bot size={10} style={{ color: T.accent }} />
                        <span style={{ ...mono, fontSize: 8, color: T.accent, fontWeight: 700 }}>ANÁLISIS IA</span>
                      </div>
                      <p style={{ ...mono, fontSize: 8, color: T.textSub, lineHeight: 1.6, margin: 0 }}>{AI_TEXTS[a.severidad] || AI_TEXTS.media}</p>
                    </div>
                  ) : loading ? (
                    <div style={{ padding: '6px 10px', background: T.panelAlt, border: `1px solid ${T.border}`, borderRadius: 3, display: 'flex', alignItems: 'center', gap: 8 }}>
                      <Loader size={10} style={{ color: T.accent, animation: 'spin 1s linear infinite' }} />
                      <span style={{ ...mono, fontSize: 8, color: T.textMuted }}>Analizando…</span>
                    </div>
                  ) : (
                    <button onClick={() => runAI(a.id)} style={{ ...mono, display: 'flex', alignItems: 'center', gap: 5, fontSize: 8, color: T.accent, background: T.accentBg, border: `1px solid ${T.accent}40`, borderRadius: 2, padding: '4px 8px', cursor: 'pointer', fontWeight: 600 }}>
                      <Bot size={10} /> ANALIZAR CON IA
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Create connection */}
        <div style={{ borderTop: `1px dashed ${T.border}`, paddingTop: 10 }}>
          <div style={{ ...mono, fontSize: 8, color: T.textMuted, letterSpacing: '0.12em', marginBottom: 6 }}>CREAR CONEXIÓN</div>
          <div style={{ display: 'flex', gap: 6 }}>
            <select value={connectTo} onChange={e => setConnectTo(e.target.value)} style={{
              flex: 1, background: T.panelAlt, color: T.text, border: `1px solid ${T.border}`,
              borderRadius: 2, padding: '5px 7px', fontFamily: 'monospace', fontSize: 9, outline: 'none',
            }}>
              <option value="">— Destino</option>
              {allNodes.filter(n => n.id !== node!.id).map(n => (
                <option key={n.id} value={n.id}>{n.data.id as string} · {n.data.label as string}</option>
              ))}
            </select>
            <button onClick={() => { if (connectTo) { onAddEdge(node!.id, connectTo); setConnectTo(''); } }} style={{
              background: T.accentBg, border: `1px solid ${T.accent}`, color: T.accent,
              borderRadius: 2, padding: '5px 10px', cursor: 'pointer',
              display: 'flex', alignItems: 'center', gap: 4, fontFamily: 'monospace', fontSize: 9, flexShrink: 0,
            }}>
              <Link2 size={10} /> CONECTAR
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}

function PH({ label, sub, color, onClose }: { label: string; sub: string; color: string; onClose: () => void }) {
  return (
    <div style={{ padding: '10px 14px', borderBottom: `1px solid ${T.border}`, background: T.panelAlt, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
      <div>
        <div style={{ fontFamily: 'monospace', fontSize: 8, color, fontWeight: 700, letterSpacing: '0.14em', marginBottom: 2 }}>{label}</div>
        <div style={{ fontFamily: 'monospace', fontSize: 10, color: T.text }}>{sub}</div>
      </div>
      <button onClick={onClose} style={{ background: 'none', border: 'none', color: T.textMuted, cursor: 'pointer', padding: 2, marginTop: -1 }}><X size={14} /></button>
    </div>
  );
}
function FR({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8, minHeight: 20, padding: '2px 0', borderBottom: `1px solid ${T.border}18` }}>
      <span style={{ fontSize: 8, color: T.textMuted, fontFamily: 'monospace', letterSpacing: '0.1em', flexShrink: 0, paddingTop: 1 }}>{label}</span>
      <span style={{ fontSize: 10, color: T.text, fontFamily: mono ? 'monospace' : 'inherit', textAlign: 'right', wordBreak: 'break-all', lineHeight: 1.4 }}>{value}</span>
    </div>
  );
}
const panelBase: React.CSSProperties = {
  position: 'absolute', right: 0, top: 0, bottom: 0,
  background: T.panel, borderLeft: `1px solid ${T.border}`,
  display: 'flex', flexDirection: 'column', zIndex: 20,
  boxShadow: '-4px 0 16px rgba(0,0,0,0.08)',
  fontFamily: "'IBM Plex Mono',monospace",
};

function EntityChip({ type, active, onClick }: { type: string; active: boolean; onClick: () => void }) {
  const cfg = ENTITY_CFG[type];
  const Icon = cfg.icon;
  return (
    <button onClick={onClick} style={{
      display: 'flex', alignItems: 'center', gap: 5,
      padding: '4px 9px 4px 7px',
      background: active ? `${cfg.color}12` : 'transparent',
      border: `1px solid ${active ? cfg.color : T.border}`, borderRadius: 3,
      color: active ? cfg.color : T.textMuted,
      fontSize: 9, fontFamily: 'monospace', letterSpacing: '0.1em',
      cursor: 'pointer', transition: 'all 0.12s',
      fontWeight: active ? 700 : 400, flexShrink: 0,
    }}>
      <Icon size={10} /> {type.toUpperCase()}
    </button>
  );
}

// ─── MAIN ─────────────────────────────────────────────────────────────────
function GrafoInner() {
  const { state } = useNexo();
  const [filterTab, setFilterTab] = useState<'entidades' | 'operaciones'>('entidades');
  const [entityFilters, setFilters] = useState<string[]>(ENTITY_TYPES);
  const [selectedNode, setSelNode]  = useState<Node | null>(null);
  const [selectedEdge, setSelEdge]  = useState<Edge | null>(null);
  const [searchQuery, setSearch]    = useState('');
  const [showAlerts, setShowAlerts] = useState(false);
  const [highlightedOp, setHlOp]    = useState<string | null>(null);

  const { nodes: initNodes, edges: initEdges } = useMemo(
    () => buildGraph(state, entityFilters, highlightedOp),
    [state, entityFilters, highlightedOp]
  );
  const [nodes, setNodes, onNodesChange] = useNodesState(initNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initEdges);

  useEffect(() => {
    const { nodes: n, edges: e } = buildGraph(state, entityFilters, highlightedOp);
    setNodes(n); setEdges(e);
    // Clear node/edge selection when graph changes
    setSelNode(null); setSelEdge(null);
  }, [entityFilters, state, highlightedOp]);

  // Search dim
  useEffect(() => {
    if (!searchQuery.trim()) { setNodes(prev => prev.map(n => ({ ...n, style: {} }))); return; }
    const q = searchQuery.toLowerCase();
    setNodes(prev => prev.map(n => ({
      ...n,
      style: {
        opacity: String(n.data.label).toLowerCase().includes(q) || String(n.data.id).toLowerCase().includes(q) ? 1 : 0.1,
        transition: 'opacity 0.18s',
      },
    })));
  }, [searchQuery]);

  const onConnect = useCallback((conn: Connection) => {
    setEdges(prev => addEdge({
      ...conn, id: `e__${conn.source}__${conn.target}__custom__${Date.now()}`,
      type: 'bp',
      data: { relType: 'custom', highlighted: false, dimmed: false },
      markerEnd: { type: MarkerType.ArrowClosed, width: 10, height: 10, color: T.edge['custom'] },
    }, prev));
  }, []);

  // ── Delete edge ────────────────────────────────────────────────────
  const deleteEdge = useCallback((id: string) => {
    setEdges(prev => prev.filter(e => e.id !== id));
  }, []);

  // Also allow keyboard Delete on selected edge
  const onKeyDown = useCallback((e: KeyboardEvent) => {
    if ((e.key === 'Delete' || e.key === 'Backspace') && selectedEdge) {
      deleteEdge(selectedEdge.id);
      setSelEdge(null);
    }
  }, [selectedEdge, deleteEdge]);

  useEffect(() => {
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onKeyDown]);

  const addCustomEdge = useCallback((src: string, tgt: string) => {
    setEdges(prev => {
      if (prev.find(e => e.source === src && e.target === tgt)) return prev;
      return [...prev, {
        id: `e__${src}__${tgt}__custom__${Date.now()}`,
        source: src, target: tgt, type: 'bp',
        data: { relType: 'custom', highlighted: false, dimmed: false },
        markerEnd: { type: MarkerType.ArrowClosed, width: 10, height: 10, color: T.edge['custom'] },
      }];
    });
  }, []);

  const onNodeClick  = useCallback((_: any, n: Node) => { setSelNode(n); setSelEdge(null); setShowAlerts(false); }, []);
  const onEdgeClick  = useCallback((_: any, e: Edge) => { setSelEdge(e); setSelNode(null); setShowAlerts(false); }, []);
  const onPaneClick  = useCallback(() => { setSelNode(null); setSelEdge(null); }, []);

  const allAlerts  = state.alertas || [];
  const alertCount = allAlerts.length;
  const visibleOps = state.ordenesProduccion.slice(0, 12);

  return (
    // Full-bleed container: negative margins eat parent padding, height = viewport - top nav
    <div style={{
      position: 'fixed',
      // We offset for the sidebar (~56px) and top nav (~56px) 
      // ReactFlow uses position:relative internally so we need fixed placement
      top: 56,       // height of app top nav bar
      left: 56,      // width of app sidebar
      right: 0,
      bottom: 0,
      display: 'flex',
      flexDirection: 'column',
      background: T.panel,
      overflow: 'hidden',
      zIndex: 1,
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600;700&display=swap');
        @keyframes spin { to { transform: rotate(360deg); } }
        .react-flow__attribution { display: none !important; }
        .react-flow__handle { opacity: 1 !important; transition: transform 0.15s !important; }
        .react-flow__node:hover .react-flow__handle { transform: scale(1.35) !important; }
        .react-flow__controls {
          background: ${T.panel} !important; border: 1px solid ${T.border} !important;
          border-radius: 3px !important; box-shadow: 0 2px 8px rgba(0,0,0,0.06) !important;
        }
        .react-flow__controls-button {
          background: ${T.panel} !important; border-bottom: 1px solid ${T.border} !important;
          fill: ${T.textMuted} !important; border-radius: 0 !important;
        }
        .react-flow__controls-button:hover { background: ${T.panelAlt} !important; fill: ${T.accent} !important; }
        .react-flow__minimap {
          background: ${T.panel} !important; border: 1px solid ${T.border} !important;
          border-radius: 3px !important; box-shadow: 0 2px 8px rgba(0,0,0,0.06) !important;
        }
        .react-flow__minimap-mask { fill: ${T.canvas}bb !important; }
        .react-flow__connection-path { stroke: ${T.accent} !important; stroke-dasharray: 5 3 !important; }
        ::-webkit-scrollbar { width: 5px; } ::-webkit-scrollbar-track { background: ${T.canvas}; } ::-webkit-scrollbar-thumb { background: ${T.borderMed}; }
      `}</style>

      {/* ── TOP BAR ──────────────────────────────────────────────────── */}
      <div style={{ background: T.panel, borderBottom: `1px solid ${T.border}`, flexShrink: 0 }}>
        {/* Row 1 */}
        <div style={{ padding: '0 20px', height: 60, display: 'flex', alignItems: 'center', gap: 14, borderBottom: `1px solid ${T.border}` }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
            <div style={{ width: 36, height: 36, borderRadius: 8, background: T.nexoGreenBg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Network size={18} style={{ color: T.nexoGreen }} />
            </div>
            <div>
              <h1 style={{ margin: 0, fontSize: 20, fontWeight: 700, color: T.text, letterSpacing: '-0.01em', lineHeight: 1.2 }}>
                Grafo Ontológico
              </h1>
              <p style={{ margin: 0, fontSize: 13, color: T.textMuted, lineHeight: 1.2, marginTop: 1 }}>
                Trazabilidad de cadena de suministro
              </p>
            </div>
          </div>

          <div style={{ width: 1, height: 32, background: T.border, flexShrink: 0 }} />

          {/* Tabs */}
          <div style={{ display: 'flex', border: `1px solid ${T.border}`, borderRadius: 4, overflow: 'hidden', flexShrink: 0 }}>
            {[{ id: 'entidades', label: 'NODOS', icon: Layers }, { id: 'operaciones', label: 'OPERACIONES', icon: Route }].map(({ id, label, icon: Icon }) => (
              <button key={id} onClick={() => setFilterTab(id as any)} style={{
                display: 'flex', alignItems: 'center', gap: 5, padding: '6px 13px',
                background: filterTab === id ? T.accentBg : T.panelAlt,
                border: 'none', borderRight: id === 'entidades' ? `1px solid ${T.border}` : 'none',
                color: filterTab === id ? T.accent : T.textMuted,
                fontSize: 9, fontFamily: 'monospace', letterSpacing: '0.1em',
                fontWeight: filterTab === id ? 700 : 400, cursor: 'pointer',
              }}>
                <Icon size={11} /> {label}
              </button>
            ))}
          </div>

          <div style={{ flex: 1 }} />

          {/* Search */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, border: `1px solid ${T.border}`, borderRadius: 3, padding: '6px 10px', background: T.canvas, width: 220, flexShrink: 0 }}>
            <Search size={12} style={{ color: T.textMuted, flexShrink: 0 }} />
            <input value={searchQuery} onChange={e => setSearch(e.target.value)} placeholder="Buscar nodo…"
              style={{ background: 'none', border: 'none', outline: 'none', fontSize: 11, color: T.text, width: '100%', fontFamily: 'monospace' }} />
            {searchQuery && <button onClick={() => setSearch('')} style={{ background: 'none', border: 'none', color: T.textMuted, cursor: 'pointer', padding: 0 }}><X size={10} /></button>}
          </div>

          {/* Alerts */}
          <button
            onClick={() => { setShowAlerts(v => !v); setSelNode(null); setSelEdge(null); }}
            style={{
              display: 'flex', alignItems: 'center', gap: 6,
              background: showAlerts || alertCount > 0 ? T.dangerBg : T.canvas,
              border: `1px solid ${alertCount > 0 ? '#FECACA' : T.border}`,
              color: alertCount > 0 ? T.danger : T.textMuted,
              borderRadius: 3, padding: '6px 13px',
              fontSize: 9, fontFamily: 'monospace', letterSpacing: '0.1em',
              cursor: 'pointer', flexShrink: 0, fontWeight: alertCount > 0 ? 700 : 400,
            }}
          >
            <Bell size={12} /> {alertCount} ALERTAS
          </button>
        </div>

        {/* Row 2 — filters */}
        <div style={{ padding: '8px 20px', display: 'flex', alignItems: 'center', gap: 6, minHeight: 48 }}>
          {filterTab === 'entidades' ? (
            <>
              <span style={{ fontSize: 8, color: T.textMuted, fontFamily: 'monospace', letterSpacing: '0.12em', flexShrink: 0 }}>VISIBLES:</span>
              <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                {ENTITY_TYPES.map(type => (
                  <EntityChip key={type} type={type} active={entityFilters.includes(type)}
                    onClick={() => setFilters(prev => prev.includes(type) ? prev.filter(x => x !== type) : [...prev, type])} />
                ))}
              </div>
              <button onClick={() => setFilters(ENTITY_TYPES)} style={{ fontSize: 9, fontFamily: 'monospace', color: T.textMuted, background: 'none', border: `1px solid ${T.border}`, borderRadius: 3, padding: '4px 8px', cursor: 'pointer', letterSpacing: '0.1em', marginLeft: 4 }}>TODOS</button>
            </>
          ) : (
            <>
              <span style={{ fontSize: 8, color: T.textMuted, fontFamily: 'monospace', letterSpacing: '0.12em', flexShrink: 0 }}>TRAZAR FLUJO:</span>
              <button onClick={() => setHlOp(null)} style={{
                fontSize: 9, fontFamily: 'monospace',
                color: !highlightedOp ? T.accent : T.textMuted,
                background: !highlightedOp ? T.accentBg : 'transparent',
                border: `1px solid ${!highlightedOp ? T.accent : T.border}`,
                borderRadius: 3, padding: '4px 10px', cursor: 'pointer',
                letterSpacing: '0.08em', fontWeight: !highlightedOp ? 700 : 400, flexShrink: 0,
              }}>SIN FILTRO</button>
              <div style={{ display: 'flex', gap: 4, overflow: 'auto' }}>
                {visibleOps.map((op: any) => {
                  const isActive  = highlightedOp === op.id;
                  const retrasada = op.estado === 'retrasada';
                  return (
                    <button key={op.id} onClick={() => setHlOp(isActive ? null : op.id)} style={{
                      display: 'flex', alignItems: 'center', gap: 5,
                      fontSize: 9, fontFamily: 'monospace', letterSpacing: '0.06em',
                      color: isActive ? T.eOrden : T.textSub,
                      background: isActive ? `${T.eOrden}12` : 'transparent',
                      border: `1px solid ${isActive ? T.eOrden : T.border}`,
                      borderRadius: 3, padding: '4px 9px', cursor: 'pointer',
                      fontWeight: isActive ? 700 : 400, flexShrink: 0,
                    }}>
                      {retrasada && <AlertTriangle size={9} style={{ color: T.danger }} />}
                      {op.id}
                      <span style={{ fontSize: 7, color: T.textMuted }}>{op.progreso}%</span>
                    </button>
                  );
                })}
              </div>
              {highlightedOp && (
                <span style={{ fontSize: 8, color: T.accent, fontFamily: 'monospace', flexShrink: 0, marginLeft: 4 }}>
                  → FLUJO DE {highlightedOp}
                </span>
              )}
            </>
          )}
        </div>
      </div>

      {/* ── CANVAS ────────────────────────────────────────────────────── */}
      <div style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
        <ReactFlow
          nodes={nodes} edges={edges}
          onNodesChange={onNodesChange} onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onNodeClick={onNodeClick} onEdgeClick={onEdgeClick} onPaneClick={onPaneClick}
          nodeTypes={nodeTypes} edgeTypes={edgeTypes}
          fitView fitViewOptions={{ padding: 0.18 }}
          minZoom={0.1} maxZoom={2.5}
          style={{ background: T.canvas }}
          connectionLineStyle={{ stroke: T.accent, strokeWidth: 1.5, strokeDasharray: '5 3' }}
          snapToGrid snapGrid={[10, 10]}
          // Disable built-in delete so our custom handler fires
          deleteKeyCode={null}
        >
          <Background variant={BackgroundVariant.Dots} gap={26} size={1.4} color={T.borderMed} />
          <Controls position="bottom-left" />
          <MiniMap nodeColor={n => ENTITY_CFG[(n.data as any)?.entityType]?.color || T.borderMed} style={{ width: 160, height: 100 }} />

          <Panel position="top-left">
            <CombinedLegend nodes={nodes} edges={edges} />
          </Panel>

          <Panel position="bottom-center">
            <div style={{ background: T.panel, border: `1px solid ${T.border}`, borderRadius: 3, padding: '4px 14px', display: 'flex', alignItems: 'center', gap: 10, boxShadow: '0 1px 6px rgba(0,0,0,0.05)', marginBottom: 4 }}>
              {[`ARRASTRA HANDLE PARA CONECTAR`, `CLICK ARISTA PARA DETALLES`, `${nodes.length} NODOS · ${edges.length} ARISTAS`].map((txt, i, arr) => (
                <span key={txt} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ fontSize: 7, color: T.textMuted, fontFamily: 'monospace', letterSpacing: '0.1em' }}>{txt}</span>
                  {i < arr.length - 1 && <span style={{ display: 'inline-block', width: 1, height: 10, background: T.border }} />}
                </span>
              ))}
            </div>
          </Panel>
        </ReactFlow>

        {!showAlerts && (
          <DetailPanel
            node={selectedNode} edge={selectedEdge}
            alerts={allAlerts}
            onClose={() => { setSelNode(null); setSelEdge(null); }}
            onDeleteEdge={deleteEdge}
            onAddEdge={addCustomEdge}
            allNodes={nodes}
          />
        )}
        {showAlerts && <AlertsPanel alerts={allAlerts} onClose={() => setShowAlerts(false)} />}
      </div>
    </div>
  );
}

export default function GrafoOntologico() {
  return (
    <ReactFlowProvider>
      <GrafoInner />
    </ReactFlowProvider>
  );
}
```