# Planificador Inteligente — Guía paso a paso para la Demo de NEXO

**Objetivo del documento:** explicar con extremo detalle *qué hacer*, *en qué orden* y *cómo* para convertir la sección de Planificación de tu demo en un **Planificador Inteligente** convincente, 100% frontend (estático) y listo para mostrar al cliente.

---

## 1. Resultado buscado (qué debe lograr la pantalla "Planificación Inteligente")

**Visión final:**

Una pantalla principal —el *Planificador Estratégico*— donde el usuario (ej. Director de Operaciones) pasa de tomar decisiones verbales basadas en Excel a: 1) visualizar riesgos y oportunidades automáticamente, 2) revisar recomendaciones generadas por los AI Agents (simuladas en frontend), 3) comparar escenarios (base vs IA vs optimizado), y 4) desplegar un plan operativo (MRP drill) con acciones concretas. Todo esto con explicabilidad ("por qué") y métricas ejecutivas (OTIF, Margen, Inventario $ en riesgo, Score de riesgo).

**Características no negociables del resultado:**
- Centrado en decisiones (no tablas CRUD).  
- Traceability visual: cada recomendación muestra la huella en la ontología (resaltado del grafo).  
- Simulación + impacto financiero visible.  
- Flujo demo claro: Forecast IA → Planificador Estratégico → Simulador Estratégico → Detalle Operativo (MRP).  
- Interfaz totalmente estática: todos los datos pueden venir de JSON frontales, pero deben sentirse realistas.

---

## 2. Resumen ejecutivo de pasos (vista rápida)

1. Eliminar/ocultar MRP Avanzado del menú principal; dejarlo como drill operativo.  
2. Fusionar **Simulador What-If** + **Capacidad & Cuellos** en una nueva pantalla: **Simulador Estratégico**.  
3. Conservar **Forecast IA** y enriquecerlo (bandas de incertidumbre + explicación por features).  
4. Crear la pantalla central **Planificador Estratégico** (nueva) y posicionarla como entrypoint de "Planificación Inteligente".  
5. Reestructurar menú y navegación.  
6. Preparar datasets JSON estáticos para cada pantalla (forecast, agentes, resultados de simulación, ontología simplificada).  
7. Preparar guión de demo y assets (microcopy, iconografía, badges, colors).  

---

## 3. Paso a paso detallado (ejecución)

### Paso 0 — Recursos iniciales que necesitas (frente al frontend estático)
- Carpeta `/data/` con JSONs: `forecast.json`, `agents_output.json`, `scenario_base.json`, `scenario_ia.json`, `ontologia_graph.json`, `mrp_drill.json`.
- Componentes UI listos: cards KPI, sliders, toggles, charts (line, bar, area, stacked), tabla minimalista, grafo visual (libre como d3/vis-network estático con datos precargados).  
- Iconografía y paleta (mantén la actual).  
- Un diseñador que pueda convertir un layout en Figma en un HTML estático si se requiere.

---

### Paso 1 — Reorganizar el menú de Planificación (cambio mínimo y necesario)
**Qué cambiar en el menú lateral:**
- Reemplazar orden actual por:
  1. Planificador Estratégico (nueva, *entrypoint*)
  2. Simulador Estratégico (fusionada)
  3. Forecast IA (mejorada)
  4. Detalle Operativo (MRP) — mover a sección "Operaciones" o mantener en Planificación como modal/drill

**Por qué:** el cliente debe entrar por la capa estratégica; desde ahí puede bajar a detalles operativos.

**Tareas concretas para frontend (estático):**
- Cambiar labels de menú y rutas (ej.: `/planificador`, `/simulador`, `/forecast`, `/mrp-drill`).

---

### Paso 2 — Pantalla: MRP Avanzado → *DETALLE OPERATIVO (drill)*
**Acción inmediata:** Quitar del menú principal y convertir en drill modal o ruta secundaria.

**Qué mostrar (versión mínima operativa para demo):**
- Lista acotada: solo "Items críticos" (filtros: faltante > threshold OR recomendados por planificador).  
- Columnas: Producto, Demanda, Stock, Faltante, Orden Sugerida, Lead Time, Riesgo, Origen de recomendación (Agent).  
- Botón: "Ver trazabilidad" que abre overlay con el grafo ontológico y resalta las entidades relacionadas.

