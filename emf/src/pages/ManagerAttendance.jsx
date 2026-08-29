import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/api";

function ManagerAttendance() {
  const navigate = useNavigate();

  const [manager, setManager] = useState(null);
  const [team, setTeam] = useState([]);
  const [attendance, setAttendance] = useState([]);

  const [selectedDate, setSelectedDate] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  // ==========================================
  // LOAD ATTENDANCE
  // ==========================================

  useEffect(() => {
    loadAttendance();
  }, []);

  const loadAttendance = async () => {
    try {
      setLoading(true);
      setRefreshing(true);
      setError("");

      const savedUser = localStorage.getItem("user");

      if (!savedUser) {
        navigate("/login");
        return;
      }

      const user = JSON.parse(savedUser);

      const userId = user.userId || user.id;

      if (!userId) {
        setError("Manager user ID was not found.");
        return;
      }

      // ==========================================
      // GET MANAGER EMPLOYEE RECORD
      // ==========================================

      const managerResponse = await api.get(`/employees/user/${userId}`);

      const managerEmployee = managerResponse.data;

      if (!managerEmployee) {
        setError("Manager employee record was not found.");
        return;
      }

      setManager(managerEmployee);

      // ==========================================
      // GET TEAM MEMBERS
      // ==========================================

      const teamResponse = await api.get(
        `/employees/manager/${managerEmployee.id}`,
      );

      const teamMembers = teamResponse.data || [];

      setTeam(teamMembers);

      // ==========================================
      // GET ATTENDANCE FOR TEAM
      // ==========================================

      if (teamMembers.length === 0) {
        setAttendance([]);
        return;
      }

      const attendanceResults = await Promise.all(
        teamMembers.map(async (employee) => {
          try {
            const response = await api.get(
              `/attendance/employee/${employee.id}`,
            );

            return (response.data || []).map((record) => ({
              ...record,
              employee,
            }));
          } catch (err) {
            console.error(
              `Error loading attendance for employee ${employee.id}:`,
              err,
            );

            return [];
          }
        }),
      );

      const allAttendance = attendanceResults.flat();

      // ==========================================
      // NEWEST FIRST
      // ==========================================

      allAttendance.sort((a, b) => {
        return new Date(b.attendanceDate) - new Date(a.attendanceDate);
      });

      setAttendance(allAttendance);
    } catch (err) {
      console.error("ERROR LOADING MANAGER ATTENDANCE:", err);

      if (err.response?.status === 404) {
        setError(
          "Manager employee record was not found. Please make sure the manager has an Employee record.",
        );
      } else {
        setError(
          err.response?.data?.message || "Unable to load team attendance.",
        );
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // ==========================================
  // FILTER BY DATE
  // ==========================================

  const filteredAttendance = useMemo(() => {
    if (!selectedDate) {
      return attendance;
    }

    return attendance.filter(
      (record) => record.attendanceDate === selectedDate,
    );
  }, [attendance, selectedDate]);

  // ==========================================
  // STATISTICS
  // ==========================================

  const presentCount = filteredAttendance.filter(
    (item) => item.status === "PRESENT",
  ).length;

  const lateCount = filteredAttendance.filter(
    (item) => item.status === "LATE",
  ).length;

  const absentCount = filteredAttendance.filter(
    (item) => item.status === "ABSENT",
  ).length;

  const leaveCount = filteredAttendance.filter(
    (item) => item.status === "ON_LEAVE",
  ).length;

  // ==========================================
  // FORMAT TIME
  // ==========================================

  const formatTime = (time) => {
    if (!time) {
      return "-";
    }

    return time.substring(0, 5);
  };

  // ==========================================
  // FORMAT DATE
  // ==========================================

  const formatDate = (date) => {
    if (!date) {
      return "-";
    }

    const parts = date.split("-");

    if (parts.length !== 3) {
      return date;
    }

    return `${parts[2]}-${parts[1]}-${parts[0]}`;
  };

  // ==========================================
  // STATUS STYLE
  // ==========================================

  const getStatusStyle = (status) => {
    switch (status) {
      case "PRESENT":
        return {
          background: "#dcfce7",
          color: "#15803d",
        };

      case "LATE":
        return {
          background: "#fef3c7",
          color: "#b45309",
        };

      case "ABSENT":
        return {
          background: "#fee2e2",
          color: "#dc2626",
        };

      case "HALF_DAY":
        return {
          background: "#e0e7ff",
          color: "#4338ca",
        };

      case "ON_LEAVE":
        return {
          background: "#fce7f3",
          color: "#be185d",
        };

      default:
        return {
          background: "#f1f5f9",
          color: "#475569",
        };
    }
  };

  // ==========================================
  // CLEAR DATE FILTER
  // ==========================================

  const clearDateFilter = () => {
    setSelectedDate("");
  };

  // ==========================================
  // LOADING
  // ==========================================

  if (loading) {
    return <div style={styles.loading}>Loading team attendance...</div>;
  }

  // ==========================================
  // ERROR
  // ==========================================

  if (error) {
    return (
      <div style={styles.errorPage}>
        <h2>Unable to Load Attendance</h2>

        <p>{error}</p>

        <button
          style={styles.primaryButton}
          onClick={() => navigate("/manager")}
        >
          Back to Dashboard
        </button>

        <button style={styles.secondaryButton} onClick={loadAttendance}>
          Try Again
        </button>
      </div>
    );
  }

  // ==========================================
  // MAIN PAGE
  // ==========================================

  return (
    <div style={styles.container}>
      {/* SIDEBAR */}

      <aside style={styles.sidebar}>
        <div style={styles.logo}>
          <div style={styles.logoIcon}>E</div>

          <div>
            <div style={styles.logoTitle}>Employee</div>

            <div style={styles.logoSubtitle}>Management</div>
          </div>
        </div>

        <div style={styles.menuTitle}>MAIN MENU</div>

        <button style={styles.menuItem} onClick={() => navigate("/manager")}>
          ▦ &nbsp; Dashboard
        </button>

        <button
          style={styles.menuItem}
          onClick={() => navigate("/manager/team")}
        >
          👥 &nbsp; My Team
        </button>

        <button
          style={{
            ...styles.menuItem,
            ...styles.activeMenu,
          }}
        >
          ◷ &nbsp; Attendance
        </button>

        <button
          style={styles.menuItem}
          onClick={() => navigate("/manager/leaves")}
        >
          ▣ &nbsp; Leave Requests
        </button>

        <button
          style={styles.menuItem}
          onClick={() => navigate("/manager/announcements")}
        >
          📢 &nbsp; Announcements
        </button>

        <div style={styles.bottom}>
          <div style={styles.menuTitle}>SYSTEM</div>

          <button
            style={styles.menuItem}
            onClick={() => {
              localStorage.clear();
              navigate("/login");
            }}
          >
            ↪ &nbsp; Logout
          </button>
        </div>
      </aside>

      {/* MAIN */}

      <div style={styles.main}>
        {/* HEADER */}

        <header style={styles.header}>
          <div>
            <h2 style={{ margin: 0 }}>Team Attendance</h2>

            <p style={styles.headerSubtitle}>Monitor your team's attendance</p>
          </div>

          <div style={styles.userBox}>
            <div style={styles.avatar}>
              {manager?.user?.firstName
                ? manager.user.firstName.charAt(0).toUpperCase()
                : "M"}
            </div>

            <div>
              <strong>
                {manager?.user?.firstName} {manager?.user?.lastName}
              </strong>

              <small>MANAGER</small>
            </div>
          </div>
        </header>

        {/* CONTENT */}

        <main style={styles.content}>
          <div style={styles.pageTop}>
            <div>
              <h1 style={{ marginBottom: "5px" }}>Team Attendance</h1>

              <p style={styles.subtitle}>
                Attendance records for employees assigned to you.
              </p>
            </div>

            <button
              style={styles.backButton}
              onClick={() => navigate("/manager")}
            >
              ← Back to Dashboard
            </button>
          </div>

          {/* STAT CARDS */}

          <div style={styles.stats}>
            <div style={styles.statCard}>
              <div style={styles.statIcon}>👥</div>

              <div>
                <span>Total Team Members</span>

                <strong>{team.length}</strong>
              </div>
            </div>

            <div style={styles.statCard}>
              <div style={styles.statIcon}>📋</div>

              <div>
                <span>Attendance Records</span>

                <strong>{filteredAttendance.length}</strong>
              </div>
            </div>

            <div style={styles.statCard}>
              <div style={styles.statIcon}>✅</div>

              <div>
                <span>Present</span>

                <strong>{presentCount}</strong>
              </div>
            </div>

            <div style={styles.statCard}>
              <div style={styles.statIcon}>⚠️</div>

              <div>
                <span>Late</span>

                <strong>{lateCount}</strong>
              </div>
            </div>
          </div>

          {/* FILTER */}

          <section style={styles.filterCard}>
            <div>
              <label style={styles.filterLabel}>Filter by Date</label>

              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                style={styles.dateInput}
              />
            </div>

            <div style={styles.filterButtons}>
              {selectedDate && (
                <button style={styles.clearButton} onClick={clearDateFilter}>
                  Clear Filter
                </button>
              )}

              <button
                style={styles.refreshButton}
                onClick={loadAttendance}
                disabled={refreshing}
              >
                {refreshing ? "Refreshing..." : "↻ Refresh"}
              </button>
            </div>
          </section>

          {/* EXTRA STATISTICS */}

          <div style={styles.smallStats}>
            <div>
              <span>Absent</span>
              <strong>{absentCount}</strong>
            </div>

            <div>
              <span>On Leave</span>
              <strong>{leaveCount}</strong>
            </div>

            <div>
              <span>Showing</span>
              <strong>{filteredAttendance.length}</strong>
            </div>
          </div>

          {/* ATTENDANCE TABLE */}

          <section style={styles.tableCard}>
            <div style={styles.tableHeader}>
              <div>
                <h2>Attendance Records</h2>

                <p>Complete attendance history of your team</p>
              </div>
            </div>

            {filteredAttendance.length === 0 ? (
              <div style={styles.empty}>
                <div style={styles.emptyIcon}>👥</div>

                <h2>No Attendance Records</h2>

                <p>
                  {selectedDate
                    ? `There are no attendance records for ${formatDate(
                        selectedDate,
                      )}.`
                    : "Your team currently has no attendance records."}
                </p>

                {team.length === 0 && (
                  <p style={{ color: "#94a3b8" }}>
                    There are currently no employees assigned to you.
                  </p>
                )}
              </div>
            ) : (
              <div style={styles.tableWrapper}>
                <table style={styles.table}>
                  <thead>
                    <tr>
                      <th>Employee</th>
                      <th>Employee Code</th>
                      <th>Date</th>
                      <th>Clock In</th>
                      <th>Clock Out</th>
                      <th>Status</th>
                      <th>Remarks</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredAttendance.map((record) => {
                      const employee = record.employee;

                      const employeeUser = employee?.user;

                      return (
                        <tr key={record.id}>
                          <td>
                            <div style={styles.employeeCell}>
                              <div style={styles.smallAvatar}>
                                {employeeUser?.firstName
                                  ? employeeUser.firstName
                                      .charAt(0)
                                      .toUpperCase()
                                  : "E"}
                              </div>

                              <div>
                                <strong>
                                  {employeeUser?.firstName}{" "}
                                  {employeeUser?.lastName}
                                </strong>

                                <small>{employeeUser?.email}</small>
                              </div>
                            </div>
                          </td>

                          <td>{employee?.employeeCode || "-"}</td>

                          <td>{formatDate(record.attendanceDate)}</td>

                          <td>{formatTime(record.clockIn)}</td>

                          <td>{formatTime(record.clockOut)}</td>

                          <td>
                            <span
                              style={{
                                ...styles.status,
                                ...getStatusStyle(record.status),
                              }}
                            >
                              {record.status || "-"}
                            </span>
                          </td>

                          <td>{record.remarks || "-"}</td>
                        </tr>
                      );
                    })}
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
    fontSize: "20px",
    color: "#475569",
  },

  logoSubtitle: {
    fontSize: "12px",
    color: "#94a3b8",
  },

  menuTitle: {
    fontSize: "10px",
    color: "#94a3b8",
    fontWeight: "bold",
    margin: "15px 10px 8px",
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
  },

  header: {
    background: "#ffffff",
    borderBottom: "1px solid #e5e7eb",
    padding: "20px 35px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },

  headerSubtitle: {
    margin: "6px 0 0",
    color: "#94a3b8",
  },

  userBox: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },

  avatar: {
    width: "44px",
    height: "44px",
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

  pageTop: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "25px",
  },

  subtitle: {
    color: "#94a3b8",
    fontSize: "16px",
  },

  backButton: {
    background: "white",
    color: "#6d28d9",
    border: "1px solid #ddd6fe",
    padding: "11px 18px",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "bold",
  },

  stats: {
    display: "grid",
    gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
    gap: "18px",
    marginBottom: "25px",
  },

  statCard: {
    background: "white",
    border: "1px solid #e5e7eb",
    borderRadius: "12px",
    padding: "20px",
    display: "flex",
    alignItems: "center",
    gap: "15px",
  },

  statIcon: {
    width: "50px",
    height: "50px",
    borderRadius: "10px",
    background: "#ede9fe",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "24px",
  },

  filterCard: {
    background: "white",
    border: "1px solid #e5e7eb",
    borderRadius: "12px",
    padding: "20px",
    marginBottom: "18px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "end",
    gap: "20px",
  },

  filterLabel: {
    display: "block",
    fontWeight: "bold",
    color: "#475569",
    marginBottom: "8px",
  },

  dateInput: {
    padding: "10px 12px",
    border: "1px solid #cbd5e1",
    borderRadius: "7px",
    fontSize: "14px",
  },

  filterButtons: {
    display: "flex",
    gap: "10px",
  },

  clearButton: {
    background: "#f1f5f9",
    color: "#475569",
    border: "1px solid #cbd5e1",
    padding: "10px 16px",
    borderRadius: "7px",
    cursor: "pointer",
  },

  refreshButton: {
    background: "#6d28d9",
    color: "white",
    border: "none",
    padding: "10px 16px",
    borderRadius: "7px",
    cursor: "pointer",
    fontWeight: "bold",
  },

  smallStats: {
    display: "grid",
    gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
    gap: "18px",
    marginBottom: "25px",
  },

  tableCard: {
    background: "white",
    border: "1px solid #e5e7eb",
    borderRadius: "12px",
    overflow: "hidden",
  },

  tableHeader: {
    padding: "22px 25px",
    borderBottom: "1px solid #e5e7eb",
  },

  tableWrapper: {
    overflowX: "auto",
  },

  table: {
    width: "100%",
    borderCollapse: "collapse",
    minWidth: "1000px",
  },

  employeeCell: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },

  smallAvatar: {
    width: "36px",
    height: "36px",
    borderRadius: "50%",
    background: "#ede9fe",
    color: "#6d28d9",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: "bold",
  },

  status: {
    padding: "6px 10px",
    borderRadius: "20px",
    fontSize: "12px",
    fontWeight: "bold",
    display: "inline-block",
  },

  empty: {
    padding: "80px 20px",
    textAlign: "center",
    color: "#64748b",
  },

  emptyIcon: {
    fontSize: "50px",
    marginBottom: "15px",
  },

  loading: {
    height: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "18px",
  },

  errorPage: {
    height: "100vh",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: "10px",
  },

  primaryButton: {
    background: "#6d28d9",
    color: "white",
    border: "none",
    padding: "11px 20px",
    borderRadius: "7px",
    cursor: "pointer",
  },

  secondaryButton: {
    background: "white",
    color: "#6d28d9",
    border: "1px solid #ddd6fe",
    padding: "11px 20px",
    borderRadius: "7px",
    cursor: "pointer",
  },
};

export default ManagerAttendance;
