import { Package, ArrowUpRight, Clock, ShoppingCart } from "lucide-react";
import { type ShoeModel, getStockStatus } from "../../../data/traceabilityData";

interface Props {
  model: ShoeModel;
}

const StockCard = ({ model }: Props) => {
  const status = getStockStatus(model);
  const pct = Math.round((model.stock.available / model.stock.total) * 100);

  return (
    <div className="rounded-lg border border-border bg-card p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
          <Package className="h-4 w-4 text-stage-lot" />
          Stock — {model.name}
        </h3>
        <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium border ${
          status === "ok"
            ? "border-status-ok/30 bg-status-ok/10 text-status-ok"
            : status === "low"
            ? "border-status-attention/30 bg-status-attention/10 text-status-attention"
            : "border-status-issue/30 bg-status-issue/10 text-status-issue"
        }`}>
          {status === "ok" ? "Normal" : status === "low" ? "Stock Bajo" : "Agotado"}
        </span>
      </div>

      {/* Progress bar */}
      <div className="h-2 rounded-full bg-muted mb-3 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all ${
            status === "ok" ? "bg-status-ok" : status === "low" ? "bg-status-attention" : "bg-status-issue"
          }`}
          style={{ width: `${pct}%` }}
        />
      </div>

      <div className="grid grid-cols-4 gap-2 text-center">
        <div>
          <p className="text-lg font-bold font-mono text-foreground">{model.stock.total}</p>
          <p className="text-[10px] text-muted-foreground">Total</p>
        </div>
        <div>
          <p className="text-lg font-bold font-mono text-status-ok">{model.stock.available}</p>
          <p className="text-[10px] text-muted-foreground flex items-center justify-center gap-0.5"><ArrowUpRight className="h-2.5 w-2.5" /> Disponible</p>
        </div>
        <div>
          <p className="text-lg font-bold font-mono text-status-attention">{model.stock.reserved}</p>
          <p className="text-[10px] text-muted-foreground flex items-center justify-center gap-0.5"><Clock className="h-2.5 w-2.5" /> Reservado</p>
        </div>
        <div>
          <p className="text-lg font-bold font-mono text-muted-foreground">{model.stock.sold}</p>
          <p className="text-[10px] text-muted-foreground flex items-center justify-center gap-0.5"><ShoppingCart className="h-2.5 w-2.5" /> Vendido</p>
        </div>
      </div>
    </div>
  );
};

export default StockCard;
