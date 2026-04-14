import { useMemo, useState } from "react";
import TraceabilityHeader from "./src/components/traceability/TraceabilityHeader";
import ModelOverview from "./src/components/traceability/ModelOverview";
import StockCard from "./src/components/traceability/StockCard";
import Pipeline from "./src/components/traceability/Pipeline";
import ProductsGrid from "./src/components/traceability/ProductsGrid";
import ProductTimeline from "./src/components/traceability/ProductTimeline";
import WarehouseMap from "./src/components/traceability/WarehouseMap";
import { shoeModels, lots, type ShoeModel, type Lot } from "./data/traceabilityData";
import "./styles/traceability-accent.css";

export default function LovableTrazability() {
    const [selectedModel, setSelectedModel] = useState<ShoeModel>(shoeModels[0]);

    const selectedLot: Lot | undefined = useMemo(
        () => lots.find((lot) => lot.modelId === selectedModel.id),
        [selectedModel]
    );

    const handleSelectModel = (model: ShoeModel) => {
        setSelectedModel(model);
    };

    return (
        <div className="traceability-accent w-full max-w-none">
            {/* Header de la vista */}
            <div className="-mt-2 mb-6">
                <h1 className="text-2xl font-bold text-foreground mb-1">Trazabilidad</h1>
                <p className="text-sm text-muted-foreground">
                    Sistema de seguimiento y gestión de inventario
                </p>
            </div>

            {/* LOTE primero - orden original */}
            <TraceabilityHeader model={selectedModel} onSelectModel={handleSelectModel} />

            {/* ModelOverview */}
            <ModelOverview
                selectedModelId={selectedModel.id}
                onSelectModel={handleSelectModel}
            />

            {/* Cards inferiores */}
            <StockCard model={selectedModel} />

            {selectedLot ? (
                <>
                    <Pipeline model={selectedModel} lot={selectedLot} />
                    <ProductsGrid model={selectedModel} lot={selectedLot} />
                    <ProductTimeline model={selectedModel} />
                </>
            ) : (
                <div className="rounded-lg border border-border bg-card p-5">
                    <p className="text-center text-muted-foreground">
                        No hay lotes disponibles para el modelo: {selectedModel.name}
                    </p>
                </div>
            )}
        </div>
    );
}