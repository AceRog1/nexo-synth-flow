// src/data/mocks/riesgos.mock.ts
import type { AlertaIA, Proveedor, OrdenProduccion, Sucursal } from '@/data/types';

function dateStr(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().split('T')[0];
}

export const riesgosMock: {
  sucursales: Sucursal[];
  proveedores: Proveedor[];
  ordenesProduccion: OrdenProduccion[];
  alertas: AlertaIA[];
} = {
  sucursales: [
    { id: 'SUC-001', nombre: 'Planta Central', ciudad: 'Lima', region: 'Lima' },
    { id: 'SUC-002', nombre: 'CD Norte', ciudad: 'Trujillo', region: 'Norte' },
    { id: 'SUC-003', nombre: 'CD Sur', ciudad: 'Arequipa', region: 'Sur' },
  ],

  proveedores: [
    { id: 'PROV-001', nombre: 'Cueros Andinos', pais: 'Perú', leadTimeDias: 14, confiabilidad: 82, esCritico: true },
    { id: 'PROV-002', nombre: 'Suelas Pacífico', pais: 'Perú', leadTimeDias: 18, confiabilidad: 74, esCritico: true },
    { id: 'PROV-003', nombre: 'Textiles Norte', pais: 'Perú', leadTimeDias: 10, confiabilidad: 88, esCritico: false },
    { id: 'PROV-004', nombre: 'Accesorios Lima', pais: 'China', leadTimeDias: 25, confiabilidad: 67, esCritico: false },
  ],

  ordenesProduccion: [
    {
      id: 'OP-1001',
      productoId: 'PROD-001',
      cantidad: 1200,
      fechaInicio: dateStr(8),
      fechaFin: dateStr(1),
      estado: 'retrasada',
      progreso: 65,
      sucursalId: 'SUC-001',
      prioridad: 'alta',
    },
    {
      id: 'OP-1002',
      productoId: 'PROD-002',
      cantidad: 800,
      fechaInicio: dateStr(6),
      fechaFin: dateStr(-5),
      estado: 'en_proceso',
      progreso: 40,
      sucursalId: 'SUC-001',
      prioridad: 'media',
    },
    {
      id: 'OP-1003',
      productoId: 'PROD-001',
      cantidad: 600,
      fechaInicio: dateStr(10),
      fechaFin: dateStr(0),
      estado: 'retrasada',
      progreso: 70,
      sucursalId: 'SUC-002',
      prioridad: 'alta',
    },
    {
      id: 'OP-1004',
      productoId: 'PROD-003',
      cantidad: 500,
      fechaInicio: dateStr(15),
      fechaFin: dateStr(6),
      estado: 'completada',
      progreso: 100,
      sucursalId: 'SUC-003',
      prioridad: 'baja',
    },
  ],

  alertas: [
    // Estratégicos (Producto)
    {
      id: 'ALT-001',
      tipo: 'riesgo',
      severidad: 'alta',
      titulo: 'Desaceleración de demanda — PROD-001',
      descripcion: 'Caída sostenida en ventas (14–21 días) vs periodo anterior. Riesgo de acumulación.',
      entidadRelacionada: { tipo: 'Producto', id: 'PROD-001' },
      fecha: dateStr(1),
      impactoFinanciero: 26500,
    },
    {
      id: 'ALT-002',
      tipo: 'riesgo',
      severidad: 'alta',
      titulo: 'Sobrestock — cobertura alta en PROD-001',
      descripcion: 'Cobertura por encima del umbral (stock vs ventas recientes). Riesgo de liquidación.',
      entidadRelacionada: { tipo: 'Producto', id: 'PROD-001' },
      fecha: dateStr(2),
      impactoFinanciero: 31200,
    },
    {
      id: 'ALT-003',
      tipo: 'riesgo',
      severidad: 'media',
      titulo: 'Producción expuesta — OP-1001 incrementará stock',
      descripcion: 'Órdenes abiertas aportarán unidades adicionales mientras la demanda está débil.',
      entidadRelacionada: { tipo: 'Sucursal', id: 'SUC-001' },
      fecha: dateStr(0),
      impactoFinanciero: 14800,
    },

    // Operativos (Proveedor / OTIF / retrasos)
    {
      id: 'ALT-004',
      tipo: 'alerta',
      severidad: 'media',
      titulo: 'Proveedor con confiabilidad baja — PROV-002',
      descripcion: 'Confiabilidad por debajo del objetivo; riesgo de afectar producción por insumo crítico.',
      entidadRelacionada: { tipo: 'Proveedor', id: 'PROV-002' },
      fecha: dateStr(1),
      impactoFinanciero: 7600,
    },
    {
      id: 'ALT-005',
      tipo: 'alerta',
      severidad: 'media',
      titulo: 'OTIF en caída — CD Norte',
      descripcion: 'Aumento de entregas tardías esta semana. Revisar rutas y capacidad.',
      entidadRelacionada: { tipo: 'Sucursal', id: 'SUC-002' },
      fecha: dateStr(2),
      impactoFinanciero: 6100,
    },
    {
      id: 'ALT-006',
      tipo: 'alerta',
      severidad: 'baja',
      titulo: 'Órdenes retrasadas — Planta Central',
      descripcion: 'Incremento de OPs con estado “retrasada”. Revisar cuello de botella.',
      entidadRelacionada: { tipo: 'Sucursal', id: 'SUC-001' },
      fecha: dateStr(0),
      impactoFinanciero: 3300,
    },
  ],
};