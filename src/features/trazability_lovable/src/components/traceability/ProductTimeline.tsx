import { motion } from "framer-motion";
import { ClipboardList, Hammer, ShieldCheck, Warehouse, ScanBarcode } from "lucide-react";
import { type ShoeModel, getTimelineForModel } from "../../../data/traceabilityData";

const icons = [ClipboardList, Hammer, ShieldCheck, Warehouse, ScanBarcode];

const colors = [
  "text-amber-500",
  "text-blue-500",
  "text-emerald-500",
  "text-indigo-500",
  "text-teal-500"
];

interface Props {
  model: ShoeModel;
}

const ProductTimeline = ({ model }: Props) => {
  const events = getTimelineForModel(model.id);

  return (
    <div className="rounded-xl border border-slate-200/50 bg-gradient-to-br from-slate-50/50 to-white/80 p-6 shadow-sm">

      {/* Título */}
      <div className="mb-4 text-sm font-semibold uppercase tracking-wider text-slate-600">
        Ciclo de Vida del Producto — {model.name}
      </div>

      {/* Stepper */}
      <div className="relative mt-6">

        {/* Línea horizontal */}
        <div className="absolute left-0 right-0 top-[18px] h-px bg-slate-200 z-0"></div>

        <div className="flex w-full items-start justify-between overflow-x-auto pb-4 px-2">
          {events.map((e, i) => {
            const Icon = icons[i % icons.length];
            const color = colors[i % colors.length];
            const isLast = i === events.length - 1;

            return (
              <div key={i} className="relative z-10 flex flex-col items-center text-center min-w-[120px]">

                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.12 }}
                  className="flex flex-col items-center"
                >

                  {/* círculo icono */}
                  <div className="h-9 w-9 rounded-full border border-slate-200 bg-white flex items-center justify-center shadow-sm">
                    <Icon className={`h-4 w-4 ${color}`} />
                  </div>

                  {/* conector */}
                  {!isLast && (
                    <div className="w-10 h-px bg-slate-200 mt-2"></div>
                  )}

                </motion.div>

                {/* texto */}
                <div className="mt-4 max-w-[140px] min-h-[32px]">
                  <p className="text-xs font-medium text-slate-800 leading-snug line-clamp-2">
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