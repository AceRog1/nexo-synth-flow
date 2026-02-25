import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FlaskConical } from 'lucide-react';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import baseScenario from '@/data/planificador/scenario_base.json';
import simScenario from '@/data/planificador/scenario_simulado.json';
import simRecs from '@/data/planificador/sim_recommendations.json';
import { useToast } from '@/hooks/use-toast';

export default function SimuladorEstrategico() {
  const navigate = useNavigate();
  const { toast } = useToast();

  const [produccion, setProduccion] = useState(100);
  const [diasAdelanto, setDiasAdelanto] = useState(0);
  const [proveedorAlterno, setProveedorAlterno] = useState(false);
  const [turnoExtra, setTurnoExtra] = useState(false);
  const [nombreEscenario, setNombreEscenario] = useState('Aumento demanda +20%');

  const simulatedKpis = useMemo(() => {
    const factor = produccion / 100;
    const provBonus = proveedorAlterno ? 0.85 : 1;
    const turnoBonus = turnoExtra ? 0.9 : 1;
    return {
      ordenesRiesgo: Math.max(0, Math.round(12 * provBonus * turnoBonus - diasAdelanto * 0.5)),
      otif: Math.min(
        100,
        Math.round(88.5 + (factor - 1) * 10 + diasAdelanto * 0.8 + (turnoExtra ? 3 : 0))
      ),
      coberturaInventario: Math.round(18 + diasAdelanto * 0.5 + (proveedorAlterno ? 3 : 0)),
      impactoFinanciero: Math.round(
        185000 * provBonus * turnoBonus * (2 - factor) - diasAdelanto * 5000
      )
    };
  }, [produccion, diasAdelanto, proveedorAlterno, turnoExtra]);

  const chartData = useMemo(() => {
    const base = (baseScenario as any).series ?? [];
    const sim = (simScenario as any).series ?? [];
    return base.map((p: any, idx: number) => ({
      dia: p.dia,
      base: p.valor,
      simulado: sim[idx] ? sim[idx].valor : p.valor
    }));
  }, []);

  const recomendaciones = (simRecs as any[]) ?? [];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold flex items-center gap-2">
            <FlaskConical className="h-5 w-5 text-nexo-simulation" />
            Simulador Estratégico
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Fusiona escenarios What-If y capacidad para evaluar impacto en OTIF, inventario y costo.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4">
        <div
          className={`nexo-card p-3 text-center ${
            simulatedKpis.ordenesRiesgo < 12 ? 'ring-2 ring-nexo-ia/30' : ''
          }`}
        >
          <span className="text-[10px] text-muted-foreground">Órdenes en riesgo</span>
          <p className="text-xl font-bold mt-0.5">{simulatedKpis.ordenesRiesgo}</p>
        </div>
        <div
          className={`nexo-card p-3 text-center ${
            simulatedKpis.otif > 88.5 ? 'ring-2 ring-nexo-ia/30' : ''
          }`}
        >
          <span className="text-[10px] text-muted-foreground">OTIF %</span>
          <p className="text-xl font-bold mt-0.5">{simulatedKpis.otif}%</p>
        </div>
        <div className="nexo-card p-3 text-center">
          <span className="text-[10px] text-muted-foreground">Cobertura Inv.</span>
          <p className="text-xl font-bold mt-0.5">{simulatedKpis.coberturaInventario} días</p>
        </div>
        <div
          className={`nexo-card p-3 text-center ${
            simulatedKpis.impactoFinanciero < 185000 ? 'ring-2 ring-nexo-ia/30' : ''
          }`}
        >
          <span className="text-[10px] text-muted-foreground">Impacto S/</span>
          <p className="text-xl font-bold mt-0.5">
            S/ {simulatedKpis.impactoFinanciero.toLocaleString()}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6 items-start">
        <div className="nexo-card p-5 flex flex-col gap-5">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold">Parámetros de simulación</h3>
          </div>
          <div>
            <Label className="text-xs">Producción: {produccion}%</Label>
            <Slider
              value={[produccion]}
              onValueChange={(v) => setProduccion(v[0])}
              min={50}
              max={150}
              step={5}
              className="mt-2"
            />
          </div>
          <div>
            <Label className="text-xs">Adelantar entrega: {diasAdelanto} días</Label>
            <Slider
              value={[diasAdelanto]}
              onValueChange={(v) => setDiasAdelanto(v[0])}
              min={0}
              max={15}
              step={1}
              className="mt-2"
            />
          </div>
          <div className="flex items-center justify-between">
            <Label className="text-xs">Proveedor alternativo</Label>
            <Switch checked={proveedorAlterno} onCheckedChange={setProveedorAlterno} />
          </div>
          <div className="flex items-center justify-between">
            <Label className="text-xs">Turno extra</Label>
            <Switch checked={turnoExtra} onCheckedChange={setTurnoExtra} />
          </div>
          <div>
            <Label className="text-xs">Nombre del escenario</Label>
            <input
              value={nombreEscenario}
              onChange={(e) => setNombreEscenario(e.target.value)}
              className="mt-1 w-full rounded-md border bg-background px-2 py-1 text-xs"
            />
          </div>
        </div>

        <div className="col-span-1 nexo-card p-4">
          <h3 className="text-sm font-semibold mb-3">Base vs Escenario simulado</h3>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="dia" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8 }} />
              <Line
                type="monotone"
                dataKey="base"
                stroke="hsl(var(--muted-foreground))"
                strokeWidth={1.5}
                strokeDasharray="5 5"
                dot={false}
                name="Base"
              />
              <Line
                type="monotone"
                dataKey="simulado"
                stroke="hsl(var(--nexo-simulation))"
                strokeWidth={2}
                dot={false}
                name="Simulado"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="col-span-1 flex flex-col gap-3">
          <div className="nexo-card p-4">
            <h3 className="text-sm font-semibold mb-2">Recomendaciones automáticas</h3>
            <div className="flex flex-col gap-2">
              {recomendaciones.map((r: any) => (
                <div
                  key={r.id}
                  className="rounded-lg border px-3 py-2 text-xs hover:bg-accent/40 transition"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold">{r.accion}</span>
                    <span className="text-[10px] text-muted-foreground">
                      Conf. {Math.round(r.confianza * 100)}%
                    </span>
                  </div>
                  <div className="mt-1 flex items-center justify-between text-[10px] text-muted-foreground">
                    <span>ΔOTIF +{r.impacto.OTIF}%</span>
                    <span>Costo S/ {r.impacto.costo.toLocaleString()}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="flex gap-2">
            <button
              className="flex-1 rounded-md border px-3 py-2 text-xs font-medium hover:bg-accent/60 transition"
              onClick={() =>
                toast({
                  title: 'Simulación ejecutada',
                  description: `Escenario "${nombreEscenario}" recalculado con los parámetros actuales (simulado).`
                })
              }
            >
              Ejecutar simulación
            </button>
            <button
              className="flex-1 rounded-md bg-nexo-simulation/10 text-nexo-simulation px-3 py-2 text-xs font-medium hover:bg-nexo-simulation/20 transition"
              onClick={() => {
                toast({
                  title: 'Escenario aplicado al Planificador',
                  description:
                    'Se envió el resumen de este escenario al Planificador Estratégico (simulado).'
                });
                navigate('/planificador');
              }}
            >
              Aplicar al Planificador
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

