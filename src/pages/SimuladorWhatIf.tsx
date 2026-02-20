import { useState, useMemo } from 'react';
import { useNexo } from '@/data/store';
import { FlaskConical } from 'lucide-react';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function SimuladorWhatIf() {
  const { state } = useNexo();
  const [produccion, setProduccion] = useState(100);
  const [diasAdelanto, setDiasAdelanto] = useState(0);
  const [proveedorAlterno, setProveedorAlterno] = useState(false);
  const [turnoExtra, setTurnoExtra] = useState(false);

  const simulatedKpis = useMemo(() => {
    const factor = produccion / 100;
    const provBonus = proveedorAlterno ? 0.85 : 1;
    const turnoBonus = turnoExtra ? 0.9 : 1;
    return {
      ordenesRiesgo: Math.max(0, Math.round(12 * provBonus * turnoBonus - (diasAdelanto * 0.5))),
      otif: Math.min(100, Math.round(88.5 + (factor - 1) * 10 + diasAdelanto * 0.8 + (turnoExtra ? 3 : 0))),
      coberturaInventario: Math.round(18 + diasAdelanto * 0.5 + (proveedorAlterno ? 3 : 0)),
      impactoFinanciero: Math.round(185000 * provBonus * turnoBonus * (2 - factor) - diasAdelanto * 5000),
    };
  }, [produccion, diasAdelanto, proveedorAlterno, turnoExtra]);

  const chartData = useMemo(() =>
    Array.from({ length: 30 }, (_, i) => ({
      dia: i + 1,
      base: Math.round(50 + Math.sin(i / 5) * 15 + Math.random() * 5),
      simulado: Math.round(50 * (produccion / 100) + Math.sin(i / 5) * 10 * (turnoExtra ? 0.7 : 1) + Math.random() * 5 - diasAdelanto),
    })), [produccion, diasAdelanto, turnoExtra]
  );

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-bold flex items-center gap-2"><FlaskConical className="h-5 w-5 text-nexo-simulation" /> Simulador What-If</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Simula escenarios y observa el impacto en tiempo real</p>
      </div>

      <div className="grid grid-cols-4 gap-4">
        <div className={`nexo-card p-3 text-center ${simulatedKpis.ordenesRiesgo < 12 ? 'ring-2 ring-nexo-ia/30' : ''}`}>
          <span className="text-[10px] text-muted-foreground">Órdenes en Riesgo</span>
          <p className="text-xl font-bold mt-0.5">{simulatedKpis.ordenesRiesgo}</p>
        </div>
        <div className={`nexo-card p-3 text-center ${simulatedKpis.otif > 88.5 ? 'ring-2 ring-nexo-ia/30' : ''}`}>
          <span className="text-[10px] text-muted-foreground">OTIF %</span>
          <p className="text-xl font-bold mt-0.5">{simulatedKpis.otif}%</p>
        </div>
        <div className="nexo-card p-3 text-center">
          <span className="text-[10px] text-muted-foreground">Cobertura Inv.</span>
          <p className="text-xl font-bold mt-0.5">{simulatedKpis.coberturaInventario} días</p>
        </div>
        <div className={`nexo-card p-3 text-center ${simulatedKpis.impactoFinanciero < 185000 ? 'ring-2 ring-nexo-ia/30' : ''}`}>
          <span className="text-[10px] text-muted-foreground">Impacto S/</span>
          <p className="text-xl font-bold mt-0.5">S/ {simulatedKpis.impactoFinanciero.toLocaleString()}</p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6">
        <div className="nexo-card p-5 flex flex-col gap-5">
          <h3 className="text-sm font-semibold">Parámetros de Simulación</h3>
          <div>
            <Label className="text-xs">Producción: {produccion}%</Label>
            <Slider value={[produccion]} onValueChange={v => setProduccion(v[0])} min={50} max={150} step={5} className="mt-2" />
          </div>
          <div>
            <Label className="text-xs">Adelantar entrega: {diasAdelanto} días</Label>
            <Slider value={[diasAdelanto]} onValueChange={v => setDiasAdelanto(v[0])} min={0} max={15} step={1} className="mt-2" />
          </div>
          <div className="flex items-center justify-between">
            <Label className="text-xs">Proveedor alternativo</Label>
            <Switch checked={proveedorAlterno} onCheckedChange={setProveedorAlterno} />
          </div>
          <div className="flex items-center justify-between">
            <Label className="text-xs">Turno extra</Label>
            <Switch checked={turnoExtra} onCheckedChange={setTurnoExtra} />
          </div>
        </div>

        <div className="col-span-2 nexo-card p-4">
          <h3 className="text-sm font-semibold mb-3">Proyección: Base vs Simulado</h3>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="dia" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8 }} />
              <Line type="monotone" dataKey="base" stroke="hsl(var(--muted-foreground))" strokeWidth={1.5} strokeDasharray="5 5" dot={false} name="Base" />
              <Line type="monotone" dataKey="simulado" stroke="hsl(var(--nexo-simulation))" strokeWidth={2} dot={false} name="Simulado" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
