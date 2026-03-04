import { Package, ArrowUpRight, Clock, ShoppingCart } from "lucide-react";
import { type ShoeModel, getStockStatus } from "../../../data/traceabilityData";

interface Props {
  model: ShoeModel;
}

const StockCard = ({ model }: Props) => {
  const status = getStockStatus(model);
  const pct = Math.round((model.stock.available / model.stock.total) * 100);

  const badgeClass =
    status === "ok"
      ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-600"
      : status === "low"
      ? "border-amber-500/30 bg-amber-500/10 text-amber-600"
      : "border-red-500/30 bg-red-500/10 text-red-600";

  const barClass =
    status === "ok" ? "bg-emerald-500" : status === "low" ? "bg-amber-500" : "bg-red-500";

  return (
    <div className="rounded-lg border border-border bg-card p-4">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <Package className="h-4 w-4 text-emerald-600" />
          Stock — {model.name}
        </h3>

        <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium ${badgeClass}`}>
          {status === "ok" ? "Normal" : status === "low" ? "Stock Bajo" : "Agotado"}
        </span>
      </div>

      <div className="mb-3 h-2 overflow-hidden rounded-full bg-muted">
        <div className={`h-full rounded-full transition-all ${barClass}`} style={{ width: `${pct}%` }} />
      </div>

      <div className="grid grid-cols-4 gap-2 text-center">
        <div>
          <p className="font-mono text-lg font-bold text-foreground">{model.stock.total}</p>
          <p className="text-[10px] text-muted-foreground">Total</p>
        </div>
        <div>
          <p className="font-mono text-lg font-bold text-emerald-600">{model.stock.available}</p>
          <p className="flex items-center justify-center gap-0.5 text-[10px] text-muted-foreground">
            <ArrowUpRight className="h-2.5 w-2.5" /> Disponible
          </p>
        </div>
        <div>
          <p className="font-mono text-lg font-bold text-amber-600">{model.stock.reserved}</p>
          <p className="flex items-center justify-center gap-0.5 text-[10px] text-muted-foreground">
            <Clock className="h-2.5 w-2.5" /> Reservado
          </p>
        </div>
        <div>
          <p className="font-mono text-lg font-bold text-muted-foreground">{model.stock.sold}</p>
          <p className="flex items-center justify-center gap-0.5 text-[10px] text-muted-foreground">
            <ShoppingCart className="h-2.5 w-2.5" /> Vendido
          </p>
        </div>
      </div>
    </div>
  );
};

export default StockCard;