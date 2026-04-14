import runnerXImage from "../src/assets/runner-x-blue.png";
import streetProImage from "../src/assets/street-pro-red.png";
import trailMasterImage from "../src/assets/trail-master-green.png";
import urbanFlexImage from "../src/assets/urban-flex-white.png";
import courtEliteImage from "../src/assets/court-elite-black.png";
import velocityAirImage from "../src/assets/velocity-air-purple.png";

export interface Supplier {
  id: string;
  name: string;
  country: string;
  quality: number;
  lastDelivery: string;
}

export interface Material {
  id: string;
  name: string;
  supplierId: string;
}

export interface ProductionLine {
  id: string;
  name: string;
  materialIds: string[];
  machine: string;
  operator: string;
  shift: string;
}

export interface Lot {
  id: string;
  lotNumber: string;
  modelId: string;
  productionLineId: string;
  quantity: number;
  materialIds: string[];
  status: "approved" | "pending" | "rejected";
  date: string;
}

export interface ShoeModel {
  id: string;
  name: string;
  color: string;
  sku: string;
  sizes: string;
  image: string;
  category: string;
  stock: { total: number; available: number; reserved: number; sold: number };
  location: { zone: string; aisle: number; rack: number; level: number };
  lotIds: string[];
}

export interface Product {
  id: number;
  modelId: string;
  model: string;
  color: string;
  size: number;
  barcode: string;
  rack: number;
  currentPositionId: string; // Nueva: posición actual en el mapa
  movementHistory?: { // Nueva: historial de movimientos
    positionId: string;
    timestamp: string;
    movedBy: string;
  }[];
}

export interface TimelineEvent {
  date: string;
  label: string;
}

// ─── Suppliers ──────────────────────────────────
export const suppliers: Supplier[] = [
  { id: "sup-1", name: "Shanghai Textile Co.", country: "China", quality: 96, lastDelivery: "2026-02-15" },
  { id: "sup-2", name: "Guangzhou Rubber Ind.", country: "China", quality: 94, lastDelivery: "2026-02-18" },
  { id: "sup-3", name: "Andes Foam Materials", country: "Perú", quality: 98, lastDelivery: "2026-02-10" },
  { id: "sup-4", name: "Lima Adhesives Corp", country: "Perú", quality: 92, lastDelivery: "2026-02-12" },
];

// ─── Materials ──────────────────────────────────
export const materials: Material[] = [
  { id: "mat-1", name: "Tela Superior", supplierId: "sup-1" },
  { id: "mat-2", name: "Suela de Caucho", supplierId: "sup-2" },
  { id: "mat-3", name: "Espuma Acolchada", supplierId: "sup-3" },
  { id: "mat-4", name: "Adhesivo Industrial", supplierId: "sup-4" },
  { id: "mat-5", name: "Polímero de Talón", supplierId: "sup-3" },
  { id: "mat-6", name: "Malla Interior", supplierId: "sup-1" },
];

// ─── Production Lines ───────────────────────────
export const productionLines: ProductionLine[] = [
  { id: "pl-1", name: "Línea Running", materialIds: ["mat-1", "mat-3", "mat-2", "mat-4"], machine: "Costura ST-21", operator: "María Torres", shift: "Mañana" },
  { id: "pl-2", name: "Línea Urbana", materialIds: ["mat-1", "mat-2", "mat-4", "mat-6"], machine: "Costura ST-14", operator: "Carlos Ruiz", shift: "Tarde" },
  { id: "pl-3", name: "Línea Trail", materialIds: ["mat-1", "mat-2", "mat-3", "mat-5"], machine: "Montaje MT-07", operator: "Ana López", shift: "Mañana" },
  { id: "pl-4", name: "Línea Basketball", materialIds: ["mat-1", "mat-2", "mat-5", "mat-4"], machine: "Costura ST-30", operator: "Pedro Gómez", shift: "Noche" },
  { id: "pl-5", name: "Línea Training", materialIds: ["mat-1", "mat-3", "mat-6", "mat-4"], machine: "Montaje MT-12", operator: "Laura Díaz", shift: "Mañana" },
  { id: "pl-6", name: "Línea Casual", materialIds: ["mat-1", "mat-2", "mat-6", "mat-4"], machine: "Costura ST-08", operator: "Diego Vargas", shift: "Tarde" },
];

