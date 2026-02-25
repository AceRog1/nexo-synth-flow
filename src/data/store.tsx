import React, { createContext, useContext, useState, useCallback, useMemo } from 'react';
import type { NexoState, RolUsuario, Planificacion, AgentCatalogItem } from './types';
import { generateNexoData } from './generator';

interface NexoContextType {
  state: NexoState;
  setSucursalActiva: (id: string) => void;
  setRolActivo: (rol: RolUsuario) => void;
  updateState: (partial: Partial<NexoState>) => void;
  toggleAgente: (id: string) => void;
  setAgentesActivos: (ids: string[]) => void;
  addPlanificacion: (p: Planificacion) => void;
  setEstadoAgente: (id: string, estado: AgentCatalogItem['estado'], tareaActual?: string, informePendiente?: string) => void;
}

const NexoContext = createContext<NexoContextType | null>(null);

const initialData = generateNexoData();

export function NexoProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<NexoState>(initialData);

  const setSucursalActiva = useCallback((id: string) => {
    setState(prev => ({ ...prev, sucursalActiva: id }));
  }, []);

  const setRolActivo = useCallback((rol: RolUsuario) => {
    setState(prev => ({ ...prev, rolActivo: rol }));
  }, []);

  const updateState = useCallback((partial: Partial<NexoState>) => {
    setState(prev => ({ ...prev, ...partial }));
  }, []);

  const toggleAgente = useCallback((id: string) => {
    setState(prev => {
      const active = prev.agentesActivos.includes(id)
        ? prev.agentesActivos.filter(x => x !== id)
        : [...prev.agentesActivos, id];
      return { ...prev, agentesActivos: active };
    });
  }, []);

  const setAgentesActivos = useCallback((ids: string[]) => {
    setState(prev => ({ ...prev, agentesActivos: ids }));
  }, []);

  const addPlanificacion = useCallback((p: Planificacion) => {
    setState(prev => ({
      ...prev,
      planificaciones: [p, ...prev.planificaciones],
    }));
  }, []);

  const setEstadoAgente = useCallback((
    id: string,
    estado: AgentCatalogItem['estado'],
    tareaActual?: string,
    informePendiente?: string
  ) => {
    setState(prev => ({
      ...prev,
      agentesCatalogo: prev.agentesCatalogo.map(a =>
        a.id === id
          ? { ...a, estado, tareaActual: tareaActual ?? a.tareaActual, informePendiente: informePendiente ?? a.informePendiente }
          : a
      ),
    }));
  }, []);

  const value = useMemo(() => ({
    state,
    setSucursalActiva,
    setRolActivo,
    updateState,
    toggleAgente,
    setAgentesActivos,
    addPlanificacion,
    setEstadoAgente,
  }), [state, setSucursalActiva, setRolActivo, updateState, toggleAgente, setAgentesActivos, addPlanificacion, setEstadoAgente]);

  return <NexoContext.Provider value={value}>{children}</NexoContext.Provider>;
}

export function useNexo() {
  const ctx = useContext(NexoContext);
  if (!ctx) throw new Error('useNexo must be used within NexoProvider');
  return ctx;
}
