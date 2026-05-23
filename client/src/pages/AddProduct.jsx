import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";

function AddProduct() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const [formData, setFormData] = useState({
    name: "",
    price: "",
    quantity: "",
    gst: "",
  });

  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const res = await API.post("/products", formData, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setIsError(false);
      setMessage(`Product added · ID: ${res.data.product.productId}`);
      setFormData({ name: "", price: "", quantity: "", gst: "" });
    } catch (error) {
      setIsError(true);
      setMessage(error.response?.data?.message || "Failed to add product");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.container}>

        {/* Header */}
        <div style={styles.header}>
          <button style={styles.backBtn} onClick={() => navigate(-1)}>
            ← Back
          </button>
          <div>
            <h1 style={styles.title}>Add Product</h1>
            <p style={styles.subtitle}>Fill in the details to add a new product to inventory</p>
          </div>
        </div>

        {/* Card */}
        <div style={styles.card}>
          <form onSubmit={handleSubmit}>

            <div style={styles.fieldGroup}>
              <label style={styles.label}>Product Name</label>
              <input
                type="text"
                name="name"
                placeholder="e.g. Paracetamol 500mg"
                value={formData.name}
                onChange={handleChange}
                required
                style={styles.input}
              />
            </div>

            <div style={styles.row}>
              <div style={styles.fieldGroup}>
                <label style={styles.label}>Price (₹)</label>
                <input
                  type="number"
                  name="price"
                  placeholder="0.00"
                  value={formData.price}
                  onChange={handleChange}
                  required
                  min="0"
                  style={styles.input}
                />
              </div>

              <div style={styles.fieldGroup}>
                <label style={styles.label}>Quantity</label>
                <input
                  type="number"
                  name="quantity"
                  placeholder="0"
                  value={formData.quantity}
                  onChange={handleChange}
                  required
                  min="0"
                  style={styles.input}
                />
              </div>

              <div style={styles.fieldGroup}>
                <label style={styles.label}>GST (%)</label>
                <input
                  type="number"
                  name="gst"
                  placeholder="18"
                  value={formData.gst}
                  onChange={handleChange}
                  required
                  min="0"
                  max="100"
                  style={styles.input}
                />
              </div>
            </div>

            {/* Preview row */}
            {formData.price && formData.gst && (
              <div style={styles.preview}>
                <span style={styles.previewLabel}>Price after GST</span>
                <span style={styles.previewValue}>
                  ₹{(
                    parseFloat(formData.price) *
                    (1 + parseFloat(formData.gst) / 100)
                  ).toFixed(2)}
                </span>
              </div>
            )}

            {/* Message */}
            {message && (
              <div style={isError ? styles.msgError : styles.msgSuccess}>
                {isError ? "⚠ " : "✓ "}{message}
              </div>
            )}

            <div style={styles.actions}>
              <button
                type="button"
                style={styles.cancelBtn}
                onClick={() => navigate(-1)}
              >
                Cancel
              </button>
              <button
                type="submit"
                style={loading ? styles.submitBtnDisabled : styles.submitBtn}
                disabled={loading}
              >
                {loading ? "Adding…" : "Add Product"}
              </button>
            </div>

          </form>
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
    maxWidth: "640px",
    margin: "0 auto",
  },
  header: {
    marginBottom: "1.5rem",
  },
  backBtn: {
    display: "inline-flex",
    alignItems: "center",
    gap: "4px",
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
  card: {
    background: "#ffffff",
    border: "0.5px solid #e5e5e3",
    borderRadius: "12px",
    padding: "1.75rem",
  },
  fieldGroup: {
    display: "flex",
    flexDirection: "column",
    gap: "6px",
    marginBottom: "1.1rem",
    flex: 1,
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
    fontSize: "14px",
    color: "#1a1a1a",
    background: "#fafaf9",
    outline: "none",
    width: "100%",
    boxSizing: "border-box",
  },
  row: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr 1fr",
    gap: "12px",
  },
  preview: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "10px 14px",
    background: "#EAF3DE",
    border: "0.5px solid #C0DD97",
    borderRadius: "8px",
    marginBottom: "1.1rem",
  },
  previewLabel: {
    fontSize: "12px",
    color: "#3B6D11",
    fontWeight: 500,
  },
  previewValue: {
    fontSize: "15px",
    fontWeight: 500,
    color: "#3B6D11",
  },
  msgSuccess: {
    padding: "10px 14px",
    background: "#EAF3DE",
    border: "0.5px solid #C0DD97",
    borderRadius: "8px",
    fontSize: "13px",
    color: "#3B6D11",
    marginBottom: "1.1rem",
  },
  msgError: {
    padding: "10px 14px",
    background: "#FCEBEB",
    border: "0.5px solid #F7C1C1",
    borderRadius: "8px",
    fontSize: "13px",
    color: "#A32D2D",
    marginBottom: "1.1rem",
  },
  actions: {
    display: "flex",
    justifyContent: "flex-end",
    gap: "10px",
    marginTop: "0.5rem",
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
    color: "#ffffff",
    fontSize: "13px",
    fontWeight: 500,
    cursor: "pointer",
  },
  submitBtnDisabled: {
    padding: "9px 22px",
    borderRadius: "8px",
    border: "none",
    background: "#b0c9e8",
    color: "#ffffff",
    fontSize: "13px",
    fontWeight: 500,
    cursor: "not-allowed",
  },
};

export default AddProduct;