// ─── Lots ───────────────────────────────────────
export const lots: Lot[] = [
  { id: "lot-1", lotNumber: "LOT-00001", modelId: "mod-1", productionLineId: "pl-1", quantity: 94, materialIds: ["mat-1", "mat-3", "mat-2", "mat-4"], status: "approved", date: "2026-02-20" },
  { id: "lot-2", lotNumber: "LOT-00002", modelId: "mod-2", productionLineId: "pl-2", quantity: 120, materialIds: ["mat-1", "mat-2", "mat-4", "mat-6"], status: "approved", date: "2026-02-19" },
  { id: "lot-3", lotNumber: "LOT-00003", modelId: "mod-3", productionLineId: "pl-3", quantity: 60, materialIds: ["mat-1", "mat-2", "mat-3", "mat-5"], status: "approved", date: "2026-02-18" },
  { id: "lot-4", lotNumber: "LOT-00004", modelId: "mod-4", productionLineId: "pl-6", quantity: 85, materialIds: ["mat-1", "mat-2", "mat-6", "mat-4"], status: "pending", date: "2026-02-22" },
  { id: "lot-5", lotNumber: "LOT-00005", modelId: "mod-5", productionLineId: "pl-4", quantity: 72, materialIds: ["mat-1", "mat-2", "mat-5", "mat-4"], status: "approved", date: "2026-02-17" },
  { id: "lot-6", lotNumber: "LOT-00006", modelId: "mod-6", productionLineId: "pl-5", quantity: 110, materialIds: ["mat-1", "mat-3", "mat-6", "mat-4"], status: "approved", date: "2026-02-21" },
];

// ─── Shoe Models ────────────────────────────────
export const shoeModels: ShoeModel[] = [
  {
    id: "mod-1", name: "Runner X", color: "Azul", sku: "RX-BLU-2026", sizes: "38–44", image: runnerXImage, category: "Running",
    stock: { total: 94, available: 82, reserved: 8, sold: 4 },
    location: { zone: "A", aisle: 3, rack: 5, level: 4 },
    lotIds: ["lot-1"],
  },
  {
    id: "mod-2", name: "Street Pro", color: "Rojo", sku: "SP-RED-2026", sizes: "36–43", image: streetProImage, category: "Urbano",
    stock: { total: 120, available: 95, reserved: 15, sold: 10 },
    location: { zone: "A", aisle: 2, rack: 3, level: 2 },
    lotIds: ["lot-2"],
  },
  {
    id: "mod-3", name: "Trail Master", color: "Verde", sku: "TM-GRN-2026", sizes: "39–45", image: trailMasterImage, category: "Trail",
    stock: { total: 60, available: 12, reserved: 5, sold: 43 },
    location: { zone: "B", aisle: 1, rack: 2, level: 3 },
    lotIds: ["lot-3"],
  },
  {
    id: "mod-4", name: "Urban Flex", color: "Blanco", sku: "UF-WHT-2026", sizes: "36–42", image: urbanFlexImage, category: "Casual",
    stock: { total: 85, available: 80, reserved: 3, sold: 2 },
    location: { zone: "A", aisle: 4, rack: 1, level: 1 },
    lotIds: ["lot-4"],
  },
  {
    id: "mod-5", name: "Court Elite", color: "Negro/Oro", sku: "CE-BLK-2026", sizes: "40–46", image: courtEliteImage, category: "Basketball",
    stock: { total: 72, available: 0, reserved: 0, sold: 72 },
    location: { zone: "C", aisle: 2, rack: 4, level: 2 },
    lotIds: ["lot-5"],
  },
  {
    id: "mod-6", name: "Velocity Air", color: "Púrpura", sku: "VA-PRP-2026", sizes: "37–43", image: velocityAirImage, category: "Training",
    stock: { total: 110, available: 105, reserved: 3, sold: 2 },
    location: { zone: "B", aisle: 3, rack: 6, level: 1 },
    lotIds: ["lot-6"],
  },
];

// ─── Helper functions ───────────────────────────
export const getSupplier = (id: string) => suppliers.find(s => s.id === id);
export const getMaterial = (id: string) => materials.find(m => m.id === id);
export const getProductionLine = (id: string) => productionLines.find(p => p.id === id);
export const getLot = (id: string) => lots.find(l => l.id === id);
export const getModel = (id: string) => shoeModels.find(m => m.id === id);

