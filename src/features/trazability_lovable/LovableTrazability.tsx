import { useState } from "react";
import TraceabilityHeader from "./src/components/traceability/TraceabilityHeader";
import SearchBar from "./src/components/traceability/SearchBar";
import ModelOverview from "./src/components/traceability/ModelOverview";
import ProductsGrid from "./src/components/traceability/ProductsGrid";
import WarehouseMap from "./src/components/traceability/WarehouseMap";
import ProductTimeline from "./src/components/traceability/ProductTimeline";
import Pipeline from "./src/components/traceability/Pipeline";
import { shoeModels, lots, type ShoeModel, type Lot } from "./data/traceabilityData";

export default function LovableTrazability() {
  const [selectedModel, setSelectedModel] = useState<ShoeModel>(shoeModels[0]);
  const selectedLot = lots.find(lot => lot.modelId === selectedModel.id);

  const handleSelectModel = (model: ShoeModel) => {
    setSelectedModel(model);
  };

  return (
    <div className="space-y-6 p-6">
      <ModelOverview 
        selectedModelId={selectedModel.id} 
        onSelectModel={handleSelectModel} 
      />
      <TraceabilityHeader model={selectedModel} onSelectModel={handleSelectModel} />
      <SearchBar onSelectModel={handleSelectModel} />
      {selectedLot ? (
        <>
          <ProductsGrid model={selectedModel} lot={selectedLot} />
          <WarehouseMap />
          <Pipeline model={selectedModel} lot={selectedLot} />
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