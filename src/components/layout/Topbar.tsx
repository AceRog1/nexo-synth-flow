import { Building2, User, Activity, Play, MessageSquare, PanelLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useNexo } from '@/data/store';
import { useSidebar } from '@/components/ui/sidebar';
import type { RolUsuario } from '@/data/types';

interface TopbarProps {
  onToggleChat: () => void;
  chatOpen: boolean;
}

export function Topbar({ onToggleChat, chatOpen }: TopbarProps) {
  const { state, setSucursalActiva, setRolActivo } = useNexo();
  const { toggleSidebar } = useSidebar();

  return (
    <header className="sticky top-0 z-50 flex h-14 shrink-0 items-center justify-between border-b bg-card px-4 gap-4">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={toggleSidebar}>
          <PanelLeft className="h-4 w-4" />
        </Button>

        <div className="flex items-center gap-2">
          <Building2 className="h-4 w-4 text-muted-foreground" />
          <Select value={state.sucursalActiva} onValueChange={setSucursalActiva}>
            <SelectTrigger className="h-8 w-48 text-xs border-0 bg-secondary">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {state.sucursales.map(s => (
                <SelectItem key={s.id} value={s.id} className="text-xs">{s.nombre}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center gap-2">
          <User className="h-4 w-4 text-muted-foreground" />
          <Select value={state.rolActivo} onValueChange={(v) => setRolActivo(v as RolUsuario)}>
            <SelectTrigger className="h-8 w-36 text-xs border-0 bg-secondary">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="admin" className="text-xs">Administrador</SelectItem>
              <SelectItem value="operaciones" className="text-xs">Operaciones</SelectItem>
              <SelectItem value="compras" className="text-xs">Compras</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <div className="flex items-center gap-1.5 rounded-full bg-nexo-ia/10 px-3 py-1">
          <Activity className="h-3 w-3 text-nexo-ia" />
          <span className="text-[11px] font-medium text-nexo-ia">Sistema Operativo</span>
        </div>

        <Button variant="outline" size="sm" className="h-8 gap-1.5 text-xs border-nexo-simulation/30 text-nexo-simulation hover:bg-nexo-simulation/10">
          <Play className="h-3 w-3" />
          Demo Guiada
        </Button>

        <Button
          variant={chatOpen ? 'default' : 'outline'}
          size="sm"
          className="h-8 gap-1.5 text-xs"
          onClick={onToggleChat}
        >
          <MessageSquare className="h-3 w-3" />
          Chat IA
        </Button>
      </div>
    </header>
  );
}
