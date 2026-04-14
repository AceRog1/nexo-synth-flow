import { motion } from "framer-motion";
import { ClipboardList, Hammer, ShieldCheck, Warehouse, ScanBarcode } from "lucide-react";
import { type ShoeModel, getTimelineForModel } from "../../../data/traceabilityData";

const icons = [ClipboardList, Hammer, ShieldCheck, Warehouse, ScanBarcode];

// colores de cada etapa
const colors = [
  "#f59e0b", // materiales
  "#3b82f6", // producción
  "#10b981", // calidad
  "#6366f1", // almacén
];

const GREEN = "#16a34a";

interface Props {
  model: ShoeModel;
}

const ProductTimeline = ({ model }: Props) => {
  const events = getTimelineForModel(model.id);

  return (
    <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
      {/* título */}
      <div className="mb-4 text-sm font-semibold uppercase tracking-wider text-slate-600">
        Ciclo de Vida del Producto — {model.name}
      </div>

      <div className="relative mt-6">
        {/* línea horizontal */}
        <div className="absolute left-0 right-0 top-[18px] h-px bg-slate-200 z-0" />

        <div className="flex w-full items-start justify-between overflow-x-auto pb-4 px-2">
          {events.map((e, i) => {
            const isLast = i === events.length - 1;

            const Icon = isLast ? ScanBarcode : icons[i % icons.length];
            const iconColor = isLast ? GREEN : colors[i % colors.length];

            return (
              <div
                key={i}
                className="relative z-10 flex flex-col items-center text-center flex-shrink-0 px-2"
              >
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.12 }}
                  className="flex flex-col items-center"
                >
                  {/* círculo */}
                  <div
                    className="h-9 w-9 rounded-full border flex items-center justify-center shadow-sm"
                    style={{
                      backgroundColor: "#ffffff",
                      borderColor: isLast ? "#22c55e" : "#e2e8f0",
                    }}
                  >
                    <Icon
                      className="h-4 w-4"
                      style={{ color: iconColor }}
                    />
                  </div>

                  {/* conector */}
                  {i !== events.length - 1 && (
                    <div className="w-10 h-px bg-slate-200 mt-2" />
                  )}
                </motion.div>

                {/* texto */}
                <div className="mt-4 max-w-[140px] min-h-[32px]">
                  <p
                    className="text-xs font-medium leading-snug line-clamp-2"
                    style={{ color: isLast ? "#166534" : "#1f2937" }}
                  >
                    {e.label}
                  </p>

                  <p className="text-[10px] font-mono text-slate-500 mt-1">
                    {e.date}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default ProductTimeline;