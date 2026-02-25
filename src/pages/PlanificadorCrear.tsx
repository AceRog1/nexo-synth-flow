import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Save,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
} from 'lucide-react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import mockData from '@/data/planificador/crear_plan_mock.json';
import { useToast } from '@/hooks/use-toast';
import { useNexo } from '@/data/store';
import type { Planificacion } from '@/data/types';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import {
  Tooltip as TooltipUi,
  TooltipContent,
  TooltipProvider as TooltipProviderUi,
  TooltipTrigger,
} from '@/components/ui/tooltip';

const data = mockData as {
  headerKpis: { label: string; value: string; subtitle: string; trend: string; status: string }[];
  metasCumplimiento: { nombre: string; meta: number; real: number; cumplimiento: number }[];
  embudo: {
    etapas: { nombre: string; valor: number }[];
    flujoTotal: number;
    flujoPonderado: number;
    tasaCierre: number;
    ticketPromedio: number;
  };
  pronostico: {
    real: { mes: number; valor: number }[];
    base: { mes: number; valor: number }[];
    optimista: { mes: number; valor: number }[];
    conservador: { mes: number; valor: number }[];
  };
  segmentacion: {
    industria: { segmento: string; ventas: number; pct: number }[];
    region: { segmento: string; ventas: number; pct: number }[];
    canal: { segmento: string; ventas: number; pct: number }[];
  };
  rentabilidad: {
    margenBruto: number;
    cac: number;
    ltv: number;
    tablaProductos: { producto: string; ingresos: number; costo: number; margen: number }[];
  };
  equipo: { nombre: string; ventas: number; cuota: number; cumplimiento: number }[];
  tendencias: { mensual: number[]; anualAnterior: number[] };
  alertas: { id: string; titulo: string; descripcion: string; severidad: string }[];
};

type EscenarioPronostico = 'base' | 'optimista' | 'conservador';
type DimensionSegmentacion = 'industria' | 'region' | 'canal';
type PeriodoTendencias = 'mensual' | 'trimestral' | 'anual';

const COLORS = ['hsl(var(--nexo-ia))', 'hsl(var(--primary))', 'hsl(var(--nexo-simulation))', '#888'];

