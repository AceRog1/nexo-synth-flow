import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import type { KPI } from '@/data/types';

type Tone = 'risk' | 'warn' | 'ok' | 'neutral';

type KpiLike =
  | KPI
  | {
      id?: string;
      nombre: string;
      valor: string | number;
      unidad?: string;
      tendencia?: 'up' | 'down' | 'stable';
      color?: 'green' | 'amber' | 'red';
      data?: number[];
      sparkline?: number[];
      series?: number[];
      historial?: number[];
      history?: number[];
      delta?: string;
      badge?: string;
      tone?: Tone;
    };

function normalizeSparkline(kpi: KpiLike): number[] {
  const anyKpi = kpi as Record<string, unknown>;
  const candidates = [
    anyKpi.data,
    anyKpi.sparkline,
    anyKpi.series,
    anyKpi.historial,
    anyKpi.history,
  ];

  for (const c of candidates) {
    if (Array.isArray(c) && c.every((x) => Number.isFinite(Number(x)))) {
      return c.map((x) => Number(x));
    }
  }

  return [];
}

function MiniSparkline({ data, color }: { data?: number[]; color: string }) {
  const series = Array.isArray(data) ? data : [];

  if (series.length < 2) {
    return <div className="h-8 w-full" />;
  }

  const max = Math.max(...series);
  const min = Math.min(...series);
  const range = max - min || 1;
  const w = 120;
  const h = 32;
  const points = series
    .map(
      (v, i) =>
        `${(i / (series.length - 1)) * w},${
          h - ((v - min) / range) * h
        }`,
    )
    .join(' ');

  const strokeColor =
    color === 'green'
      ? 'hsl(var(--nexo-ia))'
      : color === 'red'
      ? 'hsl(var(--nexo-risk))'
      : 'hsl(var(--nexo-warning))';

  return (
    <svg width={w} height={h} className="opacity-60">
      <polyline
        fill="none"
        stroke={strokeColor}
        strokeWidth="1.5"
        points={points}
      />
    </svg>
  );
}

export function KpiCard({ kpi }: { kpi: KpiLike }) {
  const colorClasses: Record<'green' | 'amber' | 'red', string> = {
    green: 'text-nexo-ia bg-nexo-ia/10 border-nexo-ia/20',
    amber: 'text-nexo-warning bg-nexo-warning/10 border-nexo-warning/20',
    red: 'text-nexo-risk bg-nexo-risk/10 border-nexo-risk/20',
  };

  const color = kpi.color ?? 'amber';
  const tendencia = kpi.tendencia ?? 'stable';

  const TrendIcon =
    tendencia === 'up'
      ? TrendingUp
      : tendencia === 'down'
      ? TrendingDown
      : Minus;

  const isMoney = kpi.unidad === 'S/';
  const numericValue =
    typeof kpi.valor === 'number' ? kpi.valor : Number(kpi.valor);

  const formattedValue = isMoney && Number.isFinite(numericValue)
    ? `S/ ${numericValue.toLocaleString()}`
    : `${kpi.valor}${kpi.unidad ?? ''}`;

  const spark = normalizeSparkline(kpi);

  return (
    <div className="nexo-card p-4 flex flex-col gap-3">
      <div className="flex items-start justify-between">
        <span className="text-xs font-medium text-muted-foreground">
          {kpi.nombre}
        </span>
        <span
          className={`inline-flex items-center gap-0.5 rounded-full border px-1.5 py-0.5 text-[10px] font-medium ${colorClasses[color]}`}
        >
          <TrendIcon className="h-3 w-3" />
          {tendencia === 'up'
            ? '↑'
            : tendencia === 'down'
            ? '↓'
            : '→'}
        </span>
      </div>
      <div className="text-2xl font-bold tracking-tight">
        {formattedValue}
      </div>
      <MiniSparkline data={spark} color={color} />
    </div>
  );
}
