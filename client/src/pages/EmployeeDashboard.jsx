import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../services/api";

function EmployeeDashboard() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));
  const token = localStorage.getItem("token");

  const [lowStockList, setLowStockList] = useState([]);

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  useEffect(() => {
    API.get("/products/low-stock", {
      headers: { Authorization: `Bearer ${token}` },
    }).then((res) => setLowStockList(res.data));
  }, []);

  const getInitials = (name = "") =>
    name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);

  const statusColor = {
    active:   { bg: "#EAF3DE", color: "#3B6D11", border: "#C0DD97" },
    inactive: { bg: "#FCEBEB", color: "#A32D2D", border: "#F7C1C1" },
    pending:  { bg: "#FAEEDA", color: "#854F0B", border: "#FAC775" },
  };
  const statusStyle = statusColor[user?.status?.toLowerCase()] || statusColor.pending;

  return (
    <div style={styles.page}>
      <div style={styles.container}>

        {/* Top Bar */}
        <div style={styles.topbar}>
          <div style={styles.brand}>
            <span style={styles.brandDot} />
            Inventory System
          </div>
          <button style={styles.logoutBtn} onClick={logout}>
            ← Logout
          </button>
        </div>

        {/* Profile Card */}
        <div style={styles.profileCard}>
          <div style={styles.avatarWrap}>
            <div style={styles.avatar}>{getInitials(user?.name)}</div>
          </div>
          <div style={styles.profileInfo}>
            <h1 style={styles.profileName}>{user?.name}</h1>
            <div style={styles.profileMeta}>
              <span style={styles.metaChip}>
                <span style={styles.metaLabel}>ID</span>
                <span style={styles.metaVal}>{user?.employeeId}</span>
              </span>
              <span style={styles.metaDivider} />
              <span style={styles.metaChip}>
                <span style={styles.metaLabel}>Role</span>
                <span style={styles.metaVal}>{user?.role}</span>
              </span>
              <span style={styles.metaDivider} />
              <span
                style={{
                  ...styles.statusBadge,
                  background: statusStyle.bg,
                  color: statusStyle.color,
                  border: `0.5px solid ${statusStyle.border}`,
                }}
              >
                {user?.status}
              </span>
            </div>
          </div>
        </div>

        <div style={styles.layout}>

          {/* Low Stock Alerts */}
          <div style={styles.card}>
            <div style={styles.cardHeader}>
              <span style={styles.alertDot} />
              Low Stock Alerts
              {lowStockList.length > 0 && (
                <span style={styles.countBadge}>{lowStockList.length}</span>
              )}
            </div>

            <div style={styles.cardBody}>
              {lowStockList.length === 0 ? (
                <div style={styles.emptyState}>
                  <p style={styles.emptyText}>✓ All products are well stocked</p>
                </div>
              ) : (
                lowStockList.map((product) => (
                  <div key={product._id} style={styles.stockItem}>
                    <div style={styles.stockLeft}>
                      <span style={styles.stockIcon}>📦</span>
                      <div>
                        <p style={styles.stockName}>{product.name}</p>
                        <p style={styles.stockId}>{product.productId}</p>
                      </div>
                    </div>
                    <span style={styles.stockBadge}>Stock: {product.quantity}</span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Quick Actions */}
          <div style={styles.card}>
            <div style={styles.cardHeader}>
              Quick Actions
            </div>
            <div style={styles.cardBody}>

              <Link to="/create-bill" style={styles.actionLink}>
                <div style={styles.actionIconWrap}>
                  🧾
                </div>
                <div style={styles.actionText}>
                  <p style={styles.actionTitle}>Create Bill</p>
                  <p style={styles.actionDesc}>Generate a new customer bill</p>
                </div>
                <span style={styles.actionArrow}>→</span>
              </Link>

              <Link to="/view-bills" style={styles.actionLink}>
                <div style={styles.actionIconWrap}>
                  📋
                </div>
                <div style={styles.actionText}>
                  <p style={styles.actionTitle}>View Bills</p>
                  <p style={styles.actionDesc}>Browse all created bills</p>
                </div>
                <span style={styles.actionArrow}>→</span>
              </Link>

            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    backgroundColor: "#f5f5f3",
    padding: "1.5rem 1rem",
    fontFamily: "'Segoe UI', sans-serif",
  },
  container: {
    maxWidth: "820px",
    margin: "0 auto",
  },

  // Top Bar
  topbar: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "1.5rem",
  },
  brand: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    fontSize: "13px",
    fontWeight: 500,
    color: "#555",
  },
  brandDot: {
    width: "8px",
    height: "8px",
    borderRadius: "50%",
    background: "#185FA5",
    display: "inline-block",
  },
  logoutBtn: {
    padding: "6px 14px",
    borderRadius: "8px",
    border: "0.5px solid #d5d5d3",
    background: "transparent",
    color: "#A32D2D",
    fontSize: "13px",
    cursor: "pointer",
  },

  // Profile Card
  profileCard: {
    background: "#ffffff",
    border: "0.5px solid #e5e5e3",
    borderRadius: "12px",
    padding: "1.4rem 1.6rem",
    display: "flex",
    alignItems: "center",
    gap: "16px",
    marginBottom: "16px",
  },
  avatarWrap: {},
  avatar: {
    width: "52px",
    height: "52px",
    borderRadius: "50%",
    background: "#E6F1FB",
    color: "#185FA5",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "16px",
    fontWeight: 500,
    flexShrink: 0,
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: "18px",
    fontWeight: 500,
    color: "#1a1a1a",
    margin: "0 0 8px",
  },
  profileMeta: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    flexWrap: "wrap",
  },
  metaChip: {
    display: "flex",
    alignItems: "center",
    gap: "5px",
  },
  metaLabel: {
    fontSize: "11px",
    color: "#aaa",
  },
  metaVal: {
    fontSize: "12px",
    fontWeight: 500,
    color: "#555",
    fontFamily: "monospace",
  },
  metaDivider: {
    width: "1px",
    height: "12px",
    background: "#d5d5d3",
  },
  statusBadge: {
    fontSize: "11px",
    padding: "2px 9px",
    borderRadius: "20px",
    fontWeight: 500,
    textTransform: "capitalize",
  },

  // Layout
  layout: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "16px",
    alignItems: "start",
  },

  // Card
  card: {
    background: "#ffffff",
    border: "0.5px solid #e5e5e3",
    borderRadius: "12px",
    overflow: "hidden",
  },
  cardHeader: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    padding: "12px 16px",
    borderBottom: "0.5px solid #e5e5e3",
    fontSize: "13px",
    fontWeight: 500,
    color: "#1a1a1a",
  },
  cardBody: {
    padding: "14px 16px",
  },
  alertDot: {
    width: "7px",
    height: "7px",
    borderRadius: "50%",
    background: "#EF9F27",
    flexShrink: 0,
    display: "inline-block",
  },
  countBadge: {
    marginLeft: "auto",
    fontSize: "11px",
    padding: "1px 7px",
    borderRadius: "20px",
    background: "#FCEBEB",
    color: "#A32D2D",
    fontWeight: 500,
    border: "0.5px solid #F7C1C1",
  },

  // Stock Items
  emptyState: {
    padding: "1rem 0",
    textAlign: "center",
  },
  emptyText: {
    fontSize: "13px",
    color: "#3B6D11",
    margin: 0,
  },
  stockItem: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "9px 10px",
    borderRadius: "8px",
    background: "#FAEEDA",
    border: "0.5px solid #FAC775",
    marginBottom: "8px",
  },
  stockLeft: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  stockIcon: {
    fontSize: "15px",
  },
  stockName: {
    fontSize: "13px",
    fontWeight: 500,
    color: "#854F0B",
    margin: "0 0 2px",
  },
  stockId: {
    fontSize: "11px",
    color: "#854F0B",
    fontFamily: "monospace",
    margin: 0,
    opacity: 0.7,
  },
  stockBadge: {
    fontSize: "11px",
    padding: "2px 8px",
    borderRadius: "20px",
    background: "#FCEBEB",
    color: "#A32D2D",
    fontWeight: 500,
    border: "0.5px solid #F7C1C1",
    whiteSpace: "nowrap",
  },

  // Action Links
  actionLink: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    padding: "12px 10px",
    borderRadius: "8px",
    border: "0.5px solid #e5e5e3",
    textDecoration: "none",
    marginBottom: "10px",
    background: "#fafaf9",
    cursor: "pointer",
  },
  actionIconWrap: {
    fontSize: "18px",
    width: "36px",
    height: "36px",
    borderRadius: "8px",
    background: "#E6F1FB",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  actionText: {
    flex: 1,
  },
  actionTitle: {
    fontSize: "13px",
    fontWeight: 500,
    color: "#1a1a1a",
    margin: "0 0 2px",
  },
  actionDesc: {
    fontSize: "11px",
    color: "#888",
    margin: 0,
  },
  actionArrow: {
    fontSize: "14px",
    color: "#bbb",
  },
};

export default EmployeeDashboard;