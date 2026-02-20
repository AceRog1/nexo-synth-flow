import { useNexo } from '@/data/store';
import { AlertTriangle, Shield, TrendingUp } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

export default function RiesgosGlobales() {
  const { state } = useNexo();
  const riskByProvider = state.proveedores.map(p => ({
    nombre: p.nombre.split(' ').slice(0, 2).join(' '),
    riesgo: 100 - p.confiabilidad,
    leadTime: p.leadTimeDias,
    critico: p.esCritico,
  }));

  const riskByBranch = state.sucursales.map(s => {
    const orders = state.ordenesProduccion.filter(o => o.sucursalId === s.id);
    const delayed = orders.filter(o => o.estado === 'retrasada').length;
    return { nombre: s.nombre.replace('Planta ', '').replace('CD ', ''), riesgo: delayed, total: orders.length };
  });

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-bold flex items-center gap-2"><AlertTriangle className="h-5 w-5 text-nexo-risk" /> Riesgos Globales</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Monitoreo de riesgos en la cadena de suministro</p>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="nexo-card p-4 flex flex-col items-center justify-center">
          <Shield className="h-8 w-8 text-nexo-risk mb-2" />
          <span className="text-3xl font-bold">{state.alertas.filter(a => a.severidad === 'alta').length}</span>
          <span className="text-xs text-muted-foreground">Riesgos Críticos</span>
        </div>
        <div className="nexo-card p-4 flex flex-col items-center justify-center">
          <TrendingUp className="h-8 w-8 text-nexo-warning mb-2" />
          <span className="text-3xl font-bold">{state.alertas.filter(a => a.severidad === 'media').length}</span>
          <span className="text-xs text-muted-foreground">Riesgos Medios</span>
        </div>
        <div className="nexo-card p-4 flex flex-col items-center justify-center">
          <span className="text-3xl font-bold text-nexo-risk">S/ {state.alertas.reduce((s, a) => s + Math.max(0, a.impactoFinanciero), 0).toLocaleString()}</span>
          <span className="text-xs text-muted-foreground">Impacto Total Estimado</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="nexo-card p-4">
          <h3 className="text-sm font-semibold mb-3">Riesgo por Proveedor</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={riskByProvider} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis type="number" tick={{ fontSize: 10 }} />
              <YAxis type="category" dataKey="nombre" tick={{ fontSize: 10 }} width={100} />
              <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8 }} />
              <Bar dataKey="riesgo" name="Índice Riesgo">
                {riskByProvider.map((entry, i) => (
                  <Cell key={i} fill={entry.critico ? 'hsl(var(--nexo-risk))' : 'hsl(var(--nexo-warning))'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="nexo-card p-4">
          <h3 className="text-sm font-semibold mb-3">Órdenes Retrasadas por Sucursal</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={riskByBranch}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="nombre" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8 }} />
              <Bar dataKey="riesgo" fill="hsl(var(--nexo-risk))" name="Retrasadas" radius={[4, 4, 0, 0]} />
              <Bar dataKey="total" fill="hsl(var(--primary))" name="Total" radius={[4, 4, 0, 0]} opacity={0.3} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="nexo-card p-4">
        <h3 className="text-sm font-semibold mb-3">Alertas Activas</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b">
                <th className="text-left py-2 font-medium text-muted-foreground">ID</th>
                <th className="text-left py-2 font-medium text-muted-foreground">Título</th>
                <th className="text-left py-2 font-medium text-muted-foreground">Severidad</th>
                <th className="text-left py-2 font-medium text-muted-foreground">Entidad</th>
                <th className="text-right py-2 font-medium text-muted-foreground">Impacto S/</th>
              </tr>
            </thead>
            <tbody>
              {state.alertas.map(a => (
                <tr key={a.id} className="border-b border-border/50 hover:bg-accent/50">
                  <td className="py-2 font-mono">{a.id}</td>
                  <td className="py-2">{a.titulo}</td>
                  <td className="py-2">
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${a.severidad === 'alta' ? 'bg-nexo-risk/10 text-nexo-risk' : a.severidad === 'media' ? 'bg-nexo-warning/10 text-nexo-warning' : 'bg-nexo-ia/10 text-nexo-ia'}`}>
                      {a.severidad}
                    </span>
                  </td>
                  <td className="py-2 font-mono text-muted-foreground">{a.entidadRelacionada.id}</td>
                  <td className="py-2 text-right font-semibold">{a.impactoFinanciero > 0 ? '+' : ''}{a.impactoFinanciero.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
