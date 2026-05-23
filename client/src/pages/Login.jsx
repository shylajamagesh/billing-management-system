import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";

function Login() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({ email: "", password: "" });
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const res = await API.post("/auth/login", formData);

      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));

      setIsError(false);
      setMessage(res.data.message);

      if (res.data.user.role === "admin") {
        navigate("/admin-dashboard");
      } else {
        navigate("/employee-dashboard");
      }
    } catch (error) {
      setIsError(true);
      setMessage(error.response?.data?.message || "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.wrapper}>

        {/* Brand */}
        <div style={styles.brand}>
          <div style={styles.brandIcon}>▪</div>
          <span style={styles.brandName}>Inventory System</span>
        </div>

        {/* Card */}
        <div style={styles.card}>
          <div style={styles.cardTop}>
            <h1 style={styles.title}>Welcome back</h1>
            <p style={styles.subtitle}>Sign in to your account to continue</p>
          </div>

          <form onSubmit={handleSubmit}>

            {/* Email */}
            <div style={styles.fieldGroup}>
              <label style={styles.label}>Email address</label>
              <input
                type="email"
                name="email"
                placeholder="you@example.com"
                value={formData.email}
                onChange={handleChange}
                required
                style={styles.input}
              />
            </div>

            {/* Password */}
            <div style={styles.fieldGroup}>
              <label style={styles.label}>Password</label>
              <div style={styles.passwordWrap}>
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  style={{ ...styles.input, marginBottom: 0, paddingRight: "42px" }}
                />
                <button
                  type="button"
                  style={styles.eyeBtn}
                  onClick={() => setShowPassword(!showPassword)}
                  tabIndex={-1}
                >
                  {showPassword ? "🙈" : "👁"}
                </button>
              </div>
            </div>

            {/* Message */}
            {message && (
              <div style={isError ? styles.msgError : styles.msgSuccess}>
                {isError ? "⚠ " : "✓ "}{message}
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              style={loading ? styles.submitBtnDisabled : styles.submitBtn}
              disabled={loading}
            >
              {loading ? "Signing in…" : "Sign in"}
            </button>

          </form>
        </div>

        {/* Footer */}
        <p style={styles.footer}>
          Contact your administrator if you need access.
        </p>

      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    backgroundColor: "#f5f5f3",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontFamily: "'Segoe UI', sans-serif",
    padding: "1rem",
  },
  wrapper: {
    width: "100%",
    maxWidth: "400px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "20px",
  },

  // Brand
  brand: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  brandIcon: {
    width: "28px",
    height: "28px",
    borderRadius: "7px",
    background: "#185FA5",
    color: "#fff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "16px",
    fontWeight: 700,
  },
  brandName: {
    fontSize: "15px",
    fontWeight: 500,
    color: "#1a1a1a",
  },

  // Card
  card: {
    width: "100%",
    background: "#ffffff",
    border: "0.5px solid #e5e5e3",
    borderRadius: "14px",
    padding: "2rem",
    boxSizing: "border-box",
  },
  cardTop: {
    marginBottom: "1.5rem",
  },
  title: {
    fontSize: "20px",
    fontWeight: 500,
    color: "#1a1a1a",
    margin: "0 0 6px",
  },
  subtitle: {
    fontSize: "13px",
    color: "#888",
    margin: 0,
  },

  // Fields
  fieldGroup: {
    marginBottom: "1rem",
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
    padding: "10px 12px",
    borderRadius: "8px",
    border: "0.5px solid #d5d5d3",
    fontSize: "14px",
    color: "#1a1a1a",
    background: "#fafaf9",
    outline: "none",
    marginBottom: 0,
    boxSizing: "border-box",
  },
  passwordWrap: {
    position: "relative",
  },
  eyeBtn: {
    position: "absolute",
    right: "10px",
    top: "50%",
    transform: "translateY(-50%)",
    background: "transparent",
    border: "none",
    cursor: "pointer",
    fontSize: "14px",
    padding: "2px",
    lineHeight: 1,
  },

  // Messages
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

  // Submit
  submitBtn: {
    width: "100%",
    padding: "10px",
    borderRadius: "8px",
    border: "none",
    background: "#185FA5",
    color: "#ffffff",
    fontSize: "14px",
    fontWeight: 500,
    cursor: "pointer",
    marginTop: "0.25rem",
  },
  submitBtnDisabled: {
    width: "100%",
    padding: "10px",
    borderRadius: "8px",
    border: "none",
    background: "#b0c9e8",
    color: "#ffffff",
    fontSize: "14px",
    fontWeight: 500,
    cursor: "not-allowed",
    marginTop: "0.25rem",
  },

  // Footer
  footer: {
    fontSize: "12px",
    color: "#aaa",
    textAlign: "center",
    margin: 0,
  },
};

export default Login;