import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import api from "../api/api";

function EmployeeLeave() {
  const navigate = useNavigate();

  // ======================================================
  // AUTH CONTEXT
  // ======================================================

  const { user: authUser, isAuthenticated, loading: authLoading } = useAuth();

  // ======================================================
  // STATE
  // ======================================================

  const [user, setUser] = useState(null);
  const [employee, setEmployee] = useState(null);
  const [leaveRequests, setLeaveRequests] = useState([]);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [form, setForm] = useState({
    leaveType: "CASUAL",
    startDate: "",
    endDate: "",
    reason: "",
  });

  // ======================================================
  // GET AUTHENTICATED USER ID
  // ======================================================

  const getUserId = () => {
    if (!authUser) {
      return null;
    }

    // Login response uses userId
    if (authUser.userId !== undefined && authUser.userId !== null) {
      return authUser.userId;
    }

    // Some backend responses may use id
    if (authUser.id !== undefined && authUser.id !== null) {
      return authUser.id;
    }

    return null;
  };

  // ======================================================
  // LOAD EMPLOYEE
  // ======================================================

  useEffect(() => {
    const loadEmployee = async () => {
      // Wait for AuthContext
      if (authLoading) {
        return;
      }

      // Not logged in
      if (!isAuthenticated || !authUser) {
        navigate("/login", { replace: true });
        return;
      }

      const userId = getUserId();

      console.log("========================================");
      console.log("EMPLOYEE LEAVE - AUTH USER");
      console.log(authUser);
      console.log("EMPLOYEE LEAVE - USER ID");
      console.log(userId);
      console.log("EMPLOYEE LEAVE - ROLE");
      console.log(authUser.role);
      console.log("========================================");

      if (!userId) {
        setError("Logged-in user ID was not found.");
        setLoading(false);
        return;
      }

      // Make sure this page is only for employees
      if (String(authUser.role).toUpperCase() !== "EMPLOYEE") {
        setError("This page is available only for employees.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        // --------------------------------------------------
        // IMPORTANT:
        // Use AuthContext user instead of stale localStorage userId
        // --------------------------------------------------

        setUser(authUser);

        // --------------------------------------------------
        // Load employee record belonging to this user
        // GET /api/employees/user/{userId}
        // --------------------------------------------------

        console.log("Loading employee using authenticated user ID:", userId);

        const employeeResponse = await api.get(`/employees/user/${userId}`);

        console.log(
          "EMPLOYEE LEAVE - EMPLOYEE RESPONSE:",
          employeeResponse.data,
        );

        if (!employeeResponse.data) {
          throw new Error("Employee record was not found.");
        }

        setEmployee(employeeResponse.data);
      } catch (err) {
        console.error("Error loading employee:", err);

        console.error("Status:", err.response?.status);
        console.error("Response:", err.response?.data);

        if (err.response?.status === 404) {
          setError("Employee record was not found for the logged-in employee.");
        } else {
          setError(
            err.response?.data?.message || "Unable to load employee details.",
          );
        }

        setEmployee(null);
      } finally {
        setLoading(false);
      }
    };

    loadEmployee();
  }, [authUser, authLoading, isAuthenticated, navigate]);

  // ======================================================
  // LOAD LEAVE HISTORY
  // ======================================================

  const loadLeaveRequests = async () => {
    if (!employee?.id) {
      return;
    }

    try {
      setError("");

      console.log("Loading leave history for employee ID:", employee.id);

      const response = await api.get(`/leaves/employee/${employee.id}`);

      console.log("LEAVE HISTORY:", response.data);

      setLeaveRequests(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      console.error("Error loading leave requests:", err);

      setError(err.response?.data?.message || "Unable to load leave requests.");
    }
  };

  // ======================================================
  // LOAD HISTORY WHEN EMPLOYEE IS READY
  // ======================================================

  useEffect(() => {
    if (employee?.id) {
      loadLeaveRequests();
    }
  }, [employee]);

  // ======================================================
  // FORM CHANGE
  // ======================================================

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // ======================================================
  // APPLY LEAVE
  // ======================================================

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setMessage("");

    if (!employee?.id) {
      setError("Employee record not found.");
      return;
    }

    // --------------------------------------------------
    // VALIDATION
    // --------------------------------------------------

    if (!form.startDate || !form.endDate || !form.reason.trim()) {
      setError("Please fill in all leave details.");
      return;
    }

    if (form.endDate < form.startDate) {
      setError("End date cannot be before start date.");
      return;
    }

    try {
      setSubmitting(true);

      const data = {
        leaveType: form.leaveType,
        startDate: form.startDate,
        endDate: form.endDate,
        reason: form.reason.trim(),
      };

      console.log("SUBMITTING LEAVE:");
      console.log("Employee ID:", employee.id);
      console.log("Data:", data);

      await api.post(`/leaves/employee/${employee.id}`, data);

      setMessage("Leave request submitted successfully.");

      // --------------------------------------------------
      // RESET FORM
      // --------------------------------------------------

      setForm({
        leaveType: "CASUAL",
        startDate: "",
        endDate: "",
        reason: "",
      });

      // --------------------------------------------------
      // REFRESH HISTORY
      // --------------------------------------------------

      await loadLeaveRequests();
    } catch (err) {
      console.error("Error submitting leave:", err);

      console.error("Status:", err.response?.status);
      console.error("Response:", err.response?.data);

      setError(
        err.response?.data?.message || "Unable to submit leave request.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  // ======================================================
  // LOGOUT
  // ======================================================

  const handleLogout = () => {
    localStorage.clear();

    navigate("/login", {
      replace: true,
    });
  };

  // ======================================================
  // NAVIGATION
  // ======================================================

  const goToDashboard = () => {
    navigate("/employee");
  };

  const goToAttendance = () => {
    navigate("/employee/attendance");
  };

  const goToPayroll = () => {
    navigate("/employee/payroll");
  };

  const goToAnnouncements = () => {
    navigate("/employee/announcements");
  };

  // ======================================================
  // LOADING
  // ======================================================

  if (authLoading || loading) {
    return <div style={styles.loading}>Loading leave management...</div>;
  }

  // ======================================================
  // MAIN
  // ======================================================

  return (
    <div style={styles.app}>
      {/* ==================================================
          SIDEBAR
      ================================================== */}

      <aside style={styles.sidebar}>
        {/* LOGO */}

        <div style={styles.logoArea}>
          <div style={styles.logoIcon}>E</div>

          <div>
            <div style={styles.logoText}>Employee</div>

            <div style={styles.logoSubText}>Management</div>
          </div>
        </div>

        {/* MAIN MENU */}

        <div style={styles.menuTitle}>MAIN MENU</div>

        <nav>
          {/* DASHBOARD */}

          <button onClick={goToDashboard} style={styles.menuItem}>
            <span style={styles.menuIcon}>▦</span>

            <span>Dashboard</span>
          </button>

          {/* MY LEAVE */}

          <button
            style={{
              ...styles.menuItem,
              ...styles.menuItemActive,
            }}
          >
            <span style={styles.menuIcon}>▣</span>

            <span>My Leave</span>
          </button>

          {/* ATTENDANCE */}

          <button onClick={goToAttendance} style={styles.menuItem}>
            <span style={styles.menuIcon}>◷</span>

            <span>Attendance</span>
          </button>

          {/* PAYROLL */}

          <button onClick={goToPayroll} style={styles.menuItem}>
            <span style={styles.menuIcon}>₹</span>

            <span>Payroll</span>
          </button>

          {/* ANNOUNCEMENTS */}

          <button onClick={goToAnnouncements} style={styles.menuItem}>
            <span style={styles.menuIcon}>▰</span>

            <span>Announcements</span>
          </button>
        </nav>

        {/* SYSTEM */}

        <div style={styles.sidebarBottom}>
          <div style={styles.menuTitle}>SYSTEM</div>

          <button
            onClick={handleLogout}
            style={{
              ...styles.menuItem,
              color: "#ef4444",
            }}
          >
            <span style={styles.menuIcon}>↪</span>

            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* ==================================================
          MAIN AREA
      ================================================== */}

      <div style={styles.mainArea}>
        {/* ==================================================
            HEADER
        ================================================== */}

        <header style={styles.topHeader}>
          <div>
            <h2 style={styles.headerTitle}>My Leave</h2>

            <p style={styles.headerSubtitle}>
              Apply for leave and track your leave requests
            </p>
          </div>

          {/* PROFILE */}

          <div style={styles.headerRight}>
            <div style={styles.avatar}>
              {user?.firstName ? user.firstName.charAt(0).toUpperCase() : "U"}
            </div>

            <div>
              <div style={styles.profileName}>
                {user?.firstName || ""} {user?.lastName || ""}
              </div>

              <div style={styles.profileRole}>{user?.role || "EMPLOYEE"}</div>
            </div>
          </div>
        </header>

        {/* ==================================================
            CONTENT
        ================================================== */}

        <main style={styles.content}>
          {/* PAGE HEADER */}

          <div style={styles.pageHeader}>
            <div>
              <h1 style={styles.pageTitle}>Leave Management</h1>

              <p style={styles.pageSubtitle}>
                Apply for leave and view your leave history.
              </p>
            </div>

            <button onClick={loadLeaveRequests} style={styles.refreshButton}>
              ↻ Refresh
            </button>
          </div>

          {/* ERROR */}

          {error && <div style={styles.error}>{error}</div>}

          {/* SUCCESS */}

          {message && <div style={styles.success}>{message}</div>}

          {/* ==================================================
              APPLY LEAVE
          ================================================== */}

          <section style={styles.panel}>
            <div style={styles.panelHeader}>
              <div>
                <h2 style={styles.panelTitle}>Apply for Leave</h2>

                <p style={styles.panelSubtitle}>
                  Submit a new leave request for approval.
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit}>
              {/* FORM GRID */}

              <div style={styles.formGrid}>
                {/* LEAVE TYPE */}

                <div style={styles.formGroup}>
                  <label style={styles.label}>Leave Type</label>

                  <select
                    name="leaveType"
                    value={form.leaveType}
                    onChange={handleChange}
                    style={styles.input}
                  >
                    <option value="CASUAL">Casual Leave</option>

                    <option value="SICK">Sick Leave</option>

                    <option value="ANNUAL">Annual Leave</option>

                    <option value="MATERNITY">Maternity Leave</option>

                    <option value="PATERNITY">Paternity Leave</option>

                    <option value="UNPAID">Unpaid Leave</option>

                    <option value="OTHER">Other</option>
                  </select>
                </div>

                {/* START DATE */}

                <div style={styles.formGroup}>
                  <label style={styles.label}>Start Date</label>

                  <input
                    type="date"
                    name="startDate"
                    value={form.startDate}
                    onChange={handleChange}
                    style={styles.input}
                  />
                </div>

                {/* END DATE */}

                <div style={styles.formGroup}>
                  <label style={styles.label}>End Date</label>

                  <input
                    type="date"
                    name="endDate"
                    value={form.endDate}
                    onChange={handleChange}
                    style={styles.input}
                  />
                </div>
              </div>

              {/* REASON */}

              <div style={styles.formGroup}>
                <label style={styles.label}>Reason</label>

                <textarea
                  name="reason"
                  value={form.reason}
                  onChange={handleChange}
                  placeholder="Enter the reason for your leave..."
                  rows={4}
                  style={styles.textarea}
                />
              </div>

              {/* SUBMIT */}

              <button
                type="submit"
                disabled={submitting}
                style={{
                  ...styles.submitButton,
                  opacity: submitting ? 0.6 : 1,
                  cursor: submitting ? "not-allowed" : "pointer",
                }}
              >
                {submitting ? "Submitting..." : "Submit Leave Request"}
              </button>
            </form>
          </section>

          {/* ==================================================
              LEAVE HISTORY
          ================================================== */}

          <section style={styles.panel}>
            <div style={styles.panelHeader}>
              <div>
                <h2 style={styles.panelTitle}>My Leave History</h2>

                <p style={styles.panelSubtitle}>
                  View your submitted leave requests and their current status.
                </p>
              </div>
            </div>

            {/* NO REQUESTS */}

            {leaveRequests.length === 0 ? (
              <div style={styles.empty}>
                <div style={styles.emptyIcon}>▣</div>

                <h3>No Leave Requests</h3>

                <p>Your leave requests will appear here.</p>
              </div>
            ) : (
              <div style={styles.tableWrapper}>
                <table style={styles.table}>
                  <thead>
                    <tr>
                      <th style={styles.th}>Leave Type</th>

                      <th style={styles.th}>Start Date</th>

                      <th style={styles.th}>End Date</th>

                      <th style={styles.th}>Reason</th>

                      <th style={styles.th}>Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {leaveRequests.map((leave) => (
                      <tr key={leave.id}>
                        <td style={styles.td}>{leave.leaveType || "--"}</td>

                        <td style={styles.td}>{leave.startDate || "--"}</td>

                        <td style={styles.td}>{leave.endDate || "--"}</td>

                        <td style={styles.td}>{leave.reason || "--"}</td>

                        <td style={styles.td}>
                          <span
                            style={{
                              ...styles.status,

                              background:
                                leave.status === "APPROVED"
                                  ? "#dcfce7"
                                  : leave.status === "REJECTED"
                                    ? "#fee2e2"
                                    : leave.status === "CANCELLED"
                                      ? "#f1f5f9"
                                      : "#fef3c7",

                              color:
                                leave.status === "APPROVED"
                                  ? "#166534"
                                  : leave.status === "REJECTED"
                                    ? "#991b1b"
                                    : leave.status === "CANCELLED"
                                      ? "#475569"
                                      : "#92400e",
                            }}
                          >
                            {leave.status || "PENDING"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </main>
      </div>
    </div>
  );
}

// ======================================================
// STYLES
// ======================================================

const styles = {
  app: {
    minHeight: "100vh",
    display: "flex",
    background: "#f7f8fc",
    fontFamily: "Inter, Arial, Helvetica, sans-serif",
    color: "#1e293b",
  },

  sidebar: {
    width: "245px",
    minHeight: "100vh",
    background: "#ffffff",
    borderRight: "1px solid #e5e7eb",
    padding: "24px 16px",
    boxSizing: "border-box",
    position: "fixed",
    left: 0,
    top: 0,
    bottom: 0,
    display: "flex",
    flexDirection: "column",
  },

  logoArea: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    padding: "4px 10px 28px",
  },

  logoIcon: {
    width: "42px",
    height: "42px",
    borderRadius: "12px",
    background: "#5b21b6",
    color: "#ffffff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "22px",
    fontWeight: "800",
  },

  logoText: {
    fontSize: "17px",
    fontWeight: "800",
    color: "#111827",
  },

  logoSubText: {
    fontSize: "12px",
    color: "#94a3b8",
    marginTop: "2px",
  },

  menuTitle: {
    fontSize: "10px",
    fontWeight: "700",
    color: "#94a3b8",
    letterSpacing: "1px",
    padding: "0 12px",
    marginBottom: "8px",
    marginTop: "10px",
  },

  menuItem: {
    width: "100%",
    border: "none",
    background: "transparent",
    padding: "12px 14px",
    borderRadius: "9px",
    display: "flex",
    alignItems: "center",
    gap: "12px",
    color: "#64748b",
    fontSize: "14px",
    cursor: "pointer",
    textAlign: "left",
    marginBottom: "4px",
  },

  menuItemActive: {
    background: "#ede9fe",
    color: "#6d28d9",
    fontWeight: "700",
  },

  menuIcon: {
    width: "20px",
    textAlign: "center",
    fontSize: "17px",
  },

  sidebarBottom: {
    marginTop: "auto",
  },

  mainArea: {
    marginLeft: "245px",
    width: "calc(100% - 245px)",
    minHeight: "100vh",
  },

  topHeader: {
    minHeight: "76px",
    background: "#ffffff",
    borderBottom: "1px solid #e5e7eb",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "16px 32px",
    boxSizing: "border-box",
  },

  headerTitle: {
    margin: 0,
    fontSize: "18px",
    fontWeight: "800",
    color: "#111827",
  },

  headerSubtitle: {
    margin: "5px 0 0",
    color: "#94a3b8",
    fontSize: "11px",
  },

  headerRight: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },

  avatar: {
    width: "40px",
    height: "40px",
    borderRadius: "50%",
    background: "#7c3aed",
    color: "#ffffff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: "800",
  },

  profileName: {
    fontSize: "13px",
    fontWeight: "700",
    color: "#111827",
  },

  profileRole: {
    fontSize: "11px",
    color: "#94a3b8",
    marginTop: "2px",
  },

  content: {
    padding: "30px 32px",
    maxWidth: "1500px",
    margin: "0 auto",
  },

  pageHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "24px",
  },

  pageTitle: {
    margin: 0,
    fontSize: "28px",
    fontWeight: "800",
    color: "#111827",
  },

  pageSubtitle: {
    margin: "7px 0 0",
    color: "#94a3b8",
    fontSize: "13px",
  },

  panel: {
    background: "#ffffff",
    border: "1px solid #edf0f4",
    borderRadius: "12px",
    padding: "22px",
    marginBottom: "24px",
    boxShadow: "0 2px 8px rgba(15, 23, 42, 0.03)",
  },

  panelHeader: {
    marginBottom: "20px",
  },

  panelTitle: {
    margin: 0,
    fontSize: "17px",
    fontWeight: "800",
    color: "#111827",
  },

  panelSubtitle: {
    margin: "5px 0 0",
    fontSize: "11px",
    color: "#94a3b8",
  },

  formGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
    gap: "16px",
    marginBottom: "16px",
  },

  formGroup: {
    display: "flex",
    flexDirection: "column",
    gap: "7px",
    marginBottom: "16px",
  },

  label: {
    fontSize: "12px",
    fontWeight: "700",
    color: "#334155",
  },

  input: {
    width: "100%",
    boxSizing: "border-box",
    padding: "11px 12px",
    border: "1px solid #dbe1e8",
    borderRadius: "7px",
    fontSize: "13px",
    outline: "none",
  },

  textarea: {
    width: "100%",
    boxSizing: "border-box",
    padding: "11px 12px",
    border: "1px solid #dbe1e8",
    borderRadius: "7px",
    fontSize: "13px",
    resize: "vertical",
    fontFamily: "inherit",
    outline: "none",
  },

  submitButton: {
    background: "#6d28d9",
    color: "#ffffff",
    border: "none",
    padding: "11px 18px",
    borderRadius: "7px",
    fontSize: "12px",
    fontWeight: "700",
  },

  refreshButton: {
    background: "#6d28d9",
    color: "#ffffff",
    border: "none",
    padding: "9px 14px",
    borderRadius: "7px",
    cursor: "pointer",
    fontSize: "11px",
    fontWeight: "700",
  },

  tableWrapper: {
    width: "100%",
    overflowX: "auto",
  },

  table: {
    width: "100%",
    borderCollapse: "collapse",
  },

  th: {
    textAlign: "left",
    padding: "13px 12px",
    background: "#f8fafc",
    borderBottom: "1px solid #e5e7eb",
    color: "#64748b",
    fontSize: "11px",
    fontWeight: "700",
  },

  td: {
    padding: "14px 12px",
    borderBottom: "1px solid #f1f5f9",
    color: "#334155",
    fontSize: "12px",
  },

  status: {
    display: "inline-block",
    padding: "5px 9px",
    borderRadius: "12px",
    fontSize: "9px",
    fontWeight: "800",
  },

  error: {
    background: "#fef2f2",
    border: "1px solid #fecaca",
    color: "#b91c1c",
    padding: "12px 16px",
    borderRadius: "8px",
    marginBottom: "20px",
    fontSize: "13px",
  },

  success: {
    background: "#f0fdf4",
    border: "1px solid #bbf7d0",
    color: "#166534",
    padding: "12px 16px",
    borderRadius: "8px",
    marginBottom: "20px",
    fontSize: "13px",
  },

  loading: {
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    fontSize: "20px",
    color: "#64748b",
  },

  empty: {
    textAlign: "center",
    padding: "45px 20px",
    color: "#94a3b8",
  },

  emptyIcon: {
    width: "48px",
    height: "48px",
    borderRadius: "50%",
    background: "#f5f3ff",
    color: "#7c3aed",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    margin: "0 auto 12px",
    fontSize: "20px",
  },
};

export default EmployeeLeave;
