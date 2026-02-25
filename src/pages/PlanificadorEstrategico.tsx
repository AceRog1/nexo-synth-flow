import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Gauge, ArrowRight, Calendar, History, Plus, FileEdit, Bot, Send } from 'lucide-react';
import snapshot from '@/data/planificador/planner_snapshot.json';
import { useToast } from '@/hooks/use-toast';
import { useNexo } from '@/data/store';
import { MiniOntologiaGraph } from '@/components/planificador/MiniOntologiaGraph';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import type { Planificacion } from '@/data/types';

type Recomendacion = {
  id: string;
  titulo: string;
  agente: string;
  impacto: { OTIF: number; margen: number; inventario_riesgo: number };
  confianza: number;
  trace: string[];
};

const mockRespuestaPorTipo: Record<string, string> = {
  demand_forecast: 'Forecast Q2: media +12%, intervalo 80% [8%, 16%]. Recomendación: reforzar stock PS-200 y TE-400.',
  inventory_optimizer: 'Punto de reorden MAT-002 a 450 uds; transferir 200 uds Callao → Arequipa. Cobertura +2 días.',
  production_planner: 'Secuencia OP-0042 → OP-0038 → OP-0045. 1 turno extra Línea 2 semana 11.',
  supply_risk: 'Riesgo medio PROV-001. Mitigación: segundo proveedor 20% volumen.',
  cost_impact: 'Turno extra S/ 12,000; beneficio OTIF +3% ≈ S/ 18,500. ROI positivo.',
  service_level: 'Priorizar PED-0892 y PED-0895; adelantar 3 días.',
  trend: 'Al alza: solares y eficiencia energética. A la baja: equipos legacy. Ajustar forecast PS-200.',
  produccion: 'Reprogramar OP-0023; turno extra OP-0019. Priorizar LOT-00156.',
  compras: 'OC urgente PeruPlast 500kg. Alternativo MAT-002 evaluado.',
  inventario: 'Redistribuir MAT-005 Callao → Arequipa. Alerta MAT-002.',
};

