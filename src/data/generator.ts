import type { NexoState, Sucursal, Proveedor, Material, Producto, OrdenProduccion, Lote, OrdenCompra, Pedido, Cliente, AlertaIA, KPI, AgentState, TrazabilidadInterna, TrazabilidadExterna, Planificacion, AgentCatalogItem } from './types';

const sucursales: Sucursal[] = [
  { id: 'SUC-001', nombre: 'Planta Lima Norte', ciudad: 'Lima', region: 'Lima' },
  { id: 'SUC-002', nombre: 'Planta Arequipa', ciudad: 'Arequipa', region: 'Sur' },
  { id: 'SUC-003', nombre: 'CD Callao', ciudad: 'Callao', region: 'Lima' },
  { id: 'SUC-004', nombre: 'Planta Trujillo', ciudad: 'Trujillo', region: 'Norte' },
  { id: 'SUC-005', nombre: 'CD Cusco', ciudad: 'Cusco', region: 'Sur' },
  { id: 'SUC-006', nombre: 'Planta Piura', ciudad: 'Piura', region: 'Norte' },
];

const proveedores: Proveedor[] = [
  { id: 'PROV-001', nombre: 'Shanghai Steel Co.', pais: 'China', leadTimeDias: 45, confiabilidad: 78, esCritico: true },
  { id: 'PROV-002', nombre: 'Guangzhou Chemicals', pais: 'China', leadTimeDias: 40, confiabilidad: 82, esCritico: true },
  { id: 'PROV-003', nombre: 'Shenzhen Components', pais: 'China', leadTimeDias: 35, confiabilidad: 85, esCritico: false },
  { id: 'PROV-004', nombre: 'PeruPlast S.A.C.', pais: 'Perú', leadTimeDias: 5, confiabilidad: 92, esCritico: false },
  { id: 'PROV-005', nombre: 'Aceros del Sur', pais: 'Perú', leadTimeDias: 7, confiabilidad: 88, esCritico: false },
  { id: 'PROV-006', nombre: 'BrasilPack Ltda.', pais: 'Brasil', leadTimeDias: 15, confiabilidad: 90, esCritico: false },
];

const categorias = ['Estructural', 'Electrónico', 'Químico', 'Empaque', 'Mecánico'];
const unidades = ['kg', 'litros', 'unidades', 'metros', 'rollos'];
const maquinas = ['LN-M01', 'LN-M02', 'AQ-M01', 'AQ-M02', 'TR-M01', 'PI-M01'];
const operarios = ['J. García', 'M. López', 'R. Torres', 'A. Mendoza', 'C. Ríos', 'F. Vargas'];
const inspectores = ['Ing. Salazar', 'Ing. Paredes', 'Ing. Castro'];

function rand(min: number, max: number) { return Math.floor(Math.random() * (max - min + 1)) + min; }
function pick<T>(arr: T[]): T { return arr[rand(0, arr.length - 1)]; }
function dateStr(daysAgo: number): string {
  const d = new Date(); d.setDate(d.getDate() - daysAgo);
  return d.toISOString().split('T')[0];
}
function sparkline30(): number[] {
  const base = rand(40, 90);
  return Array.from({ length: 30 }, (_, i) => Math.max(0, Math.min(100, base + rand(-8, 8) + (i > 20 ? rand(-5, 3) : 0))));
}

function generateMaterials(): Material[] {
  const names = [
    'Acero Inoxidable 304', 'Resina Epóxica', 'Polietileno HD', 'Cobre Electrolítico',
    'Aluminio 6061', 'Solvente Industrial', 'Film Stretch', 'Cartón Corrugado',
    'Tornillería M8', 'Cable 12AWG', 'Pintura Epoxi', 'Silicona RTV',
    'PVC Rígido', 'Fibra de Vidrio', 'Acero al Carbono', 'Zinc Electrolítico',
    'Soldadura MIG', 'Lubricante Industrial', 'Barniz Protector', 'Adhesivo Estructural',
  ];
  return names.map((nombre, i) => ({
    id: `MAT-${String(i + 1).padStart(3, '0')}`,
    nombre,
    unidad: pick(unidades),
    costoUnitario: rand(5, 200),
    stockActual: rand(50, 5000),
    stockMinimo: rand(100, 500),
    proveedorId: pick(proveedores).id,
  }));
}

