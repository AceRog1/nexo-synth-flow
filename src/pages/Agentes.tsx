import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useNexo } from '@/data/store';
import { Bot, Send, BookOpen, Loader2, Plus, MessageCircle, Mail, Globe, Zap, CheckCircle2, ChevronDown, ChevronUp, ShoppingCart, Bell, Users } from 'lucide-react';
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
  sales_channels: '3 pedidos nuevos via WhatsApp sin confirmar. Telegram: 1 cliente sin respuesta hace +36h (Agroindustrial Norte). Email: cotización PED-0892 vence mañana. Recomendación: activar flujo de reenganche para clientes inactivos +48h.',
};

// ─── SALES CHANNEL AGENT ─────────────────────────────────────────────────

const CHANNELS = [
  {
    id: 'whatsapp',
    name: 'WhatsApp Business',
    icon: MessageCircle,
    color: '#25D366',
    features: ['Recepción de pedidos por chat', 'Confirmaciones automáticas', 'Alertas de despacho', 'Catálogo de productos'],
    metrics: { pedidos: 14, pendientes: 3, tasa: '94%', ultima: 'hace 12 min' },
  },
  {
    id: 'telegram',
    name: 'Telegram Bot',
    // Using Send icon as Telegram substitute
    icon: Send,
    color: '#229ED9',
    features: ['Seguimiento de órdenes', 'Alertas de stock', 'Reportes diarios', 'Comandos personalizados'],
    metrics: { pedidos: 7, pendientes: 1, tasa: '88%', ultima: 'hace 1h' },
  },
  {
    id: 'email',
    name: 'Email automatizado',
    icon: Mail,
    color: '#EA580C',
    features: ['Cotizaciones automáticas', 'Seguimiento post-venta', 'Alertas de vencimiento', 'Reportes semanales'],
    metrics: { pedidos: 31, pendientes: 5, tasa: '72%', ultima: 'hace 3h' },
  },
  {
    id: 'web',
    name: 'Portal Web / API',
    icon: Globe,
    color: '#6941C6',
    features: ['API REST', 'Webhooks en tiempo real', 'Panel de cliente', 'Sincronización ERP'],
    metrics: null,
    comingSoon: true,
  },
];

