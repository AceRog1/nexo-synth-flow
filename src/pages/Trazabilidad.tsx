import { useState } from 'react';
import { useNexo } from '@/data/store';
import { Route, Network, CheckCircle2, Clock, Circle, MapPin } from 'lucide-react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useNavigate } from 'react-router-dom';

const statusIcon = { completado: CheckCircle2, en_curso: Clock, pendiente: Circle };
const statusColor = { completado: 'text-nexo-ia', en_curso: 'text-nexo-warning', pendiente: 'text-muted-foreground' };

export default function Trazabilidad() {
  const { state } = useNexo();
  const navigate = useNavigate();
  const visibleLotes = state.lotes.slice(0, 20);
  const [selectedLote, setSelectedLote] = useState(visibleLotes[0]?.id || '');
  const lote = state.lotes.find(l => l.id === selectedLote);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold flex items-center gap-2"><Route className="h-5 w-5 text-nexo-ia" /> Trazabilidad</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Seguimiento interno y externo de lotes</p>
        </div>
        <div className="flex items-center gap-3">
          <Select value={selectedLote} onValueChange={setSelectedLote}>
            <SelectTrigger className="h-8 w-48 text-xs">
              <SelectValue placeholder="Seleccionar lote" />
            </SelectTrigger>
            <SelectContent>
              {visibleLotes.map(l => (
                <SelectItem key={l.id} value={l.id} className="text-xs">{l.id}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm" className="h-8 text-xs gap-1.5" onClick={() => navigate('/grafo')}>
            <Network className="h-3 w-3" /> Ver en Grafo
          </Button>
        </div>
      </div>

      {lote && (
        <Tabs defaultValue="interna">
          <TabsList>
            <TabsTrigger value="interna" className="text-xs">Interna</TabsTrigger>
            <TabsTrigger value="externa" className="text-xs">Externa</TabsTrigger>
          </TabsList>

          <TabsContent value="interna" className="mt-4">
            <div className="nexo-card p-6">
              <div className="relative pl-8 flex flex-col gap-6">
                <div className="absolute left-3 top-0 bottom-0 w-0.5 bg-border" />
                {[
                  { titulo: 'Producción', detalle: `Máquina: ${lote.trazabilidad.produccion.maquina} | Operario: ${lote.trazabilidad.produccion.operario}`, fecha: lote.trazabilidad.produccion.fecha, done: true },
                  { titulo: 'Control de Calidad', detalle: `Inspector: ${lote.trazabilidad.calidad.inspector} | Resultado: ${lote.trazabilidad.calidad.resultado}`, fecha: lote.trazabilidad.calidad.fecha, done: lote.trazabilidad.calidad.resultado !== 'pendiente' },
                  { titulo: 'Almacén', detalle: `Ubicación: ${lote.trazabilidad.almacen.ubicacion}`, fecha: lote.trazabilidad.almacen.fecha, done: true },
                  { titulo: 'Materiales Consumidos', detalle: lote.trazabilidad.materialesConsumidos.map(m => `${m.materialId}: ${m.cantidad}`).join(', '), fecha: '', done: true },
                ].map((step, i) => (
                  <div key={i} className="relative">
                    <div className={`absolute -left-8 top-0.5 h-5 w-5 rounded-full border-2 flex items-center justify-center ${step.done ? 'bg-nexo-ia border-nexo-ia' : 'bg-card border-muted-foreground'}`}>
                      {step.done && <CheckCircle2 className="h-3 w-3 text-white" />}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold">{step.titulo}</span>
                        {step.fecha && <span className="text-[10px] text-muted-foreground">{step.fecha}</span>}
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">{step.detalle}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="externa" className="mt-4">
            <div className="nexo-card p-6">
              <div className="flex items-center gap-2 overflow-x-auto pb-4">
                {lote.logistica.etapas.map((etapa, i) => {
                  const Icon = statusIcon[etapa.estado];
                  return (
                    <div key={i} className="flex items-center">
                      <div className="flex flex-col items-center min-w-[120px]">
                        <div className={`flex h-10 w-10 items-center justify-center rounded-full border-2 ${
                          etapa.estado === 'completado' ? 'bg-nexo-ia/10 border-nexo-ia' :
                          etapa.estado === 'en_curso' ? 'bg-nexo-warning/10 border-nexo-warning' :
                          'bg-muted border-muted-foreground/30'
                        }`}>
                          <Icon className={`h-5 w-5 ${statusColor[etapa.estado]}`} />
                        </div>
                        <span className="text-xs font-medium mt-2">{etapa.nombre}</span>
                        <span className="text-[10px] text-muted-foreground">{etapa.fecha || '—'}</span>
                        <div className="flex items-center gap-1 mt-0.5">
                          <MapPin className="h-3 w-3 text-muted-foreground" />
                          <span className="text-[10px] text-muted-foreground">{etapa.ubicacion}</span>
                        </div>
                      </div>
                      {i < lote.logistica.etapas.length - 1 && (
                        <div className={`h-0.5 w-12 ${etapa.estado === 'completado' ? 'bg-nexo-ia' : 'bg-border'}`} />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}
