import { motion } from "framer-motion";
import { ClipboardList, Hammer, ShieldCheck, Warehouse, ScanBarcode } from "lucide-react";
import { type ShoeModel, getTimelineForModel } from "../../../data/traceabilityData";

const icons = [ClipboardList, Hammer, ShieldCheck, Warehouse, ScanBarcode];
const colors = ["text-stage-materials", "text-stage-production", "text-status-ok", "text-stage-supplier", "text-stage-location"];

interface Props {
  model: ShoeModel;
}

const ProductTimeline = ({ model }: Props) => {
  const events = getTimelineForModel(model.id);

  return (
    <div className="rounded-lg border border-border bg-card p-5">
      <div className="mb-4 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
        Ciclo de Vida del Producto — {model.name}
      </div>
      <div className="flex items-center gap-0 overflow-x-auto pb-2">
        {events.map((e, i) => {
          const Icon = icons[i % icons.length];
          const color = colors[i % colors.length];
          const isScanEvent = e.label.toLowerCase().includes("código de barras") || e.label.toLowerCase().includes("escaneado");
          return (
            <div key={i} className="flex items-center">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="flex flex-col items-center text-center min-w-[140px] px-2"
              >
                <div className={`flex h-10 w-10 items-center justify-center rounded-full border border-border bg-muted/50 ${color}`}>
                  <Icon className="h-4 w-4" />
                </div>
                <p className="mt-2 text-xs font-medium text-foreground leading-tight">{e.label}</p>
                <p className="mt-0.5 font-mono text-[10px] text-muted-foreground">{e.date}</p>
              </motion.div>
              {isScanEvent && (
                <div className="absolute left-2 top-1/2 w-2 h-2 rounded-full bg-status-ok border border-status-ok"></div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ProductTimeline;
