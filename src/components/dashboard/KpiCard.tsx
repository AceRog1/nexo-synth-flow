import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import type { KPI } from '@/data/types';

function MiniSparkline({ data, color }: { data: number[]; color: string }) {
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const w = 120;
  const h = 32;
  const points = data.map((v, i) => `${(i / (data.length - 1)) * w},${h - ((v - min) / range) * h}`).join(' ');
  const strokeColor = color === 'green' ? 'hsl(var(--nexo-ia))' : color === 'red' ? 'hsl(var(--nexo-risk))' : 'hsl(var(--nexo-warning))';

  return (
    <svg width={w} height={h} className="opacity-60">
      <polyline fill="none" stroke={strokeColor} strokeWidth="1.5" points={points} />
    </svg>
  );
}

export function KpiCard({ kpi }: { kpi: KPI }) {
  const colorClasses = {
    green: 'text-nexo-ia bg-nexo-ia/10 border-nexo-ia/20',
    amber: 'text-nexo-warning bg-nexo-warning/10 border-nexo-warning/20',
    red: 'text-nexo-risk bg-nexo-risk/10 border-nexo-risk/20',
  };
  const TrendIcon = kpi.tendencia === 'up' ? TrendingUp : kpi.tendencia === 'down' ? TrendingDown : Minus;
  const formattedValue = kpi.unidad === 'S/'
    ? `S/ ${kpi.valor.toLocaleString()}`
    : `${kpi.valor}${kpi.unidad}`;

  return (
    <div className="nexo-card p-4 flex flex-col gap-3">
      <div className="flex items-start justify-between">
        <span className="text-xs font-medium text-muted-foreground">{kpi.nombre}</span>
        <span className={`inline-flex items-center gap-0.5 rounded-full border px-1.5 py-0.5 text-[10px] font-medium ${colorClasses[kpi.color]}`}>
          <TrendIcon className="h-3 w-3" />
          {kpi.tendencia === 'up' ? '↑' : kpi.tendencia === 'down' ? '↓' : '→'}
        </span>
      </div>
      <div className="text-2xl font-bold tracking-tight">{formattedValue}</div>
      <MiniSparkline data={kpi.sparkline} color={kpi.color} />
    </div>
  );
}
