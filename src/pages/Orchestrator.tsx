import { useNexo } from '@/data/store';
import { Bot, Activity, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';

const estadoIcon = { activo: Activity, procesando: AlertTriangle, inactivo: CheckCircle2 };
const estadoColor = { activo: 'text-nexo-ia', procesando: 'text-nexo-warning', inactivo: 'text-muted-foreground' };

export default function Orchestrator() {
  const { state } = useNexo();
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-bold flex items-center gap-2"><Bot className="h-5 w-5 text-nexo-ia" /> Orchestrator</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Vista general de agentes autónomos y su coordinación</p>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {state.agentes.map(agent => {
          const Icon = estadoIcon[agent.estado];
          return (
            <div key={agent.id} className="nexo-card p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className="h-8 w-8 rounded-lg nexo-gradient-ia flex items-center justify-center">
                    <Bot className="h-4 w-4 text-white" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold">{agent.nombre}</h3>
                    <div className={`flex items-center gap-1 ${estadoColor[agent.estado]}`}>
                      <Icon className="h-3 w-3" />
                      <span className="text-[10px] capitalize">{agent.estado}</span>
                    </div>
                  </div>
                </div>
                <Badge variant="secondary" className="text-[10px]">{agent.riesgosMonitoreados} riesgos</Badge>
              </div>
              <div className="bg-muted/50 rounded-lg p-2.5 mb-3">
                <span className="text-[10px] text-muted-foreground">Última recomendación:</span>
                <p className="text-xs mt-0.5">{agent.ultimaRecomendacion}</p>
              </div>
              <div className="flex flex-col gap-1.5">
                <span className="text-[10px] font-semibold text-muted-foreground">Historial reciente</span>
                {agent.decisiones.slice(0, 3).map((d, i) => (
                  <div key={i} className="flex items-center justify-between text-[10px] py-1 border-b border-border/30 last:border-0">
                    <span className="truncate flex-1">{d.accion}</span>
                    <span className={`ml-2 shrink-0 ${d.resultado === 'Ejecutado' ? 'text-nexo-ia' : 'text-nexo-warning'}`}>{d.resultado}</span>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
