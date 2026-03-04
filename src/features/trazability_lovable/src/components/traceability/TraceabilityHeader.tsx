import { Package, MapPin, ScanBarcode, Factory } from "lucide-react";
import { motion } from "framer-motion";
import SearchBar from "./SearchBar";
import { type ShoeModel, getLot, lots } from "../../../data/traceabilityData";

interface Props {
  model: ShoeModel;
  onSelectModel: (model: ShoeModel) => void;
}

const TraceabilityHeader = ({ model, onSelectModel }: Props) => {
  const lot = lots.find(l => l.modelId === model.id);

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-lg border border-border bg-card p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-stage-lot-bg">
            <Package className="h-6 w-6 text-stage-lot" />
          </div>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold tracking-tight text-foreground font-mono">
                {lot?.lotNumber ?? "—"}
              </h1>
              <span className="text-muted-foreground">—</span>
              <span className="text-xl font-semibold text-foreground">{model.name}</span>
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <span className="text-secondary-foreground">Producto:</span> {model.category}
              </span>
              <span className="flex items-center gap-1.5">
                <span className="text-secondary-foreground">Color:</span>
                <span className="inline-block h-3 w-3 rounded-full bg-stage-materials" />
                {model.color}
              </span>
              <span className="flex items-center gap-1.5">
                <Factory className="h-3.5 w-3.5" />
                Planta Lima Norte
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-end gap-3">
          <SearchBar onSelectModel={onSelectModel} />
          <div className="text-right">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <MapPin className="h-3.5 w-3.5 text-stage-location" />
              <span>Ubicación actual</span>
            </div>
            <p className="mt-0.5 font-mono text-sm font-medium text-foreground">
              Zona {model.location.zone} — Pasillo {model.location.aisle} — Estante {model.location.rack} — Nivel {model.location.level}
            </p>
            <div className="mt-1 flex items-center justify-end gap-1.5 text-xs text-stage-location">
              <ScanBarcode className="h-3 w-3 scan-pulse" />
              <span>Último escaneo: hace 12 segundos</span>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default TraceabilityHeader;