**Datos de ejemplo (JSON mínimo):**
```json
[
  {"sku":"GP-3K","demand":204,"stock":20,"faltante":184,"order":221,"lead_time":"12d","riesgo":"alto","origen":"ProductionPlannerAgent"},
  {"sku":"TF-100","demand":216,"stock":75,"faltante":141,"order":169,"lead_time":"32d","riesgo":"alto","origen":"InventoryOptimizerAgent"}
]
```

**Micro-interacciones (estático, simulado):**
- Click fila → modal con detalle + botón "Exportar plan (simulado)" que muestra toast "Plan exportado a MRP (simulado)".

---

### Paso 3 — Pantalla: Simulador Estratégico (fusionar What-If + Capacidad)
**Nueva pantalla que reemplaza ambas.**

**Estructura y componentes:**
- **Header**: selector planta, horizonte (30d/90d/Trimestral), rol.  
- **Row KPI** (tarjetas): Órdenes en Riesgo, OTIF %, Cobertura Inv (días), Impacto S/ (valor).  
- **Panel izquierdo (controles)**:
  - Slider: Producción (%)  
  - Slider: Adelantar entrega (días)  
  - Toggle: Proveedor alternativo (si/no)  
  - Toggle: Turno extra  
  - Dropdown: Prioridad de SKU (Top clients / Top margin)  
  - Guardar escenario (input nombre + botón)
- **Centro (visual principal)**: Gráfica comparativa (Base vs Simulado) con línea sólida (simulado) y línea punteada (base). Mostrar bandas de incertidumbre si aplica.  
- **Panel derecho (recomendaciones automáticas)**: lista priorizada con 3-6 recomendaciones. Cada item: título, impacto estimado (delta KPIs), confianza, botón "ver razonamiento".
- **Footer**: Botones {
  - Ejecutar Simulación (aplica cambios en vista)  
  - Aplicar al Planificador (mueve resultados a Pantalla Planificador)  
}

**Datos a preparar (ejemplos JSON):**
- `scenario_base.json` (curva base)  
- `scenario_simulado.json` (curva post-slider)  
- `sim_recommendations.json` (lista de recomendaciones)

**Comportamiento para demo (estático):**
- Al mover sliders, la gráfica se actualiza con pre-calculados en frontend (no calcules en runtime complejo; usa lookup tables o simples transformaciones).  
- Botón "Aplicar al Planificador" abre modal "Enviar escenario X al Planificador" → confirma y añade 1 recomendación en la pantalla Planificador.

**Mock de recomendación (obj):**
```json
{"id":"rec-123","accion":"Activar turno extra en Lima 2","impacto":{"OTIF":3,"costo":12000},"confianza":0.87,"trace":["Line 2 - Lima","Orden 221","Proveedor X lead time"]}
```

---

### Paso 4 — Pantalla: Forecast IA (mejorada)
**Mantener pero enriquecer la narrativa.**

**Qué mostrar:**
- Gráfica principal: Demanda general — línea real vs predicción (media) + banda de confianza (sombreada).  
- KPI laterales: Error histórico (MAPE), Confianza general, Horizon chosen.  
- Lista (derecha): Forecast por producto (top 10) con % delta y barra de confianza.  
- Panel inferior/colapsable: "Explicación" → features que explican el forecast (ej.: tendencia + estacionalidad + promoción X).  
- Botón destacado: **Enviar al Planificador Estratégico** (envía un paquete `forecast_snapshot` con la predicción y metadatos).  

**Datos para frontend:**
- `forecast.json` con arrays de series y un `explainability` array por producto (puede ser strings).  

**Microcopy sugerida:**
- Texto explicativo arriba: "Forecast IA: predicción probabilística para los próximos 30 días. Usa la banda para ver riesgos de demanda."  

---

### Paso 5 — Pantalla central: PLANIFICADOR ESTRATÉGICO (NUEVA) — Detalle exhaustivo

> **Esta es la pantalla que debes diseñar con prioridad 1.**

**Propósito:** Ser el S&OP digital: reunir Forecast, Recomendaciones (agents) y Simulaciones. Permitir decidir y "enviar al operativo".

