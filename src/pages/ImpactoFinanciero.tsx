import { useNexo } from '@/data/store';
import { DollarSign } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';

const COLORS = ['hsl(218,70%,21%)', 'hsl(161,79%,27%)', 'hsl(239,52%,60%)', 'hsl(355,85%,41%)', 'hsl(38,92%,50%)'];

export default function ImpactoFinanciero() {
  const { state } = useNexo();
  const totalRisk = state.alertas.reduce((s, a) => s + Math.max(0, a.impactoFinanciero), 0);
  const totalOpp = state.alertas.reduce((s, a) => s + Math.min(0, a.impactoFinanciero), 0);

  const byCategory = [
    { name: 'Proveedores', valor: 73000 },
    { name: 'Producción', valor: 45000 },
    { name: 'Inventario', valor: 28000 },
    { name: 'Logística', valor: 22000 },
    { name: 'Calidad', valor: 17000 },
  ];

  const monthly = Array.from({ length: 6 }, (_, i) => ({
    mes: ['Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'][i],
    real: Math.round(150000 + Math.random() * 80000),
    proyectado: Math.round(130000 + Math.random() * 60000),
  }));

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-bold flex items-center gap-2"><DollarSign className="h-5 w-5 text-primary" /> Impacto Financiero</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Análisis de impacto financiero por decisiones y riesgos</p>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="nexo-card p-4 text-center">
          <span className="text-xs text-muted-foreground">Riesgo Total</span>
          <p className="text-2xl font-bold text-nexo-risk mt-1">S/ {totalRisk.toLocaleString()}</p>
        </div>
        <div className="nexo-card p-4 text-center">
          <span className="text-xs text-muted-foreground">Oportunidades</span>
          <p className="text-2xl font-bold text-nexo-ia mt-1">S/ {Math.abs(totalOpp).toLocaleString()}</p>
        </div>
        <div className="nexo-card p-4 text-center">
          <span className="text-xs text-muted-foreground">Neto Proyectado</span>
          <p className="text-2xl font-bold mt-1">S/ {(totalRisk + totalOpp).toLocaleString()}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="nexo-card p-4">
          <h3 className="text-sm font-semibold mb-3">Impacto por Categoría</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={byCategory} dataKey="valor" nameKey="name" cx="50%" cy="50%" outerRadius={90} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false} style={{ fontSize: 10 }}>
                {byCategory.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8 }} formatter={(v: number) => `S/ ${v.toLocaleString()}`} />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="nexo-card p-4">
          <h3 className="text-sm font-semibold mb-3">Costos Mensuales: Real vs Proyectado</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={monthly}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="mes" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 10 }} tickFormatter={v => `${(v / 1000).toFixed(0)}k`} />
              <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8 }} formatter={(v: number) => `S/ ${v.toLocaleString()}`} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Bar dataKey="real" fill="hsl(var(--primary))" name="Real" radius={[4, 4, 0, 0]} />
              <Bar dataKey="proyectado" fill="hsl(var(--nexo-simulation))" name="Proyectado" radius={[4, 4, 0, 0]} opacity={0.6} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
