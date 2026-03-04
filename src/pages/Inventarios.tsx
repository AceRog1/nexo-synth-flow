import { useState, useMemo } from 'react';
import { useNexo } from '@/data/store';
import {
  Package, AlertCircle, Search, X, Filter,
  ChevronUp, ChevronDown, BarChart3, ShoppingBag,
  GitBranch, TrendingDown,
} from 'lucide-react';

// ─── colors ───────────────────────────────────────────────────────────────
const C = {
  border:    '#D1DEE8',
  panel:     '#FFFFFF',
  panelAlt:  '#F6F8FA',
  bg:        '#EFF3F7',
  text:      '#1A2B3C',
  textSub:   '#4A6070',
  muted:     '#8AA0B0',
  accent:    '#1B5EBF',
  accentBg:  '#EBF2FF',
  danger:    '#DC2626',
  dangerBg:  '#FEF2F2',
  warning:   '#D97706',
  warningBg: '#FFFBEB',
  success:   '#059669',
  successBg: '#ECFDF5',
  green:     '#0E7C61',
  greenBg:   '#E6F7F3',
};

// ─── shared sub-components ────────────────────────────────────────────────
function StatCard({ label, value, sub, color }: {
  label: string; value: string; sub?: string; color?: string;
}) {
  return (
    <div style={{
      background: C.panel, border: `1px solid ${C.border}`, borderRadius: 8,
      padding: '14px 18px', display: 'flex', flexDirection: 'column', gap: 4,
      boxShadow: '0 1px 4px rgba(0,0,0,0.05)',
    }}>
      <span style={{ fontSize: 11, color: C.muted }}>{label}</span>
      <span style={{ fontSize: 22, fontWeight: 700, color: color || C.text, lineHeight: 1.2 }}>{value}</span>
      {sub && <span style={{ fontSize: 11, color: C.muted }}>{sub}</span>}
    </div>
  );
}

function SearchBar({ value, onChange, placeholder }: {
  value: string; onChange: (v: string) => void; placeholder: string;
}) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 7,
      border: `1px solid ${C.border}`, borderRadius: 6,
      padding: '7px 12px', background: C.panelAlt, flex: 1, minWidth: 0,
    }}>
      <Search size={13} style={{ color: C.muted, flexShrink: 0 }} />
      <input
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        style={{ background: 'none', border: 'none', outline: 'none', fontSize: 13, color: C.text, width: '100%' }}
      />
      {value && (
        <button onClick={() => onChange('')} style={{ background: 'none', border: 'none', color: C.muted, cursor: 'pointer', padding: 0 }}>
          <X size={13} />
        </button>
      )}
    </div>
  );
}

function FilterChip({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button onClick={onClick} style={{
      padding: '4px 10px', borderRadius: 20,
      background: active ? C.accentBg : 'transparent',
      border: `1px solid ${active ? C.accent : C.border}`,
      color: active ? C.accent : C.textSub,
      fontSize: 11, fontWeight: active ? 700 : 400,
      cursor: 'pointer', whiteSpace: 'nowrap', transition: 'all 0.12s',
    }}>{label}</button>
  );
}

function StatusPill({ ok }: { ok: boolean }) {
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 4,
      background: ok ? C.successBg : C.dangerBg,
      border: `1px solid ${ok ? '#A7F3D0' : '#FECACA'}`,
      color: ok ? C.success : C.danger,
      borderRadius: 4, padding: '2px 8px', fontSize: 11, fontWeight: 700, whiteSpace: 'nowrap',
    }}>
      {ok ? '✓ OK' : '⚠ Bajo'}
    </span>
  );
}

type SortDir = 'asc' | 'desc' | null;
function TH({ label, sortKey, active, dir, onSort, align = 'left' }: {
  label: string; sortKey?: string; active?: boolean; dir?: SortDir;
  onSort?: () => void; align?: 'left' | 'right' | 'center';
}) {
  return (
    <th
      onClick={onSort}
      style={{
        padding: '10px 12px', textAlign: align, fontWeight: 600,
        color: active ? C.accent : C.muted,
        letterSpacing: '0.04em', whiteSpace: 'nowrap',
        cursor: onSort ? 'pointer' : 'default',
        userSelect: 'none',
      }}
    >
      {label}
      {onSort && (
        <span style={{ marginLeft: 3, display: 'inline-flex', verticalAlign: 'middle' }}>
          {dir === 'asc'  ? <ChevronUp size={12} style={{ color: C.accent }} />
          : dir === 'desc' ? <ChevronDown size={12} style={{ color: C.accent }} />
          : <ChevronUp size={12} style={{ color: C.border }} />}
        </span>
      )}
    </th>
  );
}

