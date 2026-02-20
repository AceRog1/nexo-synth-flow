import { useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, AlertTriangle, DollarSign, Network, Route,
  Cpu, FlaskConical, Gauge, TrendingUp,
  Factory, Package, ShoppingCart, BarChart3, Truck,
  Bot, Workflow, PackageSearch, ShoppingBag,
  PieChart, Receipt, FileDown
} from 'lucide-react';
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupLabel,
  SidebarGroupContent, SidebarMenu, SidebarMenuItem, SidebarMenuButton,
  SidebarHeader, SidebarFooter,
} from '@/components/ui/sidebar';

const sections = [
  {
    label: 'Centro de Control',
    color: 'text-blue-400',
    items: [
      { title: 'Dashboard Ejecutivo', url: '/', icon: LayoutDashboard },
      { title: 'Riesgos Globales', url: '/riesgos', icon: AlertTriangle },
      { title: 'Impacto Financiero', url: '/impacto-financiero', icon: DollarSign },
    ],
  },
  {
    label: 'Ontología & Trazabilidad',
    color: 'text-emerald-400',
    items: [
      { title: 'Grafo Ontológico', url: '/grafo', icon: Network },
      { title: 'Trazabilidad', url: '/trazabilidad', icon: Route },
    ],
  },
  {
    label: 'Planificación Inteligente',
    color: 'text-violet-400',
    items: [
      { title: 'MRP Avanzado', url: '/mrp', icon: Cpu },
      { title: 'Simulador What-If', url: '/simulador', icon: FlaskConical },
      { title: 'Capacidad & Cuellos', url: '/capacidad', icon: Gauge },
      { title: 'Forecast IA', url: '/forecast', icon: TrendingUp },
    ],
  },
  {
    label: 'Operaciones',
    color: 'text-orange-400',
    items: [
      { title: 'Producción', url: '/produccion', icon: Factory },
      { title: 'Inventarios', url: '/inventarios', icon: Package },
      { title: 'Compras', url: '/compras', icon: ShoppingCart },
      { title: 'Ventas', url: '/ventas', icon: BarChart3 },
      { title: 'Proveedores', url: '/proveedores', icon: Truck },
    ],
  },
  {
    label: 'Automatización & Agentes',
    color: 'text-cyan-400',
    items: [
      { title: 'Orchestrator', url: '/orchestrator', icon: Bot },
      { title: 'Agente Producción', url: '/agente-produccion', icon: Factory },
      { title: 'Agente Compras', url: '/agente-compras', icon: ShoppingBag },
      { title: 'Agente Inventario', url: '/agente-inventario', icon: PackageSearch },
      { title: 'Workflows', url: '/workflows', icon: Workflow },
    ],
  },
  {
    label: 'Finanzas & Reportes',
    color: 'text-amber-400',
    items: [
      { title: 'Impacto Contable', url: '/contable', icon: PieChart },
      { title: 'Margen por Orden', url: '/margen', icon: Receipt },
      { title: 'Exportaciones', url: '/exportaciones', icon: FileDown },
    ],
  },
];

export function AppSidebar() {
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <Sidebar collapsible="icon" className="border-r-0">
      <SidebarHeader className="p-4">
        <div className="flex items-center gap-3 group-data-[collapsible=icon]:justify-center">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg overflow-hidden">
            <img src="/nexo_logo_blanco.svg" alt="NEXO" className="h-full w-full object-contain" />
          </div>
          <div className="flex flex-col group-data-[collapsible=icon]:hidden">
            <span className="text-sm font-bold tracking-wider text-sidebar-primary">NEXO</span>
            <span className="text-[10px] text-sidebar-foreground/60">Control Operativo</span>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent>
        {sections.map((section) => (
          <SidebarGroup key={section.label}>
            <SidebarGroupLabel className={`text-[10px] uppercase tracking-widest ${section.color} opacity-80`}>
              {section.label}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {section.items.map((item) => {
                  const isActive = location.pathname === item.url;
                  return (
                    <SidebarMenuItem key={item.url}>
                      <SidebarMenuButton
                        isActive={isActive}
                        tooltip={item.title}
                        onClick={() => navigate(item.url)}
                        className="text-sidebar-foreground/80 hover:text-sidebar-primary"
                      >
                        <item.icon className="h-4 w-4" />
                        <span>{item.title}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter className="p-3 group-data-[collapsible=icon]:p-2">
        <div className="flex items-center gap-2 rounded-lg bg-sidebar-accent/50 p-2 group-data-[collapsible=icon]:justify-center">
          <div className="h-2 w-2 shrink-0 rounded-full bg-nexo-ia animate-pulse" />
          <span className="text-[11px] text-sidebar-foreground/70 group-data-[collapsible=icon]:hidden">Sistema Activo</span>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
