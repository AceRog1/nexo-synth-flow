import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ScanBarcode, MapPin } from "lucide-react";
import { type Product, type ShoeModel, getTimelineForModel } from "../../../data/traceabilityData";

interface Props {
  product: Product | null;
  model: ShoeModel;
  onClose: () => void;
}

const ProductDetailDialog = ({ product, model, onClose }: Props) => {
  if (!product) return null;

  const timeline = getTimelineForModel(model.id);

  return (
    <Dialog open={!!product} onOpenChange={() => onClose()}>
      <DialogContent className="max-w-2xl border-border bg-card">
        <DialogHeader>
          <DialogTitle className="text-foreground">Trazabilidad del Producto</DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <div className="overflow-hidden rounded-lg bg-background/50 mb-4">
              <img src={model.image} alt={product.model} className="h-48 w-full object-cover" />
            </div>
            <h3 className="text-xl font-bold text-foreground">{product.model}</h3>
            <div className="mt-2 space-y-1 text-sm text-muted-foreground">
              <p>Color: {product.color}</p>
              <p>Talla: {product.size}</p>
              <p className="font-mono flex items-center gap-1.5">
                <ScanBarcode className="h-3.5 w-3.5" />
                {product.barcode}
              </p>
            </div>
          </div>

          <div>
            <div className="rounded-lg border border-stage-location/20 bg-stage-location-bg p-3 mb-4">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-stage-location mb-2">
                <MapPin className="h-3.5 w-3.5" /> Ubicación Actual
              </div>
              <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-xs">
                <div><span className="text-muted-foreground">Zona:</span> <span className="font-medium text-foreground">{model.location.zone}</span></div>
                <div><span className="text-muted-foreground">Pasillo:</span> <span className="font-medium text-foreground">{model.location.aisle}</span></div>
                <div><span className="text-muted-foreground">Estante:</span> <span className="font-medium text-foreground">{model.location.rack}</span></div>
                <div><span className="text-muted-foreground">Nivel:</span> <span className="font-medium text-foreground">{model.location.level}</span></div>
              </div>
              <div className="mt-3 flex items-center gap-2 text-[10px] text-status-ok font-medium">
                <div className="h-2 w-2 rounded-full bg-status-ok animate-pulse"></div>
                <ScanBarcode className="h-3 w-3 text-status-ok" />
                <span>Código de barras escaneado en estante</span>
              </div>
              <div className="mt-1 text-[10px] text-muted-foreground">
                Escaneado hace 12 seg — María Torres
              </div>
            </div>

            <div>
              <h4 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Línea de Tiempo del Producto
              </h4>
              <div className="relative space-y-3 pl-4 before:absolute before:left-[7px] before:top-1 before:h-[calc(100%-8px)] before:w-px before:bg-border">
                {timeline.map((e, i) => (
                  <div key={i} className="relative flex items-start gap-3">
                    <div className={`absolute left-[-9px] top-1 h-3 w-3 rounded-full border-2 ${
                      i === timeline.length - 1
                        ? "border-stage-location bg-stage-location"
                        : "border-muted-foreground/40 bg-card"
                    }`} />
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-foreground">{e.label}</p>
                      <p className="text-[10px] text-muted-foreground font-mono">{e.date}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ProductDetailDialog;
