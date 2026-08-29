import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/api";

function ManagerTeam() {
  const navigate = useNavigate();

  const [team, setTeam] = useState([]);
  const [manager, setManager] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ==========================================
  // LOAD MANAGER'S TEAM
  // ==========================================

  useEffect(() => {
    const loadTeam = async () => {
      try {
        setLoading(true);
        setError("");

        // ==========================================
        // GET LOGGED-IN USER FROM LOCAL STORAGE
        // ==========================================

        const savedUser = localStorage.getItem("user");

        if (!savedUser) {
          navigate("/login");
          return;
        }

        let user;

        try {
          user = JSON.parse(savedUser);
        } catch (parseError) {
          console.error("ERROR PARSING SAVED USER:", parseError);

          localStorage.removeItem("user");
          navigate("/login");
          return;
        }

        // ==========================================
        // GET USER ID
        // ==========================================
        // AuthContext normalizes the backend user:
        //
        // id = userData.id ?? userData.userId
        //
        // But we support both formats here.
        // ==========================================

        const userId = user.userId || user.id;

        if (!userId) {
          setError("Manager user ID was not found.");
          return;
        }

        // ==========================================
        // CHECK ROLE
        // ==========================================

        const userRole = String(user.role || "").toUpperCase();

        if (userRole !== "MANAGER") {
          setError("You are not authorized to view the manager team.");
          return;
        }

        // ==========================================
        // STEP 1:
        // Get employee record linked to manager user
        // ==========================================

        const managerResponse = await api.get(`/employees/user/${userId}`);

        const managerEmployee = managerResponse.data;

        if (!managerEmployee) {
          setError("Manager employee record was not found.");
          return;
        }

        setManager(managerEmployee);

        // ==========================================
        // CHECK MANAGER EMPLOYEE ID
        // ==========================================

        if (!managerEmployee.id) {
          setError("Manager employee ID was not found.");
          return;
        }

        // ==========================================
        // STEP 2:
        // Get employees assigned to this manager
        // ==========================================

        const teamResponse = await api.get(
          `/employees/manager/${managerEmployee.id}`,
        );

        const teamMembers = teamResponse.data || [];

        setTeam(teamMembers);
      } catch (err) {
        console.error("ERROR LOADING TEAM:", err);

        if (err.response?.status === 404) {
          setError(
            "Manager employee record was not found. Please make sure the manager has an Employee record.",
          );
        } else {
          const message =
            err.response?.data?.message ||
            err.response?.data ||
            "Unable to load your team.";

          setError(message);
        }
      } finally {
        setLoading(false);
      }
    };

    loadTeam();
  }, [navigate]);

  // ==========================================
  // LOGOUT
  // ==========================================

  const handleLogout = () => {
    localStorage.clear();
    navigate("/login");
  };

  // ==========================================
  // BACK TO DASHBOARD
  // ==========================================

  const handleBack = () => {
    navigate("/manager");
  };

  // ==========================================
  // NAVIGATION
  // ==========================================

  const goToAttendance = () => {
    navigate("/manager/attendance");
  };

  const goToLeaveRequests = () => {
    navigate("/manager/leaves");
  };

  // ==========================================
  // LOADING
  // ==========================================

  if (loading) {
    return (
      <div style={styles.centerPage}>
        <h2>Loading your team...</h2>
      </div>
    );
  }

  // ==========================================
  // ERROR
  // ==========================================

  if (error) {
    return (
      <div style={styles.centerPage}>
        <div style={styles.errorBox}>
          <h2>Unable to Load Team</h2>

          <p>{error}</p>

          <button onClick={handleBack} style={styles.primaryButton}>
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  // ==========================================
  // PAGE
  // ==========================================

  return (
    <div style={styles.container}>
      {/* ========================================
          SIDEBAR
      ======================================== */}

      <aside style={styles.sidebar}>
        {/* LOGO */}

        <div style={styles.logo}>
          <div style={styles.logoIcon}>E</div>

          <div>
            <div style={styles.logoTitle}>Employee</div>

            <div style={styles.logoSubtitle}>Management</div>
          </div>
        </div>

        {/* MAIN MENU */}

        <div style={styles.menuTitle}>MAIN MENU</div>

        {/* DASHBOARD */}

        <button style={styles.menuItem} onClick={() => navigate("/manager")}>
          ▦ &nbsp; Dashboard
        </button>

        {/* MY TEAM */}

        <button
          style={{
            ...styles.menuItem,
            ...styles.activeMenu,
          }}
        >
          👥 &nbsp; My Team
        </button>

        {/* ATTENDANCE */}

        <button style={styles.menuItem} onClick={goToAttendance}>
          ◷ &nbsp; Attendance
        </button>

        {/* LEAVE REQUESTS */}

        <button style={styles.menuItem} onClick={goToLeaveRequests}>
          ▣ &nbsp; Leave Requests
        </button>

        {/* ANNOUNCEMENTS */}

        <button
          style={styles.menuItem}
          onClick={() => navigate("/manager/announcements")}
        >
          📢 &nbsp; Announcements
        </button>

        {/* SYSTEM */}

        <div style={styles.bottom}>
          <div style={styles.menuTitle}>SYSTEM</div>

          <button style={styles.menuItem} onClick={handleLogout}>
            ↪ &nbsp; Logout
          </button>
        </div>
      </aside>

      {/* ========================================
          MAIN
      ======================================== */}

      <div style={styles.main}>
        {/* HEADER */}

        <header style={styles.header}>
          <div>
            <h2 style={styles.headerTitle}>My Team</h2>

            <p style={styles.headerSubtitle}>
              Manage employees assigned to you
            </p>
          </div>

          <div style={styles.userBox}>
            <div style={styles.avatar}>
              {manager?.user?.firstName
                ? manager.user.firstName.charAt(0).toUpperCase()
                : "M"}
            </div>

            <div>
              <strong>
                {manager?.user?.firstName || "Manager"}{" "}
                {manager?.user?.lastName || ""}
              </strong>

              <small>MANAGER</small>
            </div>
          </div>
        </header>

        {/* ========================================
            CONTENT
        ======================================== */}

        <main style={styles.content}>
          {/* TOP SECTION */}

          <div style={styles.topSection}>
            <div>
              <h1 style={styles.pageTitle}>My Team</h1>

              <p style={styles.subtitle}>Employees assigned to you</p>
            </div>

            <button onClick={handleBack} style={styles.backButton}>
              ← Back to Dashboard
            </button>
          </div>

          {/* ========================================
              TEAM COUNT
          ======================================== */}

          <div style={styles.summaryCard}>
            <div style={styles.summaryIcon}>👥</div>

            <div>
              <div style={styles.summaryLabel}>Total Team Members</div>

              <div style={styles.summaryNumber}>{team.length}</div>
            </div>
          </div>

          {/* ========================================
              EMPTY TEAM
          ======================================== */}

          {team.length === 0 ? (
            <div style={styles.emptyCard}>
              <div style={styles.emptyIcon}>👥</div>

              <h2>No Team Members</h2>

              <p>There are currently no employees assigned to you.</p>
            </div>
          ) : (
            /* ========================================
               TEAM TABLE
            ======================================== */

            <div style={styles.tableCard}>
              <div style={styles.tableHeader}>
                <h2>Team Members</h2>

                <span style={styles.countBadge}>{team.length} Employees</span>
              </div>

              <div style={styles.tableWrapper}>
                <table style={styles.table}>
                  <thead>
                    <tr>
                      <th style={styles.th}>Employee Code</th>

                      <th style={styles.th}>Name</th>

                      <th style={styles.th}>Email</th>

                      <th style={styles.th}>Department</th>

                      <th style={styles.th}>Designation</th>

                      <th style={styles.th}>Phone</th>

                      <th style={styles.th}>Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {team.map((employee) => (
                      <tr key={employee.id}>
                        {/* EMPLOYEE CODE */}

                        <td style={styles.td}>
                          <strong>{employee.employeeCode || "-"}</strong>
                        </td>

                        {/* NAME */}

                        <td style={styles.td}>
                          <div style={styles.employeeName}>
                            <div style={styles.smallAvatar}>
                              {employee.user?.firstName
                                ? employee.user.firstName
                                    .charAt(0)
                                    .toUpperCase()
                                : "E"}
                            </div>

                            <div>
                              <strong>
                                {employee.user?.firstName || ""}{" "}
                                {employee.user?.lastName || ""}
                              </strong>
                            </div>
                          </div>
                        </td>

                        {/* EMAIL */}

                        <td style={styles.td}>{employee.user?.email || "-"}</td>

                        {/* DEPARTMENT */}

                        <td style={styles.td}>
                          {employee.department?.name || "-"}
                        </td>

                        {/* DESIGNATION */}

                        <td style={styles.td}>{employee.designation || "-"}</td>

                        {/* PHONE */}

                        <td style={styles.td}>{employee.phone || "-"}</td>

                        {/* STATUS */}

                        <td style={styles.td}>
                          <span
                            style={
                              employee.active
                                ? styles.activeBadge
                                : styles.inactiveBadge
                            }
                          >
                            {employee.active ? "ACTIVE" : "INACTIVE"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </main>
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
    background: "#f7f8fc",
    display: "flex",
    fontFamily: "Arial, sans-serif",
  },

  sidebar: {
    width: "245px",
    background: "#ffffff",
    borderRight: "1px solid #e5e7eb",
    padding: "25px 16px",
    position: "fixed",
    top: 0,
    bottom: 0,
    left: 0,
  },

  logo: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    marginBottom: "35px",
  },

  logoIcon: {
    width: "42px",
    height: "42px",
    borderRadius: "10px",
    background: "#6d28d9",
    color: "white",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: "bold",
    fontSize: "22px",
  },

  logoTitle: {
    fontWeight: "bold",
    fontSize: "18px",
    color: "#334155",
  },

  logoSubtitle: {
    fontSize: "12px",
    color: "#94a3b8",
    marginTop: "4px",
  },

  menuTitle: {
    fontSize: "10px",
    color: "#94a3b8",
    fontWeight: "bold",
    margin: "15px 10px 8px",
    letterSpacing: "1px",
  },

  menuItem: {
    width: "100%",
    border: "none",
    background: "transparent",
    padding: "12px",
    borderRadius: "8px",
    textAlign: "left",
    cursor: "pointer",
    color: "#64748b",
    marginBottom: "5px",
    fontSize: "15px",
  },

  activeMenu: {
    background: "#ede9fe",
    color: "#6d28d9",
    fontWeight: "bold",
  },

  bottom: {
    position: "absolute",
    bottom: "25px",
    left: "16px",
    right: "16px",
  },

  main: {
    marginLeft: "245px",
    width: "calc(100% - 245px)",
    minHeight: "100vh",
  },

  header: {
    background: "#ffffff",
    borderBottom: "1px solid #e5e7eb",
    padding: "20px 35px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },

  headerTitle: {
    margin: 0,
    fontSize: "26px",
  },

  headerSubtitle: {
    margin: "8px 0 0",
    color: "#94a3b8",
  },

  userBox: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },

  avatar: {
    width: "42px",
    height: "42px",
    borderRadius: "50%",
    background: "#7c3aed",
    color: "white",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: "bold",
    fontSize: "18px",
  },

  content: {
    padding: "35px",
  },

  topSection: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },

  pageTitle: {
    margin: 0,
    fontSize: "32px",
  },

  subtitle: {
    color: "#94a3b8",
    marginTop: "8px",
  },

  backButton: {
    background: "#ffffff",
    color: "#6d28d9",
    border: "1px solid #ddd6fe",
    padding: "10px 18px",
    borderRadius: "7px",
    cursor: "pointer",
    fontWeight: "600",
  },

  summaryCard: {
    marginTop: "25px",
    background: "#ffffff",
    border: "1px solid #e5e7eb",
    borderRadius: "12px",
    padding: "22px",
    display: "flex",
    alignItems: "center",
    gap: "18px",
    width: "280px",
  },

  summaryIcon: {
    width: "50px",
    height: "50px",
    borderRadius: "10px",
    background: "#ede9fe",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "25px",
  },

  summaryLabel: {
    color: "#64748b",
    fontSize: "14px",
  },

  summaryNumber: {
    fontSize: "28px",
    fontWeight: "bold",
    color: "#1e293b",
    marginTop: "4px",
  },

  tableCard: {
    marginTop: "25px",
    background: "#ffffff",
    border: "1px solid #e5e7eb",
    borderRadius: "12px",
    overflow: "hidden",
  },

  tableHeader: {
    padding: "20px 22px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottom: "1px solid #e5e7eb",
  },

  countBadge: {
    background: "#ede9fe",
    color: "#6d28d9",
    padding: "7px 12px",
    borderRadius: "20px",
    fontSize: "13px",
    fontWeight: "600",
  },

  tableWrapper: {
    overflowX: "auto",
  },

  table: {
    width: "100%",
    borderCollapse: "collapse",
    minWidth: "900px",
  },

  th: {
    textAlign: "left",
    padding: "14px 18px",
    background: "#f8fafc",
    color: "#64748b",
    fontSize: "13px",
    borderBottom: "1px solid #e5e7eb",
  },

  td: {
    padding: "15px 18px",
    borderBottom: "1px solid #f1f5f9",
    color: "#334155",
    fontSize: "14px",
  },

  employeeName: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },

  smallAvatar: {
    width: "34px",
    height: "34px",
    borderRadius: "50%",
    background: "#ede9fe",
    color: "#6d28d9",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: "bold",
  },

  activeBadge: {
    background: "#dcfce7",
    color: "#15803d",
    padding: "5px 10px",
    borderRadius: "15px",
    fontSize: "11px",
    fontWeight: "bold",
  },

  inactiveBadge: {
    background: "#fee2e2",
    color: "#b91c1c",
    padding: "5px 10px",
    borderRadius: "15px",
    fontSize: "11px",
    fontWeight: "bold",
  },

  emptyCard: {
    marginTop: "25px",
    background: "#ffffff",
    border: "1px solid #e5e7eb",
    borderRadius: "12px",
    padding: "60px",
    textAlign: "center",
    color: "#64748b",
  },

  emptyIcon: {
    fontSize: "45px",
  },

  centerPage: {
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    background: "#f7f8fc",
  },

  errorBox: {
    background: "#ffffff",
    padding: "35px",
    borderRadius: "12px",
    textAlign: "center",
    boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
    maxWidth: "500px",
  },

  primaryButton: {
    marginTop: "15px",
    background: "#6d28d9",
    color: "#ffffff",
    border: "none",
    padding: "11px 20px",
    borderRadius: "7px",
    cursor: "pointer",
    fontWeight: "600",
  },
};

export default ManagerTeam;
