import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useNexo } from '@/data/store';
import { Bot, Send, BookOpen, Loader2, Plus } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import type { AgentCatalogItem, AgentEstadoAgente } from '@/data/types';

const estadoLabels: Record<AgentEstadoAgente, string> = {
  esperando_ordenes: 'A la espera de órdenes',
  ejecutando: 'Ejecutando',
  terminado_esperando_informe: 'Terminado, esperando dar informe',
};

const estadoColors: Record<AgentEstadoAgente, string> = {
  esperando_ordenes: 'bg-muted text-muted-foreground',
  ejecutando: 'bg-nexo-warning/10 text-nexo-warning',
  terminado_esperando_informe: 'bg-nexo-ia/10 text-nexo-ia',
};

const mockRespuestaPorTipo: Record<string, string> = {
  demand_forecast: 'Forecast probabilístico para el periodo: media +12%, intervalo 80% [8%, 16%]. Recomendación: reforzar stock en SKUs PS-200 y TE-400.',
  inventory_optimizer: 'Políticas sugeridas: punto de reorden MAT-002 a 450 uds; transferir 200 uds de Callao a Arequipa. Impacto estimado: +2 días cobertura.',
  production_planner: 'Plan optimizado: secuencia OP-0042 → OP-0038 → OP-0045. Sugerencia: 1 turno extra en Línea 2 la semana 11.',
  supply_risk: 'Riesgo medio en PROV-001 (concentración 34%). Mitigación: aprobar segundo proveedor para 20% del volumen. Lead time alternativo: +7 días.',
  cost_impact: 'Impacto estimado: turno extra S/ 12,000; beneficio OTIF +3% ≈ S/ 18,500. ROI positivo. Inventario en riesgo: -S/ 8,000.',
  service_level: '12 pedidos en riesgo. Priorizar PED-0892 y PED-0895; adelantar entrega 3 días. Acción sugerida: reprogramar OP-0038.',
  trend: 'Tendencias: al alza equipos solares y eficiencia energética (+15% búsquedas). A la baja equipos legacy (-8%). Sugerencia: ajustar forecast PS-200 y TK-500.',
  produccion: 'Recomendación: reprogramar OP-0023; turno extra OP-0019 aprobado. Priorizar lote LOT-00156.',
  compras: 'OC urgente PeruPlast 500kg Polietileno HD. Proveedor alternativo evaluado para MAT-002.',
  inventario: 'Redistribuir MAT-005 CD Callao → Planta Arequipa. Alerta stock mínimo MAT-002 notificada.',
};

