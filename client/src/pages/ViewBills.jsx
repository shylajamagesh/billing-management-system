import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";
import API from "../services/api";

function ViewBills() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user"));

  const [bills, setBills] = useState([]);
  const [billIdSearch, setBillIdSearch] = useState("");
  const [phoneSearch, setPhoneSearch] = useState("");
  const [dateSearch, setDateSearch] = useState("");
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState(null);
  const [cancellingId, setCancellingId] = useState(null);

  const fetchBills = async () => {
    setLoading(true);
    try {
      const res = await API.get("/bills", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setBills(res.data);
    } catch {
      setIsError(true);
      setMessage("Failed to fetch bills.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchBills(); }, []);

  const filteredBills = bills.filter((bill) => {
    const billDate = new Date(bill.createdAt).toISOString().slice(0, 10);
    return (
      bill.billId.toLowerCase().includes(billIdSearch.toLowerCase()) &&
      bill.phone.includes(phoneSearch) &&
      billDate.includes(dateSearch)
    );
  });

  const canCancelBill = (bill) =>
    user?.role === "admin" || bill.billedBy?._id === user?.id;

  const cancelBill = async (id) => {
    setCancellingId(id);
    try {
      const res = await API.put(
        `/bills/cancel/${id}`, {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setIsError(false);
      setMessage(res.data.message);
      fetchBills();
    } catch (error) {
      setIsError(true);
      setMessage(error.response?.data?.message || "Cancel failed.");
    } finally {
      setCancellingId(null);
    }
  };

  const printBill = (bill) => {
    const w = window.open("", "_blank");
    w.document.write(`
      <html><head><style>
        body { font-family: 'Segoe UI', sans-serif; padding: 32px; color: #1a1a1a; }
        h1 { font-size: 20px; font-weight: 600; margin-bottom: 4px; }
        .meta { font-size: 13px; color: #555; margin-bottom: 20px; }
        table { width: 100%; border-collapse: collapse; font-size: 13px; }
        th { background: #f5f5f3; padding: 8px 10px; text-align: left; font-weight: 500; border-bottom: 1px solid #e5e5e3; }
        td { padding: 8px 10px; border-bottom: 1px solid #f0f0ee; }
        .totals { margin-top: 20px; text-align: right; font-size: 13px; }
        .grand { font-size: 16px; font-weight: 600; margin-top: 6px; }
      </style></head><body>
        <h1>Billing Management System</h1>
        <div class="meta">
          <p>Bill ID: ${bill.billId} &nbsp;|&nbsp; Date: ${new Date(bill.createdAt).toLocaleString()}</p>
          <p>Phone: ${bill.phone} &nbsp;|&nbsp; Employee: ${bill.billedBy?.employeeId || ""} &nbsp;|&nbsp; Status: ${bill.status}</p>
        </div>
        <table>
          <thead><tr><th>Product ID</th><th>Name</th><th>Qty</th><th>Price</th><th>Amount</th><th>GST</th><th>GST Amt</th><th>Total</th></tr></thead>
          <tbody>${bill.items.map((i) => `<tr>
            <td>${i.productId}</td><td>${i.productName}</td><td>${i.quantity}</td>
            <td>₹${i.price}</td><td>₹${i.amount}</td><td>${i.gst}%</td>
            <td>₹${i.gstAmount}</td><td>₹${i.total}</td>
          </tr>`).join("")}</tbody>
        </table>
        <div class="totals">
          <p>Subtotal: ₹${bill.subTotal}</p>
          <p>Total GST: ₹${bill.totalGst}</p>
          <p class="grand">Grand Total: ₹${bill.grandTotal}</p>
        </div>
      </body></html>
    `);
    w.document.close();
    w.print();
  };

  const downloadPDF = (bill) => {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text("Billing Management System", 14, 20);
    doc.setFontSize(11);
    doc.setTextColor(100);
    doc.text(`Bill ID: ${bill.billId}`, 14, 32);
    doc.text(`Date: ${new Date(bill.createdAt).toLocaleString()}`, 14, 40);
    doc.text(`Phone: ${bill.phone}`, 14, 48);
    doc.text(`Employee: ${bill.billedBy?.employeeId || ""}  |  Status: ${bill.status}`, 14, 56);
    doc.setTextColor(0);
    autoTable(doc, {
      startY: 64,
      head: [["Product ID", "Name", "Qty", "Price", "Amount", "GST", "GST Amt", "Total"]],
      body: bill.items.map((i) => [
        i.productId, i.productName, i.quantity,
        `₹${i.price}`, `₹${i.amount}`, `${i.gst}%`, `₹${i.gstAmount}`, `₹${i.total}`,
      ]),
      headStyles: { fillColor: [24, 95, 165] },
      styles: { fontSize: 9 },
    });
    const y = doc.lastAutoTable.finalY + 12;
    doc.text(`Subtotal: ₹${bill.subTotal}`, 14, y);
    doc.text(`Total GST: ₹${bill.totalGst}`, 14, y + 8);
    doc.setFontSize(13);
    doc.text(`Grand Total: ₹${bill.grandTotal}`, 14, y + 18);
    doc.save(`${bill.billId}.pdf`);
  };

  const downloadFilteredPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text("Filtered Bills Report", 14, 20);
    autoTable(doc, {
      startY: 30,
      head: [["Bill ID", "Date", "Phone", "Grand Total", "Employee ID", "Status"]],
      body: filteredBills.map((b) => [
        b.billId,
        new Date(b.createdAt).toLocaleDateString(),
        b.phone,
        `₹${b.grandTotal}`,
        b.billedBy?.employeeId || "",
        b.status,
      ]),
      headStyles: { fillColor: [24, 95, 165] },
    });
    doc.save("Filtered_Bills_Report.pdf");
  };

  const downloadExcel = () => {
    const ws = XLSX.utils.json_to_sheet(
      filteredBills.map((b) => ({
        Bill_ID: b.billId,
        Date: new Date(b.createdAt).toLocaleDateString(),
        Phone: b.phone,
        Grand_Total: b.grandTotal,
        Employee_ID: b.billedBy?.employeeId || "",
        Status: b.status,
      }))
    );
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Bills");
    XLSX.writeFile(wb, "Bills_Report.xlsx");
  };

  const formatDate = (iso) =>
    new Date(iso).toLocaleDateString("en-IN", {
      day: "2-digit", month: "short", year: "numeric",
    });

  const statusStyle = (status) => {
    if (status === "Purchased")
      return { bg: "#EAF3DE", color: "#3B6D11", border: "#C0DD97" };
    if (status === "Cancelled")
      return { bg: "#FCEBEB", color: "#A32D2D", border: "#F7C1C1" };
    return { bg: "#FAEEDA", color: "#854F0B", border: "#FAC775" };
  };

  return (
    <div style={styles.page}>
      <div style={styles.container}>

        {/* Header */}
        <div style={styles.header}>
          <button style={styles.backBtn} onClick={() => navigate(-1)}>← Back</button>
          <div style={styles.headerRow}>
            <div>
              <h1 style={styles.title}>View Bills</h1>
              <p style={styles.subtitle}>Search, review, and export billing records</p>
            </div>
            <div style={styles.exportBtns}>
              <button style={styles.exportBtn} onClick={downloadFilteredPDF}>↓ PDF</button>
              <button style={styles.exportBtn} onClick={downloadExcel}>↓ Excel</button>
            </div>
          </div>
        </div>

        {/* Message */}
        {message && (
          <div style={isError ? styles.msgError : styles.msgSuccess}>
            {isError ? "⚠ " : "✓ "}{message}
          </div>
        )}

        {/* Filters */}
        <div style={styles.filterCard}>
          <div style={styles.filterGrid}>
            <div style={styles.fieldGroup}>
              <label style={styles.label}>Bill ID</label>
              <input
                type="text"
                placeholder="Search bill ID…"
                value={billIdSearch}
                onChange={(e) => setBillIdSearch(e.target.value)}
                style={styles.input}
              />
            </div>
            <div style={styles.fieldGroup}>
              <label style={styles.label}>Phone Number</label>
              <input
                type="text"
                placeholder="Search phone…"
                value={phoneSearch}
                onChange={(e) => setPhoneSearch(e.target.value)}
                style={styles.input}
              />
            </div>
            <div style={styles.fieldGroup}>
              <label style={styles.label}>Date</label>
              <input
                type="date"
                value={dateSearch}
                onChange={(e) => setDateSearch(e.target.value)}
                style={styles.input}
              />
            </div>
            {(billIdSearch || phoneSearch || dateSearch) && (
              <div style={styles.fieldGroup}>
                <label style={{ ...styles.label, opacity: 0 }}>Clear</label>
                <button
                  style={styles.clearAllBtn}
                  onClick={() => { setBillIdSearch(""); setPhoneSearch(""); setDateSearch(""); }}
                >
                  ✕ Clear filters
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Stats */}
        {!loading && (
          <div style={styles.statsRow}>
            <div style={styles.statBox}>
              <span style={styles.statLabel}>Total bills</span>
              <span style={styles.statVal}>{bills.length}</span>
            </div>
            <div style={styles.statDivider} />
            <div style={styles.statBox}>
              <span style={styles.statLabel}>Showing</span>
              <span style={styles.statVal}>{filteredBills.length}</span>
            </div>
            <div style={styles.statDivider} />
            <div style={styles.statBox}>
              <span style={styles.statLabel}>Purchased</span>
              <span style={{ ...styles.statVal, color: "#3B6D11" }}>
                {bills.filter((b) => b.status === "Purchased").length}
              </span>
            </div>
            <div style={styles.statDivider} />
            <div style={styles.statBox}>
              <span style={styles.statLabel}>Cancelled</span>
              <span style={{ ...styles.statVal, color: "#A32D2D" }}>
                {bills.filter((b) => b.status === "Cancelled").length}
              </span>
            </div>
          </div>
        )}

        {/* Bills List */}
        <div style={styles.billList}>
          {loading ? (
            <div style={styles.stateBox}>
              <p style={styles.stateText}>Loading bills…</p>
            </div>
          ) : filteredBills.length === 0 ? (
            <div style={styles.stateBox}>
              <p style={styles.emptyIcon}>📭</p>
              <p style={styles.emptyTitle}>No bills found</p>
              <p style={styles.emptyHint}>Try adjusting your search filters.</p>
            </div>
          ) : (
            filteredBills.map((bill) => {
              const ss = statusStyle(bill.status);
              const isExpanded = expandedId === bill._id;

              return (
                <div key={bill._id} style={styles.billCard}>

                  {/* Bill Summary Row */}
                  <div
                    style={styles.billSummary}
                    onClick={() => setExpandedId(isExpanded ? null : bill._id)}
                  >
                    <div style={styles.billLeft}>
                      <span style={styles.billIdChip}>{bill.billId}</span>
                      <div>
                        <p style={styles.billPhone}>📞 {bill.phone}</p>
                        <p style={styles.billDate}>{formatDate(bill.createdAt)}</p>
                      </div>
                    </div>

                    <div style={styles.billRight}>
                      <span style={styles.billTotal}>
                        ₹{bill.grandTotal.toLocaleString("en-IN")}
                      </span>
                      <span
                        style={{
                          ...styles.statusBadge,
                          background: ss.bg,
                          color: ss.color,
                          border: `0.5px solid ${ss.border}`,
                        }}
                      >
                        {bill.status}
                      </span>
                      <span style={styles.empChip}>{bill.billedBy?.employeeId}</span>
                      <span style={styles.chevron}>{isExpanded ? "▲" : "▼"}</span>
                    </div>
                  </div>

                  {/* Expanded Detail */}
                  {isExpanded && (
                    <div style={styles.billDetail}>

                      {/* Items Table */}
                      <div style={styles.tableWrap}>
                        <table style={styles.table}>
                          <thead>
                            <tr>
                              {["Product ID", "Name", "Qty", "Price", "Amount", "GST", "GST Amt", "Total"].map((h) => (
                                <th key={h} style={styles.th}>{h}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {bill.items.map((item, i) => (
                              <tr key={i} style={styles.tr}>
                                <td style={{ ...styles.td, fontFamily: "monospace", fontSize: "11px", color: "#888" }}>{item.productId}</td>
                                <td style={{ ...styles.td, fontWeight: 500 }}>{item.productName}</td>
                                <td style={styles.td}>{item.quantity}</td>
                                <td style={styles.td}>₹{item.price}</td>
                                <td style={styles.td}>₹{item.amount}</td>
                                <td style={styles.td}>
                                  <span style={styles.gstBadge}>{item.gst}%</span>
                                </td>
                                <td style={styles.td}>₹{item.gstAmount}</td>
                                <td style={{ ...styles.td, fontWeight: 500 }}>₹{item.total}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      {/* Totals + Actions */}
                      <div style={styles.detailFooter}>
                        <div style={styles.totalsBox}>
                          <div style={styles.totalRow}>
                            <span style={styles.totalLabel}>Subtotal</span>
                            <span style={styles.totalVal}>₹{bill.subTotal?.toLocaleString("en-IN")}</span>
                          </div>
                          <div style={styles.totalRow}>
                            <span style={styles.totalLabel}>Total GST</span>
                            <span style={styles.totalVal}>₹{bill.totalGst?.toLocaleString("en-IN")}</span>
                          </div>
                          <div style={{ ...styles.totalRow, borderTop: "0.5px solid #d5d5d3", paddingTop: "8px", marginTop: "4px" }}>
                            <span style={{ ...styles.totalLabel, fontWeight: 500, color: "#1a1a1a" }}>Grand Total</span>
                            <span style={{ ...styles.totalVal, fontWeight: 500, color: "#185FA5", fontSize: "15px" }}>
                              ₹{bill.grandTotal?.toLocaleString("en-IN")}
                            </span>
                          </div>
                        </div>

                        <div style={styles.detailActions}>
                          <button style={styles.actionBtn} onClick={() => printBill(bill)}>🖨 Print</button>
                          <button style={styles.actionBtn} onClick={() => downloadPDF(bill)}>↓ PDF</button>

                          {bill.status === "Purchased" && canCancelBill(bill) && (
                            <button
                              style={cancellingId === bill._id ? styles.cancelBtnDisabled : styles.cancelBtn}
                              onClick={() => cancelBill(bill._id)}
                              disabled={cancellingId === bill._id}
                            >
                              {cancellingId === bill._id ? "Cancelling…" : "✕ Cancel Bill"}
                            </button>
                          )}

                          {bill.status === "Purchased" && !canCancelBill(bill) && (
                            <span style={styles.noPermission}>No cancel permission</span>
                          )}

                          {bill.status === "Cancelled" && (
                            <span style={styles.cancelledAt}>
                              Cancelled {formatDate(bill.cancelledAt)}
                            </span>
                          )}
                        </div>
                      </div>

                    </div>
                  )}
                </div>
              );
            })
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
  container: { maxWidth: "1000px", margin: "0 auto" },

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
    flexWrap: "wrap",
    gap: "12px",
  },
  title: { fontSize: "22px", fontWeight: 500, margin: "0 0 4px", color: "#1a1a1a" },
  subtitle: { fontSize: "13px", color: "#888", margin: 0 },
  exportBtns: { display: "flex", gap: "8px" },
  exportBtn: {
    padding: "7px 14px",
    borderRadius: "8px",
    border: "0.5px solid #C0DD97",
    background: "#EAF3DE",
    color: "#3B6D11",
    fontSize: "13px",
    fontWeight: 500,
    cursor: "pointer",
  },

  // Message
  msgSuccess: {
    padding: "10px 14px", background: "#EAF3DE", border: "0.5px solid #C0DD97",
    borderRadius: "8px", fontSize: "13px", color: "#3B6D11", marginBottom: "16px",
  },
  msgError: {
    padding: "10px 14px", background: "#FCEBEB", border: "0.5px solid #F7C1C1",
    borderRadius: "8px", fontSize: "13px", color: "#A32D2D", marginBottom: "16px",
  },

  // Filters
  filterCard: {
    background: "#fff", border: "0.5px solid #e5e5e3",
    borderRadius: "12px", padding: "1rem 1.2rem", marginBottom: "12px",
  },
  filterGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
    gap: "12px",
    alignItems: "end",
  },
  fieldGroup: { display: "flex", flexDirection: "column", gap: "6px" },
  label: { fontSize: "12px", fontWeight: 500, color: "#555", letterSpacing: "0.02em" },
  input: {
    padding: "9px 12px", borderRadius: "8px", border: "0.5px solid #d5d5d3",
    fontSize: "13px", color: "#1a1a1a", background: "#fafaf9",
    outline: "none", boxSizing: "border-box", width: "100%",
  },
  clearAllBtn: {
    padding: "9px 12px", borderRadius: "8px", border: "0.5px solid #F7C1C1",
    background: "#FCEBEB", color: "#A32D2D", fontSize: "13px", cursor: "pointer",
  },

  // Stats
  statsRow: {
    background: "#fff", border: "0.5px solid #e5e5e3", borderRadius: "12px",
    padding: "0.9rem 1.4rem", marginBottom: "12px",
    display: "flex", alignItems: "center", gap: "20px", flexWrap: "wrap",
  },
  statBox: { display: "flex", flexDirection: "column", gap: "3px" },
  statLabel: { fontSize: "11px", color: "#aaa" },
  statVal: { fontSize: "15px", fontWeight: 500, color: "#1a1a1a" },
  statDivider: { width: "1px", height: "28px", background: "#e5e5e3" },

  // Bill List
  billList: { display: "flex", flexDirection: "column", gap: "10px" },
  stateBox: {
    background: "#fff", border: "0.5px solid #e5e5e3", borderRadius: "12px",
    padding: "3rem 1rem", textAlign: "center",
  },
  stateText: { fontSize: "13px", color: "#aaa", margin: 0 },
  emptyIcon: { fontSize: "26px", margin: "0 0 10px" },
  emptyTitle: { fontSize: "14px", fontWeight: 500, color: "#1a1a1a", margin: "0 0 6px" },
  emptyHint: { fontSize: "12px", color: "#bbb", margin: 0 },

  // Bill Card
  billCard: {
    background: "#fff", border: "0.5px solid #e5e5e3",
    borderRadius: "12px", overflow: "hidden",
  },
  billSummary: {
    display: "flex", justifyContent: "space-between", alignItems: "center",
    padding: "1rem 1.2rem", cursor: "pointer", gap: "12px", flexWrap: "wrap",
  },
  billLeft: { display: "flex", alignItems: "center", gap: "12px" },
  billIdChip: {
    fontSize: "11px", fontFamily: "monospace", padding: "3px 9px",
    borderRadius: "6px", background: "#f0f0ee", color: "#555", whiteSpace: "nowrap",
  },
  billPhone: { fontSize: "13px", fontWeight: 500, color: "#1a1a1a", margin: "0 0 2px" },
  billDate: { fontSize: "11px", color: "#aaa", margin: 0 },
  billRight: { display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" },
  billTotal: { fontSize: "15px", fontWeight: 500, color: "#1a1a1a" },
  statusBadge: {
    fontSize: "11px", padding: "2px 9px", borderRadius: "20px",
    fontWeight: 500, whiteSpace: "nowrap",
  },
  empChip: {
    fontSize: "11px", fontFamily: "monospace", color: "#888",
    background: "#f5f5f3", padding: "2px 7px", borderRadius: "6px",
  },
  chevron: { fontSize: "10px", color: "#bbb" },

  // Expanded Detail
  billDetail: {
    borderTop: "0.5px solid #e5e5e3",
    padding: "1rem 1.2rem",
    background: "#fafaf9",
  },
  tableWrap: { overflowX: "auto", marginBottom: "1rem" },
  table: { width: "100%", borderCollapse: "collapse", fontSize: "12px" },
  th: {
    textAlign: "left", padding: "8px 10px", fontSize: "11px",
    fontWeight: 500, color: "#888", borderBottom: "0.5px solid #e5e5e3",
    background: "#f5f5f3", whiteSpace: "nowrap", letterSpacing: "0.02em",
  },
  tr: { borderBottom: "0.5px solid #f0f0ee" },
  td: { padding: "9px 10px", color: "#1a1a1a", verticalAlign: "middle" },
  gstBadge: {
    fontSize: "10px", padding: "2px 7px", borderRadius: "20px",
    background: "#FAEEDA", color: "#854F0B", fontWeight: 500,
  },

  // Detail Footer
  detailFooter: {
    display: "flex", justifyContent: "space-between",
    alignItems: "flex-end", gap: "16px", flexWrap: "wrap",
  },
  totalsBox: {
    background: "#fff", border: "0.5px solid #e5e5e3",
    borderRadius: "10px", padding: "12px 16px", minWidth: "220px",
  },
  totalRow: {
    display: "flex", justifyContent: "space-between",
    marginBottom: "6px",
  },
  totalLabel: { fontSize: "13px", color: "#888" },
  totalVal: { fontSize: "13px", color: "#1a1a1a" },

  detailActions: { display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" },
  actionBtn: {
    padding: "7px 14px", borderRadius: "8px",
    border: "0.5px solid #d5d5d3", background: "transparent",
    color: "#555", fontSize: "12px", cursor: "pointer",
  },
  cancelBtn: {
    padding: "7px 14px", borderRadius: "8px",
    border: "0.5px solid #F7C1C1", background: "#FCEBEB",
    color: "#A32D2D", fontSize: "12px", fontWeight: 500, cursor: "pointer",
  },
  cancelBtnDisabled: {
    padding: "7px 14px", borderRadius: "8px",
    border: "0.5px solid #d5d5d3", background: "#f5f5f3",
    color: "#aaa", fontSize: "12px", fontWeight: 500, cursor: "not-allowed",
  },
  noPermission: { fontSize: "12px", color: "#aaa" },
  cancelledAt: {
    fontSize: "12px", color: "#A32D2D",
    background: "#FCEBEB", padding: "4px 10px",
    borderRadius: "6px", border: "0.5px solid #F7C1C1",
  },
};

export default ViewBills;