function generateProducts(materials: Material[]): Producto[] {
  const nombres = [
    'Panel Solar PS-200', 'Tanque Industrial TK-500', 'Estructura Metálica EM-100',
    'Bomba Centrífuga BC-30', 'Tablero Eléctrico TE-400', 'Compresor de Aire CA-75',
    'Válvula de Control VC-12', 'Motor Eléctrico ME-50', 'Generador Portátil GP-3K',
    'Transformador TF-100', 'Caldera Industrial CI-200', 'Intercambiador de Calor IC-80',
    'Filtro Industrial FI-25', 'Mezclador MX-60', 'Secador Rotativo SR-40',
    'Prensa Hidráulica PH-100', 'Cinta Transportadora CT-500', 'Silo Metálico SM-1000',
    'Reactor Químico RQ-50', 'Torre de Enfriamiento TE-200',
  ];
  const products: Producto[] = [];
  for (let i = 0; i < 200; i++) {
    const baseName = nombres[i % nombres.length];
    const variant = i >= nombres.length ? ` V${Math.floor(i / nombres.length) + 1}` : '';
    const numMats = rand(2, 5);
    const bom = Array.from({ length: numMats }, () => ({
      materialId: pick(materials).id,
      cantidad: rand(1, 20),
    }));
    const costo = bom.reduce((sum, b) => {
      const mat = materials.find(m => m.id === b.materialId);
      return sum + (mat ? mat.costoUnitario * b.cantidad : 0);
    }, 0);
    products.push({
      id: `PROD-${String(i + 1).padStart(3, '0')}`,
      nombre: `${baseName}${variant}`,
      categoria: pick(categorias),
      precioVenta: Math.round(costo * (1 + rand(20, 60) / 100)),
      costoEstandar: Math.round(costo),
      bom,
    });
  }
  return products;
}

function generateOrders(products: Producto[]): OrdenProduccion[] {
  const estados: OrdenProduccion['estado'][] = ['planificada', 'en_proceso', 'completada', 'retrasada'];
  return Array.from({ length: 80 }, (_, i) => ({
    id: `OP-${String(i + 1).padStart(4, '0')}`,
    productoId: pick(products).id,
    cantidad: rand(10, 500),
    fechaInicio: dateStr(rand(1, 30)),
    fechaFin: dateStr(rand(-15, 0)),
    estado: pick(estados),
    progreso: rand(0, 100),
    sucursalId: pick(sucursales).id,
    prioridad: pick(['alta', 'media', 'baja'] as const),
  }));
}

function generateTraceInternal(materials: Material[]): TrazabilidadInterna {
  return {
    produccion: { fecha: dateStr(rand(5, 15)), maquina: pick(maquinas), operario: pick(operarios) },
    calidad: { fecha: dateStr(rand(3, 5)), resultado: pick(['aprobado', 'aprobado', 'aprobado', 'pendiente'] as const), inspector: pick(inspectores) },
    almacen: { fecha: dateStr(rand(1, 3)), ubicacion: `A${rand(1, 5)}-R${rand(1, 10)}-N${rand(1, 4)}` },
    materialesConsumidos: Array.from({ length: rand(2, 4) }, () => ({ materialId: pick(materials).id, cantidad: rand(5, 50) })),
  };
}

function generateTraceExternal(): TrazabilidadExterna {
  const etapas = ['Fábrica', 'Puerto Origen', 'En Tránsito', 'Puerto Destino', 'Sucursal', 'Entregado'];
  const completados = rand(2, 6);
  return {
    etapas: etapas.map((nombre, i) => ({
      nombre,
      fecha: i < completados ? dateStr(rand(1, 30 - i * 5)) : '',
      estado: i < completados ? 'completado' : i === completados ? 'en_curso' : 'pendiente',
      ubicacion: nombre,
    })),
  };
}

