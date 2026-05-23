import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";

function StockHistory() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const [history, setHistory] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const res = await API.get("/stock/history", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setHistory(res.data);
    } catch {
      setMessage("Failed to fetch stock history.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const formatDate = (iso) =>
    new Date(iso).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

  const actionStyle = (action) => {
    const a = action?.toLowerCase();
    if (a === "added" || a === "stock_in" || a === "restock")
      return { bg: "#EAF3DE", color: "#3B6D11", border: "#C0DD97" };
    if (a === "sold" || a === "stock_out" || a === "sale")
      return { bg: "#FCEBEB", color: "#A32D2D", border: "#F7C1C1" };
    return { bg: "#FAEEDA", color: "#854F0B", border: "#FAC775" };
  };

  const filtered = history.filter((item) => {
    const matchSearch =
      item.productName?.toLowerCase().includes(search.toLowerCase()) ||
      item.productId?.toLowerCase().includes(search.toLowerCase()) ||
      item.doneBy?.name?.toLowerCase().includes(search.toLowerCase());
    const matchFilter =
      filter === "all" ||
      item.action?.toLowerCase() === filter.toLowerCase();
    return matchSearch && matchFilter;
  });

  const uniqueActions = [...new Set(history.map((h) => h.action).filter(Boolean))];

  return (
    <div style={styles.page}>
      <div style={styles.container}>

        {/* Header */}
        <div style={styles.header}>
          <button style={styles.backBtn} onClick={() => navigate(-1)}>← Back</button>
          <div style={styles.headerRow}>
            <div>
              <h1 style={styles.title}>Stock History</h1>
              <p style={styles.subtitle}>Full audit log of all stock movements</p>
            </div>
            <button style={styles.refreshBtn} onClick={fetchHistory}>↻ Refresh</button>
          </div>
        </div>

        {/* Error */}
        {message && (
          <div style={styles.msgError}>⚠ {message}</div>
        )}

        {/* Filters */}
        <div style={styles.filterCard}>
          <div style={styles.searchWrap}>
            <span style={styles.searchIcon}>🔍</span>
            <input
              type="text"
              placeholder="Search by product, ID, or employee…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={styles.searchInput}
            />
            {search && (
              <button style={styles.clearBtn} onClick={() => setSearch("")}>✕</button>
            )}
          </div>

          <div style={styles.filterPills}>
            {["all", ...uniqueActions].map((action) => {
              const active = filter === action;
              return (
                <button
                  key={action}
                  style={active ? styles.pillActive : styles.pill}
                  onClick={() => setFilter(action)}
                >
                  {action.charAt(0).toUpperCase() + action.slice(1)}
                </button>
              );
            })}
          </div>
        </div>

        {/* Stats row */}
        {!loading && history.length > 0 && (
          <div style={styles.statsRow}>
            <div style={styles.statBox}>
              <span style={styles.statLabel}>Total entries</span>
              <span style={styles.statVal}>{history.length}</span>
            </div>
            <div style={styles.statDivider} />
            <div style={styles.statBox}>
              <span style={styles.statLabel}>Showing</span>
              <span style={styles.statVal}>{filtered.length}</span>
            </div>
            <div style={styles.statDivider} />
            <div style={styles.statBox}>
              <span style={styles.statLabel}>Action types</span>
              <span style={styles.statVal}>{uniqueActions.length}</span>
            </div>
          </div>
        )}

        {/* Table Card */}
        <div style={styles.card}>

          {loading ? (
            <div style={styles.loadingState}>
              <p style={styles.loadingText}>Loading stock history…</p>
            </div>
          ) : filtered.length === 0 ? (
            <div style={styles.emptyState}>
              <p style={styles.emptyIcon}>📭</p>
              <p style={styles.emptyTitle}>No records found</p>
              <p style={styles.emptyHint}>Try adjusting your search or filter.</p>
            </div>
          ) : (
            <div style={styles.tableWrap}>
              <table style={styles.table}>
                <thead>
                  <tr>
                    {["#", "Product", "Action", "Qty Changed", "Prev Stock", "New Stock", "Done By", "Date"].map((h) => (
                      <th key={h} style={styles.th}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((item, index) => {
                    const aStyle = actionStyle(item.action);
                    const qtySign = item.quantityChanged > 0 ? "+" : "";
                    return (
                      <tr key={item._id} style={styles.tr}>

                        {/* # */}
                        <td style={{ ...styles.td, color: "#bbb", fontSize: "12px" }}>
                          {index + 1}
                        </td>

                        {/* Product */}
                        <td style={styles.td}>
                          <p style={styles.productName}>{item.productName}</p>
                          <p style={styles.productId}>{item.productId}</p>
                        </td>

                        {/* Action */}
                        <td style={styles.td}>
                          <span
                            style={{
                              ...styles.actionBadge,
                              background: aStyle.bg,
                              color: aStyle.color,
                              border: `0.5px solid ${aStyle.border}`,
                            }}
                          >
                            {item.action}
                          </span>
                        </td>

                        {/* Qty Changed */}
                        <td style={{ ...styles.td, fontWeight: 500 }}>
                          <span
                            style={{
                              color:
                                item.quantityChanged > 0 ? "#3B6D11" : "#A32D2D",
                            }}
                          >
                            {qtySign}{item.quantityChanged}
                          </span>
                        </td>

                        {/* Prev Stock */}
                        <td style={{ ...styles.td, color: "#888" }}>
                          {item.previousStock}
                        </td>

                        {/* New Stock */}
                        <td style={{ ...styles.td, fontWeight: 500 }}>
                          {item.newStock}
                        </td>

                        {/* Done By */}
                        <td style={styles.td}>
                          <div style={styles.doneByWrap}>
                            <div style={styles.miniAvatar}>
                              {item.doneBy?.name?.[0]?.toUpperCase() || "?"}
                            </div>
                            <span style={styles.doneByName}>
                              {item.doneBy?.name || "—"}
                            </span>
                          </div>
                        </td>

                        {/* Date */}
                        <td style={{ ...styles.td, color: "#888", fontSize: "12px", whiteSpace: "nowrap" }}>
                          {formatDate(item.createdAt)}
                        </td>

                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    backgroundColor: "#f5f5f3",
    padding: "2rem 1rem",
    fontFamily: "'Segoe UI', sans-serif",
  },
  container: {
    maxWidth: "1000px",
    margin: "0 auto",
  },

  // Header
  header: { marginBottom: "1.5rem" },
  backBtn: {
    padding: "6px 12px",
    borderRadius: "8px",
    border: "0.5px solid #d5d5d3",
    background: "transparent",
    color: "#555",
    fontSize: "13px",
    cursor: "pointer",
    marginBottom: "14px",
  },
  headerRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },
  title: {
    fontSize: "22px",
    fontWeight: 500,
    margin: "0 0 4px",
    color: "#1a1a1a",
  },
  subtitle: { fontSize: "13px", color: "#888", margin: 0 },
  refreshBtn: {
    padding: "7px 14px",
    borderRadius: "8px",
    border: "0.5px solid #d5d5d3",
    background: "transparent",
    color: "#555",
    fontSize: "13px",
    cursor: "pointer",
  },

  // Error
  msgError: {
    padding: "10px 14px",
    background: "#FCEBEB",
    border: "0.5px solid #F7C1C1",
    borderRadius: "8px",
    fontSize: "13px",
    color: "#A32D2D",
    marginBottom: "16px",
  },

  // Filter Card
  filterCard: {
    background: "#ffffff",
    border: "0.5px solid #e5e5e3",
    borderRadius: "12px",
    padding: "1rem 1.2rem",
    marginBottom: "12px",
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },
  searchWrap: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    background: "#fafaf9",
    border: "0.5px solid #d5d5d3",
    borderRadius: "8px",
    padding: "0 12px",
  },
  searchIcon: { fontSize: "13px" },
  searchInput: {
    flex: 1,
    border: "none",
    background: "transparent",
    padding: "9px 0",
    fontSize: "13px",
    color: "#1a1a1a",
    outline: "none",
  },
  clearBtn: {
    background: "transparent",
    border: "none",
    color: "#aaa",
    fontSize: "12px",
    cursor: "pointer",
    padding: "2px",
  },
  filterPills: {
    display: "flex",
    gap: "6px",
    flexWrap: "wrap",
  },
  pill: {
    padding: "4px 12px",
    borderRadius: "20px",
    border: "0.5px solid #d5d5d3",
    background: "transparent",
    color: "#555",
    fontSize: "12px",
    cursor: "pointer",
  },
  pillActive: {
    padding: "4px 12px",
    borderRadius: "20px",
    border: "0.5px solid #185FA5",
    background: "#E6F1FB",
    color: "#185FA5",
    fontSize: "12px",
    fontWeight: 500,
    cursor: "pointer",
  },

  // Stats
  statsRow: {
    background: "#ffffff",
    border: "0.5px solid #e5e5e3",
    borderRadius: "12px",
    padding: "0.9rem 1.4rem",
    marginBottom: "12px",
    display: "flex",
    alignItems: "center",
    gap: "20px",
  },
  statBox: { display: "flex", flexDirection: "column", gap: "3px" },
  statLabel: { fontSize: "11px", color: "#aaa" },
  statVal: { fontSize: "15px", fontWeight: 500, color: "#1a1a1a" },
  statDivider: { width: "1px", height: "28px", background: "#e5e5e3" },

  // Card
  card: {
    background: "#ffffff",
    border: "0.5px solid #e5e5e3",
    borderRadius: "12px",
    overflow: "hidden",
  },

  // States
  loadingState: { padding: "3rem", textAlign: "center" },
  loadingText: { fontSize: "13px", color: "#aaa", margin: 0 },
  emptyState: { padding: "3rem 1rem", textAlign: "center" },
  emptyIcon: { fontSize: "26px", margin: "0 0 10px" },
  emptyTitle: { fontSize: "14px", fontWeight: 500, color: "#1a1a1a", margin: "0 0 6px" },
  emptyHint: { fontSize: "12px", color: "#bbb", margin: 0 },

  // Table
  tableWrap: { overflowX: "auto" },
  table: { width: "100%", borderCollapse: "collapse", fontSize: "13px" },
  th: {
    textAlign: "left",
    padding: "9px 12px",
    fontSize: "11px",
    fontWeight: 500,
    color: "#888",
    borderBottom: "0.5px solid #e5e5e3",
    letterSpacing: "0.03em",
    whiteSpace: "nowrap",
    background: "#fafaf9",
  },
  tr: { borderBottom: "0.5px solid #f0f0ee" },
  td: { padding: "11px 12px", color: "#1a1a1a", verticalAlign: "middle" },

  productName: { margin: "0 0 2px", fontWeight: 500, fontSize: "13px" },
  productId: { margin: 0, fontSize: "11px", color: "#aaa", fontFamily: "monospace" },

  actionBadge: {
    fontSize: "11px",
    padding: "2px 9px",
    borderRadius: "20px",
    fontWeight: 500,
    textTransform: "capitalize",
    whiteSpace: "nowrap",
  },

  doneByWrap: { display: "flex", alignItems: "center", gap: "7px" },
  miniAvatar: {
    width: "24px",
    height: "24px",
    borderRadius: "50%",
    background: "#E6F1FB",
    color: "#185FA5",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "10px",
    fontWeight: 500,
    flexShrink: 0,
  },
  doneByName: { fontSize: "13px", color: "#1a1a1a" },
};

export default StockHistory;