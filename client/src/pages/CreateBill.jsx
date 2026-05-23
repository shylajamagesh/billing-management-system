import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";

function CreateBill() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const [phone, setPhone] = useState("");
  const [products, setProducts] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState("");
  const [quantity, setQuantity] = useState("");
  const [items, setItems] = useState([]);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    API.get("/products", {
      headers: { Authorization: `Bearer ${token}` },
    }).then((res) => setProducts(res.data));
  }, []);

  const addItem = () => {
    const product = products.find((p) => p._id === selectedProduct);
    if (!product || !quantity) {
      setIsError(true);
      setMessage("Please select a product and enter quantity.");
      return;
    }
    if (Number(quantity) > product.quantity) {
      setIsError(true);
      setMessage(`Only ${product.quantity} units available in stock.`);
      return;
    }

    const amount = product.price * Number(quantity);
    const gstAmount = (amount * product.gst) / 100;
    const total = amount + gstAmount;

    setItems([
      ...items,
      {
        product: product._id,
        productId: product.productId,
        productName: product.name,
        quantity: Number(quantity),
        price: product.price,
        gst: product.gst,
        amount,
        gstAmount,
        total,
      },
    ]);

    setSelectedProduct("");
    setQuantity("");
    setMessage("");
    setIsError(false);
  };

  const removeItem = (index) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const createBill = async () => {
    if (!phone) {
      setIsError(true);
      setMessage("Please enter a customer phone number.");
      return;
    }
    if (items.length === 0) {
      setIsError(true);
      setMessage("Please add at least one item.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const res = await API.post(
        "/bills",
        { phone, items: items.map((i) => ({ product: i.product, quantity: i.quantity })) },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setIsError(false);
      setMessage(`Bill created · ID: ${res.data.bill.billId}`);
      setPhone("");
      setItems([]);
    } catch (error) {
      setIsError(true);
      setMessage(error.response?.data?.message || "Bill creation failed.");
    } finally {
      setLoading(false);
    }
  };

  const grandTotal = items.reduce((sum, i) => sum + i.total, 0);
  const totalGST = items.reduce((sum, i) => sum + i.gstAmount, 0);
  const subtotal = items.reduce((sum, i) => sum + i.amount, 0);

  const selectedProductData = products.find((p) => p._id === selectedProduct);

  return (
    <div style={styles.page}>
      <div style={styles.container}>

        {/* Header */}
        <div style={styles.header}>
          <button style={styles.backBtn} onClick={() => navigate(-1)}>← Back</button>
          <div>
            <h1 style={styles.title}>Create Bill</h1>
            <p style={styles.subtitle}>Add items and generate a customer bill</p>
          </div>
        </div>

        <div style={styles.layout}>

          {/* Left: Input Panel */}
          <div style={styles.leftCol}>

            {/* Customer */}
            <div style={styles.card}>
              <p style={styles.cardTitle}>Customer Details</p>
              <label style={styles.label}>Phone Number</label>
              <input
                type="text"
                placeholder="e.g. 9876543210"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                style={styles.input}
              />
            </div>

            {/* Add Item */}
            <div style={styles.card}>
              <p style={styles.cardTitle}>Add Item</p>

              <label style={styles.label}>Select Product</label>
              <select
                value={selectedProduct}
                onChange={(e) => setSelectedProduct(e.target.value)}
                style={styles.input}
              >
                <option value="">— Choose a product —</option>
                {products.map((p) => (
                  <option key={p._id} value={p._id}>
                    {p.productId} · {p.name} · ₹{p.price} · Stock: {p.quantity}
                  </option>
                ))}
              </select>

              {/* Product info chip */}
              {selectedProductData && (
                <div style={styles.productChip}>
                  <span style={styles.chipLabel}>Price</span>
                  <span style={styles.chipValue}>₹{selectedProductData.price}</span>
                  <span style={styles.chipDivider} />
                  <span style={styles.chipLabel}>GST</span>
                  <span style={styles.chipValue}>{selectedProductData.gst}%</span>
                  <span style={styles.chipDivider} />
                  <span style={styles.chipLabel}>Stock</span>
                  <span style={styles.chipValue}>{selectedProductData.quantity}</span>
                </div>
              )}

              <label style={styles.label}>Quantity</label>
              <input
                type="number"
                placeholder="0"
                value={quantity}
                min="1"
                onChange={(e) => setQuantity(e.target.value)}
                style={styles.input}
              />

              {/* Live item preview */}
              {selectedProductData && quantity > 0 && (
                <div style={styles.preview}>
                  <div style={styles.previewRow}>
                    <span style={styles.previewLabel}>Subtotal</span>
                    <span style={styles.previewVal}>
                      ₹{(selectedProductData.price * Number(quantity)).toFixed(2)}
                    </span>
                  </div>
                  <div style={styles.previewRow}>
                    <span style={styles.previewLabel}>GST ({selectedProductData.gst}%)</span>
                    <span style={styles.previewVal}>
                      ₹{((selectedProductData.price * Number(quantity) * selectedProductData.gst) / 100).toFixed(2)}
                    </span>
                  </div>
                  <div style={{ ...styles.previewRow, borderTop: "0.5px solid #C0DD97", paddingTop: "6px", marginTop: "4px" }}>
                    <span style={{ ...styles.previewLabel, fontWeight: 500, color: "#3B6D11" }}>Total</span>
                    <span style={{ ...styles.previewVal, fontWeight: 500, color: "#3B6D11" }}>
                      ₹{(selectedProductData.price * Number(quantity) * (1 + selectedProductData.gst / 100)).toFixed(2)}
                    </span>
                  </div>
                </div>
              )}

              <button style={styles.addBtn} onClick={addItem}>+ Add to Bill</button>
            </div>
          </div>

          {/* Right: Bill Panel */}
          <div style={styles.rightCol}>
            <div style={styles.card}>
              <p style={styles.cardTitle}>Bill Items</p>

              {items.length === 0 ? (
                <div style={styles.emptyState}>
                  <p style={styles.emptyText}>No items added yet</p>
                  <p style={styles.emptyHint}>Select a product and quantity, then click "Add to Bill"</p>
                </div>
              ) : (
                <>
                  <div style={styles.tableWrap}>
                    <table style={styles.table}>
                      <thead>
                        <tr>
                          {["Product", "Qty", "Price", "GST", "Total", ""].map((h) => (
                            <th key={h} style={styles.th}>{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {items.map((item, index) => (
                          <tr key={index} style={styles.tr}>
                            <td style={styles.td}>
                              <p style={styles.productName}>{item.productName}</p>
                              <p style={styles.productId}>{item.productId}</p>
                            </td>
                            <td style={styles.td}>{item.quantity}</td>
                            <td style={styles.td}>₹{item.price.toFixed(2)}</td>
                            <td style={styles.td}>
                              <span style={styles.gstBadge}>{item.gst}%</span>
                            </td>
                            <td style={{ ...styles.td, fontWeight: 500 }}>₹{item.total.toFixed(2)}</td>
                            <td style={styles.td}>
                              <button style={styles.removeBtn} onClick={() => removeItem(index)}>✕</button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Totals */}
                  <div style={styles.totalsBox}>
                    <div style={styles.totalRow}>
                      <span style={styles.totalLabel}>Subtotal</span>
                      <span style={styles.totalVal}>₹{subtotal.toFixed(2)}</span>
                    </div>
                    <div style={styles.totalRow}>
                      <span style={styles.totalLabel}>GST</span>
                      <span style={styles.totalVal}>₹{totalGST.toFixed(2)}</span>
                    </div>
                    <div style={{ ...styles.totalRow, ...styles.grandRow }}>
                      <span style={styles.grandLabel}>Grand Total</span>
                      <span style={styles.grandVal}>₹{grandTotal.toFixed(2)}</span>
                    </div>
                  </div>
                </>
              )}

              {/* Message */}
              {message && (
                <div style={isError ? styles.msgError : styles.msgSuccess}>
                  {isError ? "⚠ " : "✓ "}{message}
                </div>
              )}

              {/* Actions */}
              <div style={styles.actions}>
                <button style={styles.cancelBtn} onClick={() => navigate(-1)}>Cancel</button>
                <button
                  style={loading || items.length === 0 ? styles.submitBtnDisabled : styles.submitBtn}
                  onClick={createBill}
                  disabled={loading || items.length === 0}
                >
                  {loading ? "Creating…" : "Create Bill"}
                </button>
              </div>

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
    padding: "2rem 1rem",
    fontFamily: "'Segoe UI', sans-serif",
  },
  container: {
    maxWidth: "1100px",
    margin: "0 auto",
  },
  header: {
    marginBottom: "1.5rem",
  },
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
  layout: {
    display: "grid",
    gridTemplateColumns: "340px 1fr",
    gap: "16px",
    alignItems: "start",
  },
  leftCol: { display: "flex", flexDirection: "column", gap: "16px" },
  rightCol: {},
  card: {
    background: "#ffffff",
    border: "0.5px solid #e5e5e3",
    borderRadius: "12px",
    padding: "1.25rem 1.4rem",
  },
  cardTitle: {
    fontSize: "13px",
    fontWeight: 500,
    color: "#1a1a1a",
    margin: "0 0 14px",
    paddingBottom: "10px",
    borderBottom: "0.5px solid #e5e5e3",
  },
  label: {
    display: "block",
    fontSize: "12px",
    fontWeight: 500,
    color: "#555",
    marginBottom: "6px",
    letterSpacing: "0.02em",
  },
  input: {
    width: "100%",
    padding: "9px 12px",
    borderRadius: "8px",
    border: "0.5px solid #d5d5d3",
    fontSize: "13px",
    color: "#1a1a1a",
    background: "#fafaf9",
    outline: "none",
    marginBottom: "14px",
    boxSizing: "border-box",
  },
  productChip: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    padding: "8px 12px",
    background: "#f5f5f3",
    borderRadius: "8px",
    marginBottom: "14px",
    flexWrap: "wrap",
  },
  chipLabel: { fontSize: "11px", color: "#888" },
  chipValue: { fontSize: "12px", fontWeight: 500, color: "#1a1a1a" },
  chipDivider: {
    width: "1px",
    height: "12px",
    background: "#d5d5d3",
  },
  preview: {
    background: "#EAF3DE",
    border: "0.5px solid #C0DD97",
    borderRadius: "8px",
    padding: "10px 12px",
    marginBottom: "14px",
  },
  previewRow: {
    display: "flex",
    justifyContent: "space-between",
    marginBottom: "4px",
  },
  previewLabel: { fontSize: "12px", color: "#3B6D11" },
  previewVal: { fontSize: "12px", color: "#3B6D11" },
  addBtn: {
    width: "100%",
    padding: "9px",
    borderRadius: "8px",
    border: "none",
    background: "#185FA5",
    color: "#fff",
    fontSize: "13px",
    fontWeight: 500,
    cursor: "pointer",
  },
  emptyState: {
    padding: "2.5rem 1rem",
    textAlign: "center",
  },
  emptyText: {
    fontSize: "14px",
    fontWeight: 500,
    color: "#aaa",
    margin: "0 0 6px",
  },
  emptyHint: {
    fontSize: "12px",
    color: "#bbb",
    margin: 0,
  },
  tableWrap: {
    overflowX: "auto",
    marginBottom: "1rem",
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
    whiteSpace: "nowrap",
    letterSpacing: "0.03em",
  },
  tr: {
    borderBottom: "0.5px solid #f0f0ee",
  },
  td: {
    padding: "10px 10px",
    color: "#1a1a1a",
    verticalAlign: "middle",
  },
  productName: { margin: "0 0 2px", fontWeight: 500, fontSize: "13px" },
  productId: { margin: 0, fontSize: "11px", color: "#888", fontFamily: "monospace" },
  gstBadge: {
    fontSize: "11px",
    padding: "2px 7px",
    borderRadius: "20px",
    background: "#FAEEDA",
    color: "#854F0B",
    fontWeight: 500,
  },
  removeBtn: {
    padding: "3px 7px",
    borderRadius: "6px",
    border: "0.5px solid #F7C1C1",
    background: "transparent",
    color: "#A32D2D",
    fontSize: "11px",
    cursor: "pointer",
  },
  totalsBox: {
    background: "#f5f5f3",
    borderRadius: "8px",
    padding: "12px 14px",
    marginBottom: "1rem",
  },
  totalRow: {
    display: "flex",
    justifyContent: "space-between",
    marginBottom: "6px",
  },
  totalLabel: { fontSize: "13px", color: "#888" },
  totalVal: { fontSize: "13px", color: "#1a1a1a" },
  grandRow: {
    borderTop: "0.5px solid #d5d5d3",
    paddingTop: "8px",
    marginTop: "4px",
    marginBottom: 0,
  },
  grandLabel: { fontSize: "15px", fontWeight: 500, color: "#1a1a1a" },
  grandVal: { fontSize: "15px", fontWeight: 500, color: "#185FA5" },
  msgSuccess: {
    padding: "10px 14px",
    background: "#EAF3DE",
    border: "0.5px solid #C0DD97",
    borderRadius: "8px",
    fontSize: "13px",
    color: "#3B6D11",
    marginBottom: "1rem",
  },
  msgError: {
    padding: "10px 14px",
    background: "#FCEBEB",
    border: "0.5px solid #F7C1C1",
    borderRadius: "8px",
    fontSize: "13px",
    color: "#A32D2D",
    marginBottom: "1rem",
  },
  actions: {
    display: "flex",
    justifyContent: "flex-end",
    gap: "10px",
  },
  cancelBtn: {
    padding: "9px 18px",
    borderRadius: "8px",
    border: "0.5px solid #d5d5d3",
    background: "transparent",
    color: "#555",
    fontSize: "13px",
    cursor: "pointer",
  },
  submitBtn: {
    padding: "9px 22px",
    borderRadius: "8px",
    border: "none",
    background: "#185FA5",
    color: "#fff",
    fontSize: "13px",
    fontWeight: 500,
    cursor: "pointer",
  },
  submitBtnDisabled: {
    padding: "9px 22px",
    borderRadius: "8px",
    border: "none",
    background: "#b0c9e8",
    color: "#fff",
    fontSize: "13px",
    fontWeight: 500,
    cursor: "not-allowed",
  },
};

export default CreateBill;