export const getStockStatus = (model: ShoeModel): "ok" | "low" | "out" => {
  if (model.stock.available === 0) return "out";
  if (model.stock.available < model.stock.total * 0.2) return "low";
  return "ok";
};

export const generateProducts = (model: ShoeModel, lot: Lot): Product[] => {
  const sizesArr = [38, 39, 40, 41, 42, 43, 44];
  const validPositions = ["A1","A2","A3","A4","B1","B2","B3","B4","C1","C2","C3","C4","C5","C6","D1","D2"];
  
  return Array.from({ length: lot.quantity }, (_, i) => {
    const currentPositionId = validPositions[i % validPositions.length];
    const previousPositionId = i > 0 ? validPositions[(i - 1) % validPositions.length] : null;
    
    return {
      id: i + 1,
      modelId: model.id,
      model: model.name,
      color: model.color,
      size: sizesArr[i % sizesArr.length],
      barcode: `${model.sku.split("-").slice(0, 2).join("-")}-${sizesArr[i % sizesArr.length]}-${String(i + 1).padStart(5, "0")}`,
      rack: model.location.rack,
      currentPositionId,
      movementHistory: previousPositionId ? [{
        positionId: previousPositionId,
        timestamp: new Date(Date.now() - (i * 3600000)).toISOString(),
        movedBy: ["María Torres", "Carlos Rivas", "Ana López", "Pedro Gómez"][i % 4]
      }] : []
    };
  });
};

// Función para obtener información de ubicación basada en el positionId
export const getPositionInfo = (positionId: string): { zone: string; aisle: string; rack: string; level: string } => {
  const positionMap: Record<string, { zone: string; aisle: string; rack: string; level: string }> = {
    "A1": { zone: "A", aisle: "1", rack: "A-01", level: "1" },
    "A2": { zone: "A", aisle: "1", rack: "A-02", level: "1" },
    "A3": { zone: "A", aisle: "1", rack: "A-03", level: "1" },
    "A4": { zone: "A", aisle: "1", rack: "A-04", level: "1" },
    "B1": { zone: "B", aisle: "2", rack: "B-01", level: "2" },
    "B2": { zone: "B", aisle: "2", rack: "B-02", level: "2" },
    "B3": { zone: "B", aisle: "2", rack: "B-03", level: "2" },
    "B4": { zone: "B", aisle: "2", rack: "B-04", level: "2" },
    "C1": { zone: "C", aisle: "3", rack: "C-01", level: "3" },
    "C2": { zone: "C", aisle: "3", rack: "C-02", level: "3" },
    "C3": { zone: "C", aisle: "3", rack: "C-03", level: "3" },
    "C4": { zone: "C", aisle: "3", rack: "C-04", level: "3" },
    "C5": { zone: "C", aisle: "3", rack: "C-05", level: "3" },
    "C6": { zone: "C", aisle: "3", rack: "C-06", level: "3" },
    "D1": { zone: "D", aisle: "4", rack: "D-01", level: "4" },
    "D2": { zone: "D", aisle: "4", rack: "D-02", level: "4" },
  };
  
  return positionMap[positionId] || { zone: "A", aisle: "1", rack: "A-01", level: "1" };
};

export const getTimelineForModel = (modelId: string): TimelineEvent[] => {
  const base: TimelineEvent[] = [
    { date: "2026-02-18 08:30", label: "Materias primas recibidas" },
    { date: "2026-02-20 14:15", label: "Ensamblaje del calzado completado" },
    { date: "2026-02-20 16:45", label: "Inspección de calidad aprobada" },
    { date: "2026-02-21 09:00", label: "Trasladado al almacén" },
    { date: "2026-02-21 09:12", label: "Código de barras escaneado en estante" },
  ];
  return base;
};

export const searchModels = (query: string): ShoeModel[] => {
  const q = query.toLowerCase();
  return shoeModels.filter(m =>
    m.name.toLowerCase().includes(q) ||
    m.sku.toLowerCase().includes(q) ||
    m.color.toLowerCase().includes(q) ||
    m.category.toLowerCase().includes(q) ||
    m.lotIds.some(lid => {
      const lot = getLot(lid);
      return lot?.lotNumber.toLowerCase().includes(q);
    })
  );
};
