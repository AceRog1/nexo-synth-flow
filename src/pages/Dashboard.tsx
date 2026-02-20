import { useNexo } from '@/data/store';
import { KpiCard } from '@/components/dashboard/KpiCard';
import { AlertPanel } from '@/components/dashboard/AlertPanel';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Cell } from 'recharts';

const trendData = Array.from({ length: 30 }, (_, i) => ({
  dia: i + 1,
  riesgo: Math.round(20 + Math.random() * 30 + (i > 20 ? 15 : 0)),
  capacidad: Math.round(65 + Math.random() * 25),
  forecast: i > 22 ? Math.round(70 + Math.random() * 20) : undefined,
}));

const heatmapData = [
  { sucursal: 'Lima Norte', estructural: 3, electronico: 1, quimico: 2, empaque: 0, mecanico: 1 },
  { sucursal: 'Arequipa', estructural: 2, electronico: 2, quimico: 1, empaque: 1, mecanico: 3 },
  { sucursal: 'Callao', estructural: 1, electronico: 0, quimico: 3, empaque: 2, mecanico: 0 },
  { sucursal: 'Trujillo', estructural: 0, electronico: 1, quimico: 1, empaque: 0, mecanico: 2 },
  { sucursal: 'Cusco', estructural: 1, electronico: 0, quimico: 0, empaque: 1, mecanico: 1 },
  { sucursal: 'Piura', estructural: 2, electronico: 1, quimico: 0, empaque: 0, mecanico: 0 },
];

const riskColors = ['hsl(var(--nexo-ia))', '#86efac', 'hsl(var(--nexo-warning))', '#fb923c', 'hsl(var(--nexo-risk))'];
function getRiskColor(v: number) { return riskColors[Math.min(v, 4)]; }

function HeatmapTable() {
  const models = ['estructural', 'electronico', 'quimico', 'empaque', 'mecanico'];
  return (
    <div className="nexo-card p-4">
      <h3 className="text-sm font-semibold mb-3">Heatmap de Riesgo por Sucursal</h3>
      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr>
              <th className="text-left py-2 pr-4 text-muted-foreground font-medium">Sucursal</th>
              {models.map(m => <th key={m} className="px-3 py-2 text-muted-foreground font-medium capitalize">{m}</th>)}
            </tr>
          </thead>
          <tbody>
            {heatmapData.map(row => (
              <tr key={row.sucursal}>
                <td className="py-1.5 pr-4 font-medium">{row.sucursal}</td>
                {models.map(m => {
                  const v = (row as any)[m] as number;
                  return (
                    <td key={m} className="px-3 py-1.5">
                      <div
                        className="mx-auto h-6 w-10 rounded flex items-center justify-center text-[10px] font-bold text-white"
                        style={{ backgroundColor: getRiskColor(v) }}
                      >
                        {v}
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { state } = useNexo();

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-bold">Dashboard Ejecutivo</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Centro de Control — {state.sucursales.find(s => s.id === state.sucursalActiva)?.nombre}</p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-5 gap-4">
        {state.kpis.map(kpi => <KpiCard key={kpi.nombre} kpi={kpi} />)}
      </div>

      {/* Charts + Alerts */}
      <div className="grid grid-cols-3 gap-4">
        {/* Trend Chart */}
        <div className="col-span-2 nexo-card p-4 pl-0">
          <h3 className="text-sm font-semibold mb-3 ml-4">Tendencias Operativas (30 días)</h3>
          <ResponsiveContainer width="100%" height={380}>
            <LineChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="dia" tick={{ fontSize: 10 }} stroke="hsl(var(--muted-foreground))" />
              <YAxis tick={{ fontSize: 10 }} stroke="hsl(var(--muted-foreground))" />
              <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8 }} />
              <Line type="monotone" dataKey="riesgo" stroke="hsl(var(--nexo-risk))" strokeWidth={2} dot={false} name="Índice Riesgo" />
              <Line type="monotone" dataKey="capacidad" stroke="hsl(var(--primary))" strokeWidth={2} dot={false} name="Utilización %" />
              <Line type="monotone" dataKey="forecast" stroke="hsl(var(--nexo-simulation))" strokeWidth={2} strokeDasharray="5 5" dot={false} name="Proyección" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Alerts */}
        <AlertPanel alertas={state.alertas} />
      </div>

      {/* Heatmap */}
      {/*<HeatmapTable />*/}
    </div>
  );
}
