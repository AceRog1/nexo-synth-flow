import { TrendingUp } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts';

const forecastData = Array.from({ length: 30 }, (_, i) => {
  const base = 120 + Math.sin(i / 4) * 30;
  return {
    dia: i + 1,
    real: i < 20 ? Math.round(base + (Math.random() - 0.5) * 20) : undefined,
    prediccion: Math.round(base + (Math.random() - 0.5) * 10),
    limSup: Math.round(base + 25),
    limInf: Math.round(base - 25),
  };
});

const productForecasts = [
  { nombre: 'Panel Solar PS-200', tendencia: '+12%', confianza: 91 },
  { nombre: 'Tanque Industrial TK-500', tendencia: '+5%', confianza: 87 },
  { nombre: 'Bomba Centrífuga BC-30', tendencia: '-3%', confianza: 82 },
  { nombre: 'Tablero Eléctrico TE-400', tendencia: '+22%', confianza: 78 },
  { nombre: 'Compresor de Aire CA-75', tendencia: '+8%', confianza: 85 },
];

export default function ForecastIA() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-bold flex items-center gap-2"><TrendingUp className="h-5 w-5 text-nexo-ia" /> Forecast IA</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Proyecciones de demanda con intervalos de confianza</p>
      </div>

      <div className="nexo-card p-4">
        <h3 className="text-sm font-semibold mb-3">Demanda General — Real vs Predicción</h3>
        <ResponsiveContainer width="100%" height={280}>
          <AreaChart data={forecastData}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis dataKey="dia" tick={{ fontSize: 10 }} />
            <YAxis tick={{ fontSize: 10 }} />
            <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8 }} />
            <Area type="monotone" dataKey="limSup" stroke="none" fill="hsl(var(--nexo-ia))" fillOpacity={0.08} name="Límite Sup." />
            <Area type="monotone" dataKey="limInf" stroke="none" fill="hsl(var(--background))" fillOpacity={1} name="Límite Inf." />
            <Line type="monotone" dataKey="real" stroke="hsl(var(--primary))" strokeWidth={2} dot={false} name="Real" />
            <Line type="monotone" dataKey="prediccion" stroke="hsl(var(--nexo-ia))" strokeWidth={2} strokeDasharray="5 5" dot={false} name="Predicción" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="nexo-card p-4">
        <h3 className="text-sm font-semibold mb-3">Forecast por Producto</h3>
        <div className="flex flex-col gap-2">
          {productForecasts.map(p => (
            <div key={p.nombre} className="flex items-center justify-between py-2 px-3 rounded-lg hover:bg-accent/50">
              <span className="text-xs font-medium">{p.nombre}</span>
              <div className="flex items-center gap-4">
                <span className={`text-xs font-semibold ${p.tendencia.startsWith('+') ? 'text-nexo-ia' : 'text-nexo-risk'}`}>{p.tendencia}</span>
                <div className="flex items-center gap-1.5 w-24">
                  <div className="flex-1 h-1.5 rounded-full bg-muted">
                    <div className="h-full rounded-full bg-nexo-ia" style={{ width: `${p.confianza}%` }} />
                  </div>
                  <span className="text-[10px] text-muted-foreground">{p.confianza}%</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
