import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { authApiService } from "../api/api";
import { useAuth } from "../context/AuthContext";

function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // ==========================================
  // HANDLE INPUT CHANGE
  // ==========================================

  const handleChange = (event) => {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value,
    });
  };

  // ==========================================
  // HANDLE LOGIN
  // ==========================================

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setLoading(true);

    try {
      // Call backend login API
      const response = await authApiService.login(formData);

      const userData = response.data;

      // Debug information
      console.log("LOGIN RESPONSE:", userData);
      console.log("USER ID:", userData.userId);
      console.log("USER ROLE:", userData.role);
      console.log("USER STATUS:", userData.status);

      // ==========================================
      // CHECK LOGIN RESPONSE
      // ==========================================

      if (!userData.userId) {
        setError("Login successful, but user ID was not received.");
        return;
      }

      if (!userData.role) {
        setError("Login successful, but user role was not received.");
        return;
      }

      // ==========================================
      // SAVE USER IN AUTH CONTEXT
      // ==========================================

      login(userData);

      // ==========================================
      // SAVE USER INFORMATION
      // ==========================================

      localStorage.setItem("userId", String(userData.userId));
      localStorage.setItem("role", userData.role);

      if (userData.firstName) {
        localStorage.setItem("firstName", userData.firstName);
      }

      if (userData.lastName) {
        localStorage.setItem("lastName", userData.lastName);
      }

      if (userData.email) {
        localStorage.setItem("email", userData.email);
      }

      if (userData.status) {
        localStorage.setItem("status", userData.status);
      }

      // ==========================================
      // REDIRECT BASED ON ROLE
      // ==========================================

      if (userData.role === "ADMIN") {
        navigate("/admin", { replace: true });
        return;
      }

      if (userData.role === "EMPLOYEE") {
        navigate("/employee", { replace: true });
        return;
      }

      if (userData.role === "MANAGER") {
        navigate("/manager", { replace: true });
        return;
      }

      // ==========================================
      // UNKNOWN ROLE
      // ==========================================

      setError("Unknown user role: " + userData.role);
    } catch (err) {
      console.error("LOGIN ERROR:", err);

      const serverMessage =
        err.response?.data?.message ||
        (typeof err.response?.data === "string" ? err.response.data : null) ||
        "Login failed. Please check your email and password.";

      setError(serverMessage);
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // LOGIN PAGE
  // ==========================================

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h1 style={styles.title}>Employee Management System</h1>

        <h2 style={styles.heading}>Login</h2>

        <form onSubmit={handleSubmit}>
          {/* EMAIL */}

          <div style={styles.field}>
            <label style={styles.label}>Email</label>

            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter your email"
              autoComplete="email"
              required
              style={styles.input}
            />
          </div>

          {/* PASSWORD */}

          <div style={styles.field}>
            <label style={styles.label}>Password</label>

            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter your password"
              autoComplete="current-password"
              required
              style={styles.input}
            />
          </div>

          {/* ERROR */}

          {error && <div style={styles.error}>{error}</div>}

          {/* LOGIN BUTTON */}

          <button
            type="submit"
            disabled={loading}
            style={{
              ...styles.button,
              opacity: loading ? 0.7 : 1,
              cursor: loading ? "not-allowed" : "pointer",
            }}
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        {/* REGISTER */}

        <p style={styles.registerText}>
          Don't have an account?{" "}
          <Link to="/register" style={styles.link}>
            Register
          </Link>
        </p>
      </div>
    </div>
  );
}

// ==========================================
// STYLES
// ==========================================

const styles = {
  container: {
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    background: "#f4f6f8",
    padding: "20px",
    boxSizing: "border-box",
  },

  card: {
    width: "100%",
    maxWidth: "420px",
    background: "#ffffff",
    padding: "35px",
    borderRadius: "12px",
    boxShadow: "0 4px 20px rgba(0, 0, 0, 0.1)",
    boxSizing: "border-box",
  },

  title: {
    textAlign: "center",
    fontSize: "24px",
    margin: "0 0 25px",
    color: "#1e293b",
  },

  heading: {
    textAlign: "center",
    margin: "0 0 25px",
    color: "#334155",
  },

  field: {
    display: "flex",
    flexDirection: "column",
    gap: "7px",
    marginBottom: "18px",
  },

  label: {
    fontWeight: "600",
    color: "#334155",
  },

  input: {
    width: "100%",
    padding: "11px 12px",
    border: "1px solid #cbd5e1",
    borderRadius: "6px",
    fontSize: "14px",
    boxSizing: "border-box",
    outline: "none",
  },

  button: {
    width: "100%",
    padding: "12px",
    border: "none",
    borderRadius: "6px",
    background: "#2563eb",
    color: "#ffffff",
    fontSize: "16px",
    fontWeight: "600",
  },

  error: {
    background: "#fee2e2",
    color: "#b91c1c",
    padding: "10px",
    borderRadius: "6px",
    marginBottom: "15px",
    fontSize: "14px",
  },

  registerText: {
    textAlign: "center",
    marginTop: "20px",
    color: "#64748b",
  },

  link: {
    color: "#2563eb",
    textDecoration: "none",
    fontWeight: "600",
  },
};

export default Login;
