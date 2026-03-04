// src/data/mocks/convert.mock.ts
// Mock determinista para la Vista Integral Convert (fábrica + tienda)
// Estructura estilo riesgos.mock.ts (objeto con entidades + alertas)

import type { AlertVM } from '@/pages/Dashboard';

// Si ya tienes estos tipos en `@/data/types`, puedes reemplazar los types locales:
// import type { Sucursal, Proveedor, OrdenProduccion, SKU } from '@/data/types';

type Region = 'Centro' | 'Norte' | 'Sur';
type Categoria = 'Produccion' | 'Inventario' | 'Compras' | 'Demanda';
type Severidad = 'alta' | 'media' | 'baja';
type Status = 'critical' | 'warning' | 'ok';

export type Sucursal = {
  id: string;
  nombre: string;
  ciudad: string;
  region: Region;
  tipo: 'planta' | 'cd' | 'tienda';
};

export type Proveedor = {
  id: string;
  nombre: string;
  pais: string;
  leadTimeDias: number;
  confiabilidad: number; // 0-100
  esCritico: boolean;
  materialesClave?: string[];
};

export type OrdenProduccion = {
  id: string;
  skuId: string;
  skuNombre: string;
  categoria: 'Urbano' | 'Clasico' | 'Industrial';
  cantidad: number;
  sucursalId: string; // planta
  etapaFabrica: 'Corte' | 'Aparado' | 'Solado' | 'Producto Terminado';
  fechaInicio: string; // YYYY-MM-DD
  fechaFin: string; // YYYY-MM-DD
  estado: 'planificada' | 'en_proceso' | 'retrasada' | 'bloqueada' | 'completada';
  progreso: number; // 0..100
  prioridad: 'alta' | 'media' | 'baja';
  pedidosConfirmados30d: number; // proxy demanda B2B
};

export type SKU = {
  id: string;
  nombre: string;
  categoria: 'Urbano' | 'Clasico' | 'Industrial';
  tallas?: string[];
  costoUnit: number;
  precioRef?: number;
  // señales tienda
  demanda30dVarPct?: number; // -100..+100
};

function dateStr(daysFromToday: number): string {
  // daysFromToday: negativo = pasado, positivo = futuro
  const d = new Date();
  d.setDate(d.getDate() + daysFromToday);
  return d.toISOString().split('T')[0];
}

const NOW_ISO = new Date().toISOString();

function money(n: number) {
  return `S/ ${Math.round(n).toLocaleString()}`;
}

function makeEvidence(
  items: Array<{ label: string; value: string | number; unit?: string }>
) {
  return items.map((x) => ({ label: x.label, value: x.value, unit: x.unit ?? '' }));
}

function makeActions(
  actions: Array<{ label: string; impactHint: string; nextStep: string }>
) {
  return actions;
}