function generateLotes(products: Producto[], orders: OrdenProduccion[], materials: Material[]): Lote[] {
  const estados: Lote['estado'][] = ['produccion', 'calidad', 'almacen', 'transito', 'entregado'];
  return Array.from({ length: 1000 }, (_, i) => {
    const order = pick(orders);
    return {
      id: `LOT-${String(i + 1).padStart(5, '0')}`,
      productoId: order.productoId,
      ordenProduccionId: order.id,
      cantidad: rand(5, 100),
      fechaProduccion: dateStr(rand(1, 60)),
      estado: pick(estados),
      sucursalOrigenId: pick(sucursales).id,
      sucursalDestinoId: pick(sucursales).id,
      trazabilidad: generateTraceInternal(materials),
      logistica: generateTraceExternal(),
    };
  });
}

function generateClients(): Cliente[] {
  const nombres = [
    'Minera Los Andes S.A.', 'Constructora Del Pacífico', 'Agroindustrial Norte',
    'Petroquímica Callao', 'Manufactura Express', 'Distribuidora Nacional',
    'Industrias Unidas', 'TechPeru Solutions', 'Alimentos del Sur',
    'Exportadora Lima', 'Grupo Industrial Pisco', 'Energía Verde Perú',
  ];
  return nombres.map((nombre, i) => ({
    id: `CLI-${String(i + 1).padStart(3, '0')}`,
    nombre,
    ruc: `20${rand(100000000, 999999999)}`,
    ciudad: pick(['Lima', 'Arequipa', 'Trujillo', 'Cusco', 'Piura']),
  }));
}

function generatePurchaseOrders(materials: Material[]): OrdenCompra[] {
  return Array.from({ length: 40 }, (_, i) => {
    const items = Array.from({ length: rand(1, 5) }, () => {
      const mat = pick(materials);
      return { materialId: mat.id, cantidad: rand(100, 2000), costoUnitario: mat.costoUnitario };
    });
    return {
      id: `OC-${String(i + 1).padStart(4, '0')}`,
      proveedorId: pick(proveedores).id,
      items,
      fechaEmision: dateStr(rand(5, 40)),
      fechaEntregaEstimada: dateStr(rand(-10, 20)),
      estado: pick(['borrador', 'enviada', 'confirmada', 'recibida'] as const),
      total: items.reduce((s, it) => s + it.cantidad * it.costoUnitario, 0),
    };
  });
}

function generateSalesOrders(products: Producto[], clients: Cliente[]): Pedido[] {
  return Array.from({ length: 60 }, (_, i) => {
    const items = Array.from({ length: rand(1, 4) }, () => {
      const prod = pick(products);
      return { productoId: prod.id, cantidad: rand(1, 50), precioUnitario: prod.precioVenta };
    });
    return {
      id: `PED-${String(i + 1).padStart(4, '0')}`,
      clienteId: pick(clients).id,
      items,
      fechaPedido: dateStr(rand(1, 30)),
      fechaEntrega: dateStr(rand(-5, 15)),
      estado: pick(['pendiente', 'en_proceso', 'enviado', 'entregado'] as const),
      total: items.reduce((s, it) => s + it.cantidad * it.precioUnitario, 0),
      sucursalId: pick(sucursales).id,
    };
  });
}