function CoverageBar({ pct }: { pct: number }) {
  const col = pct >= 100 ? C.success : pct >= 50 ? C.warning : C.danger;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
      <div style={{ width: 60, height: 5, background: C.border, borderRadius: 3, overflow: 'hidden', flexShrink: 0 }}>
        <div style={{ height: '100%', width: `${Math.min(100, pct)}%`, background: col, borderRadius: 3 }} />
      </div>
      <span style={{ fontSize: 10, color: col, fontWeight: 700, minWidth: 32 }}>{pct}%</span>
    </div>
  );
}

function useSort(defaultKey: string | null = null) {
  const [key, setKey]     = useState<string | null>(defaultKey);
  const [dir, setDir]     = useState<SortDir>(null);
  const toggle = (k: string) => {
    if (key !== k) { setKey(k); setDir('asc'); return; }
    if (dir === 'asc')  { setDir('desc'); return; }
    setKey(null); setDir(null);
  };
  const sort = <T,>(list: T[], getter: (item: T) => any): T[] => {
    if (!key || !dir) return list;
    return [...list].sort((a, b) => {
      let va = getter(a), vb = getter(b);
      if (typeof va === 'string') va = va.toLowerCase();
      if (typeof vb === 'string') vb = vb.toLowerCase();
      if (va < vb) return dir === 'asc' ? -1 : 1;
      if (va > vb) return dir === 'asc' ? 1 : -1;
      return 0;
    });
  };
  return { key, dir, toggle, sort };
}

