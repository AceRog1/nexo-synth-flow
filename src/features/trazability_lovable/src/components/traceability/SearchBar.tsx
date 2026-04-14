import { useState, useRef, useEffect } from "react";
import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { motion, AnimatePresence } from "framer-motion";
import { searchModels, getStockStatus, type ShoeModel } from "../../../data/traceabilityData";

interface Props {
  onSelectModel: (model: ShoeModel) => void;
}

const SearchBar = ({ onSelectModel }: Props) => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<ShoeModel[]>([]);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (query.length > 0) {
      setResults(searchModels(query));
      setOpen(true);
    } else {
      setResults([]);
      setOpen(false);
    }
  }, [query]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const statusColor = (m: ShoeModel) => {
    const s = getStockStatus(m);
    if (s === "out") return "bg-status-issue";
    if (s === "low") return "bg-status-attention";
    return "bg-status-ok";
  };

  return (
    <div ref={ref} className="relative w-full max-w-xl">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Buscar modelo, código de barras, lote, SKU…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="pl-9 pr-9 bg-card border-border"
        />
        {query && (
          <button onClick={() => setQuery("")} className="absolute right-3 top-1/2 -translate-y-1/2">
            <X className="h-4 w-4 text-muted-foreground hover:text-foreground" />
          </button>
        )}
      </div>
      <AnimatePresence>
        {open && results.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="absolute z-50 mt-1 w-full rounded-lg border border-border bg-popover p-1 shadow-lg"
          >
            {results.map((m) => (
              <button
                key={m.id}
                onClick={() => { onSelectModel(m); setQuery(""); setOpen(false); }}
                className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-sm hover:bg-accent transition-colors"
              >
                <img src={m.image} alt={m.name} className="h-10 w-10 rounded-md object-cover bg-muted/30" />
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-foreground truncate">{m.name}</p>
                  <p className="text-xs text-muted-foreground">{m.color} · {m.sku}</p>
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span>{m.stock.available} uds</span>
                  <div className={`h-2 w-2 rounded-full ${statusColor(m)}`} />
                </div>
              </button>
            ))}
          </motion.div>
        )}
        {open && query.length > 0 && results.length === 0 && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="absolute z-50 mt-1 w-full rounded-lg border border-border bg-popover p-4 text-center text-sm text-muted-foreground shadow-lg"
          >
            Sin resultados para "{query}"
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default SearchBar;
