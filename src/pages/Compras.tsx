import { useNexo } from '@/data/store';
import { ShoppingCart } from 'lucide-react';

const estadoColor: Record<string, string> = {
  borrador: 'bg-muted text-muted-foreground',
  enviada: 'bg-blue-100 text-blue-700',
  confirmada: 'bg-nexo-ia/10 text-nexo-ia',
  recibida: 'bg-primary/10 text-primary',
  cancelada: 'bg-nexo-risk/10 text-nexo-risk',
};

export default function Compras() {
  const { state } = useNexo();
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-bold flex items-center gap-2"><ShoppingCart className="h-5 w-5 text-primary" /> Compras</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Órdenes de compra y estado de adquisiciones</p>
      </div>
      <div className="nexo-card overflow-hidden">
        <table className="w-full text-xs">
          <thead><tr className="bg-muted/50">
            <th className="text-left py-2.5 px-3 font-medium text-muted-foreground">ID</th>
            <th className="text-left py-2.5 px-3 font-medium text-muted-foreground">Proveedor</th>
            <th className="text-right py-2.5 px-3 font-medium text-muted-foreground">Items</th>
            <th className="text-right py-2.5 px-3 font-medium text-muted-foreground">Total S/</th>
            <th className="text-center py-2.5 px-3 font-medium text-muted-foreground">Estado</th>
            <th className="text-left py-2.5 px-3 font-medium text-muted-foreground">Emisión</th>
            <th className="text-left py-2.5 px-3 font-medium text-muted-foreground">Entrega Est.</th>
          </tr></thead>
          <tbody>
            {state.ordenesCompra.map(oc => {
              const prov = state.proveedores.find(p => p.id === oc.proveedorId);
              return (
                <tr key={oc.id} className="border-b border-border/50 hover:bg-accent/30">
                  <td className="py-2 px-3 font-mono">{oc.id}</td>
                  <td className="py-2 px-3">{prov?.nombre || oc.proveedorId}</td>
                  <td className="py-2 px-3 text-right">{oc.items.length}</td>
                  <td className="py-2 px-3 text-right font-semibold">S/ {oc.total.toLocaleString()}</td>
                  <td className="py-2 px-3 text-center"><span className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${estadoColor[oc.estado]}`}>{oc.estado}</span></td>
                  <td className="py-2 px-3 text-muted-foreground">{oc.fechaEmision}</td>
                  <td className="py-2 px-3 text-muted-foreground">{oc.fechaEntregaEstimada}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
