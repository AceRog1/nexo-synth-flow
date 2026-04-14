import { useState } from 'react';
import { useNexo } from '@/data/store';
import {
  Route, Sparkles, Package, Cpu, CheckCircle2,
  Clock, AlertTriangle, MapPin, User, Wrench,
  Calendar, Hash,
} from 'lucide-react';
import { InternalFlowGraph } from '@/components/trazabilidad/InternalFlowGraph';
import type { Lote, Material, Proveedor } from '@/data/types';

// ─── helpers ──────────────────────────────────────────────────────────────
function getProveedor(lote: Lote, materiales: Material[], proveedores: Proveedor[]): Proveedor | null {
  const first = lote.trazabilidad.materialesConsumidos[0];
  const mat = first ? materiales.find(m => m.id === first.materialId) : null;
  return mat ? (proveedores.find(p => p.id === mat.proveedorId) ?? null) : null;
}

function riskScore(lote: Lote) {
  const qcRisk     = lote.trazabilidad.calidad.resultado === 'rechazado' ? 80 : lote.trazabilidad.calidad.resultado === 'pendiente' ? 40 : 10;
  const estadoRisk = lote.estado === 'transito' ? 25 : lote.estado === 'calidad' ? 15 : 5;
  const score = Math.min(100, qcRisk + estadoRisk + 8);
  if (score >= 60) return { score, label: 'Alto',  bg: '#FEF2F2', border: '#FECACA', color: '#DC2626', icon: AlertTriangle };
  if (score >= 35) return { score, label: 'Medio', bg: '#FFFBEB', border: '#FDE68A', color: '#D97706', icon: Clock };
  return             { score, label: 'Bajo',  bg: '#ECFDF5', border: '#A7F3D0', color: '#059669', icon: CheckCircle2 };
}

const ESTADO_COLOR: Record<string, string> = {
  produccion: '#3B82F6', calidad: '#8B5CF6', transito: '#F59E0B',
  entregado: '#10B981', retenido: '#EF4444',
};

// ─── PROP ROW ─────────────────────────────────────────────────────────────
function PropRow({ icon: Icon, label, value, color = '#8AA0B0' }: {
  icon: any; label: string; value: string; color?: string;
}) {
  return (
    <div style={{
      display: 'flex', alignItems: 'flex-start', gap: 7,
      padding: '4px 0', borderBottom: '1px solid #EFF3F7',
    }}>
      <Icon size={11} style={{ color, flexShrink: 0, marginTop: 1 }} />
      <span style={{ fontSize: 11, color: '#8AA0B0', flexShrink: 0, minWidth: 58 }}>{label}</span>
      <span style={{
        fontSize: 11, color: '#1A2B3C', fontWeight: 500,
        flex: 1, textAlign: 'right', overflow: 'hidden',
        textOverflow: 'ellipsis', whiteSpace: 'nowrap',
      }}>{value}</span>
    </div>
  );
}

// ─── SECTION LABEL ────────────────────────────────────────────────────────
function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p style={{
      fontSize: 10, fontWeight: 700, color: '#8AA0B0',
      letterSpacing: '0.12em', margin: '0 0 6px',
      textTransform: 'uppercase',
    }}>{children}</p>
  );
}

