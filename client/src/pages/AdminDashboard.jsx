import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../services/api";

function AdminDashboard() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));
  const token = localStorage.getItem("token");

  const [summary, setSummary] = useState({});
  const [lowStockList, setLowStockList] = useState([]);

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const fetchSummary = async () => {
    const res = await API.get("/dashboard/summary", {
      headers: { Authorization: `Bearer ${token}` },
    });
    setSummary(res.data);
  };

  const fetchLowStock = async () => {
    const res = await API.get("/products/low-stock", {
      headers: { Authorization: `Bearer ${token}` },
    });
    setLowStockList(res.data);
  };

  useEffect(() => {
    fetchSummary();
    fetchLowStock();
  }, []);

  const statCards = [
    {
      label: "Total Bills",
      value: summary.totalBills || 0,
      icon: "📄",
      iconBg: "#E6F1FB",
      iconColor: "#185FA5",
    },
    {
      label: "Purchased",
      value: summary.purchasedBills || 0,
      icon: "✅",
      iconBg: "#EAF3DE",
      iconColor: "#3B6D11",
    },
    {
      label: "Cancelled",
      value: summary.cancelledBills || 0,
      icon: "❌",
      iconBg: "#FCEBEB",
      iconColor: "#A32D2D",
    },
    {
      label: "Total Revenue",
      value: `₹${(summary.totalRevenue || 0).toLocaleString("en-IN")}`,
      icon: "₹",
      iconBg: "#FAEEDA",
      iconColor: "#854F0B",
    },
  ];

  const actionLinks = [
    { label: "Manage Employees", to: "/manage-employees", icon: "👥" },
    { label: "Add Product", to: "/add-product", icon: "➕" },
    { label: "View Products", to: "/view-products", icon: "📦" },
    { label: "Stock History", to: "/stock-history", icon: "🕘" },
    { label: "Create Bill", to: "/create-bill", icon: "🧾" },
    { label: "View Bills", to: "/view-bills", icon: "📋" },
    { label: "Revenue Overview", to: "/revenue-overview", icon: "📊" },
  ];

  return (
    <div style={styles.page}>
      <div style={styles.container}>

        {/* Top Bar */}
        <div style={styles.topbar}>
          <div>
            <h1 style={styles.title}>Admin Dashboard</h1>
            <p style={styles.subtitle}>
              Welcome, {user?.name}&nbsp;·&nbsp;
              <span style={styles.roleTag}>{user?.role}</span>
            </p>
          </div>
          <button style={styles.logoutBtn} onClick={logout}>
            🚪 Logout
          </button>
        </div>

        {/* Stat Cards */}
        <div style={styles.statGrid}>
          {statCards.map((card) => (
            <div key={card.label} style={styles.statCard}>
              <div
                style={{
                  ...styles.iconWrap,
                  background: card.iconBg,
                  color: card.iconColor,
                }}
              >
                {card.icon}
              </div>
              <p style={styles.statLabel}>{card.label}</p>
              <p style={styles.statValue}>{card.value}</p>
            </div>
          ))}
        </div>

        {/* Low Stock Alerts */}
        <div style={styles.section}>
          <div style={styles.sectionHeader}>
            <span style={styles.dot} />
            Low Stock Alerts
            {lowStockList.length > 0 && (
              <span style={styles.badge}>{lowStockList.length} items</span>
            )}
          </div>
          <div style={styles.sectionBody}>
            {lowStockList.length === 0 ? (
              <p style={styles.emptyText}>✅ No low stock products</p>
            ) : (
              lowStockList.map((product) => (
                <div key={product._id} style={styles.stockItem}>
                  <div style={styles.stockLeft}>
                    <span style={styles.stockId}>{product.productId}</span>
                    <span style={styles.stockName}>{product.name}</span>
                  </div>
                  <span style={styles.stockBadge}>Stock: {product.quantity}</span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Admin Actions */}
        <div style={styles.section}>
          <div style={styles.sectionHeader}>
            🗂 Admin Actions
          </div>
          <div style={styles.actionGrid}>
            {actionLinks.map((action) => (
              <Link key={action.to} to={action.to} style={styles.actionBtn}>
                <span>{action.icon}</span>
                {action.label}
              </Link>
            ))}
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
    padding: "2rem 1rem",
    fontFamily: "'Segoe UI', sans-serif",
  },
  container: {
    maxWidth: "900px",
    margin: "0 auto",
  },
  topbar: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: "2rem",
  },
  title: {
    fontSize: "22px",
    fontWeight: 500,
    margin: "0 0 4px",
    color: "#1a1a1a",
  },
  subtitle: {
    fontSize: "13px",
    color: "#888",
    margin: 0,
  },
  roleTag: {
    color: "#185FA5",
    fontWeight: 500,
  },
  logoutBtn: {
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
    padding: "7px 14px",
    borderRadius: "8px",
    border: "0.5px solid #f0a0a0",
    background: "transparent",
    color: "#A32D2D",
    fontSize: "13px",
    cursor: "pointer",
  },
  statGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
    gap: "10px",
    marginBottom: "1.5rem",
  },
  statCard: {
    background: "#ffffff",
    borderRadius: "10px",
    padding: "1rem 1.1rem",
    border: "0.5px solid #e5e5e3",
  },
  iconWrap: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    width: "30px",
    height: "30px",
    borderRadius: "8px",
    fontSize: "14px",
    marginBottom: "10px",
  },
  statLabel: {
    fontSize: "12px",
    color: "#888",
    margin: "0 0 6px",
    letterSpacing: "0.02em",
  },
  statValue: {
    fontSize: "24px",
    fontWeight: 500,
    color: "#1a1a1a",
    margin: 0,
    lineHeight: 1,
  },
  section: {
    background: "#ffffff",
    border: "0.5px solid #e5e5e3",
    borderRadius: "12px",
    marginBottom: "1.25rem",
    overflow: "hidden",
  },
  sectionHeader: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    padding: "12px 16px",
    borderBottom: "0.5px solid #e5e5e3",
    fontSize: "13px",
    fontWeight: 500,
    color: "#1a1a1a",
  },
  dot: {
    width: "7px",
    height: "7px",
    borderRadius: "50%",
    background: "#EF9F27",
    flexShrink: 0,
    display: "inline-block",
  },
  badge: {
    marginLeft: "auto",
    fontSize: "11px",
    fontWeight: 400,
    color: "#888",
  },
  sectionBody: {
    padding: "14px 16px",
  },
  emptyText: {
    fontSize: "13px",
    color: "#888",
    margin: 0,
  },
  stockItem: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "9px 12px",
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
  stockId: {
    fontSize: "11px",
    fontFamily: "monospace",
    color: "#854F0B",
  },
  stockName: {
    fontSize: "13px",
    fontWeight: 500,
    color: "#854F0B",
  },
  stockBadge: {
    fontSize: "11px",
    padding: "2px 8px",
    borderRadius: "20px",
    background: "#FCEBEB",
    color: "#A32D2D",
    fontWeight: 500,
  },
  actionGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
    gap: "8px",
    padding: "14px 16px",
  },
  actionBtn: {
    display: "flex",
    alignItems: "center",
    gap: "7px",
    padding: "9px 13px",
    borderRadius: "8px",
    border: "0.5px solid #d5d5d3",
    background: "transparent",
    color: "#1a1a1a",
    fontSize: "13px",
    cursor: "pointer",
    textDecoration: "none",
  },
};

export default AdminDashboard;