import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { NexoProvider } from "@/data/store";
import { MainLayout } from "@/components/layout/MainLayout";

import Dashboard from "./pages/Dashboard";
import RiesgosGlobales from "./pages/RiesgosGlobales";
import ImpactoFinanciero from "./pages/ImpactoFinanciero";
import GrafoOntologico from "./pages/GrafoOntologico";
import Trazabilidad from "./pages/Trazabilidad";
import LovableTrazability from "./features/trazability_lovable/LovableTrazability";
import ForecastIA from "./pages/ForecastIA";
import Produccion from "./pages/Produccion";
import Inventarios from "./pages/Inventarios";
import Compras from "./pages/Compras";
import Ventas from "./pages/Ventas";
import Proveedores from "./pages/Proveedores";
import Orchestrator from "./pages/Orchestrator";
import Agentes from "./pages/Agentes";
import WorkflowEngine from "./pages/WorkflowEngine";
import { ImpactoContable, MargenPorOrden, Exportaciones } from "./pages/Finanzas";
import PlanificadorEstrategico from "./pages/PlanificadorEstrategico";
import PlanificadorCrear from "./pages/PlanificadorCrear";
import SimuladorEstrategico from "./pages/SimuladorEstrategico";
import MrpDrill from "./pages/MrpDrill";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <NexoProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route element={<MainLayout />}>
              <Route path="/" element={<Dashboard />} />
              <Route path="/riesgos" element={<RiesgosGlobales />} />
              <Route path="/impacto-financiero" element={<ImpactoFinanciero />} />
              <Route path="/grafo" element={<GrafoOntologico />} />
              <Route path="/trazabilidad" element={<LovableTrazability />} />
              <Route path="/forecast" element={<ForecastIA />} />
              <Route path="/planificador" element={<PlanificadorEstrategico />} />
              <Route path="/planificador/crear" element={<PlanificadorCrear />} />
              <Route path="/simulador-estrategico" element={<SimuladorEstrategico />} />
              <Route path="/mrp-drill" element={<MrpDrill />} />
              <Route path="/produccion" element={<Produccion />} />
              <Route path="/inventarios" element={<Inventarios />} />
              <Route path="/compras" element={<Compras />} />
              <Route path="/ventas" element={<Ventas />} />
              <Route path="/proveedores" element={<Proveedores />} />
              <Route path="/orchestrator" element={<Orchestrator />} />
              <Route path="/agentes" element={<Agentes />} />
              <Route path="/workflows" element={<WorkflowEngine />} />
              <Route path="/contable" element={<ImpactoContable />} />
              <Route path="/margen" element={<MargenPorOrden />} />
              <Route path="/exportaciones" element={<Exportaciones />} />
            </Route>
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </NexoProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