export default function PlanificadorCrear() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { addPlanificacion } = useNexo();

  const [fechaDesde, setFechaDesde] = useState('2026-01-01');
  const [fechaHasta, setFechaHasta] = useState('2026-06-30');
  const [region, setRegion] = useState('todas');
  const [producto, setProducto] = useState('todos');
  const [canal, setCanal] = useState('todos');
  const [vendedor, setVendedor] = useState('todos');
  const [escenario, setEscenario] = useState<EscenarioPronostico>('base');
  const [probCierre, setProbCierre] = useState(72);
  const [dimension, setDimension] = useState<DimensionSegmentacion>('industria');
  const [periodoTendencias, setPeriodoTendencias] = useState<PeriodoTendencias>('mensual');

  const handleVolver = () => navigate('/planificador');
  const handleGuardarBorrador = () => {
    const now = new Date().toISOString();
    const d = new Date();
    const fechaFin = new Date(d.getFullYear(), d.getMonth() + 1, 0);
    const nueva: Planificacion = {
      id: `PLAN-${Date.now()}`,
      nombre: 'Plan desde vista completa',
      periodo: 'mes',
      fechaInicio: d.toISOString().split('T')[0],
      fechaFin: fechaFin.toISOString().split('T')[0],
      vigente: false,
      estado: 'borrador',
      proyecciones: {
        meta: 2400000,
        ventas: 1872000,
        cumplimiento: 78,
        pronostico: 2310000,
      },
      agentesUsados: ['AGT-TREND', 'AGT-DF'],
      creadoEn: now,
      actualizadoEn: now,
    };
    addPlanificacion(nueva);
    toast({ title: 'Borrador guardado', description: 'La planificación se guardó en Borradores.' });
    navigate('/planificador');
  };

  const resetFiltros = () => {
    setFechaDesde('2026-01-01');
    setFechaHasta('2026-06-30');
    setRegion('todas');
    setProducto('todos');
    setCanal('todos');
    setVendedor('todos');
  };

  const chartPronostico = useMemo(() => {
    const real = data.pronostico.real;
    const base = data.pronostico.base;
    const opt = data.pronostico.optimista;
    const cons = data.pronostico.conservador;
    return [
      { mes: 'M1', real: real[0]?.valor ?? 0, base: undefined, optimista: undefined, conservador: undefined },
      { mes: 'M2', real: real[1]?.valor ?? 0, base: undefined, optimista: undefined, conservador: undefined },
      { mes: 'M3', real: real[2]?.valor ?? 0, base: undefined, optimista: undefined, conservador: undefined },
      { mes: 'M4', real: undefined, base: base[0]?.valor, optimista: opt[0]?.valor, conservador: cons[0]?.valor },
      { mes: 'M5', real: undefined, base: base[1]?.valor, optimista: opt[1]?.valor, conservador: cons[1]?.valor },
      { mes: 'M6', real: undefined, base: base[2]?.valor, optimista: opt[2]?.valor, conservador: cons[2]?.valor },
    ];
  }, []);

  const segmentacionData = data.segmentacion[dimension];
  const tendenciasAgg = useMemo(() => {
    const m = data.tendencias.mensual;
    const a = data.tendencias.anualAnterior;
    if (periodoTendencias === 'mensual') {
      return m.map((v, i) => ({ periodo: `M${i + 1}`, actual: v, anterior: a[i] }));
    }
    if (periodoTendencias === 'trimestral') {
      return [
        { periodo: 'T1', actual: m.slice(0, 3).reduce((s, x) => s + x, 0), anterior: a.slice(0, 3).reduce((s, x) => s + x, 0) },
        { periodo: 'T2', actual: m.slice(3, 6).reduce((s, x) => s + x, 0), anterior: a.slice(3, 6).reduce((s, x) => s + x, 0) },
        { periodo: 'T3', actual: m.slice(6, 9).reduce((s, x) => s + x, 0), anterior: a.slice(6, 9).reduce((s, x) => s + x, 0) },
        { periodo: 'T4', actual: m.slice(9, 12).reduce((s, x) => s + x, 0), anterior: a.slice(9, 12).reduce((s, x) => s + x, 0) },
      ];
    }
    return [{ periodo: 'Año', actual: m.reduce((s, x) => s + x, 0), anterior: a.reduce((s, x) => s + x, 0) }];
  }, [periodoTendencias]);

  return (
    <TooltipProviderUi>
      <div className="flex flex-col gap-6 pb-8">
        {/* Cabecera */}
        <div className="nexo-card p-4 flex items-center justify-between flex-wrap gap-4">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-3">
              <Button variant="ghost" size="sm" className="gap-1.5" onClick={handleVolver}>
                <ArrowLeft className="h-4 w-4" /> Volver al Planificador
              </Button>
              <h1 className="text-xl font-bold">Nueva planificación</h1>
            </div>
            <p className="text-xs text-muted-foreground">
              Diseña una planificación completa para tu periodo usando KPIs, filtros y pronósticos con agentes IA.
            </p>
          </div>
          <Button size="sm" className="gap-1.5" onClick={handleGuardarBorrador}>
            <Save className="h-4 w-4" /> Guardar borrador
          </Button>
        </div>

        {/* 3.1 Header Estratégico (Resumen Ejecutivo) */}
        <section className="nexo-card p-4">
          <h2 className="text-sm font-semibold mb-3">Resumen ejecutivo</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {data.headerKpis.map((kpi) => (
              <div
                key={kpi.label}
                className={`p-3 rounded-lg border ${
                  kpi.status === 'green'
                    ? 'bg-emerald-500/5 border-emerald-500/20'
                    : kpi.status === 'amber'
                    ? 'bg-amber-500/5 border-amber-500/20'
                    : 'bg-red-500/5 border-red-500/20'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[10px] text-muted-foreground uppercase">{kpi.label}</span>
                  {kpi.trend === 'up' ? (
                    <TrendingUp className="h-3.5 w-3.5 text-emerald-600" />
                  ) : (
                    <TrendingDown className="h-3.5 w-3.5 text-amber-600" />
                  )}
                </div>
                <p className="text-lg font-bold mt-0.5">{kpi.value}</p>
                <p className="text-[10px] text-muted-foreground">{kpi.subtitle}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 3.2 Panel de Filtros Globales */}
        <section className="nexo-card p-4">
          <h2 className="text-sm font-semibold mb-3">Filtros globales</h2>
          <div className="flex flex-wrap items-end gap-3">
            <div>
              <Label className="text-[10px]">Desde</Label>
              <input
                type="date"
                value={fechaDesde}
                onChange={(e) => setFechaDesde(e.target.value)}
                className="ml-1 rounded border bg-background px-2 py-1 text-xs"
              />
            </div>
            <div>
              <Label className="text-[10px]">Hasta</Label>
              <input
                type="date"
                value={fechaHasta}
                onChange={(e) => setFechaHasta(e.target.value)}
                className="ml-1 rounded border bg-background px-2 py-1 text-xs"
              />
            </div>
            <Select value={region} onValueChange={setRegion}>
              <SelectTrigger className="w-[120px] h-8 text-xs">
                <SelectValue placeholder="Región" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todas">Todas</SelectItem>
                <SelectItem value="lima">Lima</SelectItem>
                <SelectItem value="sur">Sur</SelectItem>
                <SelectItem value="norte">Norte</SelectItem>
              </SelectContent>
            </Select>
            <Select value={producto} onValueChange={setProducto}>
              <SelectTrigger className="w-[140px] h-8 text-xs">
                <SelectValue placeholder="Producto" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todos</SelectItem>
                <SelectItem value="ps200">Panel Solar PS-200</SelectItem>
                <SelectItem value="tk500">Tanque TK-500</SelectItem>
              </SelectContent>
            </Select>
            <Select value={canal} onValueChange={setCanal}>
              <SelectTrigger className="w-[120px] h-8 text-xs">
                <SelectValue placeholder="Canal" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todos</SelectItem>
                <SelectItem value="directo">Directo</SelectItem>
                <SelectItem value="distribuidor">Distribuidor</SelectItem>
              </SelectContent>
            </Select>
            <Select value={vendedor} onValueChange={setVendedor}>
              <SelectTrigger className="w-[130px] h-8 text-xs">
                <SelectValue placeholder="Vendedor" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todos</SelectItem>
                <SelectItem value="maria">María García</SelectItem>
                <SelectItem value="carlos">Carlos López</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" size="sm" className="text-xs" onClick={resetFiltros}>
              Restablecer filtros
            </Button>
          </div>
        </section>

        {/* 3.3 Metas y Cumplimiento */}
        <section className="nexo-card p-4">
          <h2 className="text-sm font-semibold mb-3">Metas y cumplimiento</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b text-muted-foreground">
                  <th className="text-left py-2 px-2">Nombre</th>
                  <th className="text-right py-2 px-2">Meta</th>
                  <th className="text-right py-2 px-2">Real</th>
                  <th className="text-right py-2 px-2">Cumplimiento</th>
                </tr>
              </thead>
              <tbody>
                {data.metasCumplimiento.map((row) => (
                  <tr key={row.nombre} className="border-b border-border/50">
                    <td className="py-2 px-2 font-medium">{row.nombre}</td>
                    <td className="py-2 px-2 text-right">S/ {row.meta.toLocaleString()}</td>
                    <td className="py-2 px-2 text-right">S/ {row.real.toLocaleString()}</td>
                    <td className="py-2 px-2">
                      <div className="flex items-center gap-2">
                        <Progress
                          value={row.cumplimiento}
                          className={`h-2 flex-1 max-w-[100px] ${
                            row.cumplimiento >= 80
                              ? '[&>div]:bg-emerald-500'
                              : row.cumplimiento >= 70
                              ? '[&>div]:bg-amber-500'
                              : '[&>div]:bg-red-500'
                          }`}
                        />
                        <span className="tabular-nums">{row.cumplimiento}%</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* 3.4 Flujo y Embudo de Ventas */}
        <section className="nexo-card p-4">
          <h2 className="text-sm font-semibold mb-3">Flujo y embudo de ventas</h2>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="lg:col-span-2">
              <ResponsiveContainer width="100%" height={260}>
                <BarChart
                  data={[...data.embudo.etapas].reverse()}
                  layout="vertical"
                  margin={{ left: 80 }}
                >
                  <XAxis type="number" tick={{ fontSize: 10 }} />
                  <YAxis type="category" dataKey="nombre" width={70} tick={{ fontSize: 10 }} />
                  <Tooltip formatter={(v: number) => [v, 'Oportunidades']} contentStyle={{ fontSize: 11 }} />
                  <Bar dataKey="valor" fill="hsl(var(--nexo-ia))" radius={[0, 4, 4, 0]} name="Oportunidades" />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="flex flex-col gap-2">
              <div className="p-3 rounded-lg bg-muted/50">
                <span className="text-[10px] text-muted-foreground">Flujo total</span>
                <p className="text-lg font-bold">{data.embudo.flujoTotal}</p>
              </div>
              <div className="p-3 rounded-lg bg-muted/50">
                <span className="text-[10px] text-muted-foreground">Flujo ponderado</span>
                <p className="text-lg font-bold">S/ {data.embudo.flujoPonderado.toLocaleString()}</p>
              </div>
              <div className="p-3 rounded-lg bg-muted/50">
                <span className="text-[10px] text-muted-foreground">Tasa de cierre</span>
                <p className="text-lg font-bold">{data.embudo.tasaCierre}%</p>
              </div>
              <div className="p-3 rounded-lg bg-muted/50">
                <span className="text-[10px] text-muted-foreground">Ticket promedio</span>
                <p className="text-lg font-bold">S/ {data.embudo.ticketPromedio.toLocaleString()}</p>
              </div>
            </div>
          </div>
        </section>

        {/* 3.5 Pronóstico y Escenarios (Agentes IA) */}
        <section className="nexo-card p-4">
          <h2 className="text-sm font-semibold mb-2">Pronóstico y escenarios</h2>
          <p className="text-[11px] text-muted-foreground mb-3">
            Pronóstico generado con <strong>Agente de tendencias / DemandForecastAgent</strong> (simulado).
          </p>
          <div className="flex flex-wrap gap-2 mb-3">
            {(['base', 'optimista', 'conservador'] as const).map((e) => (
              <button
                key={e}
                onClick={() => setEscenario(e)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition ${
                  escenario === e ? 'bg-nexo-ia text-white' : 'bg-muted hover:bg-muted/80'
                }`}
              >
                {e === 'base' ? 'Base' : e === 'optimista' ? 'Optimista' : 'Conservador'}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-4 mb-3">
            <div>
              <Label className="text-[10px]">Probabilidad de cierre %</Label>
              <Slider
                value={[probCierre]}
                onValueChange={([v]) => setProbCierre(v ?? 72)}
                min={50}
                max={95}
                step={1}
                className="w-32 mt-1"
              />
              <span className="text-xs ml-2">{probCierre}%</span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={chartPronostico}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="mes" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 10 }} tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} />
              <Tooltip contentStyle={{ fontSize: 11 }} formatter={(v: number) => [v ? `S/ ${(v / 1000).toFixed(0)}k` : '-', '']} />
              <Legend />
              <Line type="monotone" dataKey="real" stroke="hsl(var(--primary))" strokeWidth={2} name="Real" dot={{ r: 3 }} />
              <Line type="monotone" dataKey={escenario} stroke="hsl(var(--nexo-ia))" strokeWidth={2} name={escenario} dot={{ r: 3 }} strokeDasharray="5 5" />
            </LineChart>
          </ResponsiveContainer>
        </section>

        {/* 3.6 Segmentación Estratégica */}
        <section className="nexo-card p-4">
          <h2 className="text-sm font-semibold mb-3">Segmentación estratégica</h2>
          <Select value={dimension} onValueChange={(v) => setDimension(v as DimensionSegmentacion)}>
            <SelectTrigger className="w-[180px] mb-3">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="industria">Industria</SelectItem>
              <SelectItem value="region">Región</SelectItem>
              <SelectItem value="canal">Canal</SelectItem>
            </SelectContent>
          </Select>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={segmentacionData}
                  dataKey="ventas"
                  nameKey="segmento"
                  cx="50%"
                  cy="50%"
                  outerRadius={70}
                  label={({ segmento, pct }) => `${segmento} ${pct}%`}
                >
                  {segmentacionData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(v: number) => [`S/ ${(v / 1000).toFixed(0)}k`, 'Ventas']} />
              </PieChart>
            </ResponsiveContainer>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b text-muted-foreground">
                    <th className="text-left py-1.5">Segmento</th>
                    <th className="text-right py-1.5">Ventas</th>
                    <th className="text-right py-1.5">%</th>
                  </tr>
                </thead>
                <tbody>
                  {segmentacionData.map((row) => (
                    <tr key={row.segmento} className="border-b border-border/50">
                      <td className="py-1.5 font-medium">{row.segmento}</td>
                      <td className="py-1.5 text-right">S/ {row.ventas.toLocaleString()}</td>
                      <td className="py-1.5 text-right">{row.pct}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* 3.7 Rentabilidad */}
        <section className="nexo-card p-4">
          <h2 className="text-sm font-semibold mb-3">Rentabilidad</h2>
          <div className="grid grid-cols-3 gap-4 mb-4">
            <div className="p-3 rounded-lg bg-muted/50">
              <span className="text-[10px] text-muted-foreground">Margen bruto</span>
              <p className="text-xl font-bold">{data.rentabilidad.margenBruto}%</p>
            </div>
            <div className="p-3 rounded-lg bg-muted/50">
              <span className="text-[10px] text-muted-foreground">CAC</span>
              <p className="text-xl font-bold">S/ {data.rentabilidad.cac.toLocaleString()}</p>
            </div>
            <div className="p-3 rounded-lg bg-muted/50">
              <span className="text-[10px] text-muted-foreground">LTV</span>
              <p className="text-xl font-bold">S/ {data.rentabilidad.ltv.toLocaleString()}</p>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b text-muted-foreground">
                  <th className="text-left py-2 px-2">Producto</th>
                  <th className="text-right py-2 px-2">Ingresos</th>
                  <th className="text-right py-2 px-2">Costo</th>
                  <th className="text-right py-2 px-2">Margen %</th>
                </tr>
              </thead>
              <tbody>
                {data.rentabilidad.tablaProductos.map((row) => (
                  <tr key={row.producto} className="border-b border-border/50">
                    <td className="py-2 px-2 font-medium">{row.producto}</td>
                    <td className="py-2 px-2 text-right">S/ {row.ingresos.toLocaleString()}</td>
                    <td className="py-2 px-2 text-right">S/ {row.costo.toLocaleString()}</td>
                    <td className="py-2 px-2 text-right">{row.margen}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-3 h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data.rentabilidad.tablaProductos}
                margin={{ top: 8, right: 32, left: 8, bottom: 24 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="producto" tick={{ fontSize: 9 }} angle={-15} textAnchor="end" height={50} />
                <YAxis yAxisId="left" tick={{ fontSize: 10 }} tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} />
                <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 10 }} tickFormatter={(v) => `${v}%`} />
                <Tooltip contentStyle={{ fontSize: 11 }} formatter={(v: number, name: string) => [name === 'Margen %' ? `${v}%` : `S/ ${(v / 1000).toFixed(0)}k`, name]} />
                <Bar yAxisId="left" dataKey="ingresos" fill="hsl(var(--primary))" name="Ingresos" radius={[4, 4, 0, 0]} />
                <Line yAxisId="right" type="monotone" dataKey="margen" stroke="hsl(var(--nexo-ia))" strokeWidth={2} name="Margen %" dot={{ r: 3 }} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* 3.8 Desempeño del Equipo */}
        <section className="nexo-card p-4">
          <h2 className="text-sm font-semibold mb-3">Desempeño del equipo</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b text-muted-foreground">
                  <th className="text-left py-2 px-2">#</th>
                  <th className="text-left py-2 px-2">Nombre</th>
                  <th className="text-right py-2 px-2">Ventas</th>
                  <th className="text-right py-2 px-2">Cuota</th>
                  <th className="text-left py-2 px-2">Cumplimiento</th>
                </tr>
              </thead>
              <tbody>
                {data.equipo.map((row, idx) => (
                  <tr key={row.nombre} className="border-b border-border/50">
                    <td className="py-2 px-2 font-medium">{idx + 1}</td>
                    <td className="py-2 px-2 font-medium">{row.nombre}</td>
                    <td className="py-2 px-2 text-right">S/ {row.ventas.toLocaleString()}</td>
                    <td className="py-2 px-2 text-right">S/ {row.cuota.toLocaleString()}</td>
                    <td className="py-2 px-2">
                      <div className="flex items-center gap-2">
                        <Progress
                          value={Math.min(100, row.cumplimiento)}
                          className={`h-2 flex-1 max-w-[120px] ${
                            row.cumplimiento >= 100 ? '[&>div]:bg-emerald-500' : row.cumplimiento >= 90 ? '[&>div]:bg-amber-500' : '[&>div]:bg-red-500'
                          }`}
                        />
                        <span className="tabular-nums">{row.cumplimiento}%</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* 3.9 Tendencias Históricas */}
        <section className="nexo-card p-4">
          <h2 className="text-sm font-semibold mb-3">Tendencias históricas</h2>
          <div className="flex gap-2 mb-3">
            {(['mensual', 'trimestral', 'anual'] as const).map((p) => (
              <button
                key={p}
                onClick={() => setPeriodoTendencias(p)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition ${
                  periodoTendencias === p ? 'bg-primary text-primary-foreground' : 'bg-muted hover:bg-muted/80'
                }`}
              >
                {p === 'mensual' ? 'Mensual' : p === 'trimestral' ? 'Trimestral' : 'Anual'}
              </button>
            ))}
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={tendenciasAgg}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="periodo" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip contentStyle={{ fontSize: 11 }} />
              <Legend />
              <Line type="monotone" dataKey="actual" stroke="hsl(var(--primary))" strokeWidth={2} name="Año actual" dot={{ r: 2 }} />
              <Line type="monotone" dataKey="anterior" stroke="hsl(var(--muted-foreground))" strokeWidth={1.5} strokeDasharray="4 4" name="Año anterior" dot={{ r: 2 }} />
            </LineChart>
          </ResponsiveContainer>
        </section>

        {/* 3.10 Alertas Estratégicas */}
        <section className="nexo-card p-4">
          <h2 className="text-sm font-semibold mb-3">Alertas estratégicas</h2>
          <ul className="space-y-2">
            {data.alertas.map((a) => (
              <TooltipUi key={a.id}>
                <TooltipTrigger asChild>
                  <li className="flex items-start gap-2 p-3 rounded-lg border border-border/50 hover:bg-accent/30 cursor-help">
                    <AlertTriangle
                      className={`h-4 w-4 shrink-0 mt-0.5 ${
                        a.severidad === 'alta' ? 'text-red-500' : a.severidad === 'media' ? 'text-amber-500' : 'text-muted-foreground'
                      }`}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-medium text-xs">{a.titulo}</span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                            a.severidad === 'alta'
                              ? 'bg-red-500/20 text-red-700 dark:text-red-400'
                              : a.severidad === 'media'
                              ? 'bg-amber-500/20 text-amber-700 dark:text-amber-400'
                              : 'bg-muted text-muted-foreground'
                          }`}
                        >
                          {a.severidad}
                        </span>
                      </div>
                      <p className="text-[11px] text-muted-foreground mt-0.5">{a.descripcion}</p>
                    </div>
                  </li>
                </TooltipTrigger>
                <TooltipContent side="right" className="max-w-xs">
                  <p>{a.descripcion}</p>
                </TooltipContent>
              </TooltipUi>
            ))}
          </ul>
        </section>
      </div>
    </TooltipProviderUi>
  );
}
