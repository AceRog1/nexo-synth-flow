import { PieChart as PieChartIcon, Receipt, FileDown, Download, Calendar } from 'lucide-react';
import { useNexo } from '@/data/store';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useState } from 'react';

const COLORS = ['hsl(218,70%,21%)', 'hsl(161,79%,27%)', 'hsl(239,52%,60%)', 'hsl(355,85%,41%)', 'hsl(38,92%,50%)'];

export function ImpactoContable() {
  const costBreakdown = [
    { name: 'Materia Prima', valor: 420000 },
    { name: 'Mano de Obra', valor: 180000 },
    { name: 'Overhead', valor: 95000 },
    { name: 'Logística', valor: 67000 },
    { name: 'Calidad', valor: 38000 },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-bold flex items-center gap-2"><PieChartIcon className="h-5 w-5 text-primary" /> Impacto Contable</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Distribución de costos e impacto de decisiones IA</p>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="nexo-card p-4">
          <h3 className="text-sm font-semibold mb-3">Distribución de Costos</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={costBreakdown} dataKey="valor" nameKey="name" cx="50%" cy="50%" outerRadius={90} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} style={{ fontSize: 10 }}>
                {costBreakdown.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
              </Pie>
              <Tooltip formatter={(v: number) => `S/ ${v.toLocaleString()}`} contentStyle={{ fontSize: 11, borderRadius: 8 }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="nexo-card p-4">
          <h3 className="text-sm font-semibold mb-3">Impacto de Decisiones IA (últimos 30 días)</h3>
          <div className="flex flex-col gap-3 mt-4">
            {[
              { decision: 'Cambio proveedor MAT-004', ahorro: 12000 },
              { decision: 'Optimización ruta logística', ahorro: 8500 },
              { decision: 'Reasignación línea producción', ahorro: 5200 },
              { decision: 'Forecast preventivo inventario', ahorro: 15000 },
            ].map((d, i) => (
              <div key={i} className="flex items-center justify-between py-2 px-3 rounded-lg bg-nexo-ia/5">
                <span className="text-xs">{d.decision}</span>
                <span className="text-xs font-bold text-nexo-ia">-S/ {d.ahorro.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function MargenPorOrden() {
  const { state } = useNexo();
  const marginData = state.ordenesProduccion.slice(0, 15).map(o => {
    const prod = state.productos.find(p => p.id === o.productoId);
    const costoReal = Math.round((prod?.costoEstandar || 500) * (0.9 + Math.random() * 0.3));
    return {
      id: o.id,
      producto: prod?.nombre?.split(' ').slice(0, 2).join(' ') || o.productoId,
      costoEstandar: prod?.costoEstandar || 500,
      costoReal,
      margen: prod ? Math.round(((prod.precioVenta - costoReal) / prod.precioVenta) * 100) : 0,
    };
  });

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-bold flex items-center gap-2"><Receipt className="h-5 w-5 text-primary" /> Margen por Orden</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Costos estándar vs real por orden de producción</p>
      </div>
      <div className="nexo-card p-4">
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={marginData}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis dataKey="id" tick={{ fontSize: 9 }} angle={-45} textAnchor="end" height={60} />
            <YAxis tick={{ fontSize: 10 }} />
            <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8 }} formatter={(v: number) => `S/ ${v.toLocaleString()}`} />
            <Bar dataKey="costoEstandar" fill="hsl(var(--primary))" name="Costo Estándar" radius={[4, 4, 0, 0]} opacity={0.4} />
            <Bar dataKey="costoReal" fill="hsl(var(--nexo-risk))" name="Costo Real" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="nexo-card overflow-hidden">
        <table className="w-full text-xs">
          <thead><tr className="bg-muted/50">
            <th className="text-left py-2.5 px-3 font-medium text-muted-foreground">Orden</th>
            <th className="text-left py-2.5 px-3 font-medium text-muted-foreground">Producto</th>
            <th className="text-right py-2.5 px-3 font-medium text-muted-foreground">Costo Estándar</th>
            <th className="text-right py-2.5 px-3 font-medium text-muted-foreground">Costo Real</th>
            <th className="text-right py-2.5 px-3 font-medium text-muted-foreground">Margen %</th>
          </tr></thead>
          <tbody>
            {marginData.map(r => (
              <tr key={r.id} className="border-b border-border/50 hover:bg-accent/30">
                <td className="py-2 px-3 font-mono">{r.id}</td>
                <td className="py-2 px-3">{r.producto}</td>
                <td className="py-2 px-3 text-right">S/ {r.costoEstandar.toLocaleString()}</td>
                <td className="py-2 px-3 text-right">S/ {r.costoReal.toLocaleString()}</td>
                <td className="py-2 px-3 text-right"><span className={`font-semibold ${r.margen > 20 ? 'text-nexo-ia' : r.margen > 10 ? 'text-nexo-warning' : 'text-nexo-risk'}`}>{r.margen}%</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function Exportaciones() {
  const { state } = useNexo();
  const [incluirIA, setIncluirIA] = useState(true);

  const handleExport = (format: string) => {
    const data = {
      fecha: new Date().toISOString(),
      sucursal: state.sucursales.find(s => s.id === state.sucursalActiva)?.nombre,
      kpis: state.kpis,
      alertas: state.alertas,
      resumen: `Reporte ${format.toUpperCase()} generado desde NEXO`,
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nexo-reporte.${format === 'excel' ? 'json' : format}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-bold flex items-center gap-2"><FileDown className="h-5 w-5 text-primary" /> Exportaciones</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Genera y descarga reportes ejecutivos y operativos</p>
      </div>

      <div className="nexo-card p-6 max-w-lg">
        <h3 className="text-sm font-semibold mb-4">Configurar Exportación</h3>
        <div className="flex flex-col gap-4">
          <div>
            <Label className="text-xs">Rango de Fechas</Label>
            <div className="flex gap-2 mt-1">
              <Input type="date" className="h-8 text-xs" defaultValue="2026-01-01" />
              <Input type="date" className="h-8 text-xs" defaultValue="2026-02-20" />
            </div>
          </div>
          <div>
            <Label className="text-xs">Sucursal</Label>
            <Select defaultValue={state.sucursalActiva}>
              <SelectTrigger className="h-8 text-xs mt-1"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="todas" className="text-xs">Todas</SelectItem>
                {state.sucursales.map(s => <SelectItem key={s.id} value={s.id} className="text-xs">{s.nombre}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center gap-2">
            <Checkbox id="ia" checked={incluirIA} onCheckedChange={(v) => setIncluirIA(!!v)} />
            <Label htmlFor="ia" className="text-xs">Incluir recomendaciones IA</Label>
          </div>
          <div className="flex gap-2 pt-2">
            <Button size="sm" className="gap-1.5 text-xs" onClick={() => handleExport('pdf')}><Download className="h-3 w-3" /> PDF Ejecutivo</Button>
            <Button size="sm" variant="outline" className="gap-1.5 text-xs" onClick={() => handleExport('excel')}><Download className="h-3 w-3" /> Excel Operativo</Button>
            <Button size="sm" variant="outline" className="gap-1.5 text-xs" onClick={() => handleExport('csv')}><Download className="h-3 w-3" /> CSV</Button>
          </div>
        </div>
      </div>
    </div>
  );
}
