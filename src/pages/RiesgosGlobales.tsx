import { useEffect, useMemo, useState } from "react";
import { useNexo } from "@/data/store";
import { riesgosMock } from "@/data/mocks/riesgos.mock";
import {
  AlertTriangle,
  ShieldAlert,
  TrendingDown,
  Factory,
  Truck,
  Search,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
  ChevronRight,
  X,
  ClipboardList,
  Lightbulb,
  Info,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from "recharts";

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

function money(n: number) {
  return `S/ ${Math.round(n).toLocaleString()}`;
}

function severityRank(sev: string) {
  if (sev === "alta") return 3;
  if (sev === "media") return 2;
  return 1;
}

function severityStyle(sev: string) {
  return sev === "alta"
    ? "bg-nexo-risk/10 text-nexo-risk border-nexo-risk/20"
    : sev === "media"
      ? "bg-nexo-warning/10 text-nexo-warning border-nexo-warning/20"
      : "bg-nexo-ia/10 text-nexo-ia border-nexo-ia/20";
}

/** Estratégico = decisiones de inventario/ventas/producción (principalmente Producto) */
function isStrategicAlert(a: any) {
  const tipo = String(a?.entidadRelacionada?.tipo ?? "").toLowerCase();
  if (tipo === "producto") return true;

  const t = String(a?.titulo ?? "").toLowerCase();
  return [
    "desaceler",
    "sobrestock",
    "cobertura",
    "rotación",
    "rotacion",
    "demanda",
    "talla",
    "modelo",
    "sku",
    "inventario",
    "ventas",
    "tendencia",
    "producción expuesta",
    "produccion expuesta",
  ].some((k) => t.includes(k));
}

function matchesQuery(a: any, q: string) {
  if (!q) return true;
  const hay =
    `${a?.titulo ?? ""} ${a?.descripcion ?? ""} ${a?.entidadRelacionada?.tipo ?? ""} ${a?.entidadRelacionada?.id ?? ""}`.toLowerCase();
  return hay.includes(q.toLowerCase());
}

function getSuggestedAction(a: any) {
  const t = String(a?.titulo ?? "").toLowerCase();
  const tipo = String(a?.entidadRelacionada?.tipo ?? "").toLowerCase();

  if (t.includes("desaceler")) return "Ajustar producción / mix";
  if (t.includes("sobrestock") || t.includes("cobertura"))
    return "Plan de salida";
  if (t.includes("producción expuesta") || t.includes("produccion expuesta"))
    return "Pausar / repriorizar";
  if (tipo === "proveedor") return "Proveedor alterno";
  if (t.includes("otif") || t.includes("retras") || t.includes("capacidad"))
    return "Reprogramar";
  return "Revisar";
}

/** Explicación breve basada en el texto de la alerta (sin IA) */
function buildWhy(a: any) {
  const t = String(a?.titulo ?? "").toLowerCase();
  const desc = String(a?.descripcion ?? "");

  if (t.includes("desaceler")) {
    return {
      why: "Baja de demanda detectada.",
      evidence: desc || "Señal de caída en ventas recientes.",
      whatToCheck: [
        "Tendencia por canal",
        "Rotación por SKU",
        "Producción en curso",
      ],
      actions: ["Reducir OPs futuras", "Ajustar mix", "Activar salida"],
    };
  }

  if (t.includes("sobrestock") || t.includes("cobertura")) {
    return {
      why: "Cobertura alta / stock acumulado.",
      evidence: desc || "Relación stock vs ventas elevó la cobertura.",
      whatToCheck: [
        "Stock por talla",
        "Rotación semanal",
        "Reposición/producción entrante",
      ],
      actions: ["Detener reposición", "Redistribuir", "Salida controlada"],
    };
  }

  if (t.includes("producción expuesta") || t.includes("produccion expuesta")) {
    return {
      why: "Producción activa con riesgo de exceso.",
      evidence: desc || "Señal cruzada: demanda baja + OPs abiertas.",
      whatToCheck: [
        "OPs abiertas",
        "Cantidad que ingresa a stock",
        "Costo de parar vs liquidar",
      ],
      actions: ["Pausar baja prioridad", "Repriorizar", "Lotes más pequeños"],
    };
  }

  if (
    t.includes("proveedor") ||
    String(a?.entidadRelacionada?.tipo ?? "").toLowerCase() === "proveedor"
  ) {
    return {
      why: "Riesgo de incumplimiento del proveedor.",
      evidence: desc || "Retraso o confiabilidad baja.",
      whatToCheck: ["Lead time real", "Órdenes afectadas", "Plan alterno"],
      actions: ["Activar alterno", "Ajustar plan", "Buffer"],
    };
  }

  if (t.includes("otif") || t.includes("retras")) {
    return {
      why: "Aumento de retrasos / caída OTIF.",
      evidence: desc || "Variación negativa en entregas.",
      whatToCheck: ["Dónde se concentra", "Capacidad", "Pedidos críticos"],
      actions: ["Reprogramar", "Priorizar críticos", "Ajustar capacidad"],
    };
  }

  return {
    why: "Evento detectado por severidad e impacto.",
    evidence: desc || "Sin evidencia adicional.",
    whatToCheck: ["Confirmar si la señal se sostiene"],
    actions: ["Definir acción según impacto"],
  };
}

export default function RiesgosGlobales() {
  const { state, updateState } = useNexo();

  /**
   * ✅ Inyecta el mock al store para que:
   * - tus KPIs, tabla y charts consuman data consistente
   * - no dependas del generator
   */
  useEffect(() => {
    updateState({
      alertas: riesgosMock.alertas,
      proveedores: riesgosMock.proveedores,
      ordenesProduccion: riesgosMock.ordenesProduccion,
      sucursales: riesgosMock.sucursales,
    });
  }, [updateState]);

  // UI state
  const [mode, setMode] = useState<"decisiones" | "todos" | "operativos">(
    "decisiones",
  );
  const [query, setQuery] = useState("");
  const [sevFilter, setSevFilter] = useState<
    "todas" | "alta" | "media" | "baja"
  >("todas");
  const [sortMode, setSortMode] = useState<"prioridad" | "impacto">(
    "prioridad",
  );
  const [showOperativosCharts, setShowOperativosCharts] = useState(false);
  const [selected, setSelected] = useState<any | null>(null);

  // Data (ya inyectada)
  const alerts = state.alertas ?? [];

  const { strategicAlerts, operationalAlerts } = useMemo(() => {
    const s: any[] = [];
    const o: any[] = [];
    for (const a of alerts) (isStrategicAlert(a) ? s : o).push(a);
    return { strategicAlerts: s, operationalAlerts: o };
  }, [alerts]);

  // KPIs
  const impactoTotal = useMemo(
    () =>
      alerts.reduce(
        (sum, a) => sum + Math.max(0, Number(a.impactoFinanciero ?? 0)),
        0,
      ),
    [alerts],
  );

  const impactoEstrategico = useMemo(
    () =>
      strategicAlerts.reduce(
        (sum, a) => sum + Math.max(0, Number(a.impactoFinanciero ?? 0)),
        0,
      ),
    [strategicAlerts],
  );

  const criticosEstrategicos = useMemo(
    () => strategicAlerts.filter((a) => a.severidad === "alta").length,
    [strategicAlerts],
  );

  // Base list by mode
  const baseList = useMemo(() => {
    if (mode === "operativos") return operationalAlerts;
    if (mode === "todos") return alerts;

    // decisiones: estratégico ordenado por prioridad
    const arr = [...strategicAlerts];
    arr.sort((a, b) => {
      const s = severityRank(b.severidad) - severityRank(a.severidad);
      if (s !== 0) return s;
      return (
        Number(b.impactoFinanciero ?? 0) - Number(a.impactoFinanciero ?? 0)
      );
    });
    return arr;
  }, [mode, operationalAlerts, alerts, strategicAlerts]);

  const filtered = useMemo(() => {
    return baseList
      .filter((a) => matchesQuery(a, query))
      .filter((a) =>
        sevFilter === "todas" ? true : a.severidad === sevFilter,
      );
  }, [baseList, query, sevFilter]);

  const sorted = useMemo(() => {
    const arr = [...filtered];
    arr.sort((a, b) => {
      if (sortMode === "impacto")
        return (
          Number(b.impactoFinanciero ?? 0) - Number(a.impactoFinanciero ?? 0)
        );
      const s = severityRank(b.severidad) - severityRank(a.severidad);
      if (s !== 0) return s;
      return (
        Number(b.impactoFinanciero ?? 0) - Number(a.impactoFinanciero ?? 0)
      );
    });
    return arr;
  }, [filtered, sortMode]);

  const top5 = sorted.slice(0, 5);
  const tableRows = sorted.slice(0, mode === "decisiones" ? 18 : 50);

  // Charts
  const riskByProvider = useMemo(() => {
    const proveedores = state.proveedores ?? [];
    return proveedores.map((p: any) => ({
      nombre: String(p.nombre ?? "")
        .split(" ")
        .slice(0, 2)
        .join(" "),
      riesgo: clamp(100 - Number(p.confiabilidad ?? 0), 0, 100),
      leadTime: Number(p.leadTimeDias ?? 0),
      critico: Boolean(p.esCritico),
    }));
  }, [state.proveedores]);

  const riskByBranch = useMemo(() => {
    const sucursales = state.sucursales ?? [];
    const ordenes = state.ordenesProduccion ?? [];
    return sucursales.map((s: any) => {
      const orders = ordenes.filter((o: any) => o.sucursalId === s.id);
      const delayed = orders.filter(
        (o: any) => o.estado === "retrasada",
      ).length;
      return {
        nombre: String(s.nombre ?? "")
          .replace("Planta ", "")
          .replace("CD ", ""),
        retrasadas: delayed,
        total: orders.length,
      };
    });
  }, [state.sucursales, state.ordenesProduccion]);

  const selectedExplain = useMemo(
    () => (selected ? buildWhy(selected) : null),
    [selected],
  );

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-nexo-risk" />
            Riesgos
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Prioridad: inventario, demanda y producción. Soporte: operación.
          </p>
        </div>

        <button
          onClick={() => setShowOperativosCharts((v) => !v)}
          className="text-xs rounded-full px-3 py-2 border border-border hover:bg-accent flex items-center gap-2"
        >
          <SlidersHorizontal className="h-4 w-4" />
          {showOperativosCharts ? "Ocultar charts" : "Ver charts"}
        </button>
      </div>

      {/* Hero cards */}
      <div className="grid grid-cols-3 gap-4">
        <div className="nexo-card p-5">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs text-muted-foreground">Impacto total</p>
              <p className="text-3xl font-bold text-nexo-risk mt-1">
                {money(impactoTotal)}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Suma de impacto estimado.
              </p>
            </div>
            <ShieldAlert className="h-8 w-8 text-nexo-risk" />
          </div>
        </div>

        <div className="nexo-card p-5">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs text-muted-foreground">
                Críticos estratégicos
              </p>
              <p className="text-3xl font-bold mt-1">{criticosEstrategicos}</p>
              <p className="text-xs text-muted-foreground mt-1">
                Alta severidad (inventario/ventas).
              </p>
            </div>
            <TrendingDown className="h-8 w-8 text-nexo-warning" />
          </div>
        </div>

        <div className="nexo-card p-5">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs text-muted-foreground">
                Impacto estratégico
              </p>
              <p className="text-3xl font-bold mt-1">
                {money(impactoEstrategico)}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Solo alertas de inventario/ventas.
              </p>
            </div>
            <Factory className="h-8 w-8 text-nexo-ia" />
          </div>
        </div>
      </div>

      {/* Mode + filters */}
      <div className="nexo-card p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setMode("decisiones")}
              className={`text-xs rounded-full px-3 py-2 border flex items-center gap-2 ${
                mode === "decisiones"
                  ? "bg-accent border-border"
                  : "border-border hover:bg-accent/60"
              }`}
            >
              <ClipboardList className="h-4 w-4" /> Decisiones
            </button>
            <button
              onClick={() => setMode("todos")}
              className={`text-xs rounded-full px-3 py-2 border ${
                mode === "todos"
                  ? "bg-accent border-border"
                  : "border-border hover:bg-accent/60"
              }`}
            >
              Todos
            </button>
            <button
              onClick={() => setMode("operativos")}
              className={`text-xs rounded-full px-3 py-2 border flex items-center gap-2 ${
                mode === "operativos"
                  ? "bg-accent border-border"
                  : "border-border hover:bg-accent/60"
              }`}
            >
              <Truck className="h-4 w-4" /> Operativos
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="h-4 w-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar…"
                className="pl-9 pr-3 py-2 text-sm rounded-xl border border-border bg-background w-[260px] focus:outline-none"
              />
            </div>

            <select
              value={sevFilter}
              onChange={(e) => setSevFilter(e.target.value as any)}
              className="text-sm rounded-xl border border-border bg-background px-3 py-2"
            >
              <option value="todas">Todas</option>
              <option value="alta">Alta</option>
              <option value="media">Media</option>
              <option value="baja">Baja</option>
            </select>

            <select
              value={sortMode}
              onChange={(e) => setSortMode(e.target.value as any)}
              className="text-sm rounded-xl border border-border bg-background px-3 py-2"
            >
              <option value="prioridad">Orden: prioridad</option>
              <option value="impacto">Orden: impacto</option>
            </select>
          </div>
        </div>

        <div className="mt-3 text-xs text-muted-foreground flex items-center gap-2">
          <Info className="h-4 w-4" />
          Clic en un riesgo para ver explicación breve y checklist.
        </div>
      </div>

      {/* Main layout */}
      <div className="grid grid-cols-3 gap-4">
        {/* Left */}
        <div className="col-span-2 flex flex-col gap-4">
          {/* Top 5 */}
          <div className="nexo-card p-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold flex items-center gap-2">
                <Lightbulb className="h-4 w-4 text-muted-foreground" />
                Top 5
              </h3>
              <span className="text-xs text-muted-foreground">
                Clic → detalle
              </span>
            </div>

            <div className="mt-3 grid grid-cols-1 gap-2">
              {top5.length === 0 ? (
                <div className="text-sm text-muted-foreground py-6 text-center">
                  Sin resultados.
                </div>
              ) : (
                top5.map((a: any) => {
                  const action = getSuggestedAction(a);
                  const active = selected?.id === a.id;

                  return (
                    <button
                      key={a.id}
                      onClick={() => setSelected(a)}
                      className={`text-left w-full rounded-2xl border px-3 py-3 hover:bg-accent/40 transition ${
                        active
                          ? "border-border bg-accent/30"
                          : "border-border/60"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span
                              className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${severityStyle(a.severidad)}`}
                            >
                              {a.severidad}
                            </span>
                            <span className="text-xs text-muted-foreground font-mono">
                              {a.entidadRelacionada?.tipo ?? "—"} /{" "}
                              {a.entidadRelacionada?.id ?? "—"}
                            </span>
                          </div>

                          <div className="text-sm font-semibold mt-1 truncate">
                            {a.titulo}
                          </div>
                          <div className="text-xs text-muted-foreground line-clamp-2 mt-1">
                            {a.descripcion ?? "Sin detalles."}
                          </div>

                          <div className="mt-2 flex flex-wrap gap-2">
                            <span className="text-[11px] rounded-full px-2 py-1 border border-border bg-background">
                              Impacto:{" "}
                              <b>
                                {money(
                                  Math.max(0, Number(a.impactoFinanciero ?? 0)),
                                )}
                              </b>
                            </span>
                            <span className="text-[11px] rounded-full px-2 py-1 border border-border bg-background">
                              Acción: <b>{action}</b>
                            </span>
                          </div>
                        </div>

                        <ChevronRight className="h-4 w-4 text-muted-foreground mt-1" />
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Table */}
          <div className="nexo-card p-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold">Lista priorizada</h3>
              <span className="text-xs text-muted-foreground">
                Mostrando {tableRows.length} de {sorted.length}
              </span>
            </div>

            <div className="overflow-x-auto mt-3">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-2 font-medium text-muted-foreground">
                      Sev
                    </th>
                    <th className="text-left py-2 font-medium text-muted-foreground">
                      Categoría
                    </th>
                    <th className="text-left py-2 font-medium text-muted-foreground">
                      Título
                    </th>
                    <th className="text-left py-2 font-medium text-muted-foreground">
                      Entidad
                    </th>
                    <th className="text-right py-2 font-medium text-muted-foreground">
                      Impacto
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {tableRows.map((a: any) => {
                    const strategic = isStrategicAlert(a);
                    return (
                      <tr
                        key={a.id}
                        className="border-b border-border/50 hover:bg-accent/40 cursor-pointer"
                        onClick={() => setSelected(a)}
                      >
                        <td className="py-2">
                          <span
                            className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${severityStyle(a.severidad)}`}
                          >
                            {a.severidad}
                          </span>
                        </td>
                        <td className="py-2">
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                              strategic
                                ? "bg-nexo-ia/10 text-nexo-ia"
                                : "bg-muted text-muted-foreground"
                            }`}
                          >
                            {strategic ? "estratégico" : "operativo"}
                          </span>
                        </td>
                        <td className="py-2 max-w-[520px] truncate">
                          {a.titulo}
                        </td>
                        <td className="py-2 font-mono text-muted-foreground">
                          {a.entidadRelacionada?.tipo ?? "—"}:
                          {a.entidadRelacionada?.id ?? "—"}
                        </td>
                        <td className="py-2 text-right font-semibold">
                          {money(Math.max(0, Number(a.impactoFinanciero ?? 0)))}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {sorted.length === 0 && (
              <div className="text-sm text-muted-foreground py-8 text-center">
                Sin resultados.
              </div>
            )}
          </div>
        </div>

        {/* Right: Detail */}
        <div className="nexo-card p-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold">Detalle</h3>
            {selected && (
              <button
                onClick={() => setSelected(null)}
                className="text-xs rounded-full px-2 py-1 border border-border hover:bg-accent"
                aria-label="Cerrar detalle"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {!selected ? (
            <div className="mt-4 rounded-2xl border border-border/60 p-4 bg-background">
              <p className="text-sm font-medium">Selecciona un riesgo</p>
              <p className="text-xs text-muted-foreground mt-1">
                Se muestra causa, evidencia y checklist.
              </p>
            </div>
          ) : (
            <div className="mt-4">
              <div className="rounded-2xl border border-border/60 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${severityStyle(selected.severidad)}`}
                      >
                        {selected.severidad}
                      </span>
                      <span className="text-xs text-muted-foreground font-mono">
                        {selected.entidadRelacionada?.tipo ?? "—"} /{" "}
                        {selected.entidadRelacionada?.id ?? "—"}
                      </span>
                    </div>

                    <div className="text-sm font-semibold mt-2">
                      {selected.titulo}
                    </div>
                    <div className="text-xs text-muted-foreground mt-2">
                      {selected.descripcion ?? "Sin descripción."}
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-xs text-muted-foreground">Impacto</div>
                    <div className="text-lg font-semibold">
                      {money(
                        Math.max(0, Number(selected.impactoFinanciero ?? 0)),
                      )}
                    </div>
                  </div>
                </div>

                {selectedExplain && (
                  <div className="mt-4 grid grid-cols-1 gap-3">
                    <div className="rounded-xl border border-border/60 p-3">
                      <div className="text-xs font-semibold text-muted-foreground">
                        Causa
                      </div>
                      <div className="text-sm mt-1">{selectedExplain.why}</div>
                    </div>

                    <div className="rounded-xl border border-border/60 p-3">
                      <div className="text-xs font-semibold text-muted-foreground">
                        Evidencia
                      </div>
                      <div className="text-sm mt-1">
                        {selectedExplain.evidence}
                      </div>
                    </div>

                    <div className="rounded-xl border border-border/60 p-3">
                      <div className="text-xs font-semibold text-muted-foreground">
                        Checklist
                      </div>
                      <ul className="mt-2 space-y-1 text-sm list-disc pl-5">
                        {selectedExplain.whatToCheck.map(
                          (x: string, i: number) => (
                            <li key={i}>{x}</li>
                          ),
                        )}
                      </ul>
                    </div>

                    <div className="rounded-xl border border-border/60 p-3">
                      <div className="text-xs font-semibold text-muted-foreground">
                        Acción
                      </div>
                      <ul className="mt-2 space-y-1 text-sm list-disc pl-5">
                        {selectedExplain.actions.map((x: string, i: number) => (
                          <li key={i}>{x}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="flex flex-col gap-2">
                      <button className="text-sm rounded-xl px-3 py-2 border border-border hover:bg-accent flex items-center justify-between">
                        <span>{getSuggestedAction(selected)}</span>
                        <ChevronRight className="h-4 w-4 text-muted-foreground" />
                      </button>
                      <button className="text-sm rounded-xl px-3 py-2 border border-border hover:bg-accent flex items-center justify-between">
                        <span>Ver detalle</span>
                        <ChevronRight className="h-4 w-4 text-muted-foreground" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Operativos charts */}
          {showOperativosCharts && (
            <div className="mt-4">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-semibold">Operativos</h4>
                <button
                  onClick={() => setShowOperativosCharts(false)}
                  className="text-xs rounded-full px-2 py-1 border border-border hover:bg-accent flex items-center gap-2"
                >
                  <ChevronUp className="h-4 w-4" /> ocultar
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4 mt-3">
                <div className="rounded-2xl border border-border/60 p-4">
                  <div className="text-sm font-semibold mb-2">
                    Riesgo por proveedor
                  </div>
                  <div className="h-[220px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={riskByProvider} layout="vertical">
                        <CartesianGrid
                          strokeDasharray="3 3"
                          stroke="hsl(var(--border))"
                        />
                        <XAxis type="number" tick={{ fontSize: 10 }} />
                        <YAxis
                          type="category"
                          dataKey="nombre"
                          tick={{ fontSize: 10 }}
                          width={110}
                        />
                        <Tooltip
                          contentStyle={{ fontSize: 11, borderRadius: 10 }}
                        />
                        <Bar dataKey="riesgo" name="Índice">
                          {riskByProvider.map((entry: any, i: number) => (
                            <Cell
                              key={i}
                              fill={
                                entry.critico
                                  ? "hsl(var(--nexo-risk))"
                                  : "hsl(var(--nexo-warning))"
                              }
                            />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="rounded-2xl border border-border/60 p-4">
                  <div className="text-sm font-semibold mb-2">
                    Retrasos por sucursal
                  </div>
                  <div className="h-[220px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={riskByBranch}>
                        <CartesianGrid
                          strokeDasharray="3 3"
                          stroke="hsl(var(--border))"
                        />
                        <XAxis dataKey="nombre" tick={{ fontSize: 10 }} />
                        <YAxis tick={{ fontSize: 10 }} />
                        <Tooltip
                          contentStyle={{ fontSize: 11, borderRadius: 10 }}
                        />
                        <Bar
                          dataKey="retrasadas"
                          name="Retrasadas"
                          radius={[6, 6, 0, 0]}
                        />
                        <Bar
                          dataKey="total"
                          name="Total"
                          radius={[6, 6, 0, 0]}
                          opacity={0.25}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </div>
          )}

          {!showOperativosCharts && (
            <button
              onClick={() => setShowOperativosCharts(true)}
              className="mt-4 text-xs rounded-full px-3 py-2 border border-border hover:bg-accent flex items-center gap-2 w-full justify-center"
            >
              <ChevronDown className="h-4 w-4" /> Mostrar charts (opcional)
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
