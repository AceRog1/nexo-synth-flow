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
import MrpAvanzado from "./pages/MrpAvanzado";
import SimuladorWhatIf from "./pages/SimuladorWhatIf";
import CapacidadCuellos from "./pages/CapacidadCuellos";
import ForecastIA from "./pages/ForecastIA";
import Produccion from "./pages/Produccion";
import Inventarios from "./pages/Inventarios";
import Compras from "./pages/Compras";
import Ventas from "./pages/Ventas";
import Proveedores from "./pages/Proveedores";
import Orchestrator from "./pages/Orchestrator";
import { AgenteProduccion, AgenteCompras, AgenteInventario } from "./pages/Agentes";
import WorkflowEngine from "./pages/WorkflowEngine";
import { ImpactoContable, MargenPorOrden, Exportaciones } from "./pages/Finanzas";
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
              <Route path="/trazabilidad" element={<Trazabilidad />} />
              <Route path="/mrp" element={<MrpAvanzado />} />
              <Route path="/simulador" element={<SimuladorWhatIf />} />
              <Route path="/capacidad" element={<CapacidadCuellos />} />
              <Route path="/forecast" element={<ForecastIA />} />
              <Route path="/produccion" element={<Produccion />} />
              <Route path="/inventarios" element={<Inventarios />} />
              <Route path="/compras" element={<Compras />} />
              <Route path="/ventas" element={<Ventas />} />
              <Route path="/proveedores" element={<Proveedores />} />
              <Route path="/orchestrator" element={<Orchestrator />} />
              <Route path="/agente-produccion" element={<AgenteProduccion />} />
              <Route path="/agente-compras" element={<AgenteCompras />} />
              <Route path="/agente-inventario" element={<AgenteInventario />} />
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
