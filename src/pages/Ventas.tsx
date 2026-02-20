import { useNexo } from '@/data/store';
import { BarChart3 } from 'lucide-react';

const estadoColor: Record<string, string> = {
  pendiente: 'bg-nexo-warning/10 text-nexo-warning',
  en_proceso: 'bg-blue-100 text-blue-700',
  enviado: 'bg-nexo-simulation/10 text-nexo-simulation',
  entregado: 'bg-nexo-ia/10 text-nexo-ia',
  cancelado: 'bg-nexo-risk/10 text-nexo-risk',
};

export default function Ventas() {
  const { state } = useNexo();
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-bold flex items-center gap-2"><BarChart3 className="h-5 w-5 text-primary" /> Ventas</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Pedidos de clientes y cumplimiento</p>
      </div>
      <div className="nexo-card overflow-hidden">
        <table className="w-full text-xs">
          <thead><tr className="bg-muted/50">
            <th className="text-left py-2.5 px-3 font-medium text-muted-foreground">ID</th>
            <th className="text-left py-2.5 px-3 font-medium text-muted-foreground">Cliente</th>
            <th className="text-right py-2.5 px-3 font-medium text-muted-foreground">Items</th>
            <th className="text-right py-2.5 px-3 font-medium text-muted-foreground">Total S/</th>
            <th className="text-center py-2.5 px-3 font-medium text-muted-foreground">Estado</th>
            <th className="text-left py-2.5 px-3 font-medium text-muted-foreground">Pedido</th>
            <th className="text-left py-2.5 px-3 font-medium text-muted-foreground">Entrega</th>
          </tr></thead>
          <tbody>
            {state.pedidos.slice(0, 20).map(p => {
              const cli = state.clientes.find(c => c.id === p.clienteId);
              return (
                <tr key={p.id} className="border-b border-border/50 hover:bg-accent/30">
                  <td className="py-2 px-3 font-mono">{p.id}</td>
                  <td className="py-2 px-3">{cli?.nombre || p.clienteId}</td>
                  <td className="py-2 px-3 text-right">{p.items.length}</td>
                  <td className="py-2 px-3 text-right font-semibold">S/ {p.total.toLocaleString()}</td>
                  <td className="py-2 px-3 text-center"><span className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${estadoColor[p.estado]}`}>{p.estado.replace('_', ' ')}</span></td>
                  <td className="py-2 px-3 text-muted-foreground">{p.fechaPedido}</td>
                  <td className="py-2 px-3 text-muted-foreground">{p.fechaEntrega}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