function generateAlerts(): AlertaIA[] {
  const alertas: Omit<AlertaIA, 'id'>[] = [
    { tipo: 'riesgo', severidad: 'alta', titulo: 'Proveedor Shanghai Steel con retraso de 12 días', descripcion: 'El embarque #SH-2024-089 de acero inoxidable presenta retraso. Impacto en 3 órdenes de producción activas.', entidadRelacionada: { tipo: 'Proveedor', id: 'PROV-001' }, fecha: dateStr(0), impactoFinanciero: 45000 },
    { tipo: 'riesgo', severidad: 'alta', titulo: 'Stock crítico de Resina Epóxica', descripcion: 'Stock actual por debajo del mínimo. Cobertura restante: 3 días. Afecta líneas de Estructural y Químico.', entidadRelacionada: { tipo: 'Material', id: 'MAT-002' }, fecha: dateStr(0), impactoFinanciero: 28000 },
    { tipo: 'alerta', severidad: 'media', titulo: 'OTIF descendió 4% esta semana', descripcion: 'Cumplimiento de entrega a tiempo cayó de 92% a 88%. Principal causa: retrasos en Planta Arequipa.', entidadRelacionada: { tipo: 'Sucursal', id: 'SUC-002' }, fecha: dateStr(1), impactoFinanciero: 15000 },
    { tipo: 'oportunidad', severidad: 'baja', titulo: 'Optimización de ruta logística Callao-Cusco', descripcion: 'Análisis IA identificó ruta alternativa que reduce tiempo de tránsito en 2 días y costo en 8%.', entidadRelacionada: { tipo: 'Sucursal', id: 'SUC-005' }, fecha: dateStr(2), impactoFinanciero: -12000 },
    { tipo: 'riesgo', severidad: 'media', titulo: 'Capacidad saturada en Planta Lima Norte', descripcion: 'Utilización al 94%. Riesgo de cuello de botella para órdenes de la próxima semana.', entidadRelacionada: { tipo: 'Sucursal', id: 'SUC-001' }, fecha: dateStr(0), impactoFinanciero: 22000 },
    { tipo: 'alerta', severidad: 'alta', titulo: 'Lote LOT-00342 rechazado en calidad', descripcion: 'Inspección detectó defecto en soldadura. Se requiere reproceso. Afecta pedido PED-0012.', entidadRelacionada: { tipo: 'Lote', id: 'LOT-00342' }, fecha: dateStr(0), impactoFinanciero: 8500 },
    { tipo: 'oportunidad', severidad: 'media', titulo: 'Proveedor alternativo disponible para Cobre', descripcion: 'PeruPlast puede cubrir demanda de cobre con 60% menos lead time. Costo +5% pero reduce riesgo.', entidadRelacionada: { tipo: 'Material', id: 'MAT-004' }, fecha: dateStr(1), impactoFinanciero: -5000 },
    { tipo: 'riesgo', severidad: 'alta', titulo: 'Forecast indica pico de demanda en 15 días', descripcion: 'Modelo predictivo muestra incremento de 35% en demanda de Paneles Solares. Stock insuficiente.', entidadRelacionada: { tipo: 'Producto', id: 'PROD-001' }, fecha: dateStr(0), impactoFinanciero: 67000 },
  ];
  return alertas.map((a, i) => ({ ...a, id: `ALT-${String(i + 1).padStart(3, '0')}` }));
}

function generateKPIs(): KPI[] {
  return [
    { nombre: 'Órdenes en Riesgo', valor: 12, unidad: '', tendencia: 'up', color: 'red', sparkline: sparkline30() },
    { nombre: 'OTIF', valor: 88.5, unidad: '%', tendencia: 'down', color: 'amber', sparkline: sparkline30() },
    { nombre: 'Cobertura Inventario', valor: 18, unidad: 'días', tendencia: 'stable', color: 'green', sparkline: sparkline30() },
    { nombre: 'Dependencia Proveedor Crítico', valor: 34, unidad: '%', tendencia: 'up', color: 'red', sparkline: sparkline30() },
    { nombre: 'Impacto Financiero Proyectado', valor: 185000, unidad: 'S/', tendencia: 'up', color: 'red', sparkline: sparkline30() },
  ];
}