function SalesAgentCard({ agent, onConsult, onReport }: {
  agent: AgentCatalogItem;
  onConsult: () => void;
  onReport: () => void;
}) {
  const [connected, setConnected] = useState<string[]>(['whatsapp']);
  const [expanded, setExpanded]   = useState<string | null>(null);

  const toggleChannel = (id: string) =>
    setConnected(prev => prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]);

  const totalPedidos  = connected.reduce((s, ch) => s + (CHANNELS.find(c => c.id === ch)?.metrics?.pedidos ?? 0), 0);
  const totalPending  = connected.reduce((s, ch) => s + (CHANNELS.find(c => c.id === ch)?.metrics?.pendientes ?? 0), 0);

  return (
    <div className="nexo-card overflow-hidden col-span-full border-l-4 border-l-[#7C3AED]">

      {/* Header */}
      <div className="flex items-start justify-between gap-3 p-4 border-b">
        <div className="flex items-center gap-3 min-w-0">
          <div className="h-9 w-9 rounded-lg bg-purple-50 flex items-center justify-center shrink-0">
            <ShoppingCart className="h-5 w-5 text-purple-600" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <p className="text-sm font-bold">{agent.nombre}</p>
              <span className="text-[10px] font-semibold bg-purple-50 text-purple-600 border border-purple-200 rounded-full px-2 py-0.5">
                VENTAS
              </span>
            </div>
            <p className="text-[11px] text-muted-foreground mt-0.5">
              Seguimiento multicanal · WhatsApp · Telegram · Email · Web
            </p>
          </div>
        </div>
        <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium ${estadoColors[agent.estado]}`}>
          {agent.estado === 'ejecutando' && <Loader2 className="h-3 w-3 animate-spin inline mr-1" />}
          {estadoLabels[agent.estado]}
        </span>
      </div>

      <div className="p-4 flex flex-col gap-4">

        {/* Quick stats when channels connected */}
        {connected.length > 0 && (
          <div className="flex gap-3 flex-wrap">
            {[
              { icon: ShoppingCart, label: 'Pedidos activos',  value: String(totalPedidos), color: 'text-nexo-ia'   },
              { icon: Bell,         label: 'Sin respuesta',    value: String(totalPending),  color: totalPending > 0 ? 'text-nexo-warning' : 'text-nexo-ok' },
              { icon: Users,        label: 'Canales activos',  value: String(connected.length), color: 'text-purple-600' },
            ].map(({ icon: Icon, label, value, color }) => (
              <div key={label} className="flex items-center gap-2 bg-muted/40 border rounded-lg px-3 py-1.5">
                <Icon className={`h-3.5 w-3.5 shrink-0 ${color}`} />
                <span className="text-xs text-muted-foreground">{label}</span>
                <span className={`text-xs font-bold ${color}`}>{value}</span>
              </div>
            ))}
          </div>
        )}

        {/* Channel cards */}
        <div>
          <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest mb-3">
            Canales de venta disponibles
          </p>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {CHANNELS.map(ch => {
              const Icon       = ch.icon;
              const isOn       = connected.includes(ch.id);
              const isExpanded = expanded === ch.id;
              return (
                <div
                  key={ch.id}
                  style={{ borderColor: isOn ? ch.color : undefined, background: isOn ? `${ch.color}08` : undefined }}
                  className={`rounded-lg border p-3 flex flex-col gap-2 transition-all ${ch.comingSoon ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer hover:shadow-sm'} ${isOn ? 'shadow-sm' : ''}`}
                  onClick={() => !ch.comingSoon && toggleChannel(ch.id)}
                >
                  {/* Channel header */}
                  <div className="flex items-center gap-2">
                    <div
                      className="h-7 w-7 rounded-md flex items-center justify-center shrink-0"
                      style={{ background: `${ch.color}18` }}
                    >
                      <Icon className="h-3.5 w-3.5" style={{ color: ch.color }} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] font-semibold leading-tight truncate">{ch.name}</p>
                      {ch.comingSoon && (
                        <p className="text-[9px] text-muted-foreground font-semibold tracking-wide">PRÓXIMAMENTE</p>
                      )}
                    </div>
                    {isOn && !ch.comingSoon && (
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" style={{ color: ch.color }} />
                    )}
                  </div>

                  {/* Metrics when connected */}
                  {isOn && ch.metrics && (
                    <div className="text-[10px] text-muted-foreground space-y-0.5 border-t pt-2" style={{ borderColor: `${ch.color}25` }}>
                      <div className="flex justify-between">
                        <span>Pedidos</span>
                        <span className="font-semibold" style={{ color: ch.color }}>{ch.metrics.pedidos}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Pendientes</span>
                        <span className={`font-semibold ${ch.metrics.pendientes > 0 ? 'text-nexo-warning' : 'text-nexo-ok'}`}>{ch.metrics.pendientes}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Respuesta</span>
                        <span className="font-semibold">{ch.metrics.tasa}</span>
                      </div>
                    </div>
                  )}

                  {!isOn && !ch.comingSoon && (
                    <p className="text-[10px] text-muted-foreground">Clic para conectar</p>
                  )}

                  {/* Toggle features */}
                  {!ch.comingSoon && (
                    <button
                      className="text-[10px] text-muted-foreground flex items-center gap-1 mt-auto hover:text-foreground transition-colors"
                      onClick={e => { e.stopPropagation(); setExpanded(isExpanded ? null : ch.id); }}
                    >
                      {isExpanded ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
                      {isExpanded ? 'Ocultar' : 'Ver funciones'}
                    </button>
                  )}

                  {isExpanded && (
                    <ul className="space-y-1 border-t pt-2 mt-1" style={{ borderColor: `${ch.color}25` }}>
                      {ch.features.map(f => (
                        <li key={f} className="flex items-start gap-1.5">
                          <Zap className="h-2.5 w-2.5 mt-0.5 shrink-0" style={{ color: ch.color }} />
                          <span className="text-[10px] text-muted-foreground">{f}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2 pt-1 flex-wrap">
          {agent.estado === 'terminado_esperando_informe' && agent.informePendiente && (
            <Button variant="outline" size="sm" className="gap-1.5 text-xs flex-1" onClick={onReport}>
              <BookOpen className="h-3.5 w-3.5" /> Ver informe
            </Button>
          )}
          <Button
            size="sm"
            className="gap-1.5 text-xs flex-1 bg-purple-600 hover:bg-purple-700 text-white"
            onClick={onConsult}
            disabled={agent.estado === 'ejecutando'}
          >
            {agent.estado === 'ejecutando'
              ? <><Loader2 className="h-3.5 w-3.5 animate-spin" /> {agent.tareaActual ?? 'Procesando…'}</>
              : <><Send className="h-3.5 w-3.5" /> Consultar / Dar tarea</>
            }
          </Button>
        </div>
      </div>
    </div>
  );
}

// ─── MAIN ────────────────────────────────────────────────────────────────
export default function Agentes() {
  const navigate = useNavigate();
  const { state, toggleAgente, setEstadoAgente } = useNexo();
  const catalog = state.agentesCatalogo ?? [];
  const activos = state.agentesActivos ?? [];

  // Inject sales agent into catalog if not present
  const salesAgentStub: AgentCatalogItem = {
    id: 'sales_channels_agent',
    nombre: 'Agente de Ventas Multicanal',
    tipo: 'sales_channels' as any,
    estado: 'esperando_ordenes',
    inputs: ['pedidos', 'clientes', 'canales'],
    outputs: ['seguimiento', 'alertas', 'reportes'],
    ultimaRecomendacion: 'Conecta WhatsApp, Telegram o Email para automatizar el seguimiento de ventas y responder pedidos automáticamente.',
    informePendiente: undefined,
    tareaActual: undefined,
  };
  const fullCatalog = catalog.some(a => a.id === 'sales_channels_agent')
    ? catalog
    : [...catalog, salesAgentStub];

  const misAgentes   = fullCatalog.filter(a => activos.includes(a.id));
  const salesAgent   = misAgentes.find(a => a.tipo === 'sales_channels');
  const otherAgentes = misAgentes.filter(a => a.tipo !== 'sales_channels');

  const [consultaAgente, setConsultaAgente] = useState<AgentCatalogItem | null>(null);
  const [consultaTexto, setConsultaTexto]   = useState('');
  const [informeModal, setInformeModal]     = useState<AgentCatalogItem | null>(null);

  const handleEnviarConsulta = () => {
    if (!consultaAgente || !consultaTexto.trim()) return;
    setEstadoAgente(consultaAgente.id, 'ejecutando', consultaTexto.trim(), undefined);
    const agentRef   = consultaAgente;
    const textoRef   = consultaTexto.trim();
    setConsultaTexto('');
    setConsultaAgente(null);
    setTimeout(() => {
      const informe =
        mockRespuestaPorTipo[agentRef.tipo] ??
        `Análisis completado para: "${textoRef}". Confianza: 85%.`;
      setEstadoAgente(agentRef.id, 'terminado_esperando_informe', undefined, informe);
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

        {misAgentes.length === 0 ? (
          <div className="nexo-card p-6 text-center text-sm text-muted-foreground">
            Ningún agente activado. Activa agentes en el catálogo de abajo.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Sales agent — full width */}
            {salesAgent && (
              <SalesAgentCard
                agent={salesAgent}
                onConsult={() => setConsultaAgente(salesAgent)}
                onReport={() => setInformeModal(salesAgent)}
              />
            )}

            {/* Regular agents */}
            {otherAgentes.map(agent => (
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
                  <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium ${estadoColors[agent.estado]}`}>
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
                  <Button variant="outline" size="sm" className="w-full gap-1.5 text-xs" onClick={() => setInformeModal(agent)}>
                    <BookOpen className="h-3.5 w-3.5" /> Ver informe
                  </Button>
                )}
                <p className="text-[11px] text-muted-foreground line-clamp-2">{agent.ultimaRecomendacion}</p>
                <Button
                  size="sm" variant="secondary" className="w-full gap-1.5 text-xs"
                  onClick={() => setConsultaAgente(agent)}
                  disabled={agent.estado === 'ejecutando'}
                >
                  <Send className="h-3.5 w-3.5" /> Consultar / Dar tarea
                </Button>
              </div>
            ))}
          </div>
        )}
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
                {fullCatalog.map(agent => {
                  const isSales = agent.tipo === 'sales_channels';
                  return (
                    <tr key={agent.id} className={`border-b border-border/50 hover:bg-accent/30 ${isSales ? 'bg-purple-50/50' : ''}`}>
                      <td className="py-2 px-3">
                        <Switch checked={activos.includes(agent.id)} onCheckedChange={() => toggleAgente(agent.id)} />
                      </td>
                      <td className="py-2 px-3 font-medium">
                        <div className="flex items-center gap-2">
                          {isSales && <ShoppingCart className="h-3.5 w-3.5 text-purple-600 shrink-0" />}
                          {agent.nombre}
                          {isSales && (
                            <span className="text-[9px] font-bold bg-purple-100 text-purple-600 border border-purple-200 rounded px-1.5 py-0.5">
                              NUEVO
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-2 px-3 text-muted-foreground">{agent.tipo.replace(/_/g, ' ')}</td>
                      <td className="py-2 px-3 text-muted-foreground max-w-[180px] truncate">{agent.inputs.join(', ')}</td>
                      <td className="py-2 px-3 text-muted-foreground max-w-[180px] truncate">{agent.outputs.join(', ')}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Consulta dialog */}
      <Dialog open={!!consultaAgente} onOpenChange={o => !o && setConsultaAgente(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{consultaAgente ? `Consultar a ${consultaAgente.nombre}` : ''}</DialogTitle>
          </DialogHeader>
          {consultaAgente && (
            <div className="space-y-3">
              <Label className="text-xs">Qué quieres que haga el agente</Label>
              <Input
                value={consultaTexto}
                onChange={e => setConsultaTexto(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleEnviarConsulta()}
                placeholder={
                  consultaAgente.tipo === 'sales_channels'
                    ? 'Ej: Revisa clientes sin respuesta en WhatsApp hace +24h…'
                    : 'Ej: Ver tendencias para el próximo trimestre...'
                }
                className="text-sm"
              />
              <div className="flex justify-end gap-2">
                <Button variant="outline" size="sm" onClick={() => setConsultaAgente(null)}>Cancelar</Button>
                <Button size="sm" onClick={handleEnviarConsulta} disabled={!consultaTexto.trim()}>Enviar</Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Informe dialog */}
      <Dialog open={!!informeModal} onOpenChange={o => !o && setInformeModal(null)}>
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