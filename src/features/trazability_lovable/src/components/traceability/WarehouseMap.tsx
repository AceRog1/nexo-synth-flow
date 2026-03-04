import { useState } from "react";

// Layout compacto: solo las zonas relevantes, celdas pequeñas
// null = gap de pasillo entre columnas
const LAYOUT = [
  [
    { id: "A1", zone: "A" }, { id: "A2", zone: "A" }, null,
    { id: "B1", zone: "B" }, { id: "B2", zone: "B" },
  ],
  [
    { id: "A3", zone: "A" }, { id: "A4", zone: "A" }, null,
    { id: "B3", zone: "B" }, { id: "B4", zone: "B" },
  ],
  null, // pasillo horizontal
  [
    { id: "C1", zone: "C" }, { id: "C2", zone: "C" }, null,
    { id: "C3", zone: "C" }, { id: "C4", zone: "C" },
  ],
  [
    { id: "C5", zone: "C" }, { id: "C6", zone: "C" }, null,
    { id: "D1", zone: "D" }, { id: "D2", zone: "D" },
  ],
];

// Usa los colores CSS del tema (text-stage-location, etc.)
const ZONE_COLORS: Record<string, { bg: string; border: string; text: string }> = {
  A: { bg: "rgba(59,130,246,0.12)", border: "rgba(59,130,246,0.35)", text: "#60a5fa" },
  B: { bg: "rgba(168,85,247,0.12)", border: "rgba(168,85,247,0.35)", text: "#c084fc" },
  C: { bg: "rgba(245,158,11,0.1)",  border: "rgba(245,158,11,0.3)",  text: "#fbbf24" },
  D: { bg: "rgba(239,68,68,0.1)",   border: "rgba(239,68,68,0.3)",   text: "#f87171" },
};

interface Props {
  highlightId?: string;
}

const WarehouseMap = ({ highlightId = "C5" }: Props) => {
  const [hovered, setHovered] = useState<string | null>(null);

  return (
    <div className="rounded-md border border-border/50 bg-background/40 p-2 w-full">
      {/* Header mínimo */}
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-[9px] font-semibold uppercase tracking-widest text-muted-foreground/60">
          Almacén
        </span>
        <span className="text-[9px] font-bold font-mono text-stage-location bg-stage-location/10 border border-stage-location/30 rounded px-1.5 py-0.5">
          {highlightId}
        </span>
      </div>

      {/* Mapa */}
      <div className="flex flex-col gap-[3px]">
        {LAYOUT.map((row, rowIdx) => {
          // Pasillo horizontal
          if (row === null) {
            return (
              <div key={rowIdx} className="flex items-center gap-1 my-[2px]">
                <div className="flex-1 h-px bg-border/40" />
                <span className="text-[7px] text-muted-foreground/30 tracking-widest leading-none">
                  ╌╌
                </span>
                <div className="flex-1 h-px bg-border/40" />
              </div>
            );
          }

          return (
            <div key={rowIdx} className="flex gap-[3px] items-center">
              {row.map((cell, colIdx) => {
                // Gap de pasillo entre columnas
                if (cell === null) {
                  return <div key={colIdx} className="w-[6px] flex-shrink-0" />;
                }

                const zc = ZONE_COLORS[cell.zone];
                const isHL = cell.id === highlightId;
                const isHov = hovered === cell.id;

                return (
                  <div
                    key={colIdx}
                    onMouseEnter={() => setHovered(cell.id)}
                    onMouseLeave={() => setHovered(null)}
                    title={`Pos. ${cell.id} — Zona ${cell.zone}`}
                    style={{
                      background: isHL
                        ? "hsl(var(--stage-location-hsl, 170 60% 45%) / 0.9)"
                        : isHov ? zc.bg.replace("0.12","0.22").replace("0.1","0.2") : zc.bg,
                      border: `1px solid ${isHL ? "hsl(170 60% 45% / 0.9)" : isHov ? zc.text : zc.border}`,
                      boxShadow: isHL ? "0 0 8px hsl(170 60% 45% / 0.5)" : "none",
                      transform: isHL ? "scale(1.12)" : isHov ? "scale(1.05)" : "scale(1)",
                      color: isHL ? "#003d2e" : isHov ? zc.text : zc.border,
                      transition: "all 0.1s ease",
                    }}
                    className="w-[28px] h-[18px] rounded-[3px] flex items-center justify-center flex-shrink-0 cursor-pointer relative"
                  >
                    <span className="text-[7px] font-bold leading-none" style={{ color: "inherit" }}>
                      {cell.id}
                    </span>
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>

      {/* Leyenda ultra-compacta */}
      <div className="flex flex-wrap gap-x-2 gap-y-1 mt-1.5 pt-1.5 border-t border-border/30">
        {Object.entries(ZONE_COLORS).map(([zone, c]) => (
          <div key={zone} className="flex items-center gap-1">
            <div
              className="w-[8px] h-[8px] rounded-[2px]"
              style={{ background: c.bg, border: `1px solid ${c.border}` }}
            />
            <span className="text-[7px] font-semibold" style={{ color: c.border }}>
              {zone}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default WarehouseMap;