export default function Agentes() {
  const navigate = useNavigate();
  const { state, toggleAgente, setEstadoAgente } = useNexo();
  const catalog = state.agentesCatalogo ?? [];
  const activos = state.agentesActivos ?? [];
  const misAgentes = catalog.filter((a) => activos.includes(a.id));

  const [consultaAgente, setConsultaAgente] = useState<AgentCatalogItem | null>(null);
  const [consultaTexto, setConsultaTexto] = useState('');
  const [informeModal, setInformeModal] = useState<AgentCatalogItem | null>(null);

  const handleEnviarConsulta = () => {
    if (!consultaAgente || !consultaTexto.trim()) return;
    setEstadoAgente(consultaAgente.id, 'ejecutando', consultaTexto.trim(), undefined);
    setConsultaTexto('');
    setConsultaAgente(null);
    setTimeout(() => {
      const informe =
        mockRespuestaPorTipo[consultaAgente.tipo] ??
        `Análisis completado para: "${consultaTexto.trim()}". Confianza: 85%.`;
      setEstadoAgente(
        consultaAgente.id,
        'terminado_esperando_informe',
        undefined,
        informe
      );
    }, 2000);
  };

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-xl font-bold flex items-center gap-2">
            <Bot className="h-5 w-5 text-nexo-ia" /> Agentes
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Activa los agentes que necesites y consulta su estado. Solo aparecen los que tienes activados.
          </p>
        </div>
        <Button size="sm" className="gap-1.5" onClick={() => navigate('/workflows')}>
          <Plus className="h-4 w-4" /> Crear agente
        </Button>
      </div>

      <section>
        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">
          Mis agentes
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {misAgentes.length === 0 ? (
            <div className="nexo-card p-6 col-span-full text-center text-sm text-muted-foreground">
              Ningún agente activado. Activa agentes en el catálogo de abajo.
            </div>
          ) : (
            misAgentes.map((agent) => (
              <div key={agent.id} className="nexo-card p-4 flex flex-col gap-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="h-8 w-8 rounded-lg bg-nexo-ia/20 flex items-center justify-center shrink-0">
                      <Bot className="h-4 w-4 text-nexo-ia" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold truncate">{agent.nombre}</p>
                      <p className="text-[10px] text-muted-foreground">{agent.tipo.replace(/_/g, ' ')}</p>
                    </div>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium ${estadoColors[agent.estado]}`}
                  >
                    {estadoLabels[agent.estado]}
                  </span>
                </div>
                {agent.estado === 'ejecutando' && (
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span className="truncate">{agent.tareaActual ?? 'Procesando…'}</span>
                  </div>
                )}
                {agent.estado === 'terminado_esperando_informe' && agent.informePendiente && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full gap-1.5 text-xs"
                    onClick={() => setInformeModal(agent)}
                  >
                    <BookOpen className="h-3.5 w-3.5" /> Ver informe
                  </Button>
                )}
                <p className="text-[11px] text-muted-foreground line-clamp-2">
                  {agent.ultimaRecomendacion}
                </p>
                <Button
                  size="sm"
                  variant="secondary"
                  className="w-full gap-1.5 text-xs"
                  onClick={() => setConsultaAgente(agent)}
                  disabled={agent.estado === 'ejecutando'}
                >
                  <Send className="h-3.5 w-3.5" /> Consultar / Dar tarea
                </Button>
              </div>
            ))
          )}
        </div>
      </section>

      <section>
        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">
          Catálogo de agentes
        </h2>
        <p className="text-xs text-muted-foreground mb-4">
          Activa o desactiva los agentes que quieras usar. Los activados aparecen en &quot;Mis agentes&quot;.
        </p>
        <div className="nexo-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-muted/50 border-b">
                  <th className="text-left py-2.5 px-3 font-medium text-muted-foreground">Activo</th>
                  <th className="text-left py-2.5 px-3 font-medium text-muted-foreground">Nombre</th>
                  <th className="text-left py-2.5 px-3 font-medium text-muted-foreground">Tipo</th>
                  <th className="text-left py-2.5 px-3 font-medium text-muted-foreground">Inputs</th>
                  <th className="text-left py-2.5 px-3 font-medium text-muted-foreground">Outputs</th>
                </tr>
              </thead>
              <tbody>
                {catalog.map((agent) => (
                  <tr key={agent.id} className="border-b border-border/50 hover:bg-accent/30">
                    <td className="py-2 px-3">
                      <Switch
                        checked={activos.includes(agent.id)}
                        onCheckedChange={() => toggleAgente(agent.id)}
                      />
                    </td>
                    <td className="py-2 px-3 font-medium">{agent.nombre}</td>
                    <td className="py-2 px-3 text-muted-foreground">{agent.tipo.replace(/_/g, ' ')}</td>
                    <td className="py-2 px-3 text-muted-foreground max-w-[180px] truncate">
                      {agent.inputs.join(', ')}
                    </td>
                    <td className="py-2 px-3 text-muted-foreground max-w-[180px] truncate">
                      {agent.outputs.join(', ')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <Dialog open={!!consultaAgente} onOpenChange={(o) => !o && setConsultaAgente(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {consultaAgente ? `Consultar a ${consultaAgente.nombre}` : ''}
            </DialogTitle>
          </DialogHeader>
          {consultaAgente && (
            <div className="space-y-3">
              <Label className="text-xs">Qué quieres que haga el agente</Label>
              <Input
                value={consultaTexto}
                onChange={(e) => setConsultaTexto(e.target.value)}
                placeholder="Ej: Ver tendencias para el próximo trimestre..."
                className="text-sm"
              />
              <div className="flex justify-end gap-2">
                <Button variant="outline" size="sm" onClick={() => setConsultaAgente(null)}>
                  Cancelar
                </Button>
                <Button size="sm" onClick={handleEnviarConsulta} disabled={!consultaTexto.trim()}>
                  Enviar
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={!!informeModal} onOpenChange={(o) => !o && setInformeModal(null)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{informeModal ? `Informe — ${informeModal.nombre}` : ''}</DialogTitle>
          </DialogHeader>
          {informeModal?.informePendiente && (
            <p className="text-sm text-muted-foreground whitespace-pre-wrap rounded-lg bg-muted/50 p-3">
              {informeModal.informePendiente}
            </p>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