function generateAgents(): AgentState[] {
  return [
    {
      id: 'AGT-PROD', nombre: 'Agente Producción', tipo: 'produccion', estado: 'activo',
      ultimaRecomendacion: 'Reprogramar OP-0023 para evitar conflicto con mantenimiento de LN-M02.',
      riesgosMonitoreados: 5,
      decisiones: [
        { fecha: dateStr(0), accion: 'Reasignación de máquina LN-M01 → LN-M02', resultado: 'Ejecutado' },
        { fecha: dateStr(1), accion: 'Turno extra solicitado para OP-0019', resultado: 'Aprobado' },
        { fecha: dateStr(3), accion: 'Priorización de lote LOT-00156', resultado: 'Ejecutado' },
      ],
    },
    {
      id: 'AGT-COMP', nombre: 'Agente Compras', tipo: 'compras', estado: 'procesando',
      ultimaRecomendacion: 'Generar OC urgente a PeruPlast por 500kg de Polietileno HD.',
      riesgosMonitoreados: 3,
      decisiones: [
        { fecha: dateStr(0), accion: 'OC-0038 generada automáticamente', resultado: 'Pendiente aprobación' },
        { fecha: dateStr(2), accion: 'Proveedor alternativo evaluado para MAT-002', resultado: 'Recomendado' },
      ],
    },
    {
      id: 'AGT-INV', nombre: 'Agente Inventario', tipo: 'inventario', estado: 'activo',
      ultimaRecomendacion: 'Redistribuir stock de MAT-005 desde CD Callao a Planta Arequipa.',
      riesgosMonitoreados: 7,
      decisiones: [
        { fecha: dateStr(0), accion: 'Alerta de stock mínimo generada para MAT-002', resultado: 'Notificado' },
        { fecha: dateStr(1), accion: 'Reconteo solicitado para ubicación A3-R7-N2', resultado: 'En proceso' },
      ],
    },
  ];
}

function generatePlanificaciones(): Planificacion[] {
  const now = new Date().toISOString();
  const iso = (d: Date) => d.toISOString().split('T')[0];
  const d = (days: number) => { const x = new Date(); x.setDate(x.getDate() + days); return x; };
  return [
    {
      id: 'PLAN-001',
      nombre: 'Plan Q1 2026',
      periodo: 'mes',
      fechaInicio: '2026-01-01',
      fechaFin: '2026-03-31',
      vigente: false,
      estado: 'cerrado',
      proyecciones: { OTIF: 87, margen: 22, inventario_dias: 18 },
      agentesUsados: ['AGT-DF', 'AGT-PP'],
      creadoEn: '2025-12-15T10:00:00Z',
      actualizadoEn: '2026-03-31T18:00:00Z',
    },
    {
      id: 'PLAN-002',
      nombre: 'Plan Q2 2026',
      periodo: 'mes',
      fechaInicio: '2026-04-01',
      fechaFin: '2026-06-30',
      vigente: true,
      estado: 'vigente',
      proyecciones: { OTIF: 89, margen: 23, inventario_dias: 20 },
      agentesUsados: ['AGT-DF', 'AGT-IO', 'AGT-PP'],
      creadoEn: '2026-03-20T09:00:00Z',
      actualizadoEn: now,
    },
    {
      id: 'PLAN-003',
      nombre: 'Plan Semana 12',
      periodo: 'semana',
      fechaInicio: iso(d(7)),
      fechaFin: iso(d(13)),
      vigente: false,
      estado: 'cerrado',
      proyecciones: { OTIF: 91, demanda: 1200 },
      creadoEn: dateStr(14),
      actualizadoEn: dateStr(7),
    },
    {
      id: 'PLAN-004',
      nombre: 'Plan Año 2026',
      periodo: 'año',
      fechaInicio: '2026-01-01',
      fechaFin: '2026-12-31',
      vigente: false,
      estado: 'en_revision',
      proyecciones: { OTIF: 90, margen: 24, crecimiento: 8 },
      agentesUsados: ['AGT-DF', 'AGT-TREND', 'AGT-COST'],
      creadoEn: '2025-11-01T00:00:00Z',
      actualizadoEn: now,
    },
    {
      id: 'PLAN-005',
      nombre: 'Plan Q3 2026 (borrador)',
      periodo: 'mes',
      fechaInicio: '2026-07-01',
      fechaFin: '2026-09-30',
      vigente: false,
      estado: 'borrador',
      proyecciones: { OTIF: 90, margen: 23.5, inventario_dias: 21 },
      agentesUsados: ['AGT-TREND'],
      creadoEn: now,
      actualizadoEn: now,
    },
    {
      id: 'PLAN-006',
      nombre: 'Plan Julio (borrador)',
      periodo: 'mes',
      fechaInicio: '2026-07-01',
      fechaFin: '2026-07-31',
      vigente: false,
      estado: 'borrador',
      proyecciones: { ventas: 1850000, cumplimiento: 78 },
      creadoEn: now,
      actualizadoEn: now,
    },
    {
      id: 'PLAN-007',
      nombre: 'Plan H2 2026 (borrador)',
      periodo: 'mes',
      fechaInicio: '2026-07-01',
      fechaFin: '2026-12-31',
      vigente: false,
      estado: 'borrador',
      proyecciones: { OTIF: 91, margen: 24, crecimiento: 6 },
      agentesUsados: ['AGT-PROD', 'AGT-TREND'],
      creadoEn: now,
      actualizadoEn: now,
    },
  ];
}

