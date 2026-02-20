import { useNexo } from '@/data/store';
import { Bot, Send } from 'lucide-react';
import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import type { AgentState } from '@/data/types';

function AgentPage({ tipoAgente, titulo, icono }: { tipoAgente: AgentState['tipo']; titulo: string; icono: string }) {
  const { state } = useNexo();
  const agent = state.agentes.find(a => a.tipo === tipoAgente);
  const [query, setQuery] = useState('');
  const [response, setResponse] = useState('');

  if (!agent) return null;

  const handleQuery = () => {
    if (!query.trim()) return;
    setResponse(`Análisis del agente ${agent.nombre}: Se identificaron ${agent.riesgosMonitoreados} riesgos activos. Basado en la consulta "${query}", se recomienda revisar las órdenes prioritarias y considerar acciones preventivas. Confianza: 85%.`);
    setQuery('');
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-bold flex items-center gap-2"><Bot className="h-5 w-5 text-nexo-ia" /> {titulo}</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Agente autónomo especializado</p>
      </div>

      <div className="grid grid-cols-4 gap-4">
        <div className="nexo-card p-3 text-center">
          <span className="text-[10px] text-muted-foreground">Estado</span>
          <p className="text-sm font-semibold capitalize text-nexo-ia mt-1">{agent.estado}</p>
        </div>
        <div className="nexo-card p-3 text-center">
          <span className="text-[10px] text-muted-foreground">Riesgos</span>
          <p className="text-xl font-bold mt-1">{agent.riesgosMonitoreados}</p>
        </div>
        <div className="nexo-card p-3 text-center">
          <span className="text-[10px] text-muted-foreground">Decisiones</span>
          <p className="text-xl font-bold mt-1">{agent.decisiones.length}</p>
        </div>
        <div className="nexo-card p-3 text-center">
          <span className="text-[10px] text-muted-foreground">Última actividad</span>
          <p className="text-sm font-semibold mt-1">{agent.decisiones[0]?.fecha || '—'}</p>
        </div>
      </div>

      <div className="nexo-card p-4">
        <h3 className="text-sm font-semibold mb-2">Última Recomendación</h3>
        <p className="text-xs bg-nexo-ia/5 border border-nexo-ia/20 rounded-lg p-3">{agent.ultimaRecomendacion}</p>
      </div>

      <div className="nexo-card p-4">
        <h3 className="text-sm font-semibold mb-3">Historial de Decisiones</h3>
        <div className="flex flex-col gap-2">
          {agent.decisiones.map((d, i) => (
            <div key={i} className="flex items-center justify-between py-2 px-3 rounded-lg hover:bg-accent/50 text-xs">
              <span className="text-muted-foreground w-24">{d.fecha}</span>
              <span className="flex-1">{d.accion}</span>
              <span className={`font-medium ${d.resultado === 'Ejecutado' ? 'text-nexo-ia' : 'text-nexo-warning'}`}>{d.resultado}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="nexo-card p-4">
        <h3 className="text-sm font-semibold mb-3">Consulta Contextual</h3>
        <form onSubmit={(e) => { e.preventDefault(); handleQuery(); }} className="flex gap-2">
          <Input value={query} onChange={e => setQuery(e.target.value)} placeholder={`Pregunta al ${agent.nombre}...`} className="h-9 text-xs" />
          <Button type="submit" size="sm" className="h-9 gap-1.5"><Send className="h-3.5 w-3.5" /> Consultar</Button>
        </form>
        {response && <p className="text-xs mt-3 p-3 bg-secondary rounded-lg">{response}</p>}
      </div>
    </div>
  );
}

export function AgenteProduccion() { return <AgentPage tipoAgente="produccion" titulo="Agente Producción" icono="factory" />; }
export function AgenteCompras() { return <AgentPage tipoAgente="compras" titulo="Agente Compras" icono="shopping-bag" />; }
export function AgenteInventario() { return <AgentPage tipoAgente="inventario" titulo="Agente Inventario" icono="package-search" />; }
