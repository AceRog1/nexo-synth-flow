import { useState } from 'react';
import { Cpu } from 'lucide-react';
import mrpDrillData from '@/data/planificador/mrp_drill.json';
import { useToast } from '@/hooks/use-toast';

type MrpRow = {
  sku: string;
  producto: string;
  demand: number;
  stock: number;
  faltante: number;
  order: number;
  lead_time: string;
  riesgo: 'alto' | 'medio' | 'bajo';
  origen: string;
};

export default function MrpDrill() {
  const { toast } = useToast();
  const [selected, setSelected] = useState<MrpRow | null>(null);
  const rows = (mrpDrillData as MrpRow[]) ?? [];

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-bold flex items-center gap-2">
          <Cpu className="h-5 w-5 text-nexo-simulation" />
          Detalle Operativo (MRP)
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Vista concentrada en ítems críticos y órdenes sugeridas para la ejecución operativa.
        </p>
      </div>

      <div className="nexo-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-muted/50">
                <th className="text-left py-2.5 px-3 font-medium text-muted-foreground">SKU</th>
                <th className="text-left py-2.5 px-3 font-medium text-muted-foreground">Producto</th>
                <th className="text-right py-2.5 px-3 font-medium text-muted-foreground">Demanda</th>
                <th className="text-right py-2.5 px-3 font-medium text-muted-foreground">Stock</th>
                <th className="text-right py-2.5 px-3 font-medium text-muted-foreground">Faltante</th>
                <th className="text-right py-2.5 px-3 font-medium text-muted-foreground">Orden Sugerida</th>
                <th className="text-right py-2.5 px-3 font-medium text-muted-foreground">Lead Time</th>
                <th className="text-center py-2.5 px-3 font-medium text-muted-foreground">Riesgo</th>
                <th className="text-left py-2.5 px-3 font-medium text-muted-foreground">Origen recomendación</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr
                  key={row.sku}
                  className={`border-b border-border/50 hover:bg-accent/40 cursor-pointer ${
                    selected?.sku === row.sku ? 'bg-accent/60' : ''
                  }`}
                  onClick={() => setSelected(row)}
                >
                  <td className="py-2 px-3 font-medium">{row.sku}</td>
                  <td className="py-2 px-3">{row.producto}</td>
                  <td className="py-2 px-3 text-right">{row.demand}</td>
                  <td className="py-2 px-3 text-right">{row.stock}</td>
                  <td className="py-2 px-3 text-right font-semibold">{row.faltante || '—'}</td>
                  <td className="py-2 px-3 text-right">{row.order || '—'}</td>
                  <td className="py-2 px-3 text-right">{row.lead_time}</td>
                  <td className="py-2 px-3 text-center">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                        row.riesgo === 'alto'
                          ? 'bg-nexo-risk/10 text-nexo-risk'
                          : row.riesgo === 'medio'
                          ? 'bg-nexo-warning/10 text-nexo-warning'
                          : 'bg-nexo-ia/10 text-nexo-ia'
                      }`}
                    >
                      {row.riesgo}
                    </span>
                  </td>
                  <td className="py-2 px-3 text-xs text-muted-foreground">{row.origen}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {selected && (
        <div className="nexo-card p-4 flex flex-col gap-3 animate-in fade-in-0 slide-in-from-bottom-1">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wide">Detalle del ítem</p>
              <p className="text-sm font-semibold">
                {selected.producto} ({selected.sku})
              </p>
            </div>
            <button
              className="rounded-full border px-3 py-1.5 text-[11px] font-medium hover:bg-accent/60 transition"
              onClick={() =>
                toast({
                  title: 'Plan exportado a MRP',
                  description:
                    'Se generó el paquete operativo para el ítem seleccionado (simulado).'
                })
              }
            >
              Exportar plan (simulado)
            </button>
          </div>

          <div className="grid grid-cols-4 gap-3 text-[11px]">
            <div>
              <p className="text-muted-foreground">Demanda</p>
              <p className="font-semibold">{selected.demand} uds</p>
            </div>
            <div>
              <p className="text-muted-foreground">Stock</p>
              <p className="font-semibold">{selected.stock} uds</p>
            </div>
            <div>
              <p className="text-muted-foreground">Faltante</p>
              <p className="font-semibold">{selected.faltante} uds</p>
            </div>
            <div>
              <p className="text-muted-foreground">Orden sugerida</p>
              <p className="font-semibold">{selected.order} uds</p>
            </div>
          </div>

          <div className="flex items-center justify-between text-[11px] text-muted-foreground">
            <span>Lead time estimado: {selected.lead_time}</span>
            <span>Origen de la recomendación: {selected.origen}</span>
          </div>
        </div>
      )}
    </div>
  );
}