// ─── MAIN ─────────────────────────────────────────────────────────────────
export default function Trazabilidad() {
  const { state } = useNexo();
  const visibleLotes = state.lotes.slice(0, 24);
  const [selectedLote, setSelectedLote] = useState(visibleLotes[0]?.id || '');

  const lote       = state.lotes.find(l => l.id === selectedLote);
  const proveedor  = lote ? getProveedor(lote, state.materiales, state.proveedores) : null;
  const prodNombre = lote ? (state.productos.find(p => p.id === lote.productoId)?.nombre ?? lote.productoId) : '';
  const rs         = lote ? riskScore(lote) : null;

  return (
    /*
     * KEY PRINCIPLE: every flex child has min-width: 0 so it can shrink
     * when the parent container narrows (sidebar opens / closes).
     * No fixed px widths except the left meta panel (220px) which also
     * has min-width: 0 so it compresses gracefully.
     */
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20, minWidth: 0 }}>

      {/* ── PAGE HEADER ───────────────────────────────────────────────── */}
      <div style={{ minWidth: 0 }}>
        <h1 style={{
          margin: 0, fontSize: 20, fontWeight: 700,
          color: '#1A2B3C', letterSpacing: '-0.01em', lineHeight: 1.25,
          display: 'flex', alignItems: 'center', gap: 8,
          overflow: 'hidden',
        }}>
          <Route size={20} style={{ color: '#0E7C61', flexShrink: 0 }} />
          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            Trazabilidad
          </span>
        </h1>
        <p style={{ margin: '3px 0 0', fontSize: 13, color: '#8AA0B0', lineHeight: 1.3 }}>
          Seguimiento interno y externo de lotes
        </p>
      </div>

      {/* ── MAIN CARD ─────────────────────────────────────────────────── */}
      {lote && rs && (
        <div style={{
          background: '#FFFFFF', border: '1px solid #D1DEE8',
          borderRadius: 8, overflow: 'hidden',
          boxShadow: '0 1px 6px rgba(0,0,0,0.05)',
          minWidth: 0,       // ← critical: lets card shrink
          display: 'flex', flexDirection: 'column',
        }}>

          {/* ── CARD HEADER ─── */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: 10,
            padding: '10px 16px', borderBottom: '1px solid #D1DEE8',
            background: '#F6F8FA',
            minWidth: 0,     // ← shrinks
            flexWrap: 'wrap',// ← wraps on small widths
            rowGap: 6,
          }}>
            {/* Left: ID + product name + badges */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1, minWidth: 0, flexWrap: 'wrap', rowGap: 4 }}>
              <span style={{ fontSize: 14, fontWeight: 700, color: '#1A2B3C', flexShrink: 0 }}>
                {lote.id}
              </span>
              <span style={{ color: '#D1DEE8', flexShrink: 0 }}>—</span>
              <span style={{
                fontSize: 13, color: '#4A6070',
                overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                maxWidth: 200, minWidth: 0,
              }}>
                {prodNombre}
              </span>

              {/* Risk badge */}
              <span style={{
                display: 'inline-flex', alignItems: 'center', gap: 4,
                background: rs.bg, border: `1px solid ${rs.border}`,
                color: rs.color, borderRadius: 4, padding: '2px 7px',
                fontSize: 11, fontWeight: 700, flexShrink: 0,
                whiteSpace: 'nowrap',
              }}>
                <rs.icon size={10} />
                Riesgo {rs.score}% · {rs.label}
              </span>

              {/* Estado badge */}
              {(() => {
                const c = ESTADO_COLOR[lote.estado] || '#8AA0B0';
                return (
                  <span style={{
                    display: 'inline-flex', alignItems: 'center',
                    background: `${c}14`, border: `1px solid ${c}40`,
                    color: c, borderRadius: 4, padding: '2px 8px',
                    fontSize: 11, fontWeight: 600, flexShrink: 0,
                    whiteSpace: 'nowrap',
                  }}>
                    {lote.estado}
                  </span>
                );
              })()}
            </div>

            {/* Right: AI insight — shrinks gracefully */}
            <div style={{
              display: 'flex', alignItems: 'center', gap: 6,
              background: '#EBF2FF', border: '1px solid #BFDBFE',
              borderRadius: 6, padding: '5px 10px',
              flexShrink: 1, minWidth: 0,
              overflow: 'hidden',
            }}>
              <Sparkles size={12} style={{ color: '#1B5EBF', flexShrink: 0 }} />
              <span style={{
                fontSize: 11, color: '#1B5EBF', fontWeight: 500,
                overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
              }}>
                {lote.trazabilidad.calidad.resultado === 'aprobado'
                  ? 'Sin anomalías detectadas'
                  : lote.trazabilidad.calidad.resultado === 'pendiente'
                    ? 'Pendiente revisión QC'
                    : 'Revisar calidad del lote'}
              </span>
            </div>
          </div>

          {/* ── BODY: sidebar + graph ─── */}
          <div style={{ display: 'flex', minWidth: 0, flex: 1 }}>

            {/* Meta sidebar — fixed width but min-width:0 so it can compress */}
            <div style={{
              width: 210, minWidth: 0,  // ← still compressible
              flexShrink: 0,
              borderRight: '1px solid #D1DEE8',
              padding: '14px 14px',
              background: '#FAFBFC',
              display: 'flex', flexDirection: 'column', gap: 14,
            }}>
              <div>
                <SectionLabel>Propiedades</SectionLabel>
                <PropRow icon={Hash}     label="Lote"     value={lote.id} />
                <PropRow icon={Package}  label="Cantidad" value={`${lote.cantidad} uds`} />
                <PropRow icon={Calendar} label="Fecha"    value={lote.fechaProduccion} />
                <PropRow icon={Package}  label="Producto" value={prodNombre.split(' ').slice(0,3).join(' ')} color="#7C3AED" />
              </div>
              <div>
                <SectionLabel>Producción</SectionLabel>
                <PropRow icon={Wrench} label="Máquina"  value={lote.trazabilidad.produccion.maquina}  color="#3B82F6" />
                <PropRow icon={User}   label="Operario" value={lote.trazabilidad.produccion.operario} />
              </div>
              <div>
                <SectionLabel>Calidad</SectionLabel>
                <PropRow
                  icon={CheckCircle2}
                  label="Resultado"
                  value={lote.trazabilidad.calidad.resultado}
                  color={lote.trazabilidad.calidad.resultado === 'aprobado' ? '#059669' : lote.trazabilidad.calidad.resultado === 'pendiente' ? '#D97706' : '#DC2626'}
                />
                <PropRow icon={User} label="Inspector" value={lote.trazabilidad.calidad.inspector} />
              </div>
              {proveedor && (
                <div>
                  <SectionLabel>Proveedor</SectionLabel>
                  <PropRow icon={Package} label="Nombre" value={proveedor.nombre} color="#2563EB" />
                  <PropRow icon={MapPin}  label="País"   value={proveedor.pais} />
                </div>
              )}
            </div>

            {/* Flow graph — takes remaining space, min-width:0 critical */}
            <div style={{ flex: 1, minWidth: 0, padding: 16 }}>
              <InternalFlowGraph
                key={lote.id}
                lote={lote}
                proveedor={proveedor}
                materiales={state.materiales}
                proveedores={state.proveedores}
              />
            </div>
          </div>

          {/* ── FOOTER: procesos activos ─── */}
          <div style={{
            borderTop: '1px solid #D1DEE8',
            padding: '10px 16px',
            background: '#F6F8FA',
            minWidth: 0,
          }}>
            <p style={{
              fontSize: 10, fontWeight: 700, color: '#8AA0B0',
              letterSpacing: '0.12em', margin: '0 0 8px',
              textTransform: 'uppercase',
            }}>
              Procesos activos
            </p>
            {/* Wrapping flex — chips reflow instead of overflow */}
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {visibleLotes.slice(0, 15).map((l) => {
                const active = selectedLote === l.id;
                const c = ESTADO_COLOR[l.estado] || '#8AA0B0';
                return (
                  <button
                    key={l.id}
                    onClick={() => setSelectedLote(l.id)}
                    style={{
                      display: 'inline-flex', alignItems: 'center', gap: 4,
                      padding: '3px 9px', borderRadius: 4, cursor: 'pointer',
                      background: active ? `${c}12` : 'transparent',
                      border: `1px solid ${active ? c : '#D1DEE8'}`,
                      color: active ? c : '#4A6070',
                      fontSize: 11, fontWeight: active ? 700 : 400,
                      transition: 'all 0.12s',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {l.id}
                    <span style={{ fontSize: 10, color: active ? c : '#8AA0B0', opacity: 0.8 }}>
                      · {l.estado}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}