// ─── TAB: MATERIALES ──────────────────────────────────────────────────────
function TabMateriales() {
  const { state } = useNexo();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'todos' | 'bajo' | 'ok'>('todos');
  const { key: sk, dir: sd, toggle, sort } = useSort();

  const totalValor = state.materiales.reduce((s: number, m: any) => s + m.stockActual * m.costoUnitario, 0);
  const bajoCnt    = state.materiales.filter((m: any) => m.stockActual < m.stockMinimo).length;

  const filtered = useMemo(() => {
    let list: any[] = [...state.materiales];
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(m =>
        m.id?.toLowerCase().includes(q) ||
        m.nombre?.toLowerCase().includes(q) ||
        m.unidad?.toLowerCase().includes(q)
      );
    }
    if (filter === 'bajo') list = list.filter(m => m.stockActual < m.stockMinimo);
    if (filter === 'ok')   list = list.filter(m => m.stockActual >= m.stockMinimo);
    return sort(list, item => (item as any)[sk!]);
  }, [state.materiales, search, filter, sk, sd]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, width: '100%', overflow: 'hidden' }}>
      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
        <StatCard label="Total materiales"       value={String(state.materiales.length)} />
        <StatCard label="Bajo stock mínimo"      value={String(bajoCnt)} color={bajoCnt > 0 ? C.danger : C.success} sub={bajoCnt > 0 ? 'Requieren reposición' : 'Todo en orden'} />
        <StatCard label="Valor total inventario" value={`S/ ${totalValor.toLocaleString()}`} />
      </div>

      {/* Toolbar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
        <SearchBar value={search} onChange={setSearch} placeholder="Buscar por ID, nombre o unidad…" />
        <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
          <FilterChip label="Todos"      active={filter === 'todos'} onClick={() => setFilter('todos')} />
          <FilterChip label="Bajo stock" active={filter === 'bajo'}  onClick={() => setFilter('bajo')} />
          <FilterChip label="OK"         active={filter === 'ok'}    onClick={() => setFilter('ok')} />
        </div>
        <span style={{ fontSize: 12, color: C.muted, flexShrink: 0 }}>
          {filtered.length} resultado{filtered.length !== 1 ? 's' : ''}
        </span>
      </div>

      {/* Table */}
      <div style={{ background: C.panel, border: `1px solid ${C.border}`, borderRadius: 8, overflow: 'hidden', boxShadow: '0 1px 4px rgba(0,0,0,0.04)' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
            <thead>
              <tr style={{ background: C.panelAlt, borderBottom: `1px solid ${C.border}` }}>
                <TH label="ID"           sortKey="id"           active={sk==='id'}           dir={sk==='id'?sd:null}           onSort={() => toggle('id')} />
                <TH label="Material"     sortKey="nombre"       active={sk==='nombre'}       dir={sk==='nombre'?sd:null}       onSort={() => toggle('nombre')} />
                <TH label="Stock"        sortKey="stockActual"  active={sk==='stockActual'}  dir={sk==='stockActual'?sd:null}  onSort={() => toggle('stockActual')}  align="right" />
                <TH label="Mínimo"       sortKey="stockMinimo"  active={sk==='stockMinimo'}  dir={sk==='stockMinimo'?sd:null}  onSort={() => toggle('stockMinimo')}  align="right" />
                <TH label="Cobertura"    align="center" />
                <TH label="Costo Unit."  sortKey="costoUnitario" active={sk==='costoUnitario'} dir={sk==='costoUnitario'?sd:null} onSort={() => toggle('costoUnitario')} align="right" />
                <TH label="Unidad"       sortKey="unidad"       active={sk==='unidad'}       dir={sk==='unidad'?sd:null}       onSort={() => toggle('unidad')} />
                <TH label="Proveedor"    sortKey="proveedorId"  active={sk==='proveedorId'}  dir={sk==='proveedorId'?sd:null}  onSort={() => toggle('proveedorId')} />
                <TH label="Estado"       align="center" />
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr><td colSpan={9} style={{ padding: 32, textAlign: 'center', color: C.muted, fontSize: 13 }}>Sin resultados</td></tr>
              )}
              {filtered.map((m: any, i: number) => {
                const bajo = m.stockActual < m.stockMinimo;
                const pct  = Math.round((m.stockActual / Math.max(1, m.stockMinimo)) * 100);
                const prov = state.proveedores.find((p: any) => p.id === m.proveedorId);
                return (
                  <tr key={m.id} style={{
                    borderBottom: `1px solid ${C.border}`,
                    background: bajo ? `${C.danger}06` : i % 2 === 0 ? C.panel : C.panelAlt,
                  }}
                    onMouseEnter={e => (e.currentTarget.style.background = C.accentBg)}
                    onMouseLeave={e => (e.currentTarget.style.background = bajo ? `${C.danger}06` : i % 2 === 0 ? C.panel : C.panelAlt)}
                  >
                    <td style={{ padding: '9px 12px', fontFamily: 'monospace', fontSize: 11, color: C.muted }}>{m.id}</td>
                    <td style={{ padding: '9px 12px', fontWeight: 600, color: C.text }}>{m.nombre}</td>
                    <td style={{ padding: '9px 12px', textAlign: 'right', fontWeight: 700, color: bajo ? C.danger : C.text }}>{m.stockActual.toLocaleString()}</td>
                    <td style={{ padding: '9px 12px', textAlign: 'right', color: C.muted }}>{m.stockMinimo.toLocaleString()}</td>
                    <td style={{ padding: '9px 12px' }}><CoverageBar pct={pct} /></td>
                    <td style={{ padding: '9px 12px', textAlign: 'right', color: C.textSub }}>S/ {m.costoUnitario}</td>
                    <td style={{ padding: '9px 12px', color: C.muted }}>{m.unidad}</td>
                    <td style={{ padding: '9px 12px', color: C.textSub, fontSize: 11 }}>{prov?.nombre ?? m.proveedorId}</td>
                    <td style={{ padding: '9px 12px', textAlign: 'center' }}><StatusPill ok={!bajo} /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ─── TAB: PRODUCTOS ───────────────────────────────────────────────────────
// Stock derivado de lotes reales — sin asumir campos que no existen
function TabProductos() {
  const { state } = useNexo();
  const [search, setSearch] = useState('');
  const [catFil, setCatFil] = useState('');
  const [filter, setFilter] = useState<'todos' | 'bajo' | 'ok'>('todos');
  const [expanded, setExpanded] = useState<string | null>(null);
  const { key: sk, dir: sd, toggle, sort } = useSort();

  // All unique categories
  const allCats = useMemo(() => {
    const s = new Set<string>();
    state.productos.forEach((p: any) => p.categoria && s.add(p.categoria));
    return [...s].sort();
  }, [state.productos]);

  // For each product, compute:
  //   - stockDisponible: sum of lote.cantidad where lote.productoId === p.id and lote.estado !== 'retenido'
  //   - loteCnt: number of lotes
  //   - ordenesCnt: number of órdenes de producción
  //   - materialCnt: bom length
  const rows = useMemo(() => {
    return state.productos.map((p: any) => {
      // Lotes asociados a este producto
      const lotes = state.lotes.filter((l: any) => l.productoId === p.id);
      const lotesActivos = lotes.filter((l: any) => l.estado !== 'retenido');
      const stockDisponible = lotesActivos.reduce((s: number, l: any) => s + (l.cantidad || 0), 0);
      const lotesRetenidos  = lotes.filter((l: any) => l.estado === 'retenido').length;
      const lotesEnTransito = lotes.filter((l: any) => l.estado === 'transito').length;
      const lotesEntregados = lotes.filter((l: any) => l.estado === 'entregado').length;

      // Órdenes relacionadas
      const ordenes = state.ordenesProduccion.filter((o: any) => o.productoId === p.id);
      const ordenesActivas  = ordenes.filter((o: any) => o.estado !== 'completada').length;
      const ordenesRetrasadas = ordenes.filter((o: any) => o.estado === 'retrasada').length;

      // Materiales del BOM
      const bom: any[] = p.bom || [];
      const bomEnriched = bom.map((b: any) => {
        const mat = state.materiales.find((m: any) => m.id === b.materialId);
        return { ...b, material: mat };
      });

      // ¿Hay alertas? (stock bajo en algún material del BOM o órdenes retrasadas)
      const bomAlert = bomEnriched.some((b: any) => b.material && b.material.stockActual < b.material.stockMinimo);
      const hasAlert = bomAlert || ordenesRetrasadas > 0;

      return {
        ...p,
        stockDisponible,
        lotes,
        lotesActivos,
        lotesRetenidos,
        lotesEnTransito,
        lotesEntregados,
        ordenes,
        ordenesActivas,
        ordenesRetrasadas,
        bomEnriched,
        hasAlert,
      };
    });
  }, [state.productos, state.lotes, state.ordenesProduccion, state.materiales]);

  const filtered = useMemo(() => {
    let list = [...rows];
    if (catFil) list = list.filter((p: any) => p.categoria === catFil);
    if (filter === 'bajo') list = list.filter((p: any) => p.hasAlert);
    if (filter === 'ok')   list = list.filter((p: any) => !p.hasAlert);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter((p: any) =>
        p.id?.toLowerCase().includes(q) ||
        p.nombre?.toLowerCase().includes(q) ||
        p.categoria?.toLowerCase().includes(q)
      );
    }
    return sort(list, (item: any) => (item as any)[sk!]);
  }, [rows, catFil, filter, search, sk, sd]);

  const totalStock     = rows.reduce((s: number, p: any) => s + p.stockDisponible, 0);
  const alertCnt       = rows.filter((p: any) => p.hasAlert).length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, width: '100%', overflow: 'hidden' }}>
      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
        <StatCard label="Modelos"           value={String(state.productos.length)} />
        <StatCard label="Unidades en lotes" value={totalStock.toLocaleString()} sub="Activas (no retenidas)" />
        <StatCard label="Con alertas"       value={String(alertCnt)} color={alertCnt > 0 ? C.danger : C.success} sub="BOM o OP retrasada" />
        <StatCard label="Lotes totales"     value={String(state.lotes.length)} />
      </div>

      {/* Toolbar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
        <SearchBar value={search} onChange={setSearch} placeholder="Buscar por ID, modelo o categoría…" />
        <select
          value={catFil}
          onChange={e => setCatFil(e.target.value)}
          style={{ fontSize: 12, color: C.text, background: C.panelAlt, border: `1px solid ${C.border}`, borderRadius: 6, padding: '7px 10px', outline: 'none', cursor: 'pointer', flexShrink: 0 }}
        >
          <option value="">Todas las categorías</option>
          {allCats.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
          <FilterChip label="Todos"       active={filter === 'todos'} onClick={() => setFilter('todos')} />
          <FilterChip label="Con alertas" active={filter === 'bajo'}  onClick={() => setFilter('bajo')} />
          <FilterChip label="Sin alertas" active={filter === 'ok'}    onClick={() => setFilter('ok')} />
        </div>
        <span style={{ fontSize: 12, color: C.muted, flexShrink: 0 }}>
          {filtered.length} modelo{filtered.length !== 1 ? 's' : ''}
        </span>
      </div>

      {/* Table */}
      <div style={{ background: C.panel, border: `1px solid ${C.border}`, borderRadius: 8, overflow: 'hidden', boxShadow: '0 1px 4px rgba(0,0,0,0.04)' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
            <thead>
              <tr style={{ background: C.panelAlt, borderBottom: `1px solid ${C.border}` }}>
                <th style={{ width: 32 }} />
                <TH label="ID"         sortKey="id"              active={sk==='id'}              dir={sk==='id'?sd:null}              onSort={() => toggle('id')} />
                <TH label="Modelo"     sortKey="nombre"          active={sk==='nombre'}          dir={sk==='nombre'?sd:null}          onSort={() => toggle('nombre')} />
                <TH label="Categoría"  sortKey="categoria"       active={sk==='categoria'}       dir={sk==='categoria'?sd:null}       onSort={() => toggle('categoria')} />
                <TH label="Lotes"      sortKey="lotes"           align="center" />
                <TH label="Stock (lotes activos)" sortKey="stockDisponible" active={sk==='stockDisponible'} dir={sk==='stockDisponible'?sd:null} onSort={() => toggle('stockDisponible')} align="right" />
                <TH label="ÓPs activas"  align="center" />
                <TH label="BOM mats."    align="center" />
                <TH label="Estado"       align="center" />
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr><td colSpan={9} style={{ padding: 32, textAlign: 'center', color: C.muted, fontSize: 13 }}>Sin resultados</td></tr>
              )}
              {filtered.map((p: any, i: number) => {
                const isOpen = expanded === p.id;
                return (
                  <>
                    <tr
                      key={p.id}
                      onClick={() => setExpanded(isOpen ? null : p.id)}
                      style={{
                        borderBottom: `1px solid ${C.border}`,
                        background: p.hasAlert ? `${C.danger}05` : i % 2 === 0 ? C.panel : C.panelAlt,
                        cursor: 'pointer', transition: 'background 0.1s',
                      }}
                      onMouseEnter={e => (e.currentTarget.style.background = C.accentBg)}
                      onMouseLeave={e => (e.currentTarget.style.background = p.hasAlert ? `${C.danger}05` : i % 2 === 0 ? C.panel : C.panelAlt)}
                    >
                      <td style={{ padding: '9px 12px', textAlign: 'center' }}>
                        {isOpen ? <ChevronUp size={13} style={{ color: C.muted }} /> : <ChevronDown size={13} style={{ color: C.muted }} />}
                      </td>
                      <td style={{ padding: '9px 12px', fontFamily: 'monospace', fontSize: 11, color: C.muted }}>{p.id}</td>
                      <td style={{ padding: '9px 12px', fontWeight: 600, color: C.text }}>{p.nombre}</td>
                      <td style={{ padding: '9px 12px', color: C.textSub }}>{p.categoria}</td>

                      {/* Lotes breakdown */}
                      <td style={{ padding: '9px 12px', textAlign: 'center' }}>
                        <div style={{ display: 'flex', gap: 4, justifyContent: 'center', flexWrap: 'wrap' }}>
                          {p.lotes.length === 0
                            ? <span style={{ color: C.muted, fontSize: 11 }}>—</span>
                            : <>
                              {p.lotesEntregados > 0 && <span style={{ fontSize: 10, background: C.successBg, color: C.success, border: '1px solid #A7F3D0', borderRadius: 3, padding: '1px 5px', fontWeight: 600 }}>{p.lotesEntregados} entregados</span>}
                              {p.lotesEnTransito > 0 && <span style={{ fontSize: 10, background: C.warningBg, color: C.warning, border: '1px solid #FDE68A', borderRadius: 3, padding: '1px 5px', fontWeight: 600 }}>{p.lotesEnTransito} tránsito</span>}
                              {p.lotesRetenidos  > 0 && <span style={{ fontSize: 10, background: C.dangerBg,  color: C.danger,  border: '1px solid #FECACA', borderRadius: 3, padding: '1px 5px', fontWeight: 600 }}>{p.lotesRetenidos} retenidos</span>}
                            </>
                          }
                        </div>
                      </td>

                      <td style={{ padding: '9px 12px', textAlign: 'right', fontWeight: 700, color: p.stockDisponible === 0 ? C.muted : C.text }}>
                        {p.stockDisponible.toLocaleString()}
                      </td>

                      {/* ÓPs */}
                      <td style={{ padding: '9px 12px', textAlign: 'center' }}>
                        {p.ordenesActivas > 0
                          ? <span style={{ fontSize: 11, color: p.ordenesRetrasadas > 0 ? C.danger : C.accent, fontWeight: 600 }}>
                              {p.ordenesActivas} activ{p.ordenesActivas === 1 ? 'a' : 'as'}
                              {p.ordenesRetrasadas > 0 && ` · ${p.ordenesRetrasadas} ⚠`}
                            </span>
                          : <span style={{ color: C.muted, fontSize: 11 }}>—</span>
                        }
                      </td>

                      {/* BOM */}
                      <td style={{ padding: '9px 12px', textAlign: 'center' }}>
                        <span style={{ fontSize: 11, color: C.textSub, display: 'flex', alignItems: 'center', gap: 4, justifyContent: 'center' }}>
                          <GitBranch size={11} style={{ color: C.muted }} />
                          {p.bomEnriched.length}
                        </span>
                      </td>

                      <td style={{ padding: '9px 12px', textAlign: 'center' }}>
                        <StatusPill ok={!p.hasAlert} />
                      </td>
                    </tr>

                    {/* Expanded detail */}
                    {isOpen && (
                      <tr key={`${p.id}-detail`}>
                        <td colSpan={9} style={{ padding: 0, background: `${C.accent}04`, borderBottom: `1px solid ${C.border}` }}>
                          <div style={{ padding: '10px 16px 14px 52px', display: 'flex', gap: 24, flexWrap: 'wrap' }}>

                            {/* BOM table */}
                            <div style={{ flex: 1, minWidth: 260 }}>
                              <p style={{ fontSize: 10, fontWeight: 700, color: C.accent, letterSpacing: '0.12em', textTransform: 'uppercase', margin: '0 0 8px', display: 'flex', alignItems: 'center', gap: 5 }}>
                                <GitBranch size={11} /> Lista de Materiales (BOM)
                              </p>
                              {p.bomEnriched.length === 0
                                ? <span style={{ fontSize: 12, color: C.muted }}>Sin BOM registrado</span>
                                : (
                                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 11 }}>
                                    <thead>
                                      <tr style={{ background: C.panel, borderBottom: `1px solid ${C.border}` }}>
                                        {['Material', 'Cantidad', 'Stock actual', 'Mínimo', 'Estado'].map(h => (
                                          <th key={h} style={{ padding: '5px 8px', textAlign: h === 'Cantidad' || h === 'Stock actual' || h === 'Mínimo' ? 'right' : 'left', fontWeight: 600, color: C.muted, fontSize: 10 }}>{h}</th>
                                        ))}
                                      </tr>
                                    </thead>
                                    <tbody>
                                      {p.bomEnriched.map((b: any, bi: number) => {
                                        const mat  = b.material;
                                        const bajo = mat && mat.stockActual < mat.stockMinimo;
                                        return (
                                          <tr key={bi} style={{ borderBottom: `1px solid ${C.border}`, background: bajo ? `${C.danger}06` : bi % 2 === 0 ? C.panel : C.panelAlt }}>
                                            <td style={{ padding: '5px 8px', fontWeight: 500, color: C.text }}>{mat?.nombre ?? b.materialId}</td>
                                            <td style={{ padding: '5px 8px', textAlign: 'right', color: C.textSub }}>{b.cantidad ?? '—'} {mat?.unidad ?? ''}</td>
                                            <td style={{ padding: '5px 8px', textAlign: 'right', fontWeight: 600, color: bajo ? C.danger : C.text }}>{mat?.stockActual?.toLocaleString() ?? '—'}</td>
                                            <td style={{ padding: '5px 8px', textAlign: 'right', color: C.muted }}>{mat?.stockMinimo?.toLocaleString() ?? '—'}</td>
                                            <td style={{ padding: '5px 8px' }}><StatusPill ok={!bajo} /></td>
                                          </tr>
                                        );
                                      })}
                                    </tbody>
                                  </table>
                                )
                              }
                            </div>

                            {/* Lotes recientes */}
                            {p.lotes.length > 0 && (
                              <div style={{ flex: 1, minWidth: 240 }}>
                                <p style={{ fontSize: 10, fontWeight: 700, color: C.accent, letterSpacing: '0.12em', textTransform: 'uppercase', margin: '0 0 8px' }}>
                                  Lotes recientes
                                </p>
                                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 11 }}>
                                  <thead>
                                    <tr style={{ background: C.panel, borderBottom: `1px solid ${C.border}` }}>
                                      {['ID', 'Cantidad', 'Estado', 'Fecha'].map(h => (
                                        <th key={h} style={{ padding: '5px 8px', textAlign: 'left', fontWeight: 600, color: C.muted, fontSize: 10 }}>{h}</th>
                                      ))}
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {p.lotes.slice(0, 6).map((l: any, li: number) => {
                                      const ESTADO_C: Record<string, string> = { entregado: C.success, transito: C.warning, retenido: C.danger, produccion: C.accent, calidad: '#8B5CF6' };
                                      const ec = ESTADO_C[l.estado] || C.muted;
                                      return (
                                        <tr key={li} style={{ borderBottom: `1px solid ${C.border}`, background: li % 2 === 0 ? C.panel : C.panelAlt }}>
                                          <td style={{ padding: '5px 8px', fontFamily: 'monospace', color: C.muted, fontSize: 10 }}>{l.id}</td>
                                          <td style={{ padding: '5px 8px', fontWeight: 600, color: C.text }}>{l.cantidad?.toLocaleString()}</td>
                                          <td style={{ padding: '5px 8px' }}>
                                            <span style={{ fontSize: 10, background: `${ec}14`, border: `1px solid ${ec}40`, color: ec, borderRadius: 3, padding: '1px 6px', fontWeight: 600 }}>
                                              {l.estado}
                                            </span>
                                          </td>
                                          <td style={{ padding: '5px 8px', color: C.muted, fontSize: 10 }}>{l.fechaProduccion}</td>
                                        </tr>
                                      );
                                    })}
                                  </tbody>
                                </table>
                              </div>
                            )}

                          </div>
                        </td>
                      </tr>
                    )}
                  </>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ─── ROOT ─────────────────────────────────────────────────────────────────
export default function Inventarios() {
  const [tab, setTab] = useState<'materiales' | 'productos'>('materiales');

  return (
    <div style={{ width: '100%', overflow: 'hidden', display: 'flex', flexDirection: 'column', gap: 20 }}>

      {/* Header */}
      <div>
        <h1 style={{ margin: 0, fontSize: 20, fontWeight: 700, color: C.text, letterSpacing: '-0.01em', lineHeight: 1.25, display: 'flex', alignItems: 'center', gap: 8 }}>
          <Package size={20} style={{ color: C.green, flexShrink: 0 }} />
          Inventarios
        </h1>
        <p style={{ margin: '3px 0 0', fontSize: 13, color: C.muted }}>
          Stock de materiales y productos · búsqueda y filtros en tiempo real
        </p>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', borderBottom: `1px solid ${C.border}` }}>
        {[
          { id: 'materiales', label: 'Materiales',  icon: BarChart3   },
          { id: 'productos',  label: 'Productos',   icon: ShoppingBag },
        ].map(({ id, label, icon: Icon }) => {
          const active = tab === id;
          return (
            <button
              key={id}
              onClick={() => setTab(id as any)}
              style={{
                display: 'flex', alignItems: 'center', gap: 7,
                padding: '10px 18px',
                background: 'none', border: 'none',
                borderBottom: active ? `2px solid ${C.accent}` : '2px solid transparent',
                color: active ? C.accent : C.muted,
                fontSize: 13, fontWeight: active ? 700 : 400,
                cursor: 'pointer', transition: 'all 0.12s',
                marginBottom: -1,
              }}
            >
              <Icon size={14} />
              {label}
            </button>
          );
        })}
      </div>

      {/* Content */}
      <div style={{ width: '100%', overflow: 'hidden' }}>
        {tab === 'materiales' ? <TabMateriales /> : <TabProductos />}
      </div>
    </div>
  );
}