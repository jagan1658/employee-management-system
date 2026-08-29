import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { authApiService } from "../api/api";

function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "EMPLOYEE",
  });

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // ==========================================
  // HANDLE INPUT CHANGE
  // ==========================================

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }));

    setError("");
    setMessage("");
  };

  // ==========================================
  // REGISTER
  // ==========================================

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setMessage("");

    // ==========================================
    // VALIDATION
    // ==========================================

    if (!formData.firstName.trim()) {
      setError("First name is required.");
      return;
    }

    if (!formData.lastName.trim()) {
      setError("Last name is required.");
      return;
    }

    if (!formData.email.trim()) {
      setError("Email is required.");
      return;
    }

    if (!formData.password) {
      setError("Password is required.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    if (!formData.role) {
      setError("Please select a role.");
      return;
    }

    setLoading(true);

    try {
      // ==========================================
      // REGISTRATION DATA
      // ==========================================
      // confirmPassword is NOT sent to backend.
      // The selected role IS sent to backend.

      const registrationData = {
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        email: formData.email.trim(),
        password: formData.password,
        role: formData.role,
      };

      console.log("Registration data:", registrationData);

      const response = await authApiService.register(registrationData);

      console.log("Registration response:", response.data);

      setMessage(
        `Registration successful as ${formData.role}. Your account is waiting for admin approval.`,
      );

      // ==========================================
      // CLEAR FORM
      // ==========================================

      setFormData({
        firstName: "",
        lastName: "",
        email: "",
        password: "",
        confirmPassword: "",
        role: "EMPLOYEE",
      });

      // ==========================================
      // GO TO LOGIN
      // ==========================================

      setTimeout(() => {
        navigate("/login");
      }, 2500);
    } catch (err) {
      console.error("Registration error:", err);

      const serverMessage =
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Registration failed. Please try again.";

      setError(serverMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        {/* ======================================
            TITLE
        ====================================== */}

        <h1 style={styles.title}>Employee Management System</h1>

        <h2 style={styles.heading}>Create Account</h2>

        <p style={styles.subtitle}>Register as Employee, Manager, or Admin</p>

        {/* ======================================
            SUCCESS MESSAGE
        ====================================== */}

        {message && <div style={styles.success}>{message}</div>}

        {/* ======================================
            ERROR MESSAGE
        ====================================== */}

        {error && <div style={styles.error}>{error}</div>}

        {/* ======================================
            REGISTER FORM
        ====================================== */}

        <form onSubmit={handleSubmit}>
          {/* ======================================
              FIRST NAME
          ====================================== */}

          <div style={styles.field}>
            <label style={styles.label}>First Name</label>

            <input
              type="text"
              name="firstName"
              value={formData.firstName}
              onChange={handleChange}
              placeholder="Enter your first name"
              required
              style={styles.input}
            />
          </div>

          {/* ======================================
              LAST NAME
          ====================================== */}

          <div style={styles.field}>
            <label style={styles.label}>Last Name</label>

            <input
              type="text"
              name="lastName"
              value={formData.lastName}
              onChange={handleChange}
              placeholder="Enter your last name"
              required
              style={styles.input}
            />
          </div>

          {/* ======================================
              EMAIL
          ====================================== */}

          <div style={styles.field}>
            <label style={styles.label}>Email</label>

            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter your email"
              required
              style={styles.input}
            />
          </div>

          {/* ======================================
              PASSWORD
          ====================================== */}

          <div style={styles.field}>
            <label style={styles.label}>Password</label>

            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter your password"
              required
              style={styles.input}
            />
          </div>

          {/* ======================================
              CONFIRM PASSWORD
          ====================================== */}

          <div style={styles.field}>
            <label style={styles.label}>Confirm Password</label>

            <input
              type="password"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="Confirm your password"
              required
              style={styles.input}
            />
          </div>

          {/* ======================================
              ROLE
          ====================================== */}

          <div style={styles.field}>
            <label style={styles.label}>Role</label>

            <select
              name="role"
              value={formData.role}
              onChange={handleChange}
              required
              style={styles.input}
            >
              <option value="EMPLOYEE">Employee</option>
              <option value="MANAGER">Manager</option>
              <option value="ADMIN">Admin</option>
            </select>

            <small style={styles.roleNote}>
              Select the role you want for this account.
            </small>
          </div>

          {/* ======================================
              SUBMIT BUTTON
          ====================================== */}

          <button
            type="submit"
            disabled={loading}
            style={{
              ...styles.button,
              opacity: loading ? 0.7 : 1,
              cursor: loading ? "not-allowed" : "pointer",
            }}
          >
            {loading ? "Creating Account..." : "Create Account"}
          </button>
        </form>

        {/* ======================================
            LOGIN LINK
        ====================================== */}

        <p style={styles.loginText}>
          Already have an account?{" "}
          <Link to="/login" style={styles.link}>
            Login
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
    maxWidth: "460px",
    background: "#ffffff",
    padding: "35px",
    borderRadius: "12px",
    boxShadow: "0 4px 20px rgba(0, 0, 0, 0.1)",
    boxSizing: "border-box",
  },

  title: {
    textAlign: "center",
    fontSize: "24px",
    marginBottom: "10px",
    color: "#333333",
  },

  heading: {
    textAlign: "center",
    marginBottom: "5px",
    color: "#333333",
  },

  subtitle: {
    textAlign: "center",
    color: "#666666",
    marginBottom: "25px",
  },

  field: {
    display: "flex",
    flexDirection: "column",
    gap: "7px",
    marginBottom: "18px",
  },

  label: {
    fontWeight: "600",
    color: "#333333",
  },

  input: {
    width: "100%",
    padding: "12px",
    border: "1px solid #cccccc",
    borderRadius: "6px",
    fontSize: "15px",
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
  },

  error: {
    background: "#fee2e2",
    color: "#b91c1c",
    padding: "12px",
    borderRadius: "6px",
    marginBottom: "18px",
  },

  success: {
    background: "#dcfce7",
    color: "#166534",
    padding: "12px",
    borderRadius: "6px",
    marginBottom: "18px",
  },

  roleNote: {
    color: "#666666",
    fontSize: "13px",
  },

  loginText: {
    textAlign: "center",
    marginTop: "20px",
  },

  link: {
    color: "#2563eb",
    fontWeight: "600",
    textDecoration: "none",
  },
};

export default Register;