**Layout (sugerido):**
- **Top bar:** Selector planta / Horizonte / Rol / Botón "Demo guiada".  
- **Fila KPI (cards grandes)**: OTIF proyectado, Riesgo S&OP (score 0-100), Impacto en Margen (S/), Inventario $ en riesgo, #Recomendaciones activas.  
- **Columna izquierda (narrow, 30%)**: Escenarios guardados (lista), controles rápidos (crear nuevo), timeline de versiones.  
- **Centro (50%) — Canvas principal:**  
  - Vista card: *Decisiones Prioritarias* (lista con 3-5 tarjetas).  
  - Debajo: Comparador (tabla / mini charts) — Base vs Plan IA vs Optimizado.  
- **Columna derecha (20%) — Acciones/Agents:**  
  - Lista priorizada de recomendaciones (similar al Simulador), con:  
    - Título acción  
    - Agente responsable (badge)  
    - Impacto (delta KPIs)  
    - Confianza  
    - Botones: "Ver razonamiento" | "Simular" | "Aplicar"  
- **Modal/overlay:** Razonamiento visual (grafo) y audit trail (qué inputs usó el agente).

**Comportamiento demo (estático):**
- La pantalla carga un `planner_snapshot.json` que contiene: KPIs, lista de recomendaciones y sus traces.  
- Click "Ver razonamiento" muestra overlay con el grafo (datos de `ontologia_graph.json`) y resalta nodos que coinciden con el `trace` de la recomendación.
- Click "Aplicar" marca la recomendación como "applied" y añade una entrada al timeline (static update, no backend).  

**Formato de una recomendación (JSON):**
```json
{
  "id":"rec-001",
  "titulo":"Mover 40% de GP-3K a Planta Arequipa",
  "agente":"ProductionPlannerAgent",
  "impacto":{"OTIF":2.9,"margen":-8000,"inventario_riesgo":-12000},
  "confianza":0.89,
  "trace":["SKU:GP-3K","Planta:Lima Norte","Proveedor:X","LeadTime:30d"]
}
```

**UX importante:**
- Las recomendaciones deben estar ordenadas por *impacto ajustado por confianza*.
- Mostrar claramente *coste de la acción* vs *beneficio en servicio/margen* para facilitar decisión ejecutiva.

---

### Paso 6 — Ontología visual simplificada (grafo)
**Qué hacer (estático):**
- Preparar `ontologia_graph.json` con nodos: Planta, SKU, Proveedor, Pedido, Línea, OrdenProducción.  
- Cada recomendación debe incluir un `trace` que referencia los nodos por id.  
- El grafo en la UI se muestra con una vista simplificada y una leyenda: colores por tipo (Proveedor = rojo/alarma; Planta = azul; SKU = gris).

**Ejemplo de nodo:**
```json
{"id":"p-lima-n","type":"planta","label":"Planta Lima Norte"}
```

**Interacción demo:**
- Al abrir "Ver razonamiento", el grafo centra y realiza un pulso visual en los nodos del trace.  
- Agregar tooltip en cada nodo con 2-3 datos clave (ej.: lead time, stock, ubicación).

---

### Paso 7 — Datos estáticos y cómo organizarlos (estructura de la carpeta `/data`)
- `forecast.json` — series por día, por producto, explicaciones por producto.  
- `planner_snapshot.json` — KPIs + recomendaciones + cronología.  
- `scenario_base.json`, `scenario_simulado.json` — series para gráficas en Simulador.  
- `sim_recommendations.json` — recomendaciones sugeridas por simulador (con trace).  
- `ontologia_graph.json` — nodos + edges.  
- `mrp_drill.json` — registros operativos relevantes.  

**Tip:** crea los JSON con valores realistas (rangos, formatos, monedas). El realismo vende.

---

### Paso 8 — Microcopy, microinteractions y textos clave (importante para la demo)
**Microcopy ejemplos:**
- Planificador: "Se han detectado 4 decisiones críticas para el próximo ciclo. Revisa las recomendaciones y aplica el plan."  
- Recomendación: "Activar turno extra en Línea 2 — Confianza 87% — Impacto OTIF +3% — Coste S/ 12,000"  
- Tooltip forecast: "Banda = intervalo 80% de confianza"  

**Toasts / feedback rápido:**
- Al aplicar recomendación: "Recomendación aplicada. Se ha generado el paquete operativo (simulado)."  
- Al guardar escenario: "Escenario guardado: Aumento demanda +20%"  

**Animaciones simples (CSS):**
- Pulso en nodo del grafo al ver razonamiento.  
- Fade-in para panel recomendaciones.  
- Transición suave en gráficas al cambiar sliders.

---

