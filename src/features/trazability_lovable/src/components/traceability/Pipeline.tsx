import { Factory, Layers, Cog, Package, ScanBarcode, ShoppingBag, ChevronRight, MapPin, CheckCircle2 } from "lucide-react";
import { motion } from "framer-motion";
import WarehouseMap from "./WarehouseMap";
import {
  type ShoeModel, type Lot,
  suppliers, materials, getSupplier, getMaterial, getProductionLine, getLot, getModel,
} from "../../../data/traceabilityData";

const Connector = () => (
  <div className="flex flex-shrink-0 items-center px-1">
    <div className="h-px w-4 pipeline-connector" />
    <ChevronRight className="h-4 w-4 text-muted-foreground/40" />
  </div>
);

const stageVariant = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.1, duration: 0.4 } }),
};

interface Props {
  model: ShoeModel;
  lot: Lot;
}

const Pipeline = ({ model, lot }: Props) => {
  const prodLine = getProductionLine(lot.productionLineId);
  const lotMaterials = lot.materialIds.map(id => getMaterial(id)).filter(Boolean);
  const lotSupplierIds = [...new Set(lotMaterials.map(m => m!.supplierId))];
  const lotSuppliers = lotSupplierIds.map(id => getSupplier(id)).filter(Boolean);

  return (
    <div className="overflow-x-auto pb-2">
      <div className="flex items-stretch gap-0 min-w-[1100px]">
        {/* Proveedores */}
        <motion.div custom={0} variants={stageVariant} initial="hidden" animate="visible"
          className="flex-shrink-0 w-[180px] rounded-lg border border-stage-supplier/20 bg-stage-supplier-bg p-3 stage-glow-supplier"
        >
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-stage-supplier">
            <Factory className="h-3.5 w-3.5" /> Proveedores
          </div>
          <div className="space-y-1.5">
            {lotSuppliers.map((s) => (
              <div key={s!.id} className="rounded-md border border-border/50 bg-background/30 px-2 py-1.5 text-xs" title={`${s!.country} | Calidad: ${s!.quality}%`}>
                <p className="font-medium text-foreground leading-tight">{s!.name}</p>
                <p className="text-[10px] text-muted-foreground">{s!.country}</p>
              </div>
            ))}
          </div>
        </motion.div>

        <Connector />

        {/* Materiales */}
        <motion.div custom={1} variants={stageVariant} initial="hidden" animate="visible"
          className="flex-shrink-0 w-[170px] rounded-lg border border-stage-materials/20 bg-stage-materials-bg p-3 stage-glow-materials"
        >
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-stage-materials">
            <Layers className="h-3.5 w-3.5" /> Materiales
          </div>
          <div className="space-y-1">
            {lotMaterials.map((m) => (
              <div key={m!.id} className="flex items-center gap-1.5 rounded-md border border-border/30 bg-background/20 px-2 py-1 text-xs">
                <div className="h-1.5 w-1.5 rounded-full bg-stage-materials flex-shrink-0" />
                <div className="min-w-0">
                  <p className="font-medium text-foreground truncate">{m!.name}</p>
                  <p className="text-[10px] text-muted-foreground truncate">{getSupplier(m!.supplierId)?.name}</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        <Connector />

        {/* Producción */}
        <motion.div custom={2} variants={stageVariant} initial="hidden" animate="visible"
          className="flex-shrink-0 w-[160px] rounded-lg border border-stage-production/20 bg-stage-production-bg p-3 stage-glow-production"
        >
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-stage-production">
            <Cog className="h-3.5 w-3.5" /> Producción
          </div>
          <div className="space-y-2 text-xs">
            <div><p className="text-muted-foreground">Línea</p><p className="font-medium text-foreground">{prodLine?.name}</p></div>
            <div><p className="text-muted-foreground">Máquina</p><p className="font-medium text-foreground">{prodLine?.machine}</p></div>
            <div><p className="text-muted-foreground">Operador</p><p className="font-medium text-foreground">{prodLine?.operator}</p></div>
            <div><p className="text-muted-foreground">Turno</p><p className="font-medium text-foreground">{prodLine?.shift}</p></div>
          </div>
        </motion.div>

        <Connector />

        {/* Lote */}
        <motion.div custom={3} variants={stageVariant} initial="hidden" animate="visible"
          className="flex-shrink-0 w-[170px] rounded-lg border-2 border-stage-lot/40 bg-stage-lot-bg p-3 stage-glow-lot"
        >
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-stage-lot">
            <Package className="h-3.5 w-3.5" /> Lote
          </div>
          <div className="space-y-2 text-xs">
            <p className="text-lg font-bold font-mono text-stage-lot">{lot.lotNumber}</p>
            <div><p className="text-muted-foreground">Modelo</p><p className="font-medium text-foreground">{model.name}</p></div>
            <div><p className="text-muted-foreground">Color</p><p className="font-medium text-foreground">{model.color}</p></div>
            <div><p className="text-muted-foreground">Cantidad</p><p className="font-medium text-foreground">{lot.quantity} pares</p></div>
            {lot.status === "approved" && (
              <div className="inline-flex items-center gap-1 rounded-full border border-status-ok/30 bg-status-ok/10 px-2 py-0.5 text-[10px] font-medium text-status-ok">
                <CheckCircle2 className="h-3 w-3" /> Calidad Aprobada
              </div>
            )}
            {lot.status === "pending" && (
              <div className="inline-flex items-center gap-1 rounded-full border border-status-attention/30 bg-status-attention/10 px-2 py-0.5 text-[10px] font-medium text-status-attention">
                Pendiente
              </div>
            )}
          </div>
        </motion.div>

        <Connector />

        {/* Ubicación Verificada */}
        <motion.div custom={4} variants={stageVariant} initial="hidden" animate="visible"
          className="flex-shrink-0 w-[200px] rounded-lg border border-stage-location/20 bg-stage-location-bg p-3 stage-glow-location"
        >
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-stage-location">
            <ScanBarcode className="h-3.5 w-3.5" /> Ubicación Verificada
          </div>
          <div className="space-y-2 text-xs">
            <p className="text-muted-foreground">Centro de Distribución Lima Norte</p>
            <div className="grid grid-cols-2 gap-x-3 gap-y-1">
              <div><span className="text-muted-foreground">Zona:</span> <span className="font-medium text-foreground">{model.location.zone}</span></div>
              <div><span className="text-muted-foreground">Pasillo:</span> <span className="font-medium text-foreground">{model.location.aisle}</span></div>
              <div><span className="text-muted-foreground">Estante:</span> <span className="font-medium text-foreground">{model.location.rack}</span></div>
              <div><span className="text-muted-foreground">Nivel:</span> <span className="font-medium text-foreground">{model.location.level}</span></div>
            </div>
            <div className="flex items-center gap-1 text-[10px] text-stage-location">
              <ScanBarcode className="h-3 w-3 scan-pulse" />
              Hace 12 seg — María Torres
            </div>
            <div className="inline-flex items-center gap-1 rounded-full border border-stage-location/30 bg-stage-location/10 px-2 py-0.5 text-[10px] font-medium text-stage-location">
              <MapPin className="h-3 w-3" /> Ubicación Verificada
            </div>
            <WarehouseMap highlightRow={model.location.level - 1} highlightCol={model.location.rack - 1} />
          </div>
        </motion.div>

        <Connector />

        {/* Modelo */}
        <motion.div custom={5} variants={stageVariant} initial="hidden" animate="visible"
          className="flex-shrink-0 w-[200px] rounded-lg border border-border bg-card p-3"
        >
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-stage-product">
            <ShoppingBag className="h-3.5 w-3.5" /> Modelo de Calzado
          </div>
          <div className="overflow-hidden rounded-md bg-background/50 mb-2">
            <img src={model.image} alt={model.name} className="h-28 w-full object-cover" />
          </div>
          <div className="space-y-1 text-xs">
            <p className="text-base font-bold text-foreground">{model.name}</p>
            <p className="text-muted-foreground">Color: {model.color}</p>
            <p className="text-muted-foreground font-mono">SKU: {model.sku}</p>
            <p className="text-muted-foreground">Tallas: {model.sizes}</p>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Pipeline;
