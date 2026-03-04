import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ScanBarcode, MapPin, Check } from "lucide-react";
import WarehouseMap from "./WarehouseMap";
import { type Product, type ShoeModel, getTimelineForModel, getPositionInfo } from "../../../data/traceabilityData";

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
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto border-border bg-card">
        <DialogHeader>
          <DialogTitle className="text-foreground">Trazabilidad del Producto</DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {/* Columna izquierda: Imagen y datos básicos */}
          <div>
            <div className="mb-4 overflow-hidden rounded-lg bg-background/50">
              <img src={model.image} alt={product.model} className="h-48 w-full object-cover" />
            </div>
            <h3 className="text-xl font-bold text-foreground">{product.model}</h3>
            <div className="mt-2 space-y-1 text-sm text-muted-foreground">
              <p>Color: {product.color}</p>
              <p>Talla: {product.size}</p>
              <p className="flex items-center gap-1.5 font-mono">
                <ScanBarcode className="h-3.5 w-3.5" />
                {product.barcode}
              </p>
              <p>Estante: {getPositionInfo(product.currentPositionId).rack}</p>
            </div>
          </div>

          {/* Columna derecha: Ubicación y mapa */}
          <div>
            <div className="mb-4 rounded-lg border border-stage-location/20 bg-stage-location-bg p-3">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-stage-location mb-2">
                <MapPin className="h-3.5 w-3.5" /> Ubicación Actual
              </div>
              <div className="space-y-2 text-xs">
                <p className="text-muted-foreground">Centro de Distribución Lima Norte</p>
                <div className="grid grid-cols-2 gap-x-3 gap-y-1">
                  <div>
                    <span className="text-muted-foreground">Posición:</span>{" "}
                    <span className="font-medium text-foreground">{product.currentPositionId}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Zona:</span>{" "}
                    <span className="font-medium text-foreground">{getPositionInfo(product.currentPositionId).zone}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Pasillo:</span>{" "}
                    <span className="font-medium text-foreground">{getPositionInfo(product.currentPositionId).aisle}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Estante:</span>{" "}
                    <span className="font-medium text-foreground">{getPositionInfo(product.currentPositionId).rack}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Nivel:</span>{" "}
                    <span className="font-medium text-foreground">{getPositionInfo(product.currentPositionId).level}</span>
                  </div>
                </div>
                <div className="flex items-center gap-1 text-[10px] text-stage-location">
                  <ScanBarcode className="h-3 w-3 scan-pulse" />
                  Hace 12 seg — María Torres
                </div>
                <div className="inline-flex items-center gap-1 rounded-full border border-stage-location/30 bg-stage-location/10 px-2 py-0.5 text-[10px] font-medium text-stage-location">
                  <MapPin className="h-3 w-3" /> Ubicación Verificada
                </div>
              </div>

              {/* Mapa del almacén con posición destacada */}
              <div className="mt-4">
                <WarehouseMap highlightId={product.currentPositionId} />
              </div>

              {/* Historial de movimientos */}
              {product.movementHistory && product.movementHistory.length > 0 && (
                <div className="mt-3 text-[10px] text-muted-foreground">
                  Movido recientemente: {product.movementHistory[0].positionId} →{" "}
                  {product.currentPositionId} (hace{" "}
                  {Math.round(
                    (Date.now() - new Date(product.movementHistory[0].timestamp).getTime()) /
                      60000
                  )}{" "}
                  min)
                </div>
              )}
            </div>
          </div>

          {/* Timeline en ancho completo */}
          <div className="md:col-span-2">
            <h4 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Línea de Tiempo del Producto
            </h4>
            <div className="relative space-y-2 pl-8 before:absolute before:left-[6px] before:top-0 before:h-[calc(100%-8px)] before:w-px before:bg-border">
              {timeline.map((e, i) => {
                const isScan = i === timeline.length - 1;
                return (
                  <div key={i} className="relative flex items-start gap-3 py-0.5">
                    {/* Columna izquierda: línea y dot */}
                    <div className="relative w-6 flex justify-center">
                      <div className={`mt-1 h-3 w-3 rounded-full border-2 ${
                        isScan 
                          ? "border-emerald-500 bg-emerald-500/20" 
                          : "border-muted-foreground/30 bg-card"
                      }`}>
                        {isScan && (
                          <Check className="absolute top-1/2 left-1/2 h-2.5 w-2.5 text-emerald-600" />
                        )}
                      </div>
                    </div>
                    
                    {/* Columna derecha: contenido */}
                    <div className="min-w-0 flex-1">
                      <p className={`text-xs font-medium ${
                        isScan ? "text-emerald-700" : "text-foreground"
                      }`}>{e.label}</p>
                      <p className={`text-[10px] font-mono ${
                        isScan ? "text-emerald-700/70" : "text-muted-foreground"
                      }`}>{e.date}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ProductDetailDialog;
