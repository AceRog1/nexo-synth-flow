import { useState } from "react";
import { ScanBarcode } from "lucide-react";
import { motion } from "framer-motion";
import ProductDetailDialog from "./ProductDetailDialog";
import { type ShoeModel, type Lot, type Product, generateProducts, getPositionInfo } from "../../../data/traceabilityData";

interface Props {
  model: ShoeModel;
  lot: Lot;
}

const ProductsGrid = ({ model, lot }: Props) => {
  const [selected, setSelected] = useState<Product | null>(null);
  const products = generateProducts(model, lot);
  const displayProducts = products.slice(0, 12);

  return (
    <>
      <div className="rounded-lg border border-border bg-card p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-foreground">
            Productos en este Lote{" "}
            <span className="text-muted-foreground font-normal">({products.length})</span>
          </h2>
          <span className="text-xs text-muted-foreground">Mostrando 12 de {products.length}</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {displayProducts.map((p, i) => (
            <motion.button
              key={p.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.03 }}
              onClick={() => setSelected(p)}
              className="group rounded-lg border border-border bg-background/50 p-2.5 text-left transition-all hover:border-stage-location/40 hover:bg-stage-location-bg/50"
            >
              <div className="mb-2 overflow-hidden rounded-md bg-muted/30">
                <img src={model.image} alt={p.model} className="h-16 w-full object-cover" />
              </div>
              <p className="text-xs font-medium text-foreground">{p.model} — {p.color}</p>
              <p className="text-[10px] text-muted-foreground">Talla {p.size}</p>
              <p className="mt-1 flex items-center gap-1 font-mono text-[10px] text-muted-foreground">
                <ScanBarcode className="h-3 w-3" />
                {p.barcode}
              </p>
              <p className="text-[10px] text-muted-foreground">
                Ubicación: {p.currentPositionId} (Zona {getPositionInfo(p.currentPositionId).zone})
              </p>
            </motion.button>
          ))}
        </div>
      </div>

      <ProductDetailDialog product={selected} model={model} onClose={() => setSelected(null)} />
    </>
  );
};

export default ProductsGrid;
