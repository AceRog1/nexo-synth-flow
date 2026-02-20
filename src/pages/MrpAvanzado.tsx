import { useNexo } from '@/data/store';
import { Cpu } from 'lucide-react';

export default function MrpAvanzado() {
  const { state } = useNexo();
  const mrpData = state.productos.slice(0, 20).map(p => {
    const demanda = Math.round(Math.random() * 200 + 50);
    const stock = Math.round(Math.random() * 150);
    const faltante = Math.max(0, demanda - stock);
    return { ...p, demanda, stock, faltante, ordenSugerida: faltante > 0 ? faltante + Math.round(faltante * 0.2) : 0, leadTime: Math.round(Math.random() * 30 + 5), riesgo: faltante > 100 ? 'alto' : faltante > 0 ? 'medio' : 'bajo' as string };
  });

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-bold flex items-center gap-2"><Cpu className="h-5 w-5 text-nexo-simulation" /> MRP Avanzado</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Planificación de requerimientos de materiales</p>
      </div>
      <div className="nexo-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-muted/50">
                <th className="text-left py-2.5 px-3 font-medium text-muted-foreground">Producto</th>
                <th className="text-right py-2.5 px-3 font-medium text-muted-foreground">Demanda</th>
                <th className="text-right py-2.5 px-3 font-medium text-muted-foreground">Stock</th>
                <th className="text-right py-2.5 px-3 font-medium text-muted-foreground">Faltante</th>
                <th className="text-right py-2.5 px-3 font-medium text-muted-foreground">Orden Sugerida</th>
                <th className="text-right py-2.5 px-3 font-medium text-muted-foreground">Lead Time</th>
                <th className="text-center py-2.5 px-3 font-medium text-muted-foreground">Riesgo</th>
              </tr>
            </thead>
            <tbody>
              {mrpData.map(row => (
                <tr key={row.id} className="border-b border-border/50 hover:bg-accent/30">
                  <td className="py-2 px-3 font-medium">{row.nombre}</td>
                  <td className="py-2 px-3 text-right">{row.demanda}</td>
                  <td className="py-2 px-3 text-right">{row.stock}</td>
                  <td className="py-2 px-3 text-right font-semibold">{row.faltante || '—'}</td>
                  <td className="py-2 px-3 text-right">{row.ordenSugerida || '—'}</td>
                  <td className="py-2 px-3 text-right">{row.leadTime}d</td>
                  <td className="py-2 px-3 text-center">
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${row.riesgo === 'alto' ? 'bg-nexo-risk/10 text-nexo-risk' : row.riesgo === 'medio' ? 'bg-nexo-warning/10 text-nexo-warning' : 'bg-nexo-ia/10 text-nexo-ia'}`}>
                      {row.riesgo}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
