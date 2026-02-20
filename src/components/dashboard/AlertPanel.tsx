import { AlertTriangle, TrendingUp, Lightbulb } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { ScrollArea } from '@/components/ui/scroll-area';
import type { AlertaIA } from '@/data/types';

const iconMap = {
  riesgo: AlertTriangle,
  oportunidad: Lightbulb,
  alerta: TrendingUp,
};
const colorMap = {
  alta: 'border-l-nexo-risk bg-nexo-risk/5',
  media: 'border-l-nexo-warning bg-nexo-warning/5',
  baja: 'border-l-nexo-ia bg-nexo-ia/5',
};

export function AlertPanel({ alertas }: { alertas: AlertaIA[] }) {
  const navigate = useNavigate();

  return (
    <div className="nexo-card flex flex-col">
      <div className="flex items-center justify-between border-b px-4 py-3">
        <h3 className="text-sm font-semibold">Alertas IA</h3>
        <span className="rounded-full bg-nexo-risk/10 px-2 py-0.5 text-[10px] font-bold text-nexo-risk">
          {alertas.filter(a => a.severidad === 'alta').length} críticas
        </span>
      </div>
      <ScrollArea className="flex-1 max-h-[400px]">
        <div className="flex flex-col gap-1 p-2">
          {alertas.map((alerta) => {
            const Icon = iconMap[alerta.tipo];
            return (
              <button
                key={alerta.id}
                onClick={() => navigate('/grafo', { state: { alertaId: alerta.id } })}
                className={`flex items-start gap-3 rounded-lg border-l-4 p-3 text-left transition-colors hover:bg-accent ${colorMap[alerta.severidad]}`}
              >
                <Icon className="h-4 w-4 shrink-0 mt-0.5" />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium leading-tight">{alerta.titulo}</p>
                  <p className="text-[11px] text-muted-foreground mt-1 line-clamp-2">{alerta.descripcion}</p>
                  <div className="flex items-center gap-2 mt-1.5">
                    <span className="text-[10px] text-muted-foreground">{alerta.entidadRelacionada.tipo}: {alerta.entidadRelacionada.id}</span>
                    {alerta.impactoFinanciero !== 0 && (
                      <span className={`text-[10px] font-semibold ${alerta.impactoFinanciero > 0 ? 'text-nexo-risk' : 'text-nexo-ia'}`}>
                        {alerta.impactoFinanciero > 0 ? '+' : ''}S/ {alerta.impactoFinanciero.toLocaleString()}
                      </span>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </ScrollArea>
    </div>
  );
}
