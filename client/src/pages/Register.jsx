import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";

function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
  });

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
      const res = await API.post("/auth/register", formData);
      setIsError(false);
      setMessage(res.data.message);
      setFormData({ name: "", email: "", password: "", phone: "" });
    } catch (error) {
      setIsError(true);
      setMessage(error.response?.data?.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Password strength checker
  const getPasswordStrength = (pwd) => {
    if (!pwd) return null;
    const checks = {
      length: pwd.length >= 8,
      upper: /[A-Z]/.test(pwd),
      lower: /[a-z]/.test(pwd),
      number: /[0-9]/.test(pwd),
      special: /[^A-Za-z0-9]/.test(pwd),
    };
    const passed = Object.values(checks).filter(Boolean).length;
    if (passed <= 2) return { label: "Weak", color: "#A32D2D", bg: "#FCEBEB", border: "#F7C1C1", width: "33%" };
    if (passed <= 4) return { label: "Fair", color: "#854F0B", bg: "#FAEEDA", border: "#FAC775", width: "66%" };
    return { label: "Strong", color: "#3B6D11", bg: "#EAF3DE", border: "#C0DD97", width: "100%" };
  };

  const strength = getPasswordStrength(formData.password);

  const passwordRules = [
    { label: "At least 8 characters", pass: formData.password.length >= 8 },
    { label: "Uppercase letter (A–Z)", pass: /[A-Z]/.test(formData.password) },
    { label: "Lowercase letter (a–z)", pass: /[a-z]/.test(formData.password) },
    { label: "Number (0–9)", pass: /[0-9]/.test(formData.password) },
    { label: "Special character (!@#…)", pass: /[^A-Za-z0-9]/.test(formData.password) },
  ];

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
            <h1 style={styles.title}>Create account</h1>
            <p style={styles.subtitle}>Register as an employee — your account will be reviewed by an admin</p>
          </div>

          <form onSubmit={handleSubmit}>

            {/* Name */}
            <div style={styles.fieldGroup}>
              <label style={styles.label}>Full Name</label>
              <input
                type="text"
                name="name"
                placeholder="e.g. Rajan Kumar"
                value={formData.name}
                onChange={handleChange}
                required
                style={styles.input}
              />
            </div>

            {/* Email */}
            <div style={styles.fieldGroup}>
              <label style={styles.label}>Email Address</label>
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

            {/* Phone */}
            <div style={styles.fieldGroup}>
              <label style={styles.label}>Phone Number</label>
              <input
                type="text"
                name="phone"
                placeholder="e.g. 9876543210"
                value={formData.phone}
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

              {/* Strength bar */}
              {formData.password && strength && (
                <div style={styles.strengthWrap}>
                  <div style={styles.strengthTrack}>
                    <div
                      style={{
                        ...styles.strengthFill,
                        width: strength.width,
                        background: strength.color,
                      }}
                    />
                  </div>
                  <span
                    style={{
                      ...styles.strengthLabel,
                      color: strength.color,
                    }}
                  >
                    {strength.label}
                  </span>
                </div>
              )}

              {/* Rules checklist */}
              {formData.password && (
                <div style={styles.rulesList}>
                  {passwordRules.map((rule) => (
                    <div key={rule.label} style={styles.ruleItem}>
                      <span
                        style={{
                          ...styles.ruleDot,
                          background: rule.pass ? "#3B6D11" : "#d5d5d3",
                        }}
                      />
                      <span
                        style={{
                          ...styles.ruleText,
                          color: rule.pass ? "#3B6D11" : "#aaa",
                        }}
                      >
                        {rule.label}
                      </span>
                    </div>
                  ))}
                </div>
              )}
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
              {loading ? "Creating account…" : "Create account"}
            </button>

          </form>
        </div>

        {/* Footer */}
        <p style={styles.footer}>
          Already have an account?{" "}
          <span
            style={styles.footerLink}
            onClick={() => navigate("/login")}
          >
            Sign in
          </span>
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
    padding: "2rem 1rem",
  },
  wrapper: {
    width: "100%",
    maxWidth: "420px",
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
    lineHeight: 1.5,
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
    boxSizing: "border-box",
  },

  // Password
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
  strengthWrap: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    marginTop: "8px",
  },
  strengthTrack: {
    flex: 1,
    height: "4px",
    borderRadius: "4px",
    background: "#e5e5e3",
    overflow: "hidden",
  },
  strengthFill: {
    height: "100%",
    borderRadius: "4px",
    transition: "width 0.3s ease",
  },
  strengthLabel: {
    fontSize: "11px",
    fontWeight: 500,
    minWidth: "38px",
    textAlign: "right",
  },
  rulesList: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "5px 12px",
    marginTop: "10px",
  },
  ruleItem: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
  },
  ruleDot: {
    width: "6px",
    height: "6px",
    borderRadius: "50%",
    flexShrink: 0,
    transition: "background 0.2s",
  },
  ruleText: {
    fontSize: "11px",
    transition: "color 0.2s",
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
  },

  // Footer
  footer: {
    fontSize: "12px",
    color: "#aaa",
    textAlign: "center",
    margin: 0,
  },
  footerLink: {
    color: "#185FA5",
    cursor: "pointer",
    fontWeight: 500,
  },
};

export default Register;