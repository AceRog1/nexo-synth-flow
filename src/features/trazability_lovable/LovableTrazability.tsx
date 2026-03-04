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
        <div className="traceability-accent min-h-screen bg-background p-4 md:p-6 lg:p-8">
            <div className="-mt-2 mb-1">
                <h1 className="text-2xl font-bold text-foreground mb-1">Trazabilidad</h1>
                <p className="text-sm text-muted-foreground">
                    Sistema de seguimiento y gestión de inventario
                </p>
            </div>
            <div className="mb-6">
                <TraceabilityHeader model={selectedModel} onSelectModel={handleSelectModel} />
            </div>
            <div className="mx-auto max-w-[1400px] space-y-6">
                <ModelOverview
                    selectedModelId={selectedModel.id}
                    onSelectModel={handleSelectModel}
                />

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
        </div>
    );
}