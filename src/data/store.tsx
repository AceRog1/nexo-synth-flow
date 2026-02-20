import React, { createContext, useContext, useState, useCallback, useMemo } from 'react';
import type { NexoState, RolUsuario } from './types';
import { generateNexoData } from './generator';

interface NexoContextType {
  state: NexoState;
  setSucursalActiva: (id: string) => void;
  setRolActivo: (rol: RolUsuario) => void;
  updateState: (partial: Partial<NexoState>) => void;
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

  const value = useMemo(() => ({ state, setSucursalActiva, setRolActivo, updateState }), [state, setSucursalActiva, setRolActivo, updateState]);

  return <NexoContext.Provider value={value}>{children}</NexoContext.Provider>;
}

export function useNexo() {
  const ctx = useContext(NexoContext);
  if (!ctx) throw new Error('useNexo must be used within NexoProvider');
  return ctx;
}