### Paso 9 — Guión de demo (7 minutos) ligado a las pantallas
**Min 0:00-0:45 — Intro breve (slide):** problema (planificación verbal + excel).  
**Min 0:45-2:00 — Forecast IA:** mostrar curva + banda de confianza; botón "Enviar al Planificador".  
**Min 2:00-4:00 — Planificador Estratégico:** presentar KPIs, listar recomendaciones, abrir "Ver razonamiento" para la recomendación clave y resaltar grafo.  
**Min 4:00-5:30 — Simulador Estratégico:** seleccionar escenario "Aumento demanda 20%"; mostrar impacto y recomendaciones automáticas.  
**Min 5:30-6:30 — Aplicar plan / Drill MRP:** pulsar "Aplicar" en Planificador → abrir Detalle Operativo (filtrado a items críticos) → mostrar cómo se vería la orden sugerida.  
**Min 6:30-7:00 — Cierre:** Impacto esperado (slide) + próximos pasos (POC con datos reales, integración).

---

### Paso 10 — Checklist técnico (tareas frontend concretas)
- [ ] Actualizar rutas y menú según nueva jerarquía.  
- [ ] Implementar componente Planificador (cards KPI, lista recomendaciones, modal grafo).  
- [ ] Reemplazar Simulador y Capacidad por Simulador Estratégico con sliders y panel derecho.  
- [ ] Mejorar Forecast (bandas + explainability panel).  
- [ ] Preparar JSONs realistas en `/data/`.  
- [ ] Añadir animaciones CSS y toasts.  
- [ ] Probar recorrido de demo (script 7 min) con stakeholders.  

---

### Paso 11 — Consideraciones visuales y de diseño (para el designer)
- Usa tipografía y paddings consistentes con la demo actual.  
- Lines & charts deben usar tonos suaves; reserves colores fuertes solo para alertas/alto riesgo.  
- Tarjetas de recomendación: usa 2 columnas internas (izq: texto, der: métricas y botones).  
- Grafo: simplifica, evita mostrar todas las relaciones; focaliza en el trace.

---

### Paso 12 — Pruebas y validación con cliente (qué preguntarles)
- ¿Qué horizonte prefieren (30/90/365 días)?  
- ¿Qué KPI es la prioridad (OTIF / Margen / Inventario)?  
- ¿Quieren ver impacto financiero o sólo operativo?  
- ¿Prefieren ver más o menos explicabilidad técnica? (nivel ejecutivo vs técnico)

---

## 4. Anexos prácticos (snippets y ejemplos rápidos)

### A) Ejemplo mínimo `planner_snapshot.json`
```json
{
  "kpis":{"otif":89,"riesgo_sop":38,"impacto_margen":-185000,"inventario_riesgo":120000},
  "recomendaciones":[
    {"id":"r1","titulo":"Mover 40% GP-3K a Arequipa","agente":"ProductionPlannerAgent","impacto":{"otif":2.9,"margen":-8000},"confianza":0.89,"trace":["SKU:GP-3K","Planta:Lima Norte","Proveedor:X"]},
    {"id":"r2","titulo":"Activar turno extra Línea 2","agente":"ProductionPlannerAgent","impacto":{"otif":1.8,"margen":-12000},"confianza":0.74,"trace":["Linea:2","Planta:Lima Norte"]}
  ],
  "timeline":[]
}
```

### B) Estructura minimal `ontologia_graph.json` (nodos + edges)
```json
{"nodes":[{"id":"sku-gp3k","type":"sku","label":"Generador GP-3K"},{"id":"pl-lima","type":"planta","label":"Planta Lima Norte"},{"id":"prov-x","type":"proveedor","label":"Proveedor X"}],"edges":[{"from":"prov-x","to":"sku-gp3k","label":"provee"},{"from":"pl-lima","to":"sku-gp3k","label":"produce"}]}
```

---

## 5. Priorización de mínima viabilidad (MVP) para la demo (qué hacer primero)
1. Crear `planner_snapshot.json` y la UI del Planificador con 3 recomendaciones (statics).  
2. Conectar botón "Ver razonamiento" al grafo estático y hacer el highlight.  
3. Preparar `forecast.json` y el botón "Enviar al Planificador" (que carga el snapshot).  
4. Hacer Simulador Estratégico con 2 sliders y 3 recomendaciones simuladas.  
5. MRP drill minimal (lista de items críticos).  

---
