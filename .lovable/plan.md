

# NEXO — Centro de Control Operativo Inteligente para Fábricas

## Visión General
Plataforma SaaS demo-ready en español, desktop-first, modo claro. Sistema operativo industrial con ontología + IA + agentes autónomos. Todo funciona en memoria con datos simulados coherentes (1000 lotes, 200 productos, 6 proveedores, 4-6 sucursales, BOMs).

---

## 1. Sistema de Diseño & Layout Base

**Tema personalizado NEXO:**
- Fondo: #F4F6F8, Cards: #FFFFFF, Texto: #0A0A0A
- Primario azul profundo: #0F2A5A
- Verde IA: #0E7C61, Violeta simulación: #5E60CE, Rojo riesgo: #C1121F
- Border radius 12px, sombras suaves, estilo minimalista con iconos lineales

**Layout de 3 zonas:**
- **Sidebar izquierda retráctil** (~240px ↔ ~72px): Transición 200ms, tooltips en modo compacto, indicador de módulo activo, nunca desaparece
- **Topbar**: Selector sucursal, selector rol (Admin/Operaciones/Compras), estado sistema, botón "Demo Guiada", botón Chat IA
- **Panel derecho colapsable**: Chat IA global, sidepanel de entidad, panel de agente, simulación contextual

---

## 2. Navegación Completa (6 secciones, ~20 pantallas)

- **🔵 Centro de Control:** Dashboard Ejecutivo, Riesgos Globales, Impacto Financiero
- **🧠 Ontología & Trazabilidad:** Grafo Ontológico, Trazabilidad (tabs Interna/Externa)
- **⚙ Planificación Inteligente:** MRP Avanzado, Simulador What-If, Capacidad & Cuellos de Botella, Forecast IA
- **🏭 Operaciones:** Producción, Inventarios, Compras, Ventas, Proveedores
- **🤖 Automatización & Agentes:** Orchestrator, Agente Producción, Agente Compras, Agente Inventario, Motor de Workflows
- **📊 Finanzas & Reportes:** Impacto Contable, Margen por Orden, Exportaciones

---

## 3. Dashboard Ejecutivo

- **5 KPIs estratégicos** con número grande, tendencia ↑↓, sparkline 30 días, color contextual (verde/ámbar/rojo): Órdenes en riesgo, OTIF%, Cobertura inventario, Dependencia proveedor crítico, Impacto financiero proyectado (S/)
- **Gráficos de tendencias operativas** con evolución de riesgo, utilización de capacidad, proyección futura punteada
- **Heatmap de riesgo** por sucursal vs modelo
- **Panel de Alertas IA** clicables que navegan al Grafo con impacto resaltado

---

## 4. Grafo Ontológico (Pantalla Estrella)

Implementado con **React Flow** para máxima interactividad:
- Layout force-directed con movimiento suave de nodos
- Zoom, pan, filtros por tipo de entidad (Material, Proveedor, Producto, OrdenProducción, Lote, Cliente, Sucursal)
- **Modo Impacto:** Al seleccionar alerta, se ilumina la ruta crítica y se atenúan nodos irrelevantes
- **Modo Simulación:** Conectado al Simulador What-If
- **Sidepanel** al click en nodo: propiedades, relaciones, métricas, impacto financiero, botones "Ver trazabilidad", "Simular impacto", "Consultar IA"

---

## 5. Trazabilidad

Pantalla con tabs para un lote seleccionado:
- **Tab Interna:** Timeline vertical (producción → máquina → control calidad → almacén → consumo materiales)
- **Tab Externa:** Flujo logístico horizontal (fábrica → puerto → en tránsito → sucursal → entregado)
- Botón "Ver en Grafo Ontológico" que navega al grafo con el lote resaltado

---

## 6. Planificación Inteligente

- **MRP Avanzado:** Tabla con producto, demanda, stock, faltante, orden sugerida, lead time, nivel riesgo
- **Simulador What-If:** Sliders (producción, fecha), toggles (proveedor alterno, turno extra). Al simular: actualiza KPIs, riesgo, impacto financiero y grafo en tiempo real
- **Capacidad & Cuellos de Botella:** Gráficos de utilización por línea, saturación proyectada, horas disponibles
- **Forecast IA:** Proyecciones de demanda con intervalos de confianza

---

## 7. Módulos de Operaciones

5 pantallas funcionales con tablas interactivas, filtros y métricas:
- **Producción:** Órdenes activas, estados, progreso
- **Inventarios:** Stock por producto/sucursal, alertas bajo stock
- **Compras:** Órdenes de compra, estados, proveedores
- **Ventas:** Pedidos, clientes, cumplimiento
- **Proveedores:** Evaluación, lead times, dependencia

---

## 8. Automatización & Agentes IA

- **Chat Global** (panel derecho): Respuestas estructuradas con efecto typing animado (resumen, motivo, impacto, evidencias con IDs clicables, confianza %)
- **3 Agentes especializados** (Producción, Compras, Inventario): Estado actual, última recomendación, riesgos monitoreados, historial de decisiones
- **Orchestrator:** Vista general de todos los agentes y su coordinación
- **IA contextual:** Botón "Consultar IA sobre esto" en cada entidad del sistema

---

## 9. Motor de Workflows

Canvas visual drag & drop real (estilo n8n enterprise) usando React Flow:
- Nodos: Trigger → Condición → Acción → Impacto
- Workflows de ejemplo predefinidos (stock bajo → evaluar proveedor → generar OC, recepción → actualizar inventario → recalcular forecast)
- Drag & drop para mover y conectar nodos
- Aspecto de sistema de automatización industrial real

---

## 10. Finanzas & Reportes

- **Margen por orden**, costos estándar vs real, impacto de decisiones IA
- **Modal de exportación** con rango fechas, sucursal, checkbox "incluir recomendaciones IA"
- **Descarga real** generada en memoria: PDF ejecutivo, Excel operativo, CSV datos crudos

---

## 11. Motor de Datos Simulados

Capa de datos en memoria con estado global consistente:
- 1000 lotes, 200 productos, 6 proveedores (3 de China), 4-6 sucursales
- BOMs coherentes con relaciones entre entidades
- Las simulaciones actualizan KPIs y métricas en tiempo real durante la sesión
- Datos en español con moneda S/ (soles)

