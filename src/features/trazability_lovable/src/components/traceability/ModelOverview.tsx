import { motion } from "framer-motion";
import { ShoppingBag, TrendingUp, TrendingDown, AlertTriangle } from "lucide-react";
import { shoeModels, getStockStatus, type ShoeModel } from "../../../data/traceabilityData";

interface Props {
  selectedModelId: string | null;
  onSelectModel: (model: ShoeModel) => void;
}

const ModelOverview = ({ selectedModelId, onSelectModel }: Props) => {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
      {shoeModels.map((m, i) => {
        const status = getStockStatus(m);
        const isSelected = selectedModelId === m.id;
        return (
          <motion.button
            key={m.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            onClick={() => onSelectModel(m)}
            className={`rounded-lg border p-3 text-left transition-all ${
              isSelected
                ? "border-primary bg-primary/10 ring-1 ring-primary/30"
                : "border-border bg-card hover:border-muted-foreground/30"
            }`}
          >
            <div className="overflow-hidden rounded-md bg-muted/20 mb-2">
              <img src={m.image} alt={m.name} className="h-20 w-full object-cover" />
            </div>
            <p className="text-sm font-semibold text-foreground truncate">{m.name}</p>
            <p className="text-[10px] text-muted-foreground">{m.color} · {m.category}</p>
            <div className="mt-2 flex items-center justify-between">
              <span className="text-xs font-mono text-foreground">{m.stock.available}</span>
              <div className="flex items-center gap-1">
                {status === "ok" && <TrendingUp className="h-3 w-3 text-status-ok" />}
                {status === "low" && <AlertTriangle className="h-3 w-3 text-status-attention" />}
                {status === "out" && <TrendingDown className="h-3 w-3 text-status-issue" />}
                <span className={`text-[10px] font-medium ${
                  status === "ok" ? "text-status-ok" : status === "low" ? "text-status-attention" : "text-status-issue"
                }`}>
                  {status === "ok" ? "Normal" : status === "low" ? "Bajo" : "Agotado"}
                </span>
              </div>
            </div>
          </motion.button>
        );
      })}
    </div>
  );
};

export default ModelOverview;
