import graphData from '@/data/planificador/ontologia_graph.json';

type MiniOntologiaGraphProps = {
  traceIds: string[];
};

type Node = {
  id: string;
  type: string;
  label: string;
};

type Edge = {
  from: string;
  to: string;
  label: string;
};

const typeColors: Record<string, string> = {
  sku: 'bg-slate-900 text-slate-50',
  planta: 'bg-blue-900 text-blue-50',
  proveedor: 'bg-rose-900 text-rose-50',
  linea: 'bg-emerald-900 text-emerald-50'
};

export function MiniOntologiaGraph({ traceIds }: MiniOntologiaGraphProps) {
  const nodes = (graphData as any).nodes as Node[];
  const edges = (graphData as any).edges as Edge[];

  const lowerTrace = traceIds.map((t) => t.toLowerCase());

  const isHighlighted = (node: Node) =>
    lowerTrace.some((t) => t.includes(node.label.toLowerCase().split(' ')[0]) || t.includes(node.id));

  return (
    <div className="nexo-card p-3 text-[11px] space-y-2">
      <div className="flex items-center justify-between">
        <span className="font-semibold">Razonamiento visual (ontología)</span>
        <span className="text-[10px] text-muted-foreground">
          Nodos resaltados según rastro de la recomendación.
        </span>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {nodes.map((n) => {
          const highlighted = isHighlighted(n);
          const baseColor = typeColors[n.type] ?? 'bg-slate-800 text-slate-50';
          return (
            <span
              key={n.id}
              className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 border text-[10px] ${
                highlighted ? 'ring-2 ring-nexo-ia/60 animate-pulse' : ''
              } ${baseColor}`}
            >
              <span className="opacity-80">{n.type}</span>
              <span className="font-semibold">{n.label}</span>
            </span>
          );
        })}
      </div>
      <div className="text-[10px] text-muted-foreground">
        <span className="font-semibold">Relaciones clave: </span>
        {edges.slice(0, 4).map((e) => (
          <span key={`${e.from}-${e.to}`} className="mr-2">
            {e.from} → {e.to} ({e.label})
          </span>
        ))}
      </div>
    </div>
  );
}

