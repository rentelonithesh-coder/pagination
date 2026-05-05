import { useState, useMemo } from "react";
import { Search, X, ChevronLeft, ChevronRight } from "lucide-react";

// ── stub data & constants ────────────────────────────────────────────────────
const CATEGORIES = ["All", "Sedans", "SUVs", "Trucks", "Sports", "Accessories"];

const PRODUCTS = Array.from({ length: 20 }, (_, i) => ({
  id: i + 1,
  name: `Vehicle Model ${i + 1}`,
  category: CATEGORIES[1 + (i % (CATEGORIES.length - 1))],
  price: 15000 + i * 3200,
  sold: i % 7 === 0,
  emoji: ["🚗","🚙","🛻","🏎️","🔧"][i % 5],
}));

const CARDS_PER_PAGE = 4;

// ── tiny ProductCard stub ─────────────────────────────────────────────────────
function ProductCard({ product, inCart, onAdd, onRemove }) {
  return (
    <div style={cardStyles.card}>
      <div style={cardStyles.imgBox}>
        <span style={{ fontSize: 42 }}>{product.emoji}</span>
        {product.sold && <div style={cardStyles.soldBadge}>SOLD</div>}
      </div>
      <div style={cardStyles.body}>
        <div style={cardStyles.cat}>{product.category}</div>
        <div style={cardStyles.name}>{product.name}</div>
        <div style={cardStyles.price}>${product.price.toLocaleString()}</div>
        <button
          disabled={product.sold}
          onClick={() => inCart ? onRemove(product.id) : onAdd(product)}
          style={{
            ...cardStyles.btn,
            ...(product.sold ? cardStyles.btnSold : inCart ? cardStyles.btnRemove : cardStyles.btnAdd),
          }}
        >
          {product.sold ? "Unavailable" : inCart ? "Remove" : "Add to Cart"}
        </button>
      </div>
    </div>
  );
}

