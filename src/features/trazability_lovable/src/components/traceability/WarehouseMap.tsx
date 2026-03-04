interface Props {
  highlightRow?: number;
  highlightCol?: number;
}

const WarehouseMap = ({ highlightRow = 2, highlightCol = 4 }: Props) => {
  const rows = 4;
  const cols = 6;

  return (
    <div className="rounded-md border border-border bg-background/50 p-3">
      <p className="mb-2 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
        Mapa de almacén
      </p>
      <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}>
        {Array.from({ length: rows * cols }).map((_, i) => {
          const row = Math.floor(i / cols);
          const col = i % cols;
          const isHighlight = row === highlightRow && col === highlightCol;
          return (
            <div
              key={i}
              className={`h-4 w-full rounded-sm transition-colors ${
                isHighlight
                  ? "bg-stage-location shadow-[0_0_8px_hsl(170_60%_45%/0.5)]"
                  : "bg-muted/50"
              }`}
            />
          );
        })}
      </div>
      <div className="mt-1.5 flex items-center gap-1">
        <div className="h-2 w-2 rounded-sm bg-stage-location" />
        <span className="text-[9px] text-muted-foreground">Última posición escaneada</span>
      </div>
    </div>
  );
};

export default WarehouseMap;
