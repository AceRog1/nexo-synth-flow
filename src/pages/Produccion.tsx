import { useNexo } from '@/data/store';
import { Factory } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';

const estadoColor: Record<string, string> = {
  planificada: 'bg-muted text-muted-foreground',
  en_proceso: 'bg-nexo-ia/10 text-nexo-ia',
  completada: 'bg-primary/10 text-primary',
  retrasada: 'bg-nexo-risk/10 text-nexo-risk',
};

export default function Produccion() {
  const { state } = useNexo();
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-bold flex items-center gap-2"><Factory className="h-5 w-5 text-primary" /> Producción</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Órdenes de producción activas</p>
      </div>
      <div className="nexo-card overflow-hidden">
        <table className="w-full text-xs">
          <thead><tr className="bg-muted/50">
            <th className="text-left py-2.5 px-3 font-medium text-muted-foreground">ID</th>
            <th className="text-left py-2.5 px-3 font-medium text-muted-foreground">Producto</th>
            <th className="text-right py-2.5 px-3 font-medium text-muted-foreground">Cantidad</th>
            <th className="text-center py-2.5 px-3 font-medium text-muted-foreground">Estado</th>
            <th className="text-center py-2.5 px-3 font-medium text-muted-foreground">Progreso</th>
            <th className="text-center py-2.5 px-3 font-medium text-muted-foreground">Prioridad</th>
            <th className="text-left py-2.5 px-3 font-medium text-muted-foreground">Sucursal</th>
          </tr></thead>
          <tbody>
            {state.ordenesProduccion.slice(0, 20).map(o => {
              const prod = state.productos.find(p => p.id === o.productoId);
              const suc = state.sucursales.find(s => s.id === o.sucursalId);
              return (
                <tr key={o.id} className="border-b border-border/50 hover:bg-accent/30">
                  <td className="py-2 px-3 font-mono">{o.id}</td>
                  <td className="py-2 px-3">{prod?.nombre || o.productoId}</td>
                  <td className="py-2 px-3 text-right">{o.cantidad}</td>
                  <td className="py-2 px-3 text-center"><span className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${estadoColor[o.estado]}`}>{o.estado.replace('_', ' ')}</span></td>
                  <td className="py-2 px-3"><Progress value={o.progreso} className="h-1.5 w-20 mx-auto" /></td>
                  <td className="py-2 px-3 text-center"><Badge variant={o.prioridad === 'alta' ? 'destructive' : 'secondary'} className="text-[10px]">{o.prioridad}</Badge></td>
                  <td className="py-2 px-3 text-muted-foreground">{suc?.nombre || o.sucursalId}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