const cardStyles = {
  card: {
    background: "var(--surface, #1a1a2e)",
    border: "1px solid var(--border, #2a2a3e)",
    borderRadius: 14,
    overflow: "hidden",
    transition: "transform 0.2s, box-shadow 0.2s",
  },
  imgBox: {
    position: "relative",
    height: 120,
    background: "var(--bg3, #111122)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  soldBadge: {
    position: "absolute",
    top: 8,
    right: 8,
    background: "#ef4444",
    color: "#fff",
    fontSize: 10,
    fontWeight: 800,
    padding: "3px 8px",
    borderRadius: 99,
    letterSpacing: "0.06em",
  },
  body: { padding: "14px 16px 16px" },
  cat: { fontSize: 11, color: "var(--text3, #888)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 4 },
  name: { fontSize: 14, fontWeight: 700, color: "var(--text, #eee)", marginBottom: 4 },
  price: { fontSize: 16, fontWeight: 800, color: "var(--accent, #f97316)", marginBottom: 12 },
  btn: {
    width: "100%",
    padding: "9px 0",
    borderRadius: 8,
    border: "none",
    fontSize: 13,
    fontWeight: 600,
    cursor: "pointer",
    transition: "opacity 0.15s",
  },
  btnAdd: { background: "var(--accent, #f97316)", color: "#fff" },
  btnRemove: { background: "rgba(239,68,68,0.15)", color: "#ef4444" },
  btnSold: { background: "var(--bg3, #111122)", color: "var(--text3, #888)", cursor: "not-allowed" },
};

// ── main ShopPage ─────────────────────────────────────────────────────────────
export default function ShopPage({ products = PRODUCTS, cart = [], onAdd = () => {}, onRemove = () => {} }) {
  const [search, setSearch]     = useState("");
  const [category, setCategory] = useState("All");
  const [sortBy, setSortBy]     = useState("default");
  const [showSold, setShowSold] = useState(true);
  const [page, setPage]         = useState(1);

  // ── filtered & sorted list ──────────────────────────────────────────────────
  const filtered = useMemo(() => {
    let list = [...products];
    if (!showSold) list = list.filter(p => !p.sold);
    if (category !== "All") list = list.filter(p => p.category === category);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(p => p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q));
    }
    if (sortBy === "price-asc")  list.sort((a, b) => a.price - b.price);
    else if (sortBy === "price-desc") list.sort((a, b) => b.price - a.price);
    else if (sortBy === "name")  list.sort((a, b) => a.name.localeCompare(b.name));
    return list;
  }, [products, search, category, sortBy, showSold]);

  // reset to page 1 whenever filters change
  const resetPage = (fn) => (...args) => { fn(...args); setPage(1); };

  const totalItems  = filtered.length;
  const totalPages  = Math.max(1, Math.ceil(totalItems / CARDS_PER_PAGE));
  const safePage    = Math.min(page, totalPages);
  const startIdx    = (safePage - 1) * CARDS_PER_PAGE;
  const pageItems   = filtered.slice(startIdx, startIdx + CARDS_PER_PAGE);
  const shownSoFar  = Math.min(safePage * CARDS_PER_PAGE, totalItems);

  const cartIds = new Set(cart.map(c => c.id));

  // ── pagination helpers ──────────────────────────────────────────────────────
  const goTo   = (n) => setPage(Math.max(1, Math.min(n, totalPages)));
  const isFirst = safePage === 1;
  const isLast  = safePage === totalPages;

  // pages to show: always show all if ≤ 7, else window around current
  const pageNums = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <div style={s.page}>

      {/* ── Toolbar ── */}
      <div style={s.toolbar}>
        <div style={s.searchWrap}>
          <Search size={16} color="var(--text3,#888)" style={{ flexShrink: 0 }} />
          <input
            value={search}
            onChange={resetPage(e => setSearch(e.target.value))}
            placeholder="Search vehicles, accessories…"
            style={s.searchInput}
          />
          {search && (
            <button onClick={resetPage(() => setSearch(""))} style={s.clearBtn}><X size={14} /></button>
          )}
        </div>

        <div style={s.toolbarRight}>
          <select value={sortBy} onChange={resetPage(e => setSortBy(e.target.value))} style={s.select}>
            <option value="default">Sort: Default</option>
            <option value="price-asc">Price: Low → High</option>
            <option value="price-desc">Price: High → Low</option>
            <option value="name">Name A–Z</option>
          </select>

          <button
            onClick={resetPage(() => setShowSold(v => !v))}
            style={{ ...s.toggleBtn, ...(showSold ? s.toggleBtnOff : s.toggleBtnOn) }}
          >
            {showSold ? "Hide Sold" : "Show Sold"}
          </button>
        </div>
      </div>

      {/* ── Category tabs ── */}
      <div style={s.tabs}>
        {CATEGORIES.map(cat => (
          <button
            key={cat}
            onClick={resetPage(() => setCategory(cat))}
            style={{ ...s.tab, ...(category === cat ? s.tabActive : {}) }}
          >
            {cat}
            {cat !== "All" && (
              <span style={{ ...s.tabCount, ...(category === cat ? s.tabCountActive : {}) }}>
                {products.filter(p => p.category === cat).length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* ── Results meta ── */}
      <div style={s.resultMeta}>
        <span style={s.resultCount}>
          {totalItems === 0 ? "0 results" : (
            <>
              <span style={s.resultHighlight}>{shownSoFar}</span>
              <span style={s.resultSep}> / </span>
              <span style={s.resultTotal}>{totalItems}</span>
              <span style={s.resultLabel}> results</span>
            </>
          )}
        </span>
        {(search || category !== "All") && (
          <button onClick={() => { resetPage(() => {})(); setSearch(""); setCategory("All"); }} style={s.clearFilters}>
            <X size={12} /> Clear filters
          </button>
        )}
      </div>

      {/* ── Grid ── */}
      {totalItems === 0 ? (
        <div style={s.noResults}>
          <span style={{ fontSize: 48 }}>🔍</span>
          <div style={s.noResultsTitle}>No results found</div>
          <div style={s.noResultsSub}>Try a different search or category</div>
        </div>
      ) : (
        <div style={s.grid}>
          {pageItems.map((p, i) => (
            <div key={p.id} style={{ animationDelay: `${i * 0.06}s` }} className="animate-fade">
              <ProductCard product={p} inCart={cartIds.has(p.id)} onAdd={onAdd} onRemove={onRemove} />
            </div>
          ))}
        </div>
      )}

      {/* ── Pagination controls ── */}
      {totalPages > 1 && (
        <div style={s.paginationWrapper}>
          <div style={s.pagination}>

            {/* Prev — hidden on first page */}
            {!isFirst && (
              <button onClick={() => goTo(safePage - 1)} style={{ ...s.pageBtn, ...s.pageBtnNav }}>
                <ChevronLeft size={15} />
                <span>Prev</span>
              </button>
            )}

            {/* Page number buttons */}
            {pageNums.map(n => (
              <button
                key={n}
                onClick={() => goTo(n)}
                style={{ ...s.pageBtn, ...(n === safePage ? s.pageBtnActive : s.pageBtnInactive) }}
              >
                {n}
              </button>
            ))}

            {/* Next — hidden on last page */}
            {!isLast && (
              <button onClick={() => goTo(safePage + 1)} style={{ ...s.pageBtn, ...s.pageBtnNav }}>
                <span>Next</span>
                <ChevronRight size={15} />
              </button>
            )}
          </div>

          {/* Page indicator */}
          <div style={s.pageIndicator}>
            Page <strong style={s.pageIndicatorNum}>{safePage}</strong> / {totalPages}
          </div>
        </div>
      )}
    </div>
  );
}

// ── styles ───────────────────────────────────────────────────────────────────
const s = {
  page: {
    maxWidth: 1280,
    margin: "0 auto",
    padding: "0 20px 60px",
  },

  // toolbar
  toolbar: { display: "flex", gap: 12, marginBottom: 20, flexWrap: "wrap" },
  searchWrap: {
    flex: 1, minWidth: 200,
    display: "flex", alignItems: "center", gap: 10,
    padding: "10px 14px",
    background: "var(--surface,#1a1a2e)",
    border: "1px solid var(--border2,#2a2a3e)",
    borderRadius: 10,
  },
  searchInput: { flex: 1, background: "none", border: "none", color: "var(--text,#eee)", fontSize: 14, outline: "none" },
  clearBtn: { background: "none", border: "none", color: "var(--text3,#888)", cursor: "pointer", padding: 2, display: "flex", alignItems: "center" },
  toolbarRight: { display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" },
  select: {
    padding: "10px 14px",
    background: "var(--surface,#1a1a2e)",
    border: "1px solid var(--border2,#2a2a3e)",
    borderRadius: 10,
    color: "var(--text,#eee)",
    fontSize: 13,
    outline: "none",
    cursor: "pointer",
  },
  toggleBtn: { padding: "10px 16px", borderRadius: 10, border: "1px solid var(--border2,#2a2a3e)", fontSize: 13, fontWeight: 500, cursor: "pointer", transition: "all 0.2s" },
  toggleBtnOff: { background: "var(--surface,#1a1a2e)", color: "var(--text2,#aaa)" },
  toggleBtnOn:  { background: "rgba(249,115,22,0.1)", color: "var(--accent2,#fb923c)", border: "1px solid rgba(249,115,22,0.3)" },

  // tabs
  tabs: { display: "flex", gap: 8, marginBottom: 20, overflowX: "auto", paddingBottom: 4 },
  tab: {
    display: "flex", alignItems: "center", gap: 6,
    padding: "8px 16px",
    background: "var(--surface,#1a1a2e)",
    border: "1px solid var(--border,#2a2a3e)",
    borderRadius: 99,
    color: "var(--text2,#aaa)",
    fontSize: 13, fontWeight: 500, cursor: "pointer", whiteSpace: "nowrap",
    transition: "all 0.2s", flexShrink: 0,
  },
  tabActive: { background: "var(--accent,#f97316)", color: "#fff", border: "1px solid var(--accent,#f97316)" },
  tabCount: { background: "var(--bg3,#111122)", color: "var(--text3,#888)", padding: "1px 6px", borderRadius: 99, fontSize: 10, fontWeight: 700 },
  tabCountActive: { background: "rgba(255,255,255,0.2)", color: "#fff" },

  // results meta
  resultMeta: { display: "flex", alignItems: "center", gap: 12, marginBottom: 16 },
  resultCount: { fontSize: 13, color: "var(--text3,#888)" },
  resultHighlight: { fontSize: 14, fontWeight: 800, color: "var(--accent,#f97316)" },
  resultSep: { color: "var(--text3,#666)" },
  resultTotal: { fontSize: 13, fontWeight: 600, color: "var(--text2,#aaa)" },
  resultLabel: { color: "var(--text3,#666)" },
  clearFilters: { display: "flex", alignItems: "center", gap: 4, background: "none", border: "none", color: "var(--accent2,#fb923c)", fontSize: 12, cursor: "pointer", padding: 0 },

  // empty state
  noResults: { display: "flex", flexDirection: "column", alignItems: "center", gap: 12, padding: "80px 0" },
  noResultsTitle: { fontWeight: 700, fontSize: 20, color: "var(--text2,#aaa)" },
  noResultsSub: { fontSize: 14, color: "var(--text3,#888)" },

  // grid
  grid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 16 },

  // ── pagination ──
  paginationWrapper: {
    marginTop: 32,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 12,
  },
  pagination: {
    display: "flex",
    alignItems: "center",
    gap: 6,
    flexWrap: "wrap",
    justifyContent: "center",
  },
  pageBtn: {
    display: "flex",
    alignItems: "center",
    gap: 4,
    minWidth: 36,
    height: 36,
    padding: "0 12px",
    borderRadius: 8,
    border: "1px solid var(--border2,#2a2a3e)",
    fontSize: 13,
    fontWeight: 600,
    cursor: "pointer",
    transition: "all 0.18s",
    justifyContent: "center",
  },
  pageBtnActive: {
    background: "var(--accent,#f97316)",
    color: "#fff",
    border: "1px solid var(--accent,#f97316)",
    boxShadow: "0 2px 12px rgba(249,115,22,0.35)",
  },
  pageBtnInactive: {
    background: "var(--surface,#1a1a2e)",
    color: "var(--text2,#aaa)",
  },
  pageBtnNav: {
    background: "var(--surface,#1a1a2e)",
    color: "var(--text,#eee)",
    paddingLeft: 10,
    paddingRight: 10,
  },
  pageIndicator: {
    fontSize: 12,
    color: "var(--text3,#888)",
    letterSpacing: "0.04em",
  },
  pageIndicatorNum: {
    color: "var(--accent,#f97316)",
    fontWeight: 800,
  },
};