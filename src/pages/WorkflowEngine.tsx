import { useCallback, useState, useRef } from 'react';
import {
  ReactFlow, Controls, Background, MiniMap,
  useNodesState, useEdgesState, addEdge,
  type Node, type Edge, type Connection,
  MarkerType, BackgroundVariant, Handle, Position,
  type NodeProps, ReactFlowProvider, Panel,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import {
  Workflow, Play, Save, Trash2, Plus, Zap, GitBranch,
  Package, Bell, Mail, MessageCircle, Database, Bot,
  TrendingUp, AlertTriangle, Clock, CheckCircle2,
  Settings, ChevronRight, BarChart3, Truck, Factory,
  Search, X, Copy, Pause, RotateCcw, Code,
  ArrowRight, Layers,
} from 'lucide-react';

// ─── DESIGN TOKENS ────────────────────────────────────────────────────────
const T = {
  canvas:   '#F0F4F8',
  panel:    '#FFFFFF',
  panelAlt: '#F6F8FA',
  border:   '#D1DEE8',
  text:     '#1A2B3C',
  textSub:  '#4A6070',
  muted:    '#8AA0B0',
  accent:   '#1B5EBF',
  accentBg: '#EBF2FF',
  green:    '#0E7C61',
  greenBg:  '#E6F7F3',
  danger:   '#DC2626',
  dangerBg: '#FEF2F2',
  warning:  '#D97706',
  purple:   '#7C3AED',
  purpleBg: '#F5F3FF',
  orange:   '#EA580C',
};

// ─── NODE CATEGORY CONFIG ─────────────────────────────────────────────────
const NODE_CATEGORIES = [
  {
    label: 'Disparadores',
    color: T.green,
    bg: T.greenBg,
    nodes: [
      { type: 'trigger', subtype: 'stock_alert',     label: 'Stock bajo mínimo',    icon: AlertTriangle, desc: 'Se activa cuando un material cae bajo su mínimo' },
      { type: 'trigger', subtype: 'order_received',  label: 'Pedido recibido',       icon: Package,       desc: 'Nuevo pedido de cliente ingresado' },
      { type: 'trigger', subtype: 'schedule',        label: 'Programado',            icon: Clock,         desc: 'Ejecutar en horario definido' },
      { type: 'trigger', subtype: 'op_delayed',      label: 'OP retrasada',          icon: Factory,       desc: 'Una orden de producción supera su fecha' },
      { type: 'trigger', subtype: 'shipment',        label: 'Despacho creado',       icon: Truck,         desc: 'Se genera un nuevo despacho' },
    ],
  },
  {
    label: 'Condiciones',
    color: T.purple,
    bg: T.purpleBg,
    nodes: [
      { type: 'condition', subtype: 'if_else',       label: 'Si / Si no',            icon: GitBranch,     desc: 'Bifurcación por condición booleana' },
      { type: 'condition', subtype: 'switch',        label: 'Switch múltiple',       icon: Layers,        desc: 'Múltiples ramas por valor' },
      { type: 'condition', subtype: 'threshold',     label: 'Umbral numérico',       icon: BarChart3,     desc: 'Comparar valor con un umbral' },
    ],
  },
  {
    label: 'Acciones',
    color: T.accent,
    bg: T.accentBg,
    nodes: [
      { type: 'action', subtype: 'create_oc',        label: 'Generar OC',            icon: Plus,          desc: 'Crear orden de compra borrador' },
      { type: 'action', subtype: 'update_stock',     label: 'Actualizar inventario', icon: Database,      desc: 'Modificar stock de un material' },
      { type: 'action', subtype: 'reassign_op',      label: 'Reasignar OP',          icon: RotateCcw,     desc: 'Cambiar recursos de una orden' },
      { type: 'action', subtype: 'block_lote',       label: 'Bloquear lote',         icon: Trash2,        desc: 'Poner lote en cuarentena' },
      { type: 'action', subtype: 'recalc_forecast',  label: 'Recalcular forecast',   icon: TrendingUp,    desc: 'Actualizar proyecciones de demanda' },
    ],
  },
  {
    label: 'Notificaciones',
    color: T.orange,
    bg: '#FFF7ED',
    nodes: [
      { type: 'notify', subtype: 'whatsapp',         label: 'WhatsApp',              icon: MessageCircle, desc: 'Enviar mensaje por WhatsApp Business' },
      { type: 'notify', subtype: 'email',            label: 'Email',                 icon: Mail,          desc: 'Enviar correo automático' },
      { type: 'notify', subtype: 'alert_nexo',       label: 'Alerta Nexo',           icon: Bell,          desc: 'Crear alerta interna en el sistema' },
    ],
  },
  {
    label: 'IA & Análisis',
    color: '#6941C6',
    bg: '#FAF5FF',
    nodes: [
      { type: 'ai', subtype: 'analyze',              label: 'Analizar con IA',       icon: Bot,           desc: 'Agente IA evalúa el contexto' },
      { type: 'ai', subtype: 'forecast',             label: 'Forecast IA',           icon: TrendingUp,    desc: 'Predicción de demanda con ML' },
      { type: 'ai', subtype: 'code',                 label: 'Código personalizado',  icon: Code,          desc: 'Lógica JS personalizada' },
    ],
  },
];

const TYPE_COLOR: Record<string, string> = {
  trigger:   T.green,
  condition: T.purple,
  action:    T.accent,
  notify:    T.orange,
  ai:        '#6941C6',
};
const TYPE_BG: Record<string, string> = {
  trigger:   T.greenBg,
  condition: T.purpleBg,
  action:    T.accentBg,
  notify:    '#FFF7ED',
  ai:        '#FAF5FF',
};

// ─── CUSTOM NODE ──────────────────────────────────────────────────────────
function NexoNode({ data, selected }: NodeProps) {
  const color  = TYPE_COLOR[data.nodeType as string] || T.accent;
  const bg     = TYPE_BG[data.nodeType as string]    || T.accentBg;
  const Icon   = data.icon as any;
  const status = data.status as string | undefined;
  const isRunning = status === 'running';
  const isDone    = status === 'done';
  const isError   = status === 'error';

  const statusColor = isRunning ? T.warning : isDone ? T.green : isError ? T.danger : 'transparent';

  return (
    <div style={{
      background: T.panel,
      border: `1.5px solid ${selected ? color : T.border}`,
      borderTop: `3px solid ${color}`,
      borderRadius: 6,
      minWidth: 180,
      maxWidth: 220,
      boxShadow: selected
        ? `0 0 0 3px ${color}22, 0 4px 20px rgba(0,0,0,0.12)`
        : '0 2px 8px rgba(0,0,0,0.08)',
      transition: 'all 0.15s',
      position: 'relative',
      fontFamily: "'IBM Plex Mono', monospace",
    }}>
      {/* Running animation ring */}
      {isRunning && (
        <div style={{
          position: 'absolute', inset: -4, borderRadius: 9,
          border: `2px solid ${T.warning}`,
          animation: 'pulse-ring 1.4s ease-out infinite',
          pointerEvents: 'none',
        }} />
      )}

      {/* Status dot */}
      {status && status !== 'idle' && (
        <div style={{
          position: 'absolute', top: 6, right: 8,
          width: 7, height: 7, borderRadius: '50%',
          background: statusColor,
          boxShadow: `0 0 0 2px ${statusColor}33`,
          animation: isRunning ? 'blink 1s ease-in-out infinite' : 'none',
        }} />
      )}

      {/* Target handle */}
      {data.nodeType !== 'trigger' && (
        <Handle type="target" position={Position.Left} style={{
          background: color, border: `2px solid ${T.panel}`,
          width: 11, height: 11, left: -6,
          boxShadow: `0 0 0 1.5px ${color}55`,
        }} />
      )}

      {/* Header */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 8,
        padding: '8px 12px 7px',
        borderBottom: `1px solid ${T.border}`,
        background: `${color}08`,
      }}>
        <div style={{
          width: 26, height: 26, borderRadius: 5,
          background: bg, border: `1px solid ${color}30`,
          display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
        }}>
          {Icon && <Icon size={13} style={{ color }} />}
        </div>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: 9, color, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', lineHeight: 1 }}>
            {data.nodeType as string}
          </div>
          <div style={{ fontSize: 11, color: T.text, fontWeight: 600, lineHeight: 1.3, marginTop: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {data.label as string}
          </div>
        </div>
      </div>

      {/* Body */}
      <div style={{ padding: '7px 12px 9px' }}>
        <div style={{ fontSize: 10, color: T.muted, lineHeight: 1.5 }}>
          {data.desc as string}
        </div>

        {/* Status bar */}
        {isDone && (
          <div style={{ marginTop: 6, display: 'flex', alignItems: 'center', gap: 5, fontSize: 10, color: T.green }}>
            <CheckCircle2 size={10} /> Completado
          </div>
        )}
        {isRunning && (
          <div style={{ marginTop: 6, display: 'flex', alignItems: 'center', gap: 5, fontSize: 10, color: T.warning }}>
            <div style={{ width: 8, height: 8, borderRadius: '50%', border: `1.5px solid ${T.warning}`, borderTopColor: 'transparent', animation: 'spin 0.8s linear infinite' }} />
            Ejecutando…
          </div>
        )}
        {isError && (
          <div style={{ marginTop: 6, display: 'flex', alignItems: 'center', gap: 5, fontSize: 10, color: T.danger }}>
            <X size={10} /> Error en ejecución
          </div>
        )}
      </div>

      {/* Source handles */}
      {data.nodeType === 'condition' ? (
        <>
          <Handle type="source" id="yes" position={Position.Right} style={{ top: '35%', background: T.green, border: `2px solid ${T.panel}`, width: 11, height: 11, right: -6, boxShadow: `0 0 0 1.5px ${T.green}55` }} />
          <Handle type="source" id="no" position={Position.Right} style={{ top: '65%', background: T.danger, border: `2px solid ${T.panel}`, width: 11, height: 11, right: -6, boxShadow: `0 0 0 1.5px ${T.danger}55` }} />
          <div style={{ position: 'absolute', right: -38, top: '28%', fontSize: 9, color: T.green, fontWeight: 700, fontFamily: 'monospace' }}>SÍ</div>
          <div style={{ position: 'absolute', right: -38, top: '58%', fontSize: 9, color: T.danger, fontWeight: 700, fontFamily: 'monospace' }}>NO</div>
        </>
      ) : (
        <Handle type="source" position={Position.Right} style={{
          background: color, border: `2px solid ${T.panel}`,
          width: 11, height: 11, right: -6,
          boxShadow: `0 0 0 1.5px ${color}55`,
        }} />
      )}
    </div>
  );
}

const nodeTypes = { nexo: NexoNode };

// ─── PRESET WORKFLOWS ─────────────────────────────────────────────────────
function makeNode(id: string, type: string, subtype: string, x: number, y: number, status?: string): Node {
  const allNodes = NODE_CATEGORIES.flatMap(c => c.nodes);
  const cfg = allNodes.find(n => n.subtype === subtype) || allNodes[0];
  return {
    id, type: 'nexo',
    position: { x, y },
    data: { nodeType: type, label: cfg.label, desc: cfg.desc, icon: cfg.icon, status: status || 'idle' },
  };
}
function makeEdge(id: string, src: string, tgt: string, srcHandle?: string, label?: string, color?: string): Edge {
  return {
    id, source: src, target: tgt,
    sourceHandle: srcHandle,
    type: 'smoothstep',
    animated: true,
    label,
    labelStyle: { fontSize: 10, fontFamily: 'monospace', fontWeight: 700, fill: color || T.muted },
    labelBgStyle: { fill: T.panel, opacity: 0.9 },
    style: { stroke: color || T.border, strokeWidth: 2 },
    markerEnd: { type: MarkerType.ArrowClosed, width: 12, height: 12, color: color || T.muted },
  };
}

const PRESETS: Record<string, { label: string; desc: string; nodes: Node[]; edges: Edge[] }> = {
  restock: {
    label: 'Reposición automática',
    desc: 'Detecta stock bajo y genera OC',
    nodes: [
      makeNode('t1', 'trigger',   'stock_alert',    40,  160, 'done'),
      makeNode('c1', 'condition', 'if_else',         280, 160, 'done'),
      makeNode('a1', 'action',    'create_oc',       520, 60,  'done'),
      makeNode('a2', 'action',    'recalc_forecast', 520, 260, 'idle'),
      makeNode('n1', 'notify',    'whatsapp',        760, 60,  'done'),
      makeNode('n2', 'notify',    'alert_nexo',      760, 260, 'idle'),
      makeNode('ai1','ai',        'analyze',         280, 380, 'idle'),
    ],
    edges: [
      makeEdge('e1', 't1', 'c1',  undefined, undefined, T.border),
      makeEdge('e2', 'c1', 'a1',  'yes',     'SÍ',      T.green),
      makeEdge('e3', 'c1', 'a2',  'no',      'NO',      T.danger),
      makeEdge('e4', 'a1', 'n1',  undefined, undefined, T.border),
      makeEdge('e5', 'a2', 'n2',  undefined, undefined, T.border),
      makeEdge('e6', 't1', 'ai1', undefined, 'analizar', '#6941C6'),
    ],
  },
  recepcion: {
    label: 'Recepción de mercancía',
    desc: 'Automatiza el ingreso al almacén',
    nodes: [
      makeNode('r1', 'trigger',   'shipment',        40,  200, 'done'),
      makeNode('r2', 'action',    'update_stock',    280, 200, 'done'),
      makeNode('r3', 'condition', 'threshold',       520, 200, 'running'),
      makeNode('r4', 'action',    'recalc_forecast', 760, 100, 'idle'),
      makeNode('r5', 'notify',    'email',           760, 300, 'idle'),
      makeNode('r6', 'ai',        'forecast',        1000,200, 'idle'),
    ],
    edges: [
      makeEdge('re1', 'r1', 'r2', undefined, undefined, T.border),
      makeEdge('re2', 'r2', 'r3', undefined, undefined, T.border),
      makeEdge('re3', 'r3', 'r4', 'yes',     'OK',      T.green),
      makeEdge('re4', 'r3', 'r5', 'no',      'Revisar', T.danger),
      makeEdge('re5', 'r4', 'r6', undefined, undefined, T.border),
      makeEdge('re6', 'r5', 'r6', undefined, undefined, T.border),
    ],
  },
  op_delay: {
    label: 'Alerta OP retrasada',
    desc: 'Escala y reasigna cuando hay retraso',
    nodes: [
      makeNode('o1', 'trigger',   'op_delayed',   40,  200, 'done'),
      makeNode('o2', 'ai',        'analyze',      280, 200, 'done'),
      makeNode('o3', 'condition', 'if_else',      520, 200, 'done'),
      makeNode('o4', 'action',    'reassign_op',  760, 80,  'running'),
      makeNode('o5', 'notify',    'whatsapp',     760, 200, 'idle'),
      makeNode('o6', 'notify',    'alert_nexo',   760, 320, 'idle'),
      makeNode('o7', 'action',    'recalc_forecast',1000,200,'idle'),
    ],
    edges: [
      makeEdge('oe1', 'o1', 'o2', undefined, undefined, T.border),
      makeEdge('oe2', 'o2', 'o3', undefined, undefined, T.border),
      makeEdge('oe3', 'o3', 'o4', 'yes',     'Crítico',  T.danger),
      makeEdge('oe4', 'o3', 'o5', 'no',      'Menor',    T.green),
      makeEdge('oe5', 'o4', 'o7', undefined, undefined,  T.border),
      makeEdge('oe6', 'o5', 'o6', undefined, undefined,  T.border),
      makeEdge('oe7', 'o6', 'o7', undefined, undefined,  T.border),
    ],
  },
};

// ─── NODE PALETTE ITEM ────────────────────────────────────────────────────
function PaletteItem({ node, onDragStart }: {
  node: { type: string; subtype: string; label: string; icon: any; desc: string };
  onDragStart: (e: React.DragEvent, node: any) => void;
}) {
  const Icon  = node.icon;
  const color = TYPE_COLOR[node.type] || T.accent;
  const bg    = TYPE_BG[node.type]    || T.accentBg;
  return (
    <div
      draggable
      onDragStart={e => onDragStart(e, node)}
      style={{
        display: 'flex', alignItems: 'center', gap: 8,
        padding: '6px 10px', borderRadius: 5, cursor: 'grab',
        border: `1px solid ${T.border}`, background: T.panel,
        transition: 'all 0.12s', userSelect: 'none',
      }}
      onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = bg; (e.currentTarget as HTMLElement).style.borderColor = color; }}
      onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = T.panel; (e.currentTarget as HTMLElement).style.borderColor = T.border; }}
      title={node.desc}
    >
      <div style={{ width: 22, height: 22, borderRadius: 4, background: bg, border: `1px solid ${color}30`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        <Icon size={11} style={{ color }} />
      </div>
      <span style={{ fontSize: 11, color: T.text, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
        {node.label}
      </span>
    </div>
  );
}

// ─── MAIN ────────────────────────────────────────────────────────────────
function WorkflowInner() {
  const [activePreset, setActivePreset] = useState<keyof typeof PRESETS>('restock');
  const preset = PRESETS[activePreset];

  const [nodes, setNodes, onNodesChange] = useNodesState(preset.nodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(preset.edges);
  const [running, setRunning]  = useState(false);
  const [search, setSearch]    = useState('');
  const [nodeCount, setNodeCount] = useState(100);
  const rfWrapper = useRef<HTMLDivElement>(null);

  const onConnect = useCallback((params: Connection) =>
    setEdges(eds => addEdge({
      ...params, type: 'smoothstep', animated: true,
      style: { stroke: T.border, strokeWidth: 2 },
      markerEnd: { type: MarkerType.ArrowClosed, width: 12, height: 12, color: T.muted },
    }, eds)),
  [setEdges]);

  const loadPreset = (key: keyof typeof PRESETS) => {
    setActivePreset(key);
    setNodes(PRESETS[key].nodes);
    setEdges(PRESETS[key].edges);
    setRunning(false);
  };

  // Simulate run
  const handleRun = () => {
    setRunning(true);
    setNodes(nds => nds.map(n => ({ ...n, data: { ...n.data, status: 'running' } })));
    const delays = [600, 1200, 1900, 2500, 3100, 3800];
    nodes.forEach((n, i) => {
      setTimeout(() => {
        setNodes(prev => prev.map(nd =>
          nd.id === n.id ? { ...nd, data: { ...nd.data, status: 'done' } } : nd
        ));
      }, delays[i] || (i + 1) * 700);
    });
    setTimeout(() => setRunning(false), (nodes.length + 1) * 700);
  };

  const handleReset = () =>
    setNodes(nds => nds.map(n => ({ ...n, data: { ...n.data, status: 'idle' } })));

  // Drag from palette
  const onDragStart = (e: React.DragEvent, nodeData: any) => {
    e.dataTransfer.setData('application/nexo-node', JSON.stringify(nodeData));
    e.dataTransfer.effectAllowed = 'move';
  };
  const onDragOver = (e: React.DragEvent) => { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; };
  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const raw = e.dataTransfer.getData('application/nexo-node');
    if (!raw) return;
    const nd = JSON.parse(raw);
    const bounds = rfWrapper.current?.getBoundingClientRect();
    if (!bounds) return;
    const x = e.clientX - bounds.left - 90;
    const y = e.clientY - bounds.top  - 40;
    const id = `dropped-${nodeCount}`;
    setNodeCount(c => c + 1);
    setNodes(prev => [...prev, {
      id, type: 'nexo',
      position: { x, y },
      data: { nodeType: nd.type, label: nd.label, desc: nd.desc, icon: nd.icon, status: 'idle' },
    }]);
  };

  const filteredCategories = NODE_CATEGORIES.map(cat => ({
    ...cat,
    nodes: search
      ? cat.nodes.filter(n => n.label.toLowerCase().includes(search.toLowerCase()))
      : cat.nodes,
  })).filter(cat => cat.nodes.length > 0);

  const doneCount    = nodes.filter(n => n.data.status === 'done').length;
  const runningCount = nodes.filter(n => n.data.status === 'running').length;
  const errorCount   = nodes.filter(n => n.data.status === 'error').length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: T.panel, overflow: 'hidden', fontFamily: "'IBM Plex Mono', monospace" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600;700&display=swap');
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes blink { 0%,100% { opacity:1; } 50% { opacity:0.3; } }
        @keyframes pulse-ring { 0% { transform:scale(1); opacity:0.8; } 100% { transform:scale(1.1); opacity:0; } }
        .react-flow__attribution { display:none !important; }
        .react-flow__controls { background:${T.panel} !important; border:1px solid ${T.border} !important; border-radius:6px !important; box-shadow:0 2px 8px rgba(0,0,0,0.06) !important; }
        .react-flow__controls-button { background:${T.panel} !important; border-bottom:1px solid ${T.border} !important; fill:${T.muted} !important; }
        .react-flow__controls-button:hover { background:${T.accentBg} !important; fill:${T.accent} !important; }
        .react-flow__edge-path { transition: stroke 0.2s; }
        .react-flow__minimap { background:${T.panel} !important; border:1px solid ${T.border} !important; border-radius:6px !important; }
        .react-flow__minimap-mask { fill:${T.canvas}cc !important; }
        ::-webkit-scrollbar { width:4px; } ::-webkit-scrollbar-thumb { background:${T.border}; border-radius:4px; }
      `}</style>

      {/* ── TOP BAR ──────────────────────────────────────────────────── */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '0 16px', height: 54, borderBottom: `1px solid ${T.border}`, background: T.panel, flexShrink: 0, flexWrap: 'wrap' }}>
        {/* Title */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
          <div style={{ width: 30, height: 30, borderRadius: 7, background: T.accentBg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Workflow size={15} style={{ color: T.accent }} />
          </div>
          <div>
            <div style={{ fontSize: 14, fontWeight: 700, color: T.text, lineHeight: 1.2 }}>Workflows</div>
            <div style={{ fontSize: 10, color: T.muted }}>Automatización visual</div>
          </div>
        </div>

        <div style={{ width: 1, height: 28, background: T.border, flexShrink: 0 }} />

        {/* Preset tabs */}
        <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
          {(Object.entries(PRESETS) as [keyof typeof PRESETS, any][]).map(([key, p]) => {
            const active = activePreset === key;
            return (
              <button key={key} onClick={() => loadPreset(key)} style={{
                display: 'flex', alignItems: 'center', gap: 5,
                padding: '4px 10px', borderRadius: 5, cursor: 'pointer',
                background: active ? T.accentBg : 'transparent',
                border: `1px solid ${active ? T.accent : T.border}`,
                color: active ? T.accent : T.muted,
                fontSize: 11, fontWeight: active ? 700 : 400,
                transition: 'all 0.12s',
              }}>
                {p.label}
              </button>
            );
          })}
          <button style={{
            display: 'flex', alignItems: 'center', gap: 5,
            padding: '4px 10px', borderRadius: 5, cursor: 'pointer',
            background: 'transparent', border: `1px dashed ${T.border}`,
            color: T.muted, fontSize: 11,
          }}>
            <Plus size={11} /> Nuevo
          </button>
        </div>

        <div style={{ flex: 1 }} />

        {/* Execution status */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
          {doneCount > 0 && (
            <span style={{ fontSize: 11, color: T.green, display: 'flex', alignItems: 'center', gap: 4 }}>
              <CheckCircle2 size={12} /> {doneCount} OK
            </span>
          )}
          {runningCount > 0 && (
            <span style={{ fontSize: 11, color: T.warning, display: 'flex', alignItems: 'center', gap: 4 }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', border: `1.5px solid ${T.warning}`, borderTopColor: 'transparent', animation: 'spin 0.8s linear infinite' }} />
              {runningCount} corriendo
            </span>
          )}
        </div>

        {/* Action buttons */}
        <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
          <button onClick={handleReset} style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '5px 10px', borderRadius: 5, background: T.panelAlt, border: `1px solid ${T.border}`, color: T.muted, fontSize: 11, cursor: 'pointer' }}>
            <RotateCcw size={12} /> Resetear
          </button>
          <button style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '5px 10px', borderRadius: 5, background: T.panelAlt, border: `1px solid ${T.border}`, color: T.textSub, fontSize: 11, cursor: 'pointer' }}>
            <Save size={12} /> Guardar
          </button>
          <button onClick={handleRun} disabled={running} style={{
            display: 'flex', alignItems: 'center', gap: 5,
            padding: '5px 14px', borderRadius: 5,
            background: running ? T.panelAlt : T.green,
            border: `1px solid ${running ? T.border : T.green}`,
            color: running ? T.muted : '#fff',
            fontSize: 11, fontWeight: 700, cursor: running ? 'not-allowed' : 'pointer',
            transition: 'all 0.15s',
          }}>
            {running
              ? <><Pause size={12} /> Ejecutando…</>
              : <><Play size={12} /> Ejecutar</>}
          </button>
        </div>
      </div>

      {/* ── BODY ─────────────────────────────────────────────────────── */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden', minHeight: 0 }}>

        {/* ── LEFT PALETTE ─────────────────────────────────────────── */}
        <div style={{
          width: 220, flexShrink: 0,
          borderRight: `1px solid ${T.border}`,
          background: T.panelAlt,
          display: 'flex', flexDirection: 'column',
          overflow: 'hidden',
        }}>
          {/* Search */}
          <div style={{ padding: '10px 10px 6px', flexShrink: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, background: T.panel, border: `1px solid ${T.border}`, borderRadius: 5, padding: '5px 9px' }}>
              <Search size={11} style={{ color: T.muted, flexShrink: 0 }} />
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Buscar nodo…"
                style={{ background: 'none', border: 'none', outline: 'none', fontSize: 11, color: T.text, width: '100%' }}
              />
              {search && <button onClick={() => setSearch('')} style={{ background: 'none', border: 'none', color: T.muted, cursor: 'pointer', padding: 0 }}><X size={10} /></button>}
            </div>
            <div style={{ fontSize: 9, color: T.muted, marginTop: 6, letterSpacing: '0.08em' }}>
              ARRASTRA AL CANVAS
            </div>
          </div>

          {/* Categories */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '0 10px 10px' }}>
            {filteredCategories.map(cat => (
              <div key={cat.label} style={{ marginBottom: 14 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginBottom: 6, padding: '2px 2px' }}>
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: cat.color, flexShrink: 0 }} />
                  <span style={{ fontSize: 9, fontWeight: 700, color: cat.color, letterSpacing: '0.14em', textTransform: 'uppercase' }}>
                    {cat.label}
                  </span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  {cat.nodes.map(n => (
                    <PaletteItem key={n.subtype} node={n} onDragStart={onDragStart} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── CANVAS ───────────────────────────────────────────────── */}
        <div ref={rfWrapper} style={{ flex: 1, overflow: 'hidden', position: 'relative' }}
          onDragOver={onDragOver} onDrop={onDrop}>
          <ReactFlow
            nodes={nodes} edges={edges}
            onNodesChange={onNodesChange} onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            nodeTypes={nodeTypes}
            fitView fitViewOptions={{ padding: 0.25 }}
            minZoom={0.2} maxZoom={2.5}
            style={{ background: T.canvas, width: '100%', height: '100%' }}
            deleteKeyCode="Delete"
          >
            <Background variant={BackgroundVariant.Dots} gap={22} size={1.2} color={T.border} />
            <Controls position="bottom-left" />
            <MiniMap nodeColor={n => TYPE_COLOR[(n.data as any)?.nodeType] || T.muted} style={{ width: 150, height: 90 }} />

            {/* Canvas info panel */}
            <Panel position="bottom-center">
              <div style={{
                background: T.panel, border: `1px solid ${T.border}`, borderRadius: 5,
                padding: '4px 14px', display: 'flex', alignItems: 'center', gap: 10,
                fontSize: 10, color: T.muted, boxShadow: '0 1px 6px rgba(0,0,0,0.05)',
                marginBottom: 4,
              }}>
                <span>{nodes.length} nodos</span>
                <span style={{ color: T.border }}>·</span>
                <span>{edges.length} conexiones</span>
                <span style={{ color: T.border }}>·</span>
                <span>SUPR para borrar · Arrastra para mover</span>
              </div>
            </Panel>

            {/* Legend */}
            <Panel position="top-right">
              <div style={{ background: T.panel, border: `1px solid ${T.border}`, borderRadius: 5, padding: '8px 12px', boxShadow: '0 1px 6px rgba(0,0,0,0.06)' }}>
                <div style={{ fontSize: 9, color: T.muted, letterSpacing: '0.12em', marginBottom: 6 }}>TIPOS DE NODO</div>
                {[
                  { label: 'Disparador', color: T.green   },
                  { label: 'Condición',  color: T.purple  },
                  { label: 'Acción',     color: T.accent  },
                  { label: 'Notificar',  color: T.orange  },
                  { label: 'IA',         color: '#6941C6' },
                ].map(({ label, color }) => (
                  <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                    <div style={{ width: 10, height: 10, borderRadius: 2, background: color, flexShrink: 0 }} />
                    <span style={{ fontSize: 10, color: T.textSub }}>{label}</span>
                  </div>
                ))}
              </div>
            </Panel>
          </ReactFlow>
        </div>
      </div>

      {/* ── STATUS BAR ───────────────────────────────────────────────── */}
      <div style={{
        height: 28, borderTop: `1px solid ${T.border}`, background: T.panelAlt,
        display: 'flex', alignItems: 'center', gap: 14, padding: '0 16px',
        fontSize: 10, color: T.muted, flexShrink: 0,
      }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
          <div style={{ width: 6, height: 6, borderRadius: '50%', background: running ? T.warning : T.green }} />
          {running ? 'Ejecutando workflow…' : 'Listo'}
        </span>
        <span style={{ color: T.border }}>|</span>
        <span>Workflow: <strong style={{ color: T.text }}>{PRESETS[activePreset].label}</strong></span>
        <span style={{ color: T.border }}>|</span>
        <span>{PRESETS[activePreset].desc}</span>
        <span style={{ marginLeft: 'auto', color: T.border }}>|</span>
        <span>Nexo Workflow Engine v2</span>
      </div>
    </div>
  );
}

export default function WorkflowEngine() {
  return (
    <div style={{ margin: '-1.5rem', height: 'calc(100vh - 56px)', overflow: 'hidden' }}>
      <ReactFlowProvider>
        <WorkflowInner />
      </ReactFlowProvider>
    </div>
  );
}