function generateAgentesCatalogo(): AgentCatalogItem[] {
  return [
    {
      id: 'AGT-PROD',
      nombre: 'Agente Producción',
      tipo: 'produccion',
      descripcion: 'Planificación y optimización de órdenes de producción.',
      inputs: ['Capacidad por línea', 'Prioridades', 'Órdenes en curso'],
      outputs: ['Secuencias optimizadas', 'Turnos extra sugeridos', 'Recomendaciones de reprogramación'],
      estado: 'esperando_ordenes',
      ultimaRecomendacion: 'Reprogramar OP-0023 para evitar conflicto con mantenimiento de LN-M02.',
    },
    {
      id: 'AGT-COMP',
      nombre: 'Agente Compras',
      tipo: 'compras',
      descripcion: 'Gestión de compras y proveedores.',
      inputs: ['Requerimientos', 'Lead times', 'Proveedores aprobados'],
      outputs: ['Órdenes de compra sugeridas', 'Proveedores alternativos', 'Alertas de reorden'],
      estado: 'esperando_ordenes',
      ultimaRecomendacion: 'Generar OC urgente a PeruPlast por 500kg de Polietileno HD.',
    },
    {
      id: 'AGT-INV',
      nombre: 'Agente Inventario',
      tipo: 'inventario',
      descripcion: 'Optimización de niveles de inventario y redistribución.',
      inputs: ['Stock actual', 'Demanda proyectada', 'Ubicaciones'],
      outputs: ['Puntos de reorden', 'Transferencias sugeridas', 'Alertas de stock'],
      estado: 'esperando_ordenes',
      ultimaRecomendacion: 'Redistribuir stock de MAT-005 desde CD Callao a Planta Arequipa.',
    },
    {
      id: 'AGT-TREND',
      nombre: 'Agente de tendencias',
      tipo: 'trend',
      descripcion: 'Tendencias en ventas y redes sociales.',
      inputs: ['Búsqueda de tendencias (activable)'],
      outputs: ['Informe de tendencias en plataformas de venta y redes sociales'],
      estado: 'esperando_ordenes',
      ultimaRecomendacion: 'Tendencia al alza: equipos solares y eficiencia energética; a la baja: equipos legacy.',
    },
  ];
}

export function generateNexoData(): NexoState {
  const materials = generateMaterials();
  const products = generateProducts(materials);
  const orders = generateOrders(products);
  const clients = generateClients();
  const lotes = generateLotes(products, orders, materials);
  const purchaseOrders = generatePurchaseOrders(materials);
  const salesOrders = generateSalesOrders(products, clients);

  return {
    sucursales,
    proveedores,
    materiales: materials,
    productos: products,
    ordenesProduccion: orders,
    lotes,
    ordenesCompra: purchaseOrders,
    pedidos: salesOrders,
    clientes: clients,
    alertas: generateAlerts(),
    kpis: generateKPIs(),
    agentes: generateAgents(),
    planificaciones: generatePlanificaciones(),
    agentesCatalogo: generateAgentesCatalogo(),
    agentesActivos: ['AGT-PROD', 'AGT-COMP', 'AGT-INV', 'AGT-TREND'],
    sucursalActiva: 'SUC-001',
    rolActivo: 'admin',
  };
}