export default function PlanificadorEstrategico() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { state, addPlanificacion } = useNexo();
  const [selectedRec, setSelectedRec] = useState<Recomendacion | null>(null);
  const [detallePlan, setDetallePlan] = useState<Planificacion | null>(null);
  const [ayudaAgenteId, setAyudaAgenteId] = useState('');
  const [ayudaTexto, setAyudaTexto] = useState('');
  const [respuestaAgente, setRespuestaAgente] = useState<string | null>(null);

  const planificaciones = state.planificaciones ?? [];
  const planVigente = planificaciones.find((p) => p.vigente);
  const historial = planificaciones.filter((p) => !p.vigente && p.estado !== 'borrador');
  const borradores = planificaciones.filter((p) => p.estado === 'borrador');
  const agentesActivos = state.agentesActivos ?? [];
  const catalog = state.agentesCatalogo ?? [];
  const agentesDisponibles = catalog.filter((a) => agentesActivos.includes(a.id));

  const kpis = (snapshot as any).kpis;
  const comparador = (snapshot as any).comparador;
  const timeline = (snapshot as any).timeline ?? [];
  const recomendaciones: Recomendacion[] = (snapshot as any).recomendaciones ?? [];
  const ordenadas = useMemo(
    () =>
      [...recomendaciones].sort(
        (a, b) => b.impacto.OTIF * b.confianza - a.impacto.OTIF * a.confianza
      ),
    [recomendaciones]
  );

  const handleSolicitarAyuda = () => {
    if (!ayudaAgenteId || !ayudaTexto.trim()) return;
    const agente = catalog.find((a) => a.id === ayudaAgenteId);
    const respuesta =
      agente ? mockRespuestaPorTipo[agente.tipo] ?? `Análisis completado. Confianza: 85%.` : '';
    setRespuestaAgente(respuesta);
    toast({ title: 'Consulta enviada', description: `${agente?.nombre} ha procesado tu solicitud (simulado).` });
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold flex items-center gap-2">
            <Gauge className="h-5 w-5 text-nexo-simulation" />
            Planificador Estratégico
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Planificaciones periódicas (semana, mes, año). Usa agentes IA y predicciones para definir tu plan.
          </p>
        </div>
        <button className="inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[11px] font-medium text-muted-foreground hover:bg-accent/60 transition">
          Demo guiada
          <ArrowRight className="h-3 w-3" />
        </button>
      </div>

      <Tabs defaultValue="vigente" className="w-full">
        <TabsList className="grid w-full max-w-md grid-cols-3">
          <TabsTrigger value="vigente" className="gap-1.5">
            <Calendar className="h-3.5 w-3.5" /> Plan vigente
          </TabsTrigger>
          <TabsTrigger value="historial" className="gap-1.5">
            <History className="h-3.5 w-3.5" /> Historial
          </TabsTrigger>
          <TabsTrigger value="borradores" className="gap-1.5">
            <FileEdit className="h-3.5 w-3.5" /> Borradores
          </TabsTrigger>
        </TabsList>

        <TabsContent value="vigente" className="mt-6 space-y-6">
          {!planVigente ? (
            <div className="nexo-card p-6 text-center text-sm text-muted-foreground">
              No hay planificación vigente. Crea una en &quot;Borradores&quot; o revisa el historial.
            </div>
          ) : (
            <>
              <div className="nexo-card p-4">
                <h3 className="text-sm font-semibold mb-2">{planVigente.nombre}</h3>
                <p className="text-xs text-muted-foreground">
                  Periodo: {planVigente.periodo} — {planVigente.fechaInicio} a {planVigente.fechaFin}
                </p>
                <div className="flex flex-wrap gap-3 mt-3">
                  {Object.entries(planVigente.proyecciones).map(([k, v]) => (
                    <span key={k} className="text-xs">
                      <span className="text-muted-foreground">{k}:</span>{' '}
                      <span className="font-semibold">{String(v)}</span>
                    </span>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-5 gap-4">
                {[
                  { label: 'OTIF proyectado', value: `${kpis.otif}%` },
                  { label: 'Riesgo S&OP', value: kpis.riesgo_sop },
                  { label: 'Impacto margen', value: `S/ ${kpis.impacto_margen.toLocaleString()}`, risk: true },
                  { label: 'Inventario en riesgo', value: `S/ ${kpis.inventario_riesgo.toLocaleString()}` },
                  { label: 'Recomendaciones activas', value: kpis.recomendaciones_activas },
                ].map((item) => (
                  <div key={item.label} className="nexo-card p-4 text-xs">
                    <span className="text-[10px] text-muted-foreground uppercase tracking-wide">{item.label}</span>
                    <p className={`text-2xl font-bold mt-1 ${item.risk ? 'text-nexo-risk' : ''}`}>{item.value}</p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-12 gap-4">
                <div className="col-span-12 lg:col-span-3 flex flex-col gap-4">
                  <div className="nexo-card p-4">
                    <h3 className="text-sm font-semibold mb-2">Escenarios guardados</h3>
                    <ul className="space-y-1 text-xs">
                      <li className="flex items-center justify-between rounded-md px-2 py-1.5 bg-accent/40">
                        <span>Base Q2</span>
                        <span className="text-[10px] text-muted-foreground">hoy</span>
                      </li>
                      <li className="flex items-center justify-between rounded-md px-2 py-1.5 hover:bg-accent/30 cursor-pointer">
                        <span>Aumento demanda +20%</span>
                        <span className="text-[10px] text-muted-foreground">simulado</span>
                      </li>
                    </ul>
                  </div>
                  <div className="nexo-card p-4">
                    <h3 className="text-sm font-semibold mb-2">Timeline</h3>
                    <ul className="space-y-1.5 text-[11px] text-muted-foreground">
                      {timeline.map((t: any) => (
                        <li key={t.id} className="flex flex-col border-l pl-2 border-border/60">
                          <span className="text-[10px] uppercase tracking-wide">
                            {new Date(t.timestamp).toLocaleTimeString()}
                          </span>
                          <span>{t.descripcion}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="col-span-12 lg:col-span-6 flex flex-col gap-4">
                  <div className="nexo-card p-4">
                    <h3 className="text-sm font-semibold mb-2">Decisiones prioritarias</h3>
                    <p className="text-xs text-muted-foreground mb-3">
                      Se han detectado {ordenadas.length} decisiones críticas. Revisa el impacto antes de aplicar.
                    </p>
                    <div className="space-y-2">
                      {ordenadas.map((r) => (
                        <button
                          key={r.id}
                          className={`w-full text-left rounded-md border px-3 py-2 text-xs hover:bg-accent/50 transition ${selectedRec?.id === r.id ? 'bg-accent/60' : ''}`}
                          onClick={() => setSelectedRec(r)}
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-semibold">{r.titulo}</span>
                            <span className="text-[10px] text-muted-foreground">Conf. {Math.round(r.confianza * 100)}%</span>
                          </div>
                          <div className="mt-1 flex items-center justify-between text-[10px] text-muted-foreground">
                            <span>ΔOTIF +{r.impacto.OTIF}%</span>
                            <span>ΔMargen S/ {r.impacto.margen.toLocaleString()}</span>
                            <span>Inv. riesgo S/ {r.impacto.inventario_riesgo.toLocaleString()}</span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                  {selectedRec && <MiniOntologiaGraph traceIds={selectedRec.trace} />}
                  <div className="nexo-card p-4">
                    <h3 className="text-sm font-semibold mb-2">Comparador Base / Plan IA / Optimizado</h3>
                    <table className="w-full text-[11px]">
                      <thead>
                        <tr className="text-muted-foreground border-b">
                          <th className="text-left py-1.5 px-2">Escenario</th>
                          <th className="text-right py-1.5 px-2">OTIF</th>
                          <th className="text-right py-1.5 px-2">Margen S/</th>
                          <th className="text-right py-1.5 px-2">Inv. riesgo S/</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td className="py-1.5 px-2 font-medium">Base</td>
                          <td className="py-1.5 px-2 text-right">{comparador.base.otif}%</td>
                          <td className="py-1.5 px-2 text-right">S/ {comparador.base.margen.toLocaleString()}</td>
                          <td className="py-1.5 px-2 text-right">S/ {comparador.base.inventario_riesgo.toLocaleString()}</td>
                        </tr>
                        <tr className="bg-accent/30">
                          <td className="py-1.5 px-2 font-medium">Plan IA</td>
                          <td className="py-1.5 px-2 text-right">{comparador.plan_ia.otif}%</td>
                          <td className="py-1.5 px-2 text-right">S/ {comparador.plan_ia.margen.toLocaleString()}</td>
                          <td className="py-1.5 px-2 text-right">S/ {comparador.plan_ia.inventario_riesgo.toLocaleString()}</td>
                        </tr>
                        <tr>
                          <td className="py-1.5 px-2 font-medium">Optimizado</td>
                          <td className="py-1.5 px-2 text-right">{comparador.optimizado.otif}%</td>
                          <td className="py-1.5 px-2 text-right">S/ {comparador.optimizado.margen.toLocaleString()}</td>
                          <td className="py-1.5 px-2 text-right">S/ {comparador.optimizado.inventario_riesgo.toLocaleString()}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="col-span-12 lg:col-span-3 flex flex-col gap-4">
                  <div className="nexo-card p-4">
                    <h3 className="text-sm font-semibold mb-2">Recomendaciones (AI Agents)</h3>
                    <div className="flex flex-col gap-2">
                      {ordenadas.map((r) => (
                        <div key={r.id} className="rounded-lg border px-3 py-2 text-xs hover:bg-accent/40 transition">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold">{r.titulo}</span>
                            <span className="text-[10px] text-muted-foreground">{r.agente}</span>
                          </div>
                          <div className="mt-1 flex items-center justify-between text-[10px] text-muted-foreground">
                            <span>ΔOTIF +{r.impacto.OTIF}%</span>
                            <span>ΔMargen S/ {r.impacto.margen.toLocaleString()}</span>
                          </div>
                          <div className="mt-1 flex gap-2 text-[10px]">
                            <button className="underline" onClick={() => toast({ title: 'Razonamiento', description: 'Grafo de trazabilidad (simulado).' })}>Ver razonamiento</button>
                            <button className="underline" onClick={() => navigate('/simulador-estrategico')}>Simular</button>
                            <button className="underline" onClick={() => toast({ title: 'Recomendación aplicada', description: 'Paquete operativo generado (simulado).' })}>Aplicar</button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="nexo-card p-4">
                    <h3 className="text-sm font-semibold mb-2 flex items-center gap-1.5">
                      <Bot className="h-4 w-4 text-nexo-ia" /> Solicitar ayuda a un agente
                    </h3>
                    <p className="text-[11px] text-muted-foreground mb-3">
                      Elige un agente activado y describe qué quieres que haga.
                    </p>
                    <select
                      value={ayudaAgenteId}
                      onChange={(e) => setAyudaAgenteId(e.target.value)}
                      className="w-full rounded-md border bg-background px-2 py-1.5 text-xs mb-2"
                    >
                      <option value="">Seleccionar agente</option>
                      {agentesDisponibles.map((a) => (
                        <option key={a.id} value={a.id}>{a.nombre}</option>
                      ))}
                    </select>
                    <Input
                      value={ayudaTexto}
                      onChange={(e) => setAyudaTexto(e.target.value)}
                      placeholder="Ej: Ver tendencias para el próximo trimestre..."
                      className="text-xs mb-2"
                    />
                    <Button size="sm" className="w-full gap-1.5" onClick={handleSolicitarAyuda} disabled={!ayudaAgenteId || !ayudaTexto.trim()}>
                      <Send className="h-3.5 w-3.5" /> Enviar
                    </Button>
                    {respuestaAgente && (
                      <div className="mt-3 p-2 rounded-lg bg-nexo-ia/5 border border-nexo-ia/20 text-[11px]">
                        {respuestaAgente}
                      </div>
                    )}
                  </div>

                  <button
                    className="nexo-card p-3 text-xs text-left hover:bg-accent/60 transition"
                    onClick={() => navigate('/mrp-drill')}
                  >
                    <span className="font-semibold block">Ver detalle operativo (MRP)</span>
                    <span className="text-[11px] text-muted-foreground">Ítems críticos según el plan actual.</span>
                  </button>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" className="flex-1 text-xs" onClick={() => navigate('/forecast')}>
                      Forecast IA
                    </Button>
                    <Button variant="outline" size="sm" className="flex-1 text-xs" onClick={() => navigate('/simulador-estrategico')}>
                      Simulador
                    </Button>
                  </div>
                </div>
              </div>
            </>
          )}
        </TabsContent>

        <TabsContent value="historial" className="mt-6">
          <div className="nexo-card overflow-hidden">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-muted/50">
                  <th className="text-left py-2.5 px-3 font-medium text-muted-foreground">Nombre</th>
                  <th className="text-left py-2.5 px-3 font-medium text-muted-foreground">Periodo</th>
                  <th className="text-left py-2.5 px-3 font-medium text-muted-foreground">Fechas</th>
                  <th className="text-left py-2.5 px-3 font-medium text-muted-foreground">Estado</th>
                </tr>
              </thead>
              <tbody>
                {historial.map((p) => (
                  <tr
                    key={p.id}
                    className="border-b border-border/50 hover:bg-accent/40 cursor-pointer"
                    onClick={() => setDetallePlan(p)}
                  >
                    <td className="py-2 px-3 font-medium">{p.nombre}</td>
                    <td className="py-2 px-3 text-muted-foreground">{p.periodo}</td>
                    <td className="py-2 px-3 text-muted-foreground">{p.fechaInicio} → {p.fechaFin}</td>
                    <td className="py-2 px-3">
                      <span className="rounded-full px-2 py-0.5 text-[10px] font-medium bg-muted text-muted-foreground">
                        {p.estado}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </TabsContent>

        <TabsContent value="borradores" className="mt-6 space-y-4">
          <div className="flex justify-end">
            <Button
              size="sm"
              className="gap-1.5"
              onClick={() => navigate('/planificador/crear')}
            >
              <Plus className="h-4 w-4" /> Nueva planificación
            </Button>
          </div>
          <div className="nexo-card overflow-hidden">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-muted/50">
                  <th className="text-left py-2.5 px-3 font-medium text-muted-foreground">Nombre</th>
                  <th className="text-left py-2.5 px-3 font-medium text-muted-foreground">Periodo</th>
                  <th className="text-left py-2.5 px-3 font-medium text-muted-foreground">Fechas</th>
                  <th className="text-left py-2.5 px-3 font-medium text-muted-foreground">Estado</th>
                </tr>
              </thead>
              <tbody>
                {borradores.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-6 px-3 text-center text-muted-foreground">
                      No hay borradores. Haz clic en &quot;Nueva planificación&quot; para crear uno.
                    </td>
                  </tr>
                ) : (
                  borradores.map((p) => (
                    <tr
                      key={p.id}
                      className="border-b border-border/50 hover:bg-accent/40 cursor-pointer"
                      onClick={() => setDetallePlan(p)}
                    >
                      <td className="py-2 px-3 font-medium">{p.nombre}</td>
                      <td className="py-2 px-3 text-muted-foreground">{p.periodo}</td>
                      <td className="py-2 px-3 text-muted-foreground">{p.fechaInicio} → {p.fechaFin}</td>
                      <td className="py-2 px-3">
                        <span className="rounded-full px-2 py-0.5 text-[10px] font-medium bg-amber-500/20 text-amber-700 dark:text-amber-400">
                          borrador
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </TabsContent>
      </Tabs>

      <Dialog open={!!detallePlan} onOpenChange={(o) => !o && setDetallePlan(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{detallePlan?.nombre}</DialogTitle>
          </DialogHeader>
          {detallePlan && (
            <div className="space-y-3 text-sm">
              <div>
                <p className="text-muted-foreground">
                  {detallePlan.periodo} — {detallePlan.fechaInicio} a {detallePlan.fechaFin}
                </p>
                <p className="text-xs text-muted-foreground">Estado: {detallePlan.estado}</p>
              </div>
              <div className="pt-2 border-t">
                <span className="text-xs font-semibold text-muted-foreground">Proyecciones</span>
                <ul className="mt-1 space-y-0.5 text-xs">
                  {Object.entries(detallePlan.proyecciones).map(([k, v]) => (
                    <li key={k}>{k}: {String(v)}</li>
                  ))}
                </ul>
              </div>
              <div className="pt-3 flex justify-end gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setDetallePlan(null)}
                >
                  Cerrar
                </Button>
                <Button
                  size="sm"
                  onClick={() => {
                    setDetallePlan(null);
                    navigate('/planificador/crear');
                  }}
                >
                  Abrir en vista completa
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
