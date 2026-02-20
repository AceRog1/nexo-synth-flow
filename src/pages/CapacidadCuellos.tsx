import { Gauge } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, LineChart, Line } from 'recharts';

const lineas = [
  { nombre: 'Línea 1 - Lima', utilizacion: 94, capacidad: 100, hrsDisponibles: 12 },
  { nombre: 'Línea 2 - Lima', utilizacion: 78, capacidad: 100, hrsDisponibles: 44 },
  { nombre: 'Línea 1 - Arequipa', utilizacion: 85, capacidad: 100, hrsDisponibles: 30 },
  { nombre: 'Línea 2 - Arequipa', utilizacion: 62, capacidad: 100, hrsDisponibles: 76 },
  { nombre: 'Línea 1 - Trujillo', utilizacion: 71, capacidad: 100, hrsDisponibles: 58 },
  { nombre: 'Línea 1 - Piura', utilizacion: 88, capacidad: 100, hrsDisponibles: 24 },
];

const proyeccion = Array.from({ length: 14 }, (_, i) => ({
  dia: `D+${i + 1}`,
  saturacion: Math.min(100, Math.round(75 + i * 2 + Math.random() * 5)),
}));

function getColor(v: number) {
  return v >= 90 ? 'hsl(var(--nexo-risk))' : v >= 75 ? 'hsl(var(--nexo-warning))' : 'hsl(var(--nexo-ia))';
}

export default function CapacidadCuellos() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-bold flex items-center gap-2"><Gauge className="h-5 w-5 text-nexo-warning" /> Capacidad & Cuellos de Botella</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Utilización y saturación proyectada por línea</p>
      </div>

      <div className="nexo-card p-4">
        <h3 className="text-sm font-semibold mb-3">Utilización por Línea (%)</h3>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={lineas} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 10 }} />
            <YAxis type="category" dataKey="nombre" tick={{ fontSize: 10 }} width={130} />
            <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8 }} formatter={(v: number) => `${v}%`} />
            <Bar dataKey="utilizacion" name="Utilización %" radius={[0, 4, 4, 0]}>
              {lineas.map((l, i) => <Cell key={i} fill={getColor(l.utilizacion)} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="nexo-card p-4">
          <h3 className="text-sm font-semibold mb-3">Saturación Proyectada (14 días)</h3>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={proyeccion}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="dia" tick={{ fontSize: 10 }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 10 }} />
              <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8 }} />
              <Line type="monotone" dataKey="saturacion" stroke="hsl(var(--nexo-risk))" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="nexo-card p-4">
          <h3 className="text-sm font-semibold mb-3">Horas Disponibles por Línea</h3>
          <div className="flex flex-col gap-3 mt-2">
            {lineas.map(l => (
              <div key={l.nombre} className="flex items-center gap-3">
                <span className="text-xs w-32 truncate">{l.nombre}</span>
                <div className="flex-1 h-2 rounded-full bg-muted">
                  <div className="h-full rounded-full" style={{ width: `${(l.hrsDisponibles / 168) * 100}%`, backgroundColor: getColor(l.utilizacion) }} />
                </div>
                <span className="text-xs font-semibold w-10 text-right">{l.hrsDisponibles}h</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
