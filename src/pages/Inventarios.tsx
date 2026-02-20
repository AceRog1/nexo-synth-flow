import { useNexo } from '@/data/store';
import { Package, AlertCircle } from 'lucide-react';

export default function Inventarios() {
  const { state } = useNexo();
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-bold flex items-center gap-2"><Package className="h-5 w-5 text-primary" /> Inventarios</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Stock por material y alertas de bajo stock</p>
      </div>
      <div className="grid grid-cols-3 gap-4">
        <div className="nexo-card p-4 text-center">
          <span className="text-xs text-muted-foreground">Total Materiales</span>
          <p className="text-2xl font-bold mt-1">{state.materiales.length}</p>
        </div>
        <div className="nexo-card p-4 text-center">
          <span className="text-xs text-muted-foreground">Bajo Stock Mínimo</span>
          <p className="text-2xl font-bold text-nexo-risk mt-1">{state.materiales.filter(m => m.stockActual < m.stockMinimo).length}</p>
        </div>
        <div className="nexo-card p-4 text-center">
          <span className="text-xs text-muted-foreground">Valor Total Inventario</span>
          <p className="text-2xl font-bold mt-1">S/ {state.materiales.reduce((s, m) => s + m.stockActual * m.costoUnitario, 0).toLocaleString()}</p>
        </div>
      </div>
      <div className="nexo-card overflow-hidden">
        <table className="w-full text-xs">
          <thead><tr className="bg-muted/50">
            <th className="text-left py-2.5 px-3 font-medium text-muted-foreground">ID</th>
            <th className="text-left py-2.5 px-3 font-medium text-muted-foreground">Material</th>
            <th className="text-right py-2.5 px-3 font-medium text-muted-foreground">Stock</th>
            <th className="text-right py-2.5 px-3 font-medium text-muted-foreground">Mínimo</th>
            <th className="text-right py-2.5 px-3 font-medium text-muted-foreground">Costo Unit.</th>
            <th className="text-left py-2.5 px-3 font-medium text-muted-foreground">Unidad</th>
            <th className="text-center py-2.5 px-3 font-medium text-muted-foreground">Estado</th>
          </tr></thead>
          <tbody>
            {state.materiales.map(m => {
              const isBajo = m.stockActual < m.stockMinimo;
              return (
                <tr key={m.id} className={`border-b border-border/50 hover:bg-accent/30 ${isBajo ? 'bg-nexo-risk/5' : ''}`}>
                  <td className="py-2 px-3 font-mono">{m.id}</td>
                  <td className="py-2 px-3 font-medium">{m.nombre}</td>
                  <td className="py-2 px-3 text-right font-semibold">{m.stockActual.toLocaleString()}</td>
                  <td className="py-2 px-3 text-right text-muted-foreground">{m.stockMinimo.toLocaleString()}</td>
                  <td className="py-2 px-3 text-right">S/ {m.costoUnitario}</td>
                  <td className="py-2 px-3 text-muted-foreground">{m.unidad}</td>
                  <td className="py-2 px-3 text-center">{isBajo && <AlertCircle className="h-4 w-4 text-nexo-risk mx-auto" />}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
