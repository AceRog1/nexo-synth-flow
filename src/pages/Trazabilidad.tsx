import { useState } from 'react';
import { useNexo } from '@/data/store';
import { Route, Sparkles } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { InternalFlowGraph } from '@/components/trazabilidad/InternalFlowGraph';
import type { Lote, Material, Proveedor } from '@/data/types';

function getProveedor(lote: Lote, materiales: Material[], proveedores: Proveedor[]): Proveedor | null {
  const first = lote.trazabilidad.materialesConsumidos[0];
  const mat = first ? materiales.find(m => m.id === first.materialId) : null;
  return mat ? (proveedores.find(p => p.id === mat.proveedorId) ?? null) : null;
}

function riskScore(lote: Lote): { score: number; label: string; color: string } {
  const qcRisk = lote.trazabilidad.calidad.resultado === 'rechazado' ? 80 : lote.trazabilidad.calidad.resultado === 'pendiente' ? 40 : 10;
  const estadoRisk = lote.estado === 'transito' ? 25 : lote.estado === 'calidad' ? 15 : 5;
  const score = Math.min(100, qcRisk + estadoRisk + Math.floor(Math.random() * 15));
  if (score >= 60) return { score, label: 'Alto', color: 'bg-nexo-risk/10 text-nexo-risk border-nexo-risk/30' };
  if (score >= 35) return { score, label: 'Medio', color: 'bg-nexo-warning/10 text-nexo-warning border-nexo-warning/30' };
  return { score, label: 'Bajo', color: 'bg-nexo-ia/10 text-nexo-ia border-nexo-ia/30' };
}

export default function Trazabilidad() {
  const { state } = useNexo();
  const visibleLotes = state.lotes.slice(0, 24);
  const [selectedLote, setSelectedLote] = useState(visibleLotes[0]?.id || '');
  const lote = state.lotes.find(l => l.id === selectedLote);
  const proveedor = lote ? getProveedor(lote, state.materiales, state.proveedores) : null;

  const procesosActivos = visibleLotes.slice(0, 15).map(l => ({ lote: l, stage: l.estado }));

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-bold flex items-center gap-2"><Route className="h-5 w-5 text-nexo-ia" /> Trazabilidad</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Seguimiento interno y externo de lotes</p>
      </div>

      {lote && (
        <div className="nexo-card overflow-hidden mt-4">
          {/* Header: LOT | Risk Score | AI Insights */}
          <div className="flex items-center justify-between gap-4 px-4 py-3 border-b bg-muted/30">
            <div className="flex items-center gap-3">
              <span className="font-semibold text-sm">{lote.id}</span>
              {(() => {
                const rs = riskScore(lote);
                return (
                  <Badge variant="outline" className={`text-[10px] h-5 ${rs.color}`}>
                    Risk {rs.score}% · {rs.label}
                  </Badge>
                );
              })()}
            </div>
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Sparkles className="h-3.5 w-3 text-nexo-ia" />
              <span>AI Insights: {lote.trazabilidad.calidad.resultado === 'aprobado' ? 'Sin anomalías' : lote.trazabilidad.calidad.resultado === 'pendiente' ? 'Pendiente QC' : 'Revisar calidad'}</span>
            </div>
          </div>

          {/* Context Panel + Grafo especializado */}
          <div className="flex">
            <div className="w-56 shrink-0 border-r p-4 flex flex-col gap-4">
              <div>
                <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wide">Propiedades</p>
                <ul className="text-xs mt-1.5 space-y-1 text-muted-foreground">
                  <li>Cantidad: {lote.cantidad}</li>
                  <li>Fecha: {lote.fechaProduccion}</li>
                  <li>Producto: {state.productos.find(p => p.id === lote.productoId)?.nombre?.split(' ').slice(0, 2).join(' ') ?? lote.productoId}</li>
                </ul>
              </div>
              <div>
                <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wide">Metadata</p>
                <ul className="text-xs mt-1.5 space-y-1 text-muted-foreground">
                  <li>Máquina: {lote.trazabilidad.produccion.maquina}</li>
                  <li>Operario: {lote.trazabilidad.produccion.operario}</li>
                  <li>Inspector: {lote.trazabilidad.calidad.inspector}</li>
                </ul>
              </div>
            </div>
            <div className="flex-1 p-4">
              <InternalFlowGraph
                key={lote.id}
                lote={lote}
                proveedor={proveedor}
                materiales={state.materiales}
                proveedores={state.proveedores}
              />
            </div>
          </div>

          {/* Procesos activos */}
          <div className="border-t px-4 py-3 bg-muted/20">
            <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wide mb-2">Procesos activos</p>
            <div className="flex gap-2 flex-wrap">
              {procesosActivos.map(({ lote: l }) => (
                <button
                  key={l.id}
                  onClick={() => setSelectedLote(l.id)}
                  className={`text-[10px] px-2.5 py-1 rounded-md border transition-colors ${
                    selectedLote === l.id ? 'bg-nexo-ia/10 border-nexo-ia text-nexo-ia' : 'bg-card border-border hover:border-nexo-ia/50'
                  }`}
                >
                  {l.id} · {l.estado}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
