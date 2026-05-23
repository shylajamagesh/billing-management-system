import { useState } from "react";
import { useNavigate } from "react-router-dom";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import API from "../services/api";

function RevenueOverview() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [bills, setBills] = useState([]);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const fetchRevenue = async () => {
    if (!startDate || !endDate) {
      setIsError(true);
      setMessage("Please select both a start and end date.");
      return;
    }
    setLoading(true);
    setMessage("");
    setHasSearched(false);

    try {
      const res = await API.get(
        `/dashboard/revenue-overview?startDate=${startDate}&endDate=${endDate}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setBills(res.data.bills);
      setTotalRevenue(res.data.totalRevenue);
      setHasSearched(true);
      setIsError(false);
    } catch {
      setIsError(true);
      setMessage("Failed to fetch revenue overview. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const downloadPDF = () => {
    const doc = new jsPDF();

    doc.setFontSize(18);
    doc.text("Revenue Overview Report", 14, 20);

    doc.setFontSize(11);
    doc.setTextColor(100);
    doc.text(`Period: ${startDate} to ${endDate}`, 14, 32);

    autoTable(doc, {
      startY: 42,
      head: [["Bill ID", "Date", "Grand Total"]],
      body: bills.map((bill) => [
        bill.billId,
        new Date(bill.createdAt).toLocaleDateString(),
        `Rs.${bill.grandTotal.toLocaleString("en-IN")}`,
      ]),
      styles: { fontSize: 10 },
      headStyles: { fillColor: [24, 95, 165] },
    });

    doc.setFontSize(12);
    doc.setTextColor(0);
    doc.text(
      `Total Revenue: Rs.${totalRevenue.toLocaleString("en-IN")}`,
      14,
      doc.lastAutoTable.finalY + 14
    );

    doc.save("Revenue_Report.pdf");
  };

  const formatDate = (iso) =>
    new Date(iso).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

  return (
    <div style={styles.page}>
      <div style={styles.container}>

        {/* Header */}
        <div style={styles.header}>
          <button style={styles.backBtn} onClick={() => navigate(-1)}>← Back</button>
          <div>
            <h1 style={styles.title}>Revenue Overview</h1>
            <p style={styles.subtitle}>Filter bills by date range and export a PDF report</p>
          </div>
        </div>

        {/* Filter Card */}
        <div style={styles.card}>
          <p style={styles.cardTitle}>Select Date Range</p>

          <div style={styles.filterRow}>
            <div style={styles.fieldGroup}>
              <label style={styles.label}>Start Date</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                style={styles.input}
              />
            </div>

            <div style={styles.fieldGroup}>
              <label style={styles.label}>End Date</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                style={styles.input}
              />
            </div>

            <div style={styles.filterActions}>
              <button
                style={loading ? styles.primaryBtnDisabled : styles.primaryBtn}
                onClick={fetchRevenue}
                disabled={loading}
              >
                {loading ? "Fetching…" : "Generate"}
              </button>

              {bills.length > 0 && (
                <button style={styles.pdfBtn} onClick={downloadPDF}>
                  ↓ PDF
                </button>
              )}
            </div>
          </div>

          {/* Message */}
          {message && (
            <div style={isError ? styles.msgError : styles.msgSuccess}>
              {isError ? "⚠ " : "✓ "}{message}
            </div>
          )}
        </div>

        {/* Results */}
        {hasSearched && (
          <>
            {/* Summary strip */}
            <div style={styles.summaryStrip}>
              <div style={styles.summaryItem}>
                <span style={styles.summaryLabel}>Period</span>
                <span style={styles.summaryVal}>
                  {formatDate(startDate)} — {formatDate(endDate)}
                </span>
              </div>
              <div style={styles.summaryDivider} />
              <div style={styles.summaryItem}>
                <span style={styles.summaryLabel}>Bills</span>
                <span style={styles.summaryVal}>{bills.length}</span>
              </div>
              <div style={styles.summaryDivider} />
              <div style={styles.summaryItem}>
                <span style={styles.summaryLabel}>Total Revenue</span>
                <span style={{ ...styles.summaryVal, color: "#185FA5", fontSize: "18px" }}>
                  ₹{totalRevenue.toLocaleString("en-IN")}
                </span>
              </div>
            </div>

            {/* Table Card */}
            <div style={styles.card}>
              <p style={styles.cardTitle}>Bill Breakdown</p>

              {bills.length === 0 ? (
                <div style={styles.emptyState}>
                  <p style={styles.emptyIcon}>📭</p>
                  <p style={styles.emptyTitle}>No bills found</p>
                  <p style={styles.emptyHint}>Try adjusting your date range.</p>
                </div>
              ) : (
                <div style={styles.tableWrap}>
                  <table style={styles.table}>
                    <thead>
                      <tr>
                        <th style={styles.th}>#</th>
                        <th style={styles.th}>Bill ID</th>
                        <th style={styles.th}>Date</th>
                        <th style={{ ...styles.th, textAlign: "right" }}>Grand Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {bills.map((bill, index) => (
                        <tr key={bill._id} style={styles.tr}>
                          <td style={{ ...styles.td, color: "#aaa", fontSize: "12px" }}>
                            {index + 1}
                          </td>
                          <td style={styles.td}>
                            <span style={styles.billIdChip}>{bill.billId}</span>
                          </td>
                          <td style={{ ...styles.td, color: "#555" }}>
                            {formatDate(bill.createdAt)}
                          </td>
                          <td style={{ ...styles.td, textAlign: "right", fontWeight: 500 }}>
                            ₹{bill.grandTotal.toLocaleString("en-IN")}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}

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
    maxWidth: "820px",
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

  // Card
  card: {
    background: "#ffffff",
    border: "0.5px solid #e5e5e3",
    borderRadius: "12px",
    padding: "1.25rem 1.4rem",
    marginBottom: "16px",
  },
  cardTitle: {
    fontSize: "13px",
    fontWeight: 500,
    color: "#1a1a1a",
    margin: "0 0 14px",
    paddingBottom: "10px",
    borderBottom: "0.5px solid #e5e5e3",
  },

  // Filter
  filterRow: {
    display: "flex",
    gap: "12px",
    alignItems: "flex-end",
    flexWrap: "wrap",
  },
  fieldGroup: {
    display: "flex",
    flexDirection: "column",
    gap: "6px",
    flex: 1,
    minWidth: "140px",
  },
  label: {
    fontSize: "12px",
    fontWeight: 500,
    color: "#555",
    letterSpacing: "0.02em",
  },
  input: {
    padding: "9px 12px",
    borderRadius: "8px",
    border: "0.5px solid #d5d5d3",
    fontSize: "13px",
    color: "#1a1a1a",
    background: "#fafaf9",
    outline: "none",
    boxSizing: "border-box",
    width: "100%",
  },
  filterActions: {
    display: "flex",
    gap: "8px",
    alignItems: "flex-end",
    flexShrink: 0,
  },
  primaryBtn: {
    padding: "9px 20px",
    borderRadius: "8px",
    border: "none",
    background: "#185FA5",
    color: "#fff",
    fontSize: "13px",
    fontWeight: 500,
    cursor: "pointer",
    whiteSpace: "nowrap",
  },
  primaryBtnDisabled: {
    padding: "9px 20px",
    borderRadius: "8px",
    border: "none",
    background: "#b0c9e8",
    color: "#fff",
    fontSize: "13px",
    fontWeight: 500,
    cursor: "not-allowed",
    whiteSpace: "nowrap",
  },
  pdfBtn: {
    padding: "9px 16px",
    borderRadius: "8px",
    border: "0.5px solid #C0DD97",
    background: "#EAF3DE",
    color: "#3B6D11",
    fontSize: "13px",
    fontWeight: 500,
    cursor: "pointer",
    whiteSpace: "nowrap",
  },

  // Messages
  msgSuccess: {
    padding: "10px 14px",
    background: "#EAF3DE",
    border: "0.5px solid #C0DD97",
    borderRadius: "8px",
    fontSize: "13px",
    color: "#3B6D11",
    marginTop: "14px",
  },
  msgError: {
    padding: "10px 14px",
    background: "#FCEBEB",
    border: "0.5px solid #F7C1C1",
    borderRadius: "8px",
    fontSize: "13px",
    color: "#A32D2D",
    marginTop: "14px",
  },

  // Summary Strip
  summaryStrip: {
    background: "#ffffff",
    border: "0.5px solid #e5e5e3",
    borderRadius: "12px",
    padding: "1rem 1.4rem",
    marginBottom: "16px",
    display: "flex",
    alignItems: "center",
    gap: "24px",
    flexWrap: "wrap",
  },
  summaryItem: {
    display: "flex",
    flexDirection: "column",
    gap: "4px",
  },
  summaryLabel: {
    fontSize: "11px",
    color: "#aaa",
    letterSpacing: "0.03em",
  },
  summaryVal: {
    fontSize: "15px",
    fontWeight: 500,
    color: "#1a1a1a",
  },
  summaryDivider: {
    width: "1px",
    height: "32px",
    background: "#e5e5e3",
  },

  // Table
  tableWrap: {
    overflowX: "auto",
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    fontSize: "13px",
  },
  th: {
    textAlign: "left",
    padding: "8px 10px",
    fontSize: "11px",
    fontWeight: 500,
    color: "#888",
    borderBottom: "0.5px solid #e5e5e3",
    letterSpacing: "0.03em",
    whiteSpace: "nowrap",
  },
  tr: {
    borderBottom: "0.5px solid #f0f0ee",
  },
  td: {
    padding: "11px 10px",
    color: "#1a1a1a",
    verticalAlign: "middle",
  },
  billIdChip: {
    fontSize: "11px",
    fontFamily: "monospace",
    padding: "2px 8px",
    borderRadius: "6px",
    background: "#f0f0ee",
    color: "#555",
  },

  // Empty
  emptyState: {
    padding: "2.5rem 1rem",
    textAlign: "center",
  },
  emptyIcon: { fontSize: "26px", margin: "0 0 10px" },
  emptyTitle: {
    fontSize: "14px",
    fontWeight: 500,
    color: "#1a1a1a",
    margin: "0 0 6px",
  },
  emptyHint: { fontSize: "12px", color: "#bbb", margin: 0 },
};

export default RevenueOverview;