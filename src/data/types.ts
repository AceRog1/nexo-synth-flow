export interface Sucursal {
  id: string;
  nombre: string;
  ciudad: string;
  region: string;
}

export interface Proveedor {
  id: string;
  nombre: string;
  pais: string;
  leadTimeDias: number;
  confiabilidad: number; // 0-100
  esCritico: boolean;
}

export interface Material {
  id: string;
  nombre: string;
  unidad: string;
  costoUnitario: number;
  stockActual: number;
  stockMinimo: number;
  proveedorId: string;
}

export interface BOMItem {
  materialId: string;
  cantidad: number;
}

export interface Producto {
  id: string;
  nombre: string;
  categoria: string;
  precioVenta: number;
  costoEstandar: number;
  bom: BOMItem[];
}

export interface OrdenProduccion {
  id: string;
  productoId: string;
  cantidad: number;
  fechaInicio: string;
  fechaFin: string;
  estado: 'planificada' | 'en_proceso' | 'completada' | 'retrasada';
  progreso: number;
  sucursalId: string;
  prioridad: 'alta' | 'media' | 'baja';
}

export interface Lote {
  id: string;
  productoId: string;
  ordenProduccionId: string;
  cantidad: number;
  fechaProduccion: string;
  estado: 'produccion' | 'calidad' | 'almacen' | 'transito' | 'entregado';
  sucursalOrigenId: string;
  sucursalDestinoId: string;
  trazabilidad: TrazabilidadInterna;
  logistica: TrazabilidadExterna;
}

export interface TrazabilidadInterna {
  produccion: { fecha: string; maquina: string; operario: string };
  calidad: { fecha: string; resultado: 'aprobado' | 'rechazado' | 'pendiente'; inspector: string };
  almacen: { fecha: string; ubicacion: string };
  materialesConsumidos: { materialId: string; cantidad: number }[];
}

export interface TrazabilidadExterna {
  etapas: {
    nombre: string;
    fecha: string;
    estado: 'completado' | 'en_curso' | 'pendiente';
    ubicacion: string;
  }[];
}

export interface OrdenCompra {
  id: string;
  proveedorId: string;
  items: { materialId: string; cantidad: number; costoUnitario: number }[];
  fechaEmision: string;
  fechaEntregaEstimada: string;
  estado: 'borrador' | 'enviada' | 'confirmada' | 'recibida' | 'cancelada';
  total: number;
}

export interface Pedido {
  id: string;
  clienteId: string;
  items: { productoId: string; cantidad: number; precioUnitario: number }[];
  fechaPedido: string;
  fechaEntrega: string;
  estado: 'pendiente' | 'en_proceso' | 'enviado' | 'entregado' | 'cancelado';
  total: number;
  sucursalId: string;
}

export interface Cliente {
  id: string;
  nombre: string;
  ruc: string;
  ciudad: string;
}

export interface AlertaIA {
  id: string;
  tipo: 'riesgo' | 'oportunidad' | 'alerta';
  severidad: 'alta' | 'media' | 'baja';
  titulo: string;
  descripcion: string;
  entidadRelacionada: { tipo: string; id: string };
  fecha: string;
  impactoFinanciero: number;
}

export interface KPI {
  nombre: string;
  valor: number;
  unidad: string;
  tendencia: 'up' | 'down' | 'stable';
  color: 'green' | 'amber' | 'red';
  sparkline: number[];
}

export interface AgentState {
  id: string;
  nombre: string;
  tipo: 'produccion' | 'compras' | 'inventario';
  estado: 'activo' | 'procesando' | 'inactivo';
  ultimaRecomendacion: string;
  riesgosMonitoreados: number;
  decisiones: { fecha: string; accion: string; resultado: string }[];
}

export type PeriodoPlanificacion = 'semana' | 'mes' | 'año';
export type EstadoPlanificacion = 'borrador' | 'en_revision' | 'vigente' | 'cerrado';

export interface Planificacion {
  id: string;
  nombre: string;
  periodo: PeriodoPlanificacion;
  fechaInicio: string;
  fechaFin: string;
  vigente: boolean;
  estado: EstadoPlanificacion;
  proyecciones: Record<string, number | string>;
  agentesUsados?: string[];
  creadoEn: string;
  actualizadoEn: string;
}

export type AgentEstadoAgente = 'esperando_ordenes' | 'ejecutando' | 'terminado_esperando_informe';

export type AgentTipoCatalogo =
  | 'produccion'
  | 'compras'
  | 'inventario'
  | 'demand_forecast'
  | 'inventory_optimizer'
  | 'production_planner'
  | 'supply_risk'
  | 'cost_impact'
  | 'service_level'
  | 'trend';

export interface AgentCatalogItem {
  id: string;
  nombre: string;
  tipo: AgentTipoCatalogo;
  descripcion: string;
  inputs: string[];
  outputs: string[];
  estado: AgentEstadoAgente;
  ultimaRecomendacion: string;
  tareaActual?: string;
  informePendiente?: string;
}

export type RolUsuario = 'admin' | 'operaciones' | 'compras';

export interface NexoState {
  sucursales: Sucursal[];
  proveedores: Proveedor[];
  materiales: Material[];
  productos: Producto[];
  ordenesProduccion: OrdenProduccion[];
  lotes: Lote[];
  ordenesCompra: OrdenCompra[];
  pedidos: Pedido[];
  clientes: Cliente[];
  alertas: AlertaIA[];
  kpis: KPI[];
  agentes: AgentState[];
  planificaciones: Planificacion[];
  agentesCatalogo: AgentCatalogItem[];
  agentesActivos: string[];
  sucursalActiva: string;
  rolActivo: RolUsuario;
}
