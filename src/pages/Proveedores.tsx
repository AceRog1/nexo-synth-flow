import { useNexo } from '@/data/store';
import { Truck, Star } from 'lucide-react';
import { Progress } from '@/components/ui/progress';

export default function Proveedores() {
  const { state } = useNexo();
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-bold flex items-center gap-2"><Truck className="h-5 w-5 text-primary" /> Proveedores</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Evaluación y rendimiento de proveedores</p>
      </div>
      <div className="grid grid-cols-3 gap-4">
        {state.proveedores.map(p => (
          <div key={p.id} className={`nexo-card p-4 ${p.esCritico ? 'ring-1 ring-nexo-risk/30' : ''}`}>
            <div className="flex items-start justify-between mb-3">
              <div>
                <h3 className="text-sm font-semibold">{p.nombre}</h3>
                <span className="text-[10px] text-muted-foreground">{p.pais} • {p.id}</span>
              </div>
              {p.esCritico && <span className="rounded-full bg-nexo-risk/10 px-2 py-0.5 text-[10px] font-bold text-nexo-risk">Crítico</span>}
            </div>
            <div className="flex flex-col gap-2 text-xs">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Confiabilidad</span>
                <span className="font-semibold">{p.confiabilidad}%</span>
              </div>
              <Progress value={p.confiabilidad} className="h-1.5" />
              <div className="flex justify-between mt-1">
                <span className="text-muted-foreground">Lead Time</span>
                <span className="font-semibold">{p.leadTimeDias} días</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Materiales suministrados</span>
                <span className="font-semibold">{state.materiales.filter(m => m.proveedorId === p.id).length}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
