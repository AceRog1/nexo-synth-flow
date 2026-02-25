import { useState } from 'react';
import { TrendingUp } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts';
import forecast from '@/data/planificador/forecast.json';
import { useToast } from '@/hooks/use-toast';

export default function ForecastIA() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [showExplain, setShowExplain] = useState(false);

  const series = (forecast as any).series ?? [];
  const kpis = (forecast as any).kpis ?? {};
  const productos = (forecast as any).productos ?? [];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-nexo-ia" /> Forecast IA
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Predicción probabilística de demanda para los próximos {kpis.horizonte_dias ?? 30} días. Usa la banda para ver riesgos de demanda.
          </p>
        </div>
        <button
          className="inline-flex items-center gap-2 rounded-full bg-nexo-ia/10 text-nexo-ia px-3 py-1.5 text-[11px] font-medium hover:bg-nexo-ia/20 transition"
          onClick={() => {
            toast({
              title: 'Forecast enviado al Planificador',
              description: 'Se generó un snapshot de forecast para el horizonte seleccionado (simulado).'
            });
            navigate('/planificador');
          }}
        >
          Enviar al Planificador Estratégico
        </button>
      </div>

      <div className="grid grid-cols-4 gap-4">
        <div className="nexo-card p-3 text-center">
          <span className="text-[10px] text-muted-foreground uppercase tracking-wide">MAPE histórico</span>
          <p className="text-xl font-bold mt-0.5">{kpis.mape ?? 0}%</p>
        </div>
        <div className="nexo-card p-3 text-center">
          <span className="text-[10px] text-muted-foreground uppercase tracking-wide">Confianza global</span>
          <p className="text-xl font-bold mt-0.5">
            {Math.round(((kpis.confianza_global ?? 0.9) as number) * 100)}%
          </p>
        </div>
        <div className="nexo-card p-3 text-center">
          <span className="text-[10px] text-muted-foreground uppercase tracking-wide">Horizonte</span>
          <p className="text-xl font-bold mt-0.5">{kpis.horizonte_dias ?? 30} días</p>
        </div>
        <div className="nexo-card p-3 text-center">
          <span className="text-[10px] text-muted-foreground uppercase tracking-wide">Top SKUs</span>
          <p className="text-xl font-bold mt-0.5">{productos.length}</p>
        </div>
      </div>

      <div className="nexo-card p-4">
        <h3 className="text-sm font-semibold mb-3">Demanda General — Real vs Predicción</h3>
        <ResponsiveContainer width="100%" height={280}>
          <AreaChart data={series}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis dataKey="dia" tick={{ fontSize: 10 }} />
            <YAxis tick={{ fontSize: 10 }} />
            <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8 }} />
            <Area
              type="monotone"
              dataKey="limSup"
              stroke="none"
              fill="hsl(var(--nexo-ia))"
              fillOpacity={0.08}
              name="Límite Sup."
            />
            <Area
              type="monotone"
              dataKey="limInf"
              stroke="none"
              fill="hsl(var(--background))"
              fillOpacity={1}
              name="Límite Inf."
            />
            <Line
              type="monotone"
              dataKey="real"
              stroke="hsl(var(--primary))"
              strokeWidth={2}
              dot={false}
              name="Real"
            />
            <Line
              type="monotone"
              dataKey="prediccion"
              stroke="hsl(var(--nexo-ia))"
              strokeWidth={2}
              strokeDasharray="5 5"
              dot={false}
              name="Predicción"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="nexo-card p-4 col-span-2">
          <h3 className="text-sm font-semibold mb-3">Forecast por Producto</h3>
          <div className="flex flex-col gap-2">
            {productos.map((p: any) => (
              <div
                key={p.id}
                className="flex items-center justify-between py-2 px-3 rounded-lg hover:bg-accent/50"
              >
                <span className="text-xs font-medium">{p.nombre}</span>
                <div className="flex items-center gap-4">
                  <span
                    className={`text-xs font-semibold ${
                      (p.tendencia as string).startsWith('+') ? 'text-nexo-ia' : 'text-nexo-risk'
                    }`}
                  >
                    {p.tendencia}
                  </span>
                  <div className="flex items-center gap-1.5 w-24">
                    <div className="flex-1 h-1.5 rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-nexo-ia"
                        style={{ width: `${p.confianza}%` }}
                      />
                    </div>
                    <span className="text-[10px] text-muted-foreground">{p.confianza}%</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="nexo-card p-4 col-span-1 flex flex-col gap-2">
          <button
            className="flex items-center justify-between text-xs font-semibold"
            onClick={() => setShowExplain((v) => !v)}
          >
            <span>Explicación del forecast</span>
            <span className="text-[10px] text-muted-foreground">
              Banda = intervalo 80% de confianza
            </span>
          </button>
          {showExplain && (
            <div className="mt-1 space-y-2 text-[11px] text-muted-foreground">
              {productos.slice(0, 3).map((p: any) => (
                <div key={p.id} className="border-t pt-2">
                  <p className="font-medium text-xs mb-1">{p.nombre}</p>
                  <ul className="list-disc list-inside space-y-0.5">
                    {(p.explainability as string[]).map((e, idx) => (
                      <li key={idx}>{e}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