export const convertMock: {
  sucursales: Sucursal[];
  proveedores: Proveedor[];
  ordenesProduccion: OrdenProduccion[];
  skus: SKU[];
  alertas: AlertVM[];
} = {
  // -------------------- Sucursales (planta + CD + tiendas) --------------------
  sucursales: [
    { id: 'planta-lima-norte', nombre: 'Planta Lima Norte', ciudad: 'Lima', region: 'Centro', tipo: 'planta' },
    { id: 'cd-callao', nombre: 'CD Callao', ciudad: 'Callao', region: 'Centro', tipo: 'cd' },
    { id: 'tienda-miraflores', nombre: 'Tienda Miraflores', ciudad: 'Lima', region: 'Centro', tipo: 'tienda' },
    { id: 'tienda-trujillo', nombre: 'Tienda Trujillo', ciudad: 'Trujillo', region: 'Norte', tipo: 'tienda' },
    { id: 'tienda-arequipa', nombre: 'Tienda Arequipa', ciudad: 'Arequipa', region: 'Sur', tipo: 'tienda' },
  ],

  // -------------------- Proveedores (insumos clave) --------------------
  proveedores: [
    {
      id: 'PROV-CAP-01',
      nombre: 'Capelladas Andinas',
      pais: 'Perú',
      leadTimeDias: 9,
      confiabilidad: 78,
      esCritico: true,
      materialesClave: ['MAT-CAP-SINT', 'MAT-FORRO-TXT'],
    },
    {
      id: 'PROV-SUE-01',
      nombre: 'Suelas Pacífico',
      pais: 'Perú',
      leadTimeDias: 11,
      confiabilidad: 72,
      esCritico: true,
      materialesClave: ['MAT-SUELA-GOMA', 'MAT-SUELA-SINT'],
    },
    {
      id: 'PROV-PEG-01',
      nombre: 'Químicos Lima',
      pais: 'Perú',
      leadTimeDias: 7,
      confiabilidad: 86,
      esCritico: false,
      materialesClave: ['MAT-RESINA-EPOX'],
    },
    {
      id: 'PROV-ALT-01',
      nombre: 'Proveedor Alterno 01',
      pais: 'Colombia',
      leadTimeDias: 11,
      confiabilidad: 82,
      esCritico: false,
      materialesClave: ['MAT-CAP-SINT'],
    },
  ],

  // -------------------- SKUs (mix Convert) --------------------
  skus: [
    { id: 'SKU-UZ-CHUNKY-3840', nombre: 'Zapatilla Chunky Urbano 38-40', categoria: 'Urbano', tallas: ['38', '39', '40'], costoUnit: 105, precioRef: 199, demanda30dVarPct: -35 },
    { id: 'SKU-UZ-URB-TRNS', nombre: 'Zapatilla Urbano Trans T37', categoria: 'Urbano', tallas: ['37'], costoUnit: 92, precioRef: 179, demanda30dVarPct: +28 },
    { id: 'SKU-UZ-004-37', nombre: 'Zapatilla Urbano T37', categoria: 'Urbano', tallas: ['37'], costoUnit: 88, precioRef: 169, demanda30dVarPct: +18 },
    { id: 'SKU-UZ-006-38', nombre: 'Zapatilla Urbano T38', categoria: 'Urbano', tallas: ['38'], costoUnit: 90, precioRef: 175, demanda30dVarPct: -19 },

    { id: 'SKU-CL-002-4142', nombre: 'Zapatilla Clásico 41-42', categoria: 'Clasico', tallas: ['41', '42'], costoUnit: 80, precioRef: 149, demanda30dVarPct: -5 },
    { id: 'SKU-CL-003-43', nombre: 'Zapatilla Clásico T43', categoria: 'Clasico', tallas: ['43'], costoUnit: 82, precioRef: 155, demanda30dVarPct: -18 },
    { id: 'SKU-CL-004-40', nombre: 'Zapatilla Clásico T40', categoria: 'Clasico', tallas: ['40'], costoUnit: 79, precioRef: 145, demanda30dVarPct: -16 },

    { id: 'SKU-IND-BOT-42', nombre: 'Bota Industrial T42', categoria: 'Industrial', tallas: ['42'], costoUnit: 210, precioRef: 399, demanda30dVarPct: -22 },
    { id: 'SKU-IND-BOT-41', nombre: 'Bota Industrial T41', categoria: 'Industrial', tallas: ['41'], costoUnit: 205, precioRef: 389, demanda30dVarPct: -18 },
    { id: 'SKU-IND-BOT-40', nombre: 'Bota Industrial T40', categoria: 'Industrial', tallas: ['40'], costoUnit: 205, precioRef: 389, demanda30dVarPct: -15 },
    { id: 'SKU-IND-BOT-43', nombre: 'Bota Industrial T43', categoria: 'Industrial', tallas: ['43'], costoUnit: 212, precioRef: 405, demanda30dVarPct: -10 },
  ],

  // -------------------- Órdenes de Producción (fábrica) --------------------
  ordenesProduccion: [
    {
      id: 'OP-IND-2026-014',
      skuId: 'SKU-IND-BOT-42',
      skuNombre: 'Bota Industrial T42',
      categoria: 'Industrial',
      cantidad: 850,
      sucursalId: 'planta-lima-norte',
      etapaFabrica: 'Corte',
      fechaInicio: dateStr(-8),
      fechaFin: dateStr(+2),
      estado: 'en_proceso',
      progreso: 62,
      prioridad: 'alta',
      pedidosConfirmados30d: 0,
    },
    {
      id: 'OP-URB-2026-028',
      skuId: 'SKU-UZ-CHUNKY-3840',
      skuNombre: 'Zapatilla Chunky Urbano 38-40',
      categoria: 'Urbano',
      cantidad: 420,
      sucursalId: 'planta-lima-norte',
      etapaFabrica: 'Aparado',
      fechaInicio: dateStr(-6),
      fechaFin: dateStr(+4),
      estado: 'bloqueada',
      progreso: 38,
      prioridad: 'alta',
      pedidosConfirmados30d: 35,
    },
    {
      id: 'OP-SEG-2026-009',
      skuId: 'SKU-IND-BOT-40',
      skuNombre: 'Bota Industrial T40',
      categoria: 'Industrial',
      cantidad: 620,
      sucursalId: 'planta-lima-norte',
      etapaFabrica: 'Solado',
      fechaInicio: dateStr(-10),
      fechaFin: dateStr(+1),
      estado: 'retrasada',
      progreso: 71,
      prioridad: 'media',
      pedidosConfirmados30d: 120,
    },
    {
      id: 'OP-CL-2026-019',
      skuId: 'SKU-CL-003-43',
      skuNombre: 'Zapatilla Clásico T43',
      categoria: 'Clasico',
      cantidad: 280,
      sucursalId: 'planta-lima-norte',
      etapaFabrica: 'Producto Terminado',
      fechaInicio: dateStr(-14),
      fechaFin: dateStr(-1),
      estado: 'en_proceso',
      progreso: 95,
      prioridad: 'media',
      pedidosConfirmados30d: 0,
    },
    {
      id: 'OP-URB-2026-031',
      skuId: 'SKU-UZ-006-38',
      skuNombre: 'Zapatilla Urbano T38',
      categoria: 'Urbano',
      cantidad: 380,
      sucursalId: 'planta-lima-norte',
      etapaFabrica: 'Corte',
      fechaInicio: dateStr(-4),
      fechaFin: dateStr(+5),
      estado: 'bloqueada',
      progreso: 22,
      prioridad: 'alta',
      pedidosConfirmados30d: 40,
    },
  ],

  // -------------------- Alertas IA Convert (coherentes para KPIs + filtros) --------------------
  alertas: [
    // 1) OP expuesta (frenar hoy)
    {
      id: 'alrt-0001',
      titulo: 'OP expuesta en etapa Corte – Bota Industrial T42',
      descripcion:
        'OP-IND-2026-014 con 850 unidades en Corte sin respaldo de pedidos B2B. Riesgo de sobrestock si no se reprograma.',
      severidad: 'alta',
      status: 'critical',
      categoria: 'Produccion',
      region: 'Centro',
      sucursalId: 'planta-lima-norte',
      sucursalNombre: 'Planta Lima Norte',
      impactoFinanciero: 130_000,
      coberturaDias: 52,
      delta: -22,
      etapaFabrica: 'Corte',
      entidadRelacionada: { tipo: 'op', id: 'OP-IND-2026-014', nombre: 'OP Industrial 014' },
      evidence: makeEvidence([
        { label: 'Unidades en Corte', value: 850, unit: 'uds' },
        { label: 'Costo expuesto', value: 130_000, unit: 'S/' },
        { label: 'Pedidos B2B últimos 30d', value: -22, unit: '%' },
        { label: 'Cobertura CD Callao', value: 52, unit: 'días' },
      ]),
      actions: makeActions([
        { label: 'Pausar OP / reducir lote', impactHint: 'Evita sobrestock 20d', nextStep: 'Generar tarea' },
        { label: 'Buscar salida retail', impactHint: 'Reduce exposición S/ 80k', nextStep: 'Abrir orden' },
      ]),
      affectedOps: [{ opId: 'OP-IND-2026-014', etapa: 'Corte', unidades: 850, costo: 130_000 }],
      createdAt: NOW_ISO,
    },

    // 2) Sobrestock (qué liquido)
    {
      id: 'alrt-0002',
      titulo: 'Sobrestock Urbano Gen Z – Zapatilla Chunky 38-40',
      descripcion:
        'Inventario acumulado en planta y CD para modelo Urbano Gen Z, mientras la demanda en tienda se desacelera.',
      severidad: 'alta',
      status: 'critical',
      categoria: 'Inventario',
      region: 'Centro',
      sucursalId: 'cd-callao',
      sucursalNombre: 'CD Callao',
      impactoFinanciero: 185_000,
      coberturaDias: 68,
      delta: -35,
      entidadRelacionada: { tipo: 'producto', id: 'SKU-UZ-CHUNKY-3840', nombre: 'Zapatilla Chunky Urbano' },
      evidence: makeEvidence([
        { label: 'Rotación tienda Miraflores', value: -35, unit: '%' },
        { label: 'Cobertura actual CD', value: 68, unit: 'días' },
        { label: 'Stock CD', value: 1240, unit: 'uds' },
        { label: 'Venta promedio semanal', value: 18, unit: 'uds' },
      ]),
      actions: makeActions([
        { label: 'Pausar OP vinculadas', impactHint: 'Evita sobrestock 20d', nextStep: 'Ver lista SKUs' },
        { label: 'Redistribuir a tiendas Norte', impactHint: 'Reduce quiebre en 3 tiendas', nextStep: 'Generar transferencia' },
      ]),
      sku: { id: 'SKU-UZ-CHUNKY-3840', categoria: 'Urbano', talla: '38-40' },
      createdAt: NOW_ISO,
    },

    // 3) Quiebre potencial (qué muevo hoy)
    {
      id: 'alrt-0003',
      titulo: 'Quiebre potencial Talla 37 Urbano en Tienda Trujillo',
      descripcion:
        'Mismo modelo con exceso en Lima (48 días) y quiebre potencial en Trujillo (10–12 días).',
      severidad: 'media',
      status: 'warning',
      categoria: 'Inventario',
      region: 'Norte',
      sucursalId: 'tienda-trujillo',
      sucursalNombre: 'Tienda Trujillo',
      impactoFinanciero: 48_000,
      coberturaDias: 10,
      delta: 28,
      entidadRelacionada: { tipo: 'producto', id: 'SKU-UZ-URB-TRNS', nombre: 'Zapatilla Urbano Trans' },
      evidence: makeEvidence([
        { label: 'Sell-out Trujillo', value: 28, unit: '%' },
        { label: 'Cobertura Lima', value: 48, unit: 'días' },
        { label: 'Cobertura Trujillo', value: 10, unit: 'días' },
        { label: 'Gap unidades', value: -120, unit: 'uds' },
      ]),
      actions: makeActions([
        { label: 'Redistribuir inventario', impactHint: 'Reduce quiebre en 1 tienda', nextStep: 'Generar transferencia' },
        { label: 'Ajustar curva por región', impactHint: 'Optimiza stock regional', nextStep: 'Abrir orden' },
      ]),
      affectedStores: [
        { storeId: 'tienda-miraflores', nombre: 'Tienda Miraflores', gapUnidades: 180, diasCobertura: 48 },
        { storeId: 'tienda-trujillo', nombre: 'Tienda Trujillo', gapUnidades: -120, diasCobertura: 10 },
      ],
      sku: { id: 'SKU-UZ-URB-TRNS', categoria: 'Urbano', talla: '37' },
      createdAt: NOW_ISO,
    },

    // 4) Bloqueo por material (qué bloquea)
    {
      id: 'alrt-0004',
      titulo: 'OP en Aparado sin material crítico – Capellada sintética',
      descripcion:
        'OP-URB-2026-028 en etapa Aparado bloqueada por falta de capellada sintética. Proveedor con retraso.',
      severidad: 'alta',
      status: 'critical',
      categoria: 'Compras',
      region: 'Centro',
      sucursalId: 'planta-lima-norte',
      sucursalNombre: 'Planta Lima Norte',
      impactoFinanciero: 95_000,
      coberturaDias: 18,
      delta: -9,
      etapaFabrica: 'Aparado',
      entidadRelacionada: { tipo: 'material', id: 'MAT-CAP-SINT', nombre: 'Capellada Sintética' },
      evidence: makeEvidence([
        { label: 'Unidades bloqueadas', value: 420, unit: 'uds' },
        { label: 'Lead time real', value: 18, unit: 'días' },
        { label: 'Lead time contrato', value: 9, unit: 'días' },
        { label: 'Retraso', value: 9, unit: 'días' },
      ]),
      actions: makeActions([
        { label: 'Activar proveedor alterno', impactHint: 'Reduce bloqueo 2–3d', nextStep: 'Generar orden compra' },
        { label: 'Repriorizar OP con mayor margen', impactHint: 'Optimiza producción', nextStep: 'Generar tarea' },
      ]),
      affectedOps: [{ opId: 'OP-URB-2026-028', etapa: 'Aparado', unidades: 420, costo: 95_000 }],
      createdAt: NOW_ISO,
    },

    // 5) Desaceleración demanda (qué cambió)
    {
      id: 'alrt-0005',
      titulo: 'Desaceleración demanda Urbano / Gen Z en Lima Centro',
      descripcion:
        'Caída sostenida de tickets en categoría Urbano (Miraflores). Competencia low-cost subiendo.',
      severidad: 'media',
      status: 'warning',
      categoria: 'Demanda',
      region: 'Centro',
      sucursalId: 'tienda-miraflores',
      sucursalNombre: 'Tienda Miraflores',
      impactoFinanciero: 92_000,
      coberturaDias: 45,
      delta: -18,
      entidadRelacionada: { tipo: 'tienda', id: 'tienda-miraflores', nombre: 'Tienda Miraflores' },
      evidence: makeEvidence([
        { label: 'Ticket promedio Urbano', value: -18, unit: '%' },
        { label: 'Competencia low-cost', value: 'Alta' },
        { label: 'Cobertura CD Callao', value: 45, unit: 'días' },
      ]),
      actions: makeActions([
        { label: 'Ajustar mix Urbano/Clásico', impactHint: 'Reduce exposición ' + money(50_000), nextStep: 'Ver lista SKUs' },
        { label: 'Activar campaña salida Urbano', impactHint: 'Liquida stock 30d', nextStep: 'Abrir campaña' },
      ]),
      sku: { id: 'CAT-URBANO', categoria: 'Urbano' },
      createdAt: NOW_ISO,
    },

    // 6) Ocupación / exposición (priorizar)
    {
      id: 'alrt-0006',
      titulo: 'OP en Solado con alta ocupación – Industrial',
      descripcion:
        'OP-SEG-2026-009 con 620 unidades en Solado. CD Callao en alta ocupación; riesgo de congestión/merma.',
      severidad: 'media',
      status: 'warning',
      categoria: 'Produccion',
      region: 'Centro',
      sucursalId: 'planta-lima-norte',
      sucursalNombre: 'Planta Lima Norte',
      impactoFinanciero: 88_000,
      coberturaDias: 42,
      delta: -12,
      etapaFabrica: 'Solado',
      entidadRelacionada: { tipo: 'op', id: 'OP-SEG-2026-009', nombre: 'OP Seguridad 009' },
      evidence: makeEvidence([
        { label: 'Unidades en Solado', value: 620, unit: 'uds' },
        { label: 'Ocupación CD Callao', value: 87, unit: '%' },
        { label: 'Costo expuesto', value: 88_000, unit: 'S/' },
      ]),
      actions: makeActions([
        { label: 'Reprogramar OP / reducir lote', impactHint: 'Evita sobrestock 15d', nextStep: 'Generar tarea' },
      ]),
      affectedOps: [{ opId: 'OP-SEG-2026-009', etapa: 'Solado', unidades: 620, costo: 88_000 }],
      createdAt: NOW_ISO,
    },

    // 7) SKU clásico con caída + cobertura alta (liquidar/ajustar mix)
    {
      id: 'alrt-0007',
      titulo: 'SKU Clásico con tendencia negativa + cobertura alta',
      descripcion: 'Clásico 41-42 con caída de demanda y cobertura alta en CD Callao.',
      severidad: 'media',
      status: 'warning',
      categoria: 'Demanda',
      region: 'Centro',
      sucursalId: 'cd-callao',
      sucursalNombre: 'CD Callao',
      impactoFinanciero: 72_000,
      coberturaDias: 58,
      delta: -5,
      entidadRelacionada: { tipo: 'producto', id: 'SKU-CL-002-4142', nombre: 'Zapatilla Clásico 41-42' },
      evidence: makeEvidence([
        { label: 'Tendencia demanda', value: -5, unit: '%' },
        { label: 'Cobertura CD', value: 58, unit: 'días' },
        { label: 'Stock disponible', value: 520, unit: 'uds' },
      ]),
      actions: makeActions([
        { label: 'Liquidar / ajustar mix', impactHint: 'Reduce exposición ' + money(45_000), nextStep: 'Ver lista SKUs' },
      ]),
      sku: { id: 'SKU-CL-002-4142', categoria: 'Clasico', talla: '41-42' },
      createdAt: NOW_ISO,
    },

    // 8) Proveedor crítico retrasado (compras)
    {
      id: 'alrt-0008',
      titulo: 'Proveedor crítico retrasado – materiales suela',
      descripcion:
        'Proveedor de suelas con confiabilidad baja: afecta ritmo de producción Industrial/Urbano.',
      severidad: 'media',
      status: 'warning',
      categoria: 'Compras',
      region: 'Centro',
      sucursalId: 'planta-lima-norte',
      sucursalNombre: 'Planta Lima Norte',
      impactoFinanciero: 60_000,
      coberturaDias: 20,
      delta: -9,
      entidadRelacionada: { tipo: 'proveedor', id: 'PROV-SUE-01', nombre: 'Suelas Pacífico' },
      evidence: makeEvidence([
        { label: 'Lead time real', value: 20, unit: 'días' },
        { label: 'Lead time contrato', value: 11, unit: 'días' },
        { label: 'Retraso', value: 9, unit: 'días' },
        { label: 'Confiabilidad', value: 72, unit: '%' },
      ]),
      actions: makeActions([
        { label: 'Activar proveedor alterno', impactHint: 'Reduce bloqueo 2–5d', nextStep: 'Generar orden compra' },
        { label: 'Repriorizar OP con mayor margen', impactHint: 'Optimiza producción', nextStep: 'Generar tarea' },
      ]),
      createdAt: NOW_ISO,
    },

    // 9) Producto terminado sin salida (frenar / liquidar)
    {
      id: 'alrt-0009',
      titulo: 'OP en Producto Terminado sin salida – Clásico T43',
      descripcion:
        'OP-CL-2026-019 con 280 unidades en PT sin pedidos confirmados. Riesgo de sobrestock y caja inmovilizada.',
      severidad: 'alta',
      status: 'critical',
      categoria: 'Produccion',
      region: 'Centro',
      sucursalId: 'planta-lima-norte',
      sucursalNombre: 'Planta Lima Norte',
      impactoFinanciero: 98_000,
      coberturaDias: 45,
      delta: -18,
      etapaFabrica: 'Producto Terminado',
      entidadRelacionada: { tipo: 'op', id: 'OP-CL-2026-019', nombre: 'OP Clásico 019' },
      evidence: makeEvidence([
        { label: 'Unidades en PT', value: 280, unit: 'uds' },
        { label: 'Costo expuesto', value: 98_000, unit: 'S/' },
        { label: 'Pedidos confirmados', value: 0, unit: 'uds' },
      ]),
      actions: makeActions([
        { label: 'Pausar / no relanzar lote', impactHint: 'Evita sobrestock 22d', nextStep: 'Generar tarea' },
        { label: 'Campaña salida Clásico', impactHint: 'Libera caja 30d', nextStep: 'Abrir campaña' },
      ]),
      affectedOps: [{ opId: 'OP-CL-2026-019', etapa: 'Producto Terminado', unidades: 280, costo: 98_000 }],
      sku: { id: 'SKU-CL-003-43', categoria: 'Clasico', talla: '43' },
      createdAt: NOW_ISO,
    },

    // 10) Transferencia sugerida (mover inventario hoy)
    {
      id: 'alrt-0010',
      titulo: 'Transferencia sugerida: Urbano T37 Lima → Trujillo',
      descripcion: 'Gap de -95 unidades en Trujillo vs exceso de 150 unidades en Lima para mismo SKU.',
      severidad: 'media',
      status: 'warning',
      categoria: 'Inventario',
      region: 'Norte',
      sucursalId: 'tienda-trujillo',
      sucursalNombre: 'Tienda Trujillo',
      impactoFinanciero: 42_000,
      coberturaDias: 12,
      delta: -25,
      entidadRelacionada: { tipo: 'producto', id: 'SKU-UZ-004-37', nombre: 'Zapatilla Urbano T37' },
      evidence: makeEvidence([
        { label: 'Gap Trujillo', value: -95, unit: 'uds' },
        { label: 'Exceso Lima', value: 150, unit: 'uds' },
        { label: 'Cobertura Lima', value: 48, unit: 'días' },
        { label: 'Cobertura Trujillo', value: 12, unit: 'días' },
      ]),
      actions: makeActions([
        { label: 'Generar transferencia', impactHint: 'Reduce quiebre en 1 tienda', nextStep: 'Generar transferencia' },
      ]),
      affectedStores: [
        { storeId: 'tienda-miraflores', nombre: 'Tienda Miraflores', gapUnidades: 150, diasCobertura: 48 },
        { storeId: 'tienda-trujillo', nombre: 'Tienda Trujillo', gapUnidades: -95, diasCobertura: 12 },
      ],
      sku: { id: 'SKU-UZ-004-37', categoria: 'Urbano', talla: '37' },
      createdAt: NOW_ISO,
    },

    // 11) Quiebre Sur (tienda Arequipa) vs exceso CD (decidir mover)
    {
      id: 'alrt-0011',
      titulo: 'Quiebre T40 Industrial en Tienda Arequipa',
      descripcion: 'Bota Industrial T40 con quiebre en Arequipa (8 días) y exceso en CD Callao (35 días).',
      severidad: 'media',
      status: 'warning',
      categoria: 'Inventario',
      region: 'Sur',
      sucursalId: 'tienda-arequipa',
      sucursalNombre: 'Tienda Arequipa',
      impactoFinanciero: 35_000,
      coberturaDias: 8,
      delta: -15,
      entidadRelacionada: { tipo: 'producto', id: 'SKU-IND-BOT-40', nombre: 'Bota Industrial T40' },
      evidence: makeEvidence([
        { label: 'Cobertura Arequipa', value: 8, unit: 'días' },
        { label: 'Cobertura CD Callao', value: 35, unit: 'días' },
        { label: 'Gap unidades', value: -85, unit: 'uds' },
      ]),
      actions: makeActions([
        { label: 'Transferir desde CD', impactHint: 'Reduce quiebre en 1 tienda', nextStep: 'Generar transferencia' },
      ]),
      affectedStores: [
        { storeId: 'tienda-arequipa', nombre: 'Tienda Arequipa', gapUnidades: -85, diasCobertura: 8 },
        { storeId: 'cd-callao', nombre: 'CD Callao', gapUnidades: 120, diasCobertura: 35 },
      ],
      sku: { id: 'SKU-IND-BOT-40', categoria: 'Industrial', talla: '40' },
      createdAt: NOW_ISO,
    },

    // 12) Shift demanda (qué cambió: tendencia)
    {
      id: 'alrt-0012',
      titulo: 'Shift de demanda hacia Industrial (+12%)',
      descripcion: 'Crecimiento B2B en Industrial mientras Urbano se estabiliza. Ajustar mix de producción.',
      severidad: 'media',
      status: 'ok',
      categoria: 'Demanda',
      region: 'Centro',
      sucursalId: 'planta-lima-norte',
      sucursalNombre: 'Planta Lima Norte',
      impactoFinanciero: 0,
      coberturaDias: 0,
      delta: 12,
      entidadRelacionada: { tipo: 'producto', id: 'CAT-INDUSTRIAL', nombre: 'Categoría Industrial' },
      evidence: makeEvidence([
        { label: 'Crecimiento Industrial', value: 12, unit: '%' },
        { label: 'Share Industrial', value: 38, unit: '%' },
      ]),
      actions: makeActions([
        { label: 'Ajustar mix producción', impactHint: 'Optimiza rentabilidad', nextStep: 'Ver lista SKUs' },
      ]),
      sku: { id: 'CAT-INDUSTRIAL', categoria: 'Industrial' },
      createdAt: NOW_ISO,
    },
  ],
};