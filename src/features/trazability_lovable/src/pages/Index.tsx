import { useState } from "react";
import TraceabilityHeader from "@/components/traceability/TraceabilityHeader";
import ModelOverview from "@/components/traceability/ModelOverview";
import StockCard from "@/components/traceability/StockCard";
import Pipeline from "@/components/traceability/Pipeline";
import ProductsGrid from "@/components/traceability/ProductsGrid";
import ProductTimeline from "@/components/traceability/ProductTimeline";
import { shoeModels, lots, type ShoeModel } from "@/data/traceabilityData";

const Index = () => {
  const [selectedModel, setSelectedModel] = useState<ShoeModel>(shoeModels[0]);
  const lot = lots.find(l => l.modelId === selectedModel.id)!;

  return (
    <div className="min-h-screen bg-background p-4 md:p-6 lg:p-8">
      <div className="mx-auto max-w-[1400px] space-y-6">
        <TraceabilityHeader model={selectedModel} onSelectModel={setSelectedModel} />
        <ModelOverview selectedModelId={selectedModel.id} onSelectModel={setSelectedModel} />
        <StockCard model={selectedModel} />
        <Pipeline model={selectedModel} lot={lot} />
        <ProductsGrid model={selectedModel} lot={lot} />
        <ProductTimeline model={selectedModel} />
      </div>
    </div>
  );
};

export default Index;
