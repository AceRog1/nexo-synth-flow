import { useEffect, useRef, useState, useCallback } from 'react';
import { Bot, Send, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

// ─── Types ───────────────────────────────────────────────────────────────────

interface AgenticStep {
  id: string;
  icon: string;
  label: string;
  detail?: string;
  agent?: string;
  status: 'pending' | 'running' | 'done';
  durationMs: number;
}

interface GestorMessage {
  id: string;
  role: 'user' | 'gestor';
  content: string;
  timestamp: Date;
  resumen?: string;
  accion?: string;
  agenteInvolucrado?: string;
  impacto?: string;
  evidencias?: string[];
  confianza?: number;
  isAgentic?: boolean;
  steps?: AgenticStep[];
  finalizado?: boolean;
  missionTitle?: string;
}

// ─── Data ────────────────────────────────────────────────────────────────────

const AGENTES_LABELS = [
  'Agente Producción',
  'Agente Compras',
  'Agente Inventario',
  'Agente de Tendencias',
];

const PREGUNTAS_INFORMATIVAS: {
  pregunta: string;
  respuesta: Omit<GestorMessage, 'id' | 'role' | 'timestamp'>;
}[] = [
  {
    pregunta: '¿Cuál es el estado del plan vigente y qué riesgos hay para el cierre del trimestre?',
    respuesta: {
      content: '',
      resumen:
        'El plan vigente (Plan Q2 2026) está al 78% de cumplimiento. Los principales riesgos son: región Sur al 70% de meta, pipeline en Negociación 15% por debajo del objetivo y tasa de cierre en 7.3% vs 8.1% del año anterior.',
      accion:
        'He solicitado al Agente de Tendencias un informe de pronóstico actualizado y al ServiceLevelAgent priorización de pedidos en riesgo. Recomendación: reforzar Sur con acciones comerciales.',
      agenteInvolucrado: 'Agente de Tendencias, ServiceLevelAgent',
      impacto:
        'Mejora estimada de OTIF +3–4 puntos, reducción de inventario en riesgo en S/ 12,000 y mayor probabilidad de cierre dentro del 92–96% de la meta.',
      evidencias: ['PLAN-002', 'FORECAST-Q2', 'EMBUDO-ACTUAL', 'PEDIDOS-RIESGO'],
      confianza: 87,
    },
  },
  {
    pregunta: 'Dame un resumen ejecutivo para la próxima reunión de dirección.',
    respuesta: {
      content: '',
      resumen:
        'Resumen ejecutivo: Plan Q2 2026 al 78% de meta (S/ 1,87M de S/ 2,4M). Pronóstico de cierre: S/ 2,31M (96%). Riesgos: Sur, pipeline en Negociación y tasa de cierre. Inventario en riesgo: S/ 185k; con acciones propuestas se reduciría en ~S/ 12–15k.',
      accion:
        'He generado un paquete de evidencias y un resumen listo para presentar. Puedo marcarlo como "enviado a dirección" en el timeline del Planificador.',
      agenteInvolucrado: 'Gestor (consolidación de todos los agentes)',
      impacto:
        'Documento listo. Incluye KPIs, pronósticos, alertas y próximos pasos con confianza media del 85–89%.',
      evidencias: ['PLAN-002', 'FORECAST-Q2', 'SIM-ESC-01', 'MRP-CRITICOS', 'ALERTAS-ACTIVAS'],
      confianza: 88,
    },
  },
];

interface AgenticFlowDef {
  pregunta: string;
  missionTitle: string;
  steps: Omit<AgenticStep, 'status'>[];
  resumen: string;
  accion: string;
  agenteInvolucrado: string;
  impacto: string;
  evidencias: string[];
  confianza: number;
}

const PREGUNTAS_AGENTIVAS: AgenticFlowDef[] = [
  {
    pregunta: 'Realizar pedido urgente de acero a Shanghai Steel Co. y gestionar todo el proceso',
    missionTitle: 'MISIÓN: Compra de emergencia — Shanghai Steel Co.',
    steps: [
      { id: 's1',  icon: '🧠', label: 'Analizando requerimientos de materiales',        detail: 'Consultando MRP y órdenes de producción abiertas para calcular volumen necesario...', agent: 'Gestor IA',            durationMs: 1800 },
      { id: 's2',  icon: '📦', label: 'Verificando stock actual',                        detail: 'Acero A36: 42 uds (mínimo 200). Déficit confirmado: 380 uds. Riesgo de parada: ALTO.',  agent: 'Agente Inventario',    durationMs: 1600 },
      { id: 's3',  icon: '🛒', label: 'Consultando historial de proveedores',            detail: 'Shanghai Steel Co. seleccionada — USD 1.24/kg, entrega 21 días, calificación 4.8/5.',   agent: 'Agente Compras',       durationMs: 2000 },
      { id: 's4',  icon: '🌐', label: 'Accediendo al portal B2B de Shanghai Steel Co.', detail: 'Autenticando sesión... Perfil verificado. Crédito disponible: USD 85,000.',               agent: 'Gestor IA',            durationMs: 1400 },
      { id: 's5',  icon: '📋', label: 'Generando RFQ-2026-0341',                         detail: 'Acero estructural A36 | 420 uds | Entrega solicitada: 25 días hábiles.',                  agent: 'Agente Compras',       durationMs: 2200 },
      { id: 's6',  icon: '✉️', label: 'Enviando email a procurement@shanghaisteel.cn',  detail: '"Dear Ms. Liu Wei, we are placing an urgent order for 420 units of A36 structural steel…" — Enviado con RFQ adjunto.', agent: 'Gestor IA', durationMs: 1800 },
      { id: 's7',  icon: '📨', label: 'Confirmación de recepción recibida',              detail: '"Your RFQ-2026-0341 has been received. A quote will be sent within 4 business hours."',  agent: 'Shanghai Steel Co.',   durationMs: 1200 },
      { id: 's8',  icon: '🗄️', label: 'Registrando OC-2026-0341 en sistema',            detail: 'Estado: Pendiente de confirmación. Monto estimado: USD 26,040. ETA: 17 Mar 2026.',        agent: 'Gestor IA',            durationMs: 1500 },
      { id: 's9',  icon: '🔔', label: 'Notificando plan de contingencia a producción',  detail: 'OP-0042 y OP-0038 pospuestas 3 días. Línea 3 reasignada a productos con stock.',          agent: 'Agente Producción',    durationMs: 1400 },
      { id: 's10', icon: '✅', label: 'Proceso completado — seguimiento activo',         detail: 'Alerta programada para respuesta de cotización en 4 horas. Todo registrado y trazado.',   agent: 'Gestor IA',            durationMs: 1000 },
    ],
    resumen: 'Pedido urgente de 420 uds de Acero A36 iniciado con Shanghai Steel Co. Se generó RFQ-2026-0341, se envió email a procurement@shanghaisteel.cn y se registró OC-2026-0341. Confirmación de recepción obtenida. ETA: 17 Mar 2026.',
    accion: 'Agente Compras coordinó la selección del proveedor. Agente Inventario confirmó el déficit. Agente Producción fue notificado para reasignar Línea 3 durante los próximos 3 días.',
    agenteInvolucrado: 'Agente Compras, Agente Inventario, Agente Producción',
    impacto: 'Riesgo de parada de producción reducido del 82% al 11%. Costo estimado: USD 26,040. Sin impacto en OTIF si la entrega llega en el plazo acordado.',
    evidencias: ['RFQ-2026-0341', 'OC-2026-0341', 'MRP-CRITICOS', 'STOCK-A36', 'EMAIL-SENT'],
    confianza: 91,
  },
  {
    pregunta: 'Coordinar todos los agentes para replanificar producción y maximizar OTIF esta semana',
    missionTitle: 'MISIÓN: Replanificación maestra — Semana 11',
    steps: [
      { id: 'r1',  icon: '🧠', label: 'Iniciando sesión de planificación maestra (MPS)',    detail: 'Cargando estado: 14 órdenes abiertas, 3 líneas activas, OTIF semanal en 74.2%.',                                     agent: 'Gestor IA',          durationMs: 1600 },
      { id: 'r2',  icon: '🏭', label: 'Leyendo órdenes y detectando cuellos de botella',    detail: 'Cuello de botella: Línea 2, soldadura (eficiencia 61%). OP-0042 bloqueada por falta de MAT-005.',                   agent: 'Agente Producción',  durationMs: 2000 },
      { id: 'r3',  icon: '📦', label: 'Mapeando disponibilidad de materias primas',         detail: 'MAT-001 ✅ 1,240 uds | MAT-002 ⚠️ 380 uds | MAT-005 ❌ 42 uds. Redistribución posible desde Callao.',              agent: 'Agente Inventario',  durationMs: 1800 },
      { id: 'r4',  icon: '📈', label: 'Consultando forecast semana 11',                     detail: 'PS-200 +18% | TE-400 +9% | TK-500 estable. Prioridad de producción actualizada.',                                   agent: 'Agente Tendencias',  durationMs: 1700 },
      { id: 'r5',  icon: '🔄', label: 'Generando escenarios A, B y C de replanificación',  detail: 'Esc. A: maximizar volumen | Esc. B: maximizar OTIF | Esc. C: minimizar costo. Simulando...',                        agent: 'Gestor IA',          durationMs: 2400 },
      { id: 'r6',  icon: '⚖️', label: 'Evaluando ROI y OTIF de cada escenario',            detail: 'Esc. A → OTIF 79% / ROI +S/8k | Esc. B → OTIF 88% / ROI +S/14k ✅ | Esc. C → OTIF 76% / ROI +S/11k.',           agent: 'Gestor IA',          durationMs: 2000 },
      { id: 'r7',  icon: '✅', label: 'Escenario B seleccionado — mayor OTIF + ROI óptimo', detail: 'Nueva secuencia: OP-0038 → OP-0045 → OP-0042. Turno extra Línea 2 jueves y viernes.',                               agent: 'Gestor IA',          durationMs: 1400 },
      { id: 'r8',  icon: '🏭', label: 'Aplicando nueva secuencia en Líneas 1, 2 y 3',      detail: 'Plan actualizado en sistema MES. Supervisores notificados vía app. Efectivo desde mañana 06:00.',                    agent: 'Agente Producción',  durationMs: 1800 },
      { id: 'r9',  icon: '🛒', label: 'Gestionando restock urgente MAT-002 desde Callao',  detail: 'Transferencia interna aprobada: 200 uds MAT-002 Callao → Lima. Transporte hoy 15:00.',                               agent: 'Agente Compras',     durationMs: 1600 },
      { id: 'r10', icon: '🔔', label: 'Notificando a planta, logística y dirección',        detail: '3 supervisores, Jefe de Logística y Dashboard de Dirección actualizados en tiempo real.',                            agent: 'Gestor IA',          durationMs: 1200 },
      { id: 'r11', icon: '📊', label: 'Plan maestro actualizado — OTIF proyectado: 87.6%', detail: 'Mejora de +13.4 puntos vs estado inicial. Monitoreo cada 2 horas activado.',                                         agent: 'Gestor IA',          durationMs: 1000 },
    ],
    resumen: 'Replanificación completa ejecutada en las 3 líneas. Escenario B seleccionado: nueva secuencia OP-0038 → OP-0045 → OP-0042, turno extra Línea 2 (Jue-Vie), restock urgente de MAT-002 desde Callao.',
    accion: 'Los 4 agentes actuaron en paralelo. Producción: nueva secuencia y turno extra. Inventario: mapeó disponibilidad. Tendencias: actualizó prioridades. Compras: gestionó restock crítico.',
    agenteInvolucrado: 'Agente Producción, Agente Inventario, Agente Tendencias, Agente Compras',
    impacto: 'OTIF proyectado semana 11: 87.6% (+13.4 pts). ROI del plan: +S/ 14,000. Costo turno extra: S/ 12,000. Beneficio neto: +S/ 2,000 + reducción de penalizaciones ~S/ 8,500.',
    evidencias: ['MPS-W11', 'ESC-B-SIM', 'MES-UPDATE', 'TRANSFER-MAT002', 'NOTIF-PLANTA'],
    confianza: 93,
  },
];

// ─── Helpers ─────────────────────────────────────────────────────────────────

function getRespuestaInformativa(prompt: string) {
  return PREGUNTAS_INFORMATIVAS.find(
    (p) => p.pregunta.toLowerCase().trim() === prompt.toLowerCase().trim()
  ) ?? null;
}

function getFlujuAgentivo(prompt: string): AgenticFlowDef | null {
  return PREGUNTAS_AGENTIVAS.find(
    (p) => p.pregunta.toLowerCase().trim() === prompt.toLowerCase().trim()
  ) ?? null;
}

// ─── Agent palette ────────────────────────────────────────────────────────────
// All colors chosen to work on both light and dark `bg-secondary` backgrounds.
// accent/border use semi-transparent so they adapt; text uses bright-enough hues.

const AGENT_STYLES: Record<string, { accent: string; accentBg: string; accentBorder: string; dot: string; glow: string }> = {
  'Gestor IA':           { accent: '#7c7fff', accentBg: 'rgba(124,127,255,0.12)', accentBorder: 'rgba(124,127,255,0.35)', dot: '#7c7fff', glow: 'rgba(124,127,255,0.3)' },
  'Agente Inventario':   { accent: '#22b4f5', accentBg: 'rgba(34,180,245,0.10)', accentBorder: 'rgba(34,180,245,0.35)',  dot: '#22b4f5', glow: 'rgba(34,180,245,0.28)' },
  'Agente Compras':      { accent: '#f5a623', accentBg: 'rgba(245,166,35,0.10)', accentBorder: 'rgba(245,166,35,0.35)',  dot: '#f5a623', glow: 'rgba(245,166,35,0.28)' },
  'Agente Producción':   { accent: '#ff6b6b', accentBg: 'rgba(255,107,107,0.10)', accentBorder: 'rgba(255,107,107,0.35)', dot: '#ff6b6b', glow: 'rgba(255,107,107,0.28)' },
  'Agente Tendencias':   { accent: '#c77dff', accentBg: 'rgba(199,125,255,0.10)', accentBorder: 'rgba(199,125,255,0.35)', dot: '#c77dff', glow: 'rgba(199,125,255,0.28)' },
  'Shanghai Steel Co.':  { accent: '#2dd4a0', accentBg: 'rgba(45,212,160,0.10)', accentBorder: 'rgba(45,212,160,0.35)',  dot: '#2dd4a0', glow: 'rgba(45,212,160,0.28)' },
};
const DEFAULT_STYLE = AGENT_STYLES['Gestor IA'];
function getAgentStyle(agent?: string) {
  return (agent && AGENT_STYLES[agent]) ? AGENT_STYLES[agent] : DEFAULT_STYLE;
}

// ─── Shared CSS injected once ─────────────────────────────────────────────────

const KEYFRAMES = `
  @keyframes oc-pulse   { 0%,100%{opacity:1} 50%{opacity:0.25} }
  @keyframes oc-spin    { to{transform:rotate(360deg)} }
  @keyframes oc-bounce  { 0%,80%,100%{transform:translateY(0);opacity:0.35} 40%{transform:translateY(-4px);opacity:1} }
  @keyframes oc-fadein  { from{opacity:0;transform:translateY(5px)} to{opacity:1;transform:translateY(0)} }
`;

// ─── Agentic Flow View ────────────────────────────────────────────────────────

function AgenticFlowView({ msg }: { msg: GestorMessage }) {
  const steps = msg.steps ?? [];
  const doneCount = steps.filter((s) => s.status === 'done').length;
  const total = steps.length;
  const progress = total > 0 ? (doneCount / total) * 100 : 0;
  const isComplete = !!msg.finalizado;

  // Accent for the header follows whichever agent is currently running, else default
  const runningStep = steps.find((s) => s.status === 'running');
  const headerStyle = getAgentStyle(runningStep?.agent);

  return (
    <div style={{ minWidth: 0 }}>
      <style>{KEYFRAMES}</style>

      {/* ── Mission header ── */}
      <div style={{
        background: isComplete
          ? 'rgba(45,212,160,0.08)'
          : headerStyle.accentBg,
        border: `1px solid ${isComplete ? 'rgba(45,212,160,0.3)' : headerStyle.accentBorder}`,
        borderRadius: '10px',
        padding: '9px 12px 8px',
        marginBottom: '10px',
      }}>
        {/* Status + counter */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '7px', marginBottom: '6px' }}>
          {isComplete ? (
            <>
              <span style={{ fontSize: '11px', color: '#2dd4a0', fontWeight: 700 }}>✓</span>
              <span style={{ fontSize: '10px', color: '#2dd4a0', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                Completado
              </span>
            </>
          ) : (
            <>
              <div style={{
                width: '7px', height: '7px', borderRadius: '50%',
                background: headerStyle.accent,
                boxShadow: `0 0 7px ${headerStyle.glow}`,
                animation: 'oc-pulse 1.4s ease-in-out infinite', flexShrink: 0,
              }} />
              <span style={{ fontSize: '10px', color: headerStyle.accent, fontWeight: 700, letterSpacing: '0.07em', textTransform: 'uppercase' }}>
                Ejecutando
              </span>
            </>
          )}
          <span style={{ marginLeft: 'auto', fontSize: '10px', color: 'var(--muted-foreground)', fontWeight: 600 }}>
            {doneCount}/{total}
          </span>
        </div>

        {/* Title — uses theme foreground so it's readable in both modes */}
        <div style={{
          fontSize: '12px', fontWeight: 700, color: 'var(--foreground)',
          marginBottom: '8px', letterSpacing: '0.01em', lineHeight: '1.3',
        }}>
          {msg.missionTitle}
        </div>

        {/* Progress bar */}
        <div style={{ height: '4px', background: 'rgba(128,128,128,0.18)', borderRadius: '99px', overflow: 'hidden' }}>
          <div style={{
            height: '100%',
            width: `${progress}%`,
            background: isComplete
              ? 'linear-gradient(90deg, #2dd4a0, #22b4f5)'
              : `linear-gradient(90deg, ${headerStyle.accent}, ${headerStyle.dot})`,
            borderRadius: '99px',
            transition: 'width 0.55s cubic-bezier(0.4,0,0.2,1)',
            boxShadow: `0 0 6px ${isComplete ? 'rgba(45,212,160,0.5)' : headerStyle.glow}`,
          }} />
        </div>
      </div>

      {/* ── Steps list ── */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', position: 'relative' }}>
        {/* Vertical guide line */}
        <div style={{
          position: 'absolute', left: '13px', top: '12px', bottom: '12px', width: '1px',
          background: 'linear-gradient(180deg, rgba(128,128,128,0.25) 0%, rgba(128,128,128,0.04) 100%)',
          zIndex: 0, pointerEvents: 'none',
        }} />

        {steps.map((step, idx) => {
          const a = getAgentStyle(step.agent);
          const isRunning = step.status === 'running';
          const isDone    = step.status === 'done';
          const isPending = step.status === 'pending';

          return (
            <div
              key={step.id}
              style={{
                display: 'flex', gap: '8px', alignItems: 'flex-start',
                position: 'relative', zIndex: 1,
                opacity: isPending ? 0.28 : 1,
                transition: 'opacity 0.4s ease',
              }}
            >
              {/* Circle node */}
              <div style={{
                width: '20px', height: '20px', borderRadius: '50%', flexShrink: 0,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: isDone ? 'rgba(45,212,160,0.15)' : isRunning ? a.accentBg : 'rgba(128,128,128,0.10)',
                border: `1.5px solid ${isDone ? 'rgba(45,212,160,0.55)' : isRunning ? a.accentBorder : 'rgba(128,128,128,0.2)'}`,
                boxShadow: isRunning ? `0 0 10px ${a.glow}` : 'none',
                transition: 'all 0.3s ease',
              }}>
                {isDone
                  ? <span style={{ fontSize: '10px', color: '#2dd4a0', fontWeight: 800, lineHeight: 1 }}>✓</span>
                  : isRunning
                  ? <span style={{ display: 'inline-block', animation: 'oc-spin 0.85s linear infinite', color: a.accent, fontSize: '12px', lineHeight: 1 }}>↻</span>
                  : <span style={{ fontSize: '8px', color: 'var(--muted-foreground)', fontWeight: 600 }}>{idx + 1}</span>
                }
              </div>

              {/* Step card */}
              <div style={{
                flex: 1, minWidth: 0,
                background: isRunning ? a.accentBg : 'transparent',
                border: isRunning ? `1px solid ${a.accentBorder}` : '1px solid transparent',
                borderRadius: '8px',
                padding: isRunning ? '7px 10px 8px' : isDone ? '3px 2px' : '2px 0',
                transition: 'all 0.3s cubic-bezier(0.4,0,0.2,1)',
                boxShadow: isRunning ? `0 2px 14px ${a.glow}` : 'none',
                marginBottom: '1px',
              }}>
                {/* Label + agent badge */}
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '5px', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '12px', lineHeight: '1.2', flexShrink: 0 }}>{step.icon}</span>
                  <span style={{
                    fontSize: '11px', flex: 1, lineHeight: '1.35',
                    fontWeight: isRunning ? 600 : 500,
                    // Use theme foreground for running/done; muted for pending (handled by parent opacity)
                    color: isRunning
                      ? a.accent
                      : isDone
                      ? 'var(--foreground)'
                      : 'var(--foreground)',
                  }}>
                    {step.label}
                  </span>
                  {step.agent && (isRunning || isDone) && (
                    <span style={{
                      fontSize: '8px', fontWeight: 700, whiteSpace: 'nowrap', flexShrink: 0,
                      padding: '2px 7px', borderRadius: '99px',
                      background: a.accentBg,
                      color: a.accent,
                      border: `1px solid ${a.accentBorder}`,
                    }}>
                      {step.agent}
                    </span>
                  )}
                </div>

                {/* Detail text */}
                {(isRunning || isDone) && step.detail && (
                  <p style={{
                    fontSize: '10px', lineHeight: '1.5', margin: '4px 0 0',
                    color: 'var(--muted-foreground)',
                    fontStyle: isRunning ? 'italic' : 'normal',
                  }}>
                    {step.detail}
                  </p>
                )}

                {/* Thinking dots */}
                {isRunning && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginTop: '6px' }}>
                    <span style={{ fontSize: '9px', color: a.accent, opacity: 0.7, letterSpacing: '0.05em' }}>procesando</span>
                    {[0, 180, 360].map((delay) => (
                      <div key={delay} style={{
                        width: '4px', height: '4px', borderRadius: '50%',
                        background: a.dot,
                        animation: `oc-bounce 1.1s ease-in-out infinite`,
                        animationDelay: `${delay}ms`,
                      }} />
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* ── Final summary card ── */}
      {isComplete && (
        <div style={{
          marginTop: '14px',
          background: 'rgba(45,212,160,0.07)',
          border: '1px solid rgba(45,212,160,0.22)',
          borderRadius: '10px',
          padding: '12px 13px',
          display: 'flex', flexDirection: 'column', gap: '10px',
          animation: 'oc-fadein 0.45s ease',
        }}>
          {/* Success header */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
            <div style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#2dd4a0', boxShadow: '0 0 7px rgba(45,212,160,0.6)', flexShrink: 0 }} />
            <span style={{ fontSize: '10px', fontWeight: 700, color: '#2dd4a0', letterSpacing: '0.07em', textTransform: 'uppercase' }}>
              Misión completada con éxito
            </span>
          </div>

          {/* Resumen */}
          {msg.resumen && (
            <div>
              <div style={{ fontSize: '9px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.09em', color: '#7c7fff', marginBottom: '4px' }}>
                ✦ Resumen
              </div>
              <p style={{ fontSize: '11px', color: 'var(--foreground)', margin: 0, lineHeight: '1.6' }}>{msg.resumen}</p>
            </div>
          )}

          {/* Coordinacion */}
          {msg.accion && (
            <div>
              <div style={{ fontSize: '9px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.09em', color: 'var(--muted-foreground)', marginBottom: '4px' }}>
                Coordinación de agentes
              </div>
              <p style={{ fontSize: '11px', color: 'var(--muted-foreground)', margin: 0, lineHeight: '1.6' }}>{msg.accion}</p>
            </div>
          )}

          {/* Impacto */}
          {msg.impacto && (
            <div style={{
              background: 'rgba(255,107,107,0.07)', border: '1px solid rgba(255,107,107,0.2)',
              borderRadius: '7px', padding: '8px 10px',
            }}>
              <div style={{ fontSize: '9px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.09em', color: '#ff6b6b', marginBottom: '4px' }}>
                Impacto estimado
              </div>
              <p style={{ fontSize: '11px', color: 'var(--foreground)', margin: 0, lineHeight: '1.6' }}>{msg.impacto}</p>
            </div>
          )}

          {/* Evidencias */}
          {msg.evidencias && msg.evidencias.length > 0 && (
            <div>
              <div style={{ fontSize: '9px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.09em', color: 'var(--muted-foreground)', marginBottom: '5px' }}>
                Trazabilidad
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                {msg.evidencias.map((e) => (
                  <span key={e} style={{
                    fontSize: '9px', fontFamily: 'monospace', fontWeight: 700,
                    padding: '2px 8px', borderRadius: '5px',
                    background: 'rgba(124,127,255,0.12)', color: '#7c7fff',
                    border: '1px solid rgba(124,127,255,0.28)',
                  }}>{e}</span>
                ))}
              </div>
            </div>
          )}

          {/* Confianza */}
          {typeof msg.confianza === 'number' && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', paddingTop: '8px', borderTop: '1px solid rgba(128,128,128,0.15)' }}>
              <span style={{ fontSize: '10px', color: 'var(--muted-foreground)', whiteSpace: 'nowrap' }}>Confianza del sistema</span>
              <div style={{ flex: 1, height: '5px', background: 'rgba(128,128,128,0.18)', borderRadius: '99px', overflow: 'hidden' }}>
                <div style={{
                  height: '100%', width: `${msg.confianza}%`,
                  background: 'linear-gradient(90deg, #7c7fff, #c77dff)',
                  borderRadius: '99px',
                  boxShadow: '0 0 6px rgba(124,127,255,0.4)',
                }} />
              </div>
              <span style={{ fontSize: '11px', fontWeight: 700, color: '#7c7fff', minWidth: '34px', textAlign: 'right' }}>
                {msg.confianza}%
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─── Informative bubble ───────────────────────────────────────────────────────

function InformativeBubble({ msg }: { msg: GestorMessage }) {
  if (msg.content) {
    return <p style={{ fontSize: '12px', margin: 0, color: 'var(--foreground)', lineHeight: '1.55' }}>{msg.content}</p>;
  }

  return (
    <div style={{ fontSize: '12px', display: 'flex', flexDirection: 'column', gap: '9px' }}>
      {msg.resumen && (
        <div>
          <div style={{ fontSize: '9px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.09em', color: '#7c7fff', marginBottom: '4px' }}>
            ✦ Resumen
          </div>
          <p style={{ margin: 0, lineHeight: '1.6', color: 'var(--foreground)' }}>{msg.resumen}</p>
        </div>
      )}
      {msg.accion && (
        <div>
          <div style={{ fontSize: '9px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.09em', color: 'var(--muted-foreground)', marginBottom: '4px' }}>
            Acción del Gestor
          </div>
          <p style={{ margin: 0, lineHeight: '1.6', color: 'var(--foreground)' }}>{msg.accion}</p>
        </div>
      )}
      {msg.agenteInvolucrado && (
        <div>
          <div style={{ fontSize: '9px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.09em', color: 'var(--muted-foreground)', marginBottom: '4px' }}>
            Agente involucrado
          </div>
          <p style={{ margin: 0, lineHeight: '1.6', color: 'var(--foreground)' }}>{msg.agenteInvolucrado}</p>
        </div>
      )}
      {msg.impacto && (
        <div style={{ background: 'rgba(255,107,107,0.07)', border: '1px solid rgba(255,107,107,0.2)', borderRadius: '7px', padding: '7px 10px' }}>
          <div style={{ fontSize: '9px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.09em', color: '#ff6b6b', marginBottom: '4px' }}>
            Impacto
          </div>
          <p style={{ margin: 0, lineHeight: '1.6', color: 'var(--foreground)' }}>{msg.impacto}</p>
        </div>
      )}
      {msg.evidencias && msg.evidencias.length > 0 && (
        <div>
          <div style={{ fontSize: '9px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.09em', color: 'var(--muted-foreground)', marginBottom: '5px' }}>
            Evidencias
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
            {msg.evidencias.map((e) => (
              <span key={e} style={{
                fontSize: '9px', fontFamily: 'monospace', fontWeight: 700,
                padding: '2px 8px', borderRadius: '5px',
                background: 'rgba(124,127,255,0.12)', color: '#7c7fff',
                border: '1px solid rgba(124,127,255,0.28)',
              }}>{e}</span>
            ))}
          </div>
        </div>
      )}
      {typeof msg.confianza === 'number' && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', paddingTop: '6px', borderTop: '1px solid rgba(128,128,128,0.15)' }}>
          <span style={{ fontSize: '10px', color: 'var(--muted-foreground)', whiteSpace: 'nowrap' }}>Confianza</span>
          <div style={{ flex: 1, height: '4px', background: 'rgba(128,128,128,0.18)', borderRadius: '99px', overflow: 'hidden' }}>
            <div style={{ height: '100%', width: `${msg.confianza}%`, background: 'linear-gradient(90deg, #7c7fff, #c77dff)', borderRadius: '99px' }} />
          </div>
          <span style={{ fontSize: '11px', fontWeight: 700, color: '#7c7fff' }}>{msg.confianza}%</span>
        </div>
      )}
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function Orchestrator() {
  const [messages, setMessages] = useState<GestorMessage[]>([
    {
      id: '0', role: 'gestor', timestamp: new Date(),
      content: 'Hola, soy el Gestor IA de NEXO. Tengo visibilidad completa sobre operaciones, forecast, inventarios y agentes. Cuéntame qué quieres lograr y decidiré si lo resuelvo directamente o coordino a los agentes especializados para ejecutarlo.',
    },
  ]);
  const [input, setInput]       = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const bottomRef               = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  // ── Agentic flow runner ───────────────────────────────────────────────────
  const runAgenticFlow = useCallback((messageId: string, flow: AgenticFlowDef) => {
    const initialSteps: AgenticStep[] = flow.steps.map((s) => ({ ...s, status: 'pending' as const }));
    setMessages((prev) => prev.map((m) => m.id === messageId ? { ...m, steps: initialSteps } : m));

    let cumulative = 400;
    flow.steps.forEach((stepDef, index) => {
      const runAt = cumulative;
      setTimeout(() => {
        setMessages((prev) => prev.map((m) =>
          m.id !== messageId ? m
            : { ...m, steps: (m.steps ?? []).map((s, i) => i === index ? { ...s, status: 'running' as const } : s) }
        ));
      }, runAt);
      cumulative += stepDef.durationMs;
      const doneAt = cumulative;
      setTimeout(() => {
        setMessages((prev) => prev.map((m) =>
          m.id !== messageId ? m
            : { ...m, steps: (m.steps ?? []).map((s, i) => i === index ? { ...s, status: 'done' as const } : s) }
        ));
      }, doneAt);
      cumulative += 250;
    });

    setTimeout(() => {
      setMessages((prev) => prev.map((m) => m.id !== messageId ? m : {
        ...m, finalizado: true,
        resumen: flow.resumen, accion: flow.accion,
        agenteInvolucrado: flow.agenteInvolucrado,
        impacto: flow.impacto, evidencias: flow.evidencias, confianza: flow.confianza,
      }));
      setIsTyping(false);
    }, cumulative + 600);
  }, []);

  // ── Send handler ──────────────────────────────────────────────────────────
  const handleSend = useCallback((text?: string) => {
    const messageText = (text ?? input).trim();
    if (!messageText || isTyping) return;

    const userMsg: GestorMessage = {
      id: Date.now().toString(), role: 'user', content: messageText, timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMsg]);
    if (!text) setInput('');
    setIsTyping(true);

    const agenticFlow  = getFlujuAgentivo(messageText);
    const informativa  = getRespuestaInformativa(messageText);

    if (agenticFlow) {
      const msgId = (Date.now() + 1).toString();
      setTimeout(() => {
        setMessages((prev) => [...prev, {
          id: msgId, role: 'gestor', content: '', timestamp: new Date(),
          isAgentic: true, steps: [], finalizado: false, missionTitle: agenticFlow.missionTitle,
        }]);
        runAgenticFlow(msgId, agenticFlow);
      }, 550);
    } else if (informativa) {
      setTimeout(() => {
        setMessages((prev) => [...prev, {
          id: (Date.now() + 1).toString(), role: 'gestor', content: '',
          timestamp: new Date(), ...informativa.respuesta,
        }]);
        setIsTyping(false);
      }, 1300 + Math.random() * 600);
    } else {
      setTimeout(() => {
        setMessages((prev) => [...prev, {
          id: (Date.now() + 1).toString(), role: 'gestor', content: '', timestamp: new Date(),
          resumen: 'He analizado la información disponible relacionada con tu solicitud.',
          accion: `He delegado parte del análisis a ${AGENTES_LABELS[Math.floor(Math.random() * AGENTES_LABELS.length)]}.`,
          agenteInvolucrado: AGENTES_LABELS[Math.floor(Math.random() * AGENTES_LABELS.length)],
          impacto: 'Impacto estimado: mejora en OTIF de +2–4 puntos y reducción de inventario entre S/ 8,000 y S/ 15,000.',
          evidencias: ['PLAN-002', 'FORECAST-Q2', 'SIM-ESC-01'],
          confianza: 80 + Math.round(Math.random() * 10),
        }]);
        setIsTyping(false);
      }, 1400 + Math.random() * 800);
    }
  }, [input, isTyping, runAgenticFlow]);

  const allQuestions = [
    ...PREGUNTAS_INFORMATIVAS.map((p) => ({ pregunta: p.pregunta, tipo: 'info' as const })),
    ...PREGUNTAS_AGENTIVAS.map((p)     => ({ pregunta: p.pregunta, tipo: 'agentico' as const })),
  ];

  return (
    <div className="flex flex-col h-[calc(100vh-6rem)] nexo-card p-0 overflow-hidden">

      {/* ── Header ── */}
      <div className="flex items-center justify-between border-b px-4 py-3 bg-card shrink-0">
        <div className="flex items-center gap-3">
          <div
            className="flex h-9 w-9 items-center justify-center rounded-lg"
            style={{ background: 'linear-gradient(135deg, #7c7fff 0%, #c77dff 100%)', boxShadow: '0 2px 10px rgba(124,127,255,0.35)' }}
          >
            <Bot className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="text-sm font-semibold">Gestor IA</h1>
            <p className="text-[11px] text-muted-foreground">Hub central de coordinación con los agentes de NEXO</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#2dd4a0', boxShadow: '0 0 6px rgba(45,212,160,0.7)', animation: 'oc-pulse 2s ease-in-out infinite' }} />
          <span className="text-[10px] text-muted-foreground font-medium">4 agentes activos</span>
        </div>
      </div>

      {/* ── Messages ── */}
      <div className="flex-1 overflow-y-auto px-4 py-3 min-h-0">
        <div className="flex flex-col gap-4">
          {messages.map((msg) => (
            <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>

              {msg.role === 'gestor' && (
                <div style={{
                  width: '26px', height: '26px', borderRadius: '50%', flexShrink: 0,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  marginRight: '8px', marginTop: '2px',
                  background: 'linear-gradient(135deg, #7c7fff, #c77dff)',
                  boxShadow: '0 2px 8px rgba(124,127,255,0.4)',
                }}>
                  <Bot style={{ width: '13px', height: '13px', color: 'white' }} />
                </div>
              )}

              <div
                className={`rounded-xl ${msg.role === 'user'
                  ? 'bg-primary text-primary-foreground px-3 py-2 text-xs max-w-[78%]'
                  : 'bg-secondary px-3 py-3'
                }`}
                style={{
                  maxWidth: msg.isAgentic ? '96%' : '88%',
                  minWidth: msg.isAgentic ? '290px' : undefined,
                }}
              >
                {msg.isAgentic
                  ? <AgenticFlowView msg={msg} />
                  : <InformativeBubble msg={msg} />
                }
              </div>
            </div>
          ))}

          {/* Typing dots — only when not already showing an agentic card */}
          {isTyping && !messages.some((m) => m.isAgentic && !m.finalizado) && (
            <div className="flex justify-start">
              <div style={{
                width: '26px', height: '26px', borderRadius: '50%', flexShrink: 0,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                marginRight: '8px',
                background: 'linear-gradient(135deg, #7c7fff, #c77dff)',
              }}>
                <Bot style={{ width: '13px', height: '13px', color: 'white' }} />
              </div>
              <div className="rounded-xl bg-secondary px-3 py-2.5 flex items-center gap-1">
                {[0, 160, 320].map((delay) => (
                  <div key={delay} style={{
                    width: '5px', height: '5px', borderRadius: '50%',
                    background: '#7c7fff',
                    animation: `oc-bounce 1.1s ease-in-out infinite`,
                    animationDelay: `${delay}ms`,
                  }} />
                ))}
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>
      </div>

      {/* ── Input area — always mounted, never disappears ── */}
      <div className="border-t px-4 py-3 bg-card/80 backdrop-blur-sm shrink-0" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>

        {/* Suggested questions */}
        <div>
          <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest mb-2">
            Preguntas sugeridas
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            {allQuestions.map(({ pregunta, tipo }) => (
              <button
                key={pregunta}
                type="button"
                onClick={() => handleSend(pregunta)}
                disabled={isTyping}
                title={pregunta}
                className="rounded-lg text-[11px] text-left transition-all max-w-full truncate disabled:opacity-40 disabled:cursor-not-allowed"
                style={{
                  padding: '5px 10px',
                  border: tipo === 'agentico'
                    ? '1px solid rgba(124,127,255,0.35)'
                    : '1px solid rgba(128,128,128,0.25)',
                  background: tipo === 'agentico'
                    ? 'rgba(124,127,255,0.08)'
                    : 'transparent',
                  color: tipo === 'agentico'
                    ? '#7c7fff'
                    : 'var(--muted-foreground)',
                  fontWeight: tipo === 'agentico' ? 600 : 400,
                }}
              >
                {tipo === 'agentico' && <span style={{ marginRight: '4px' }}>⚡</span>}
                {pregunta.length > 58 ? pregunta.slice(0, 58) + '…' : pregunta}
              </button>
            ))}
          </div>
          <p className="text-[9px] text-muted-foreground mt-1.5">
            ⚡ Acción agentiva — el Gestor coordina agentes y ejecuta en tiempo real
          </p>
        </div>

        {/* Text input */}
        <form
          onSubmit={(e) => { e.preventDefault(); handleSend(); }}
          style={{ display: 'flex', gap: '8px' }}
        >
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Pide algo al Gestor IA..."
            className="text-xs"
            disabled={isTyping}
          />
          <Button
            type="submit" size="sm"
            disabled={isTyping || !input.trim()}
            style={{ flexShrink: 0, gap: '6px' }}
          >
            {isTyping
              ? <Loader2 className="h-3.5 w-3.5 animate-spin" />
              : <Send className="h-3.5 w-3.5" />
            }
            {isTyping ? 'Procesando' : 'Enviar'}
          </Button>
        </form>
      </div>
    </div>
  );
}