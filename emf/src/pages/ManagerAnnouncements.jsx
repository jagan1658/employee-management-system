import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/api";

function ManagerAnnouncements() {
  const navigate = useNavigate();

  const [manager, setManager] = useState(null);
  const [announcements, setAnnouncements] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ==========================================
  // LOAD ANNOUNCEMENTS
  // ==========================================

  const loadAnnouncements = async () => {
    try {
      setLoading(true);
      setError("");

      // Get logged-in user
      const savedUser = localStorage.getItem("user");

      if (!savedUser) {
        navigate("/login");
        return;
      }

      const user = JSON.parse(savedUser);

      const userId = user.userId || user.id;

      if (!userId) {
        setError("User ID was not found.");
        return;
      }

      // ==========================================
      // LOAD MANAGER EMPLOYEE RECORD
      // ==========================================

      try {
        const managerResponse = await api.get(`/employees/user/${userId}`);

        setManager(managerResponse.data);
      } catch (managerError) {
        console.error("Unable to load manager employee record:", managerError);
      }

      // ==========================================
      // LOAD PUBLISHED ANNOUNCEMENTS
      // ==========================================

      const response = await api.get("/announcements/published");

      setAnnouncements(response.data || []);
    } catch (err) {
      console.error("ERROR LOADING ANNOUNCEMENTS:", err);

      setError(err.response?.data?.message || "Unable to load announcements.");
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // INITIAL LOAD
  // ==========================================

  useEffect(() => {
    loadAnnouncements();
  }, []);

  // ==========================================
  // FORMAT DATE
  // ==========================================

  const formatDate = (date) => {
    if (!date) {
      return "-";
    }

    try {
      return new Date(date).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
    } catch {
      return date;
    }
  };

  // ==========================================
  // LOADING
  // ==========================================

  if (loading) {
    return <div style={styles.loading}>Loading announcements...</div>;
  }

  // ==========================================
  // MAIN PAGE
  // ==========================================

  return (
    <div style={styles.app}>
      {/* ======================================
          SIDEBAR
      ======================================= */}

      <aside style={styles.sidebar}>
        {/* LOGO */}

        <div style={styles.logoArea}>
          <div style={styles.logoIcon}>E</div>

          <div>
            <div style={styles.logoTitle}>Employee</div>

            <div style={styles.logoSubtitle}>Management</div>
          </div>
        </div>

        {/* MENU */}

        <div style={styles.menuTitle}>MAIN MENU</div>

        <nav>
          {/* DASHBOARD */}

          <button style={styles.menuItem} onClick={() => navigate("/manager")}>
            <span style={styles.menuIcon}>▦</span>

            <span>Dashboard</span>
          </button>

          {/* MY TEAM */}

          <button
            style={styles.menuItem}
            onClick={() => navigate("/manager/team")}
          >
            <span style={styles.menuIcon}>👥</span>

            <span>My Team</span>
          </button>

          {/* ATTENDANCE */}

          <button
            style={styles.menuItem}
            onClick={() => navigate("/manager/attendance")}
          >
            <span style={styles.menuIcon}>◷</span>

            <span>Attendance</span>
          </button>

          {/* LEAVE */}

          <button
            style={styles.menuItem}
            onClick={() => navigate("/manager/leave")}
          >
            <span style={styles.menuIcon}>▣</span>

            <span>Leave Requests</span>
          </button>

          {/* ANNOUNCEMENTS */}

          <button
            style={{
              ...styles.menuItem,
              ...styles.activeMenu,
            }}
          >
            <span style={styles.menuIcon}>📢</span>

            <span>Announcements</span>
          </button>
        </nav>

        {/* BOTTOM */}

        <div style={styles.bottom}>
          <div style={styles.menuTitle}>SYSTEM</div>

          <button
            style={styles.menuItem}
            onClick={() => {
              localStorage.clear();
              navigate("/login");
            }}
          >
            <span style={styles.menuIcon}>↪</span>

            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* ======================================
          MAIN
      ======================================= */}

      <div style={styles.main}>
        {/* HEADER */}

        <header style={styles.header}>
          <div>
            <h2 style={styles.headerTitle}>Announcements</h2>

            <p style={styles.headerSubtitle}>
              View important company announcements
            </p>
          </div>

          <div style={styles.userBox}>
            <div style={styles.avatar}>
              {manager?.user?.firstName
                ? manager.user.firstName.charAt(0).toUpperCase()
                : "M"}
            </div>

            <div>
              <div style={styles.profileName}>
                {manager?.user?.firstName || "Manager"}{" "}
                {manager?.user?.lastName || ""}
              </div>

              <div style={styles.profileRole}>MANAGER</div>
            </div>
          </div>
        </header>

        {/* CONTENT */}

        <main style={styles.content}>
          {/* PAGE HEADER */}

          <div style={styles.pageTop}>
            <div>
              <h1 style={styles.pageTitle}>Company Announcements</h1>

              <p style={styles.subtitle}>
                Stay updated with the latest announcements from the company.
              </p>
            </div>

            <button style={styles.refreshButton} onClick={loadAnnouncements}>
              ↻ Refresh
            </button>
          </div>

          {/* ERROR */}

          {error && <div style={styles.error}>{error}</div>}

          {/* STATISTICS */}

          <div style={styles.stats}>
            <div style={styles.statCard}>
              <div style={styles.statIcon}>📢</div>

              <div>
                <div style={styles.statLabel}>PUBLISHED ANNOUNCEMENTS</div>

                <div style={styles.statNumber}>{announcements.length}</div>
              </div>
            </div>
          </div>

          {/* ANNOUNCEMENTS */}

          {announcements.length === 0 ? (
            <section style={styles.emptyCard}>
              <div style={styles.emptyIcon}>📢</div>

              <h2 style={styles.emptyTitle}>No Announcements</h2>

              <p style={styles.emptyText}>
                There are currently no published announcements.
              </p>
            </section>
          ) : (
            <div style={styles.announcementList}>
              {announcements.map((announcement) => (
                <article key={announcement.id} style={styles.announcementCard}>
                  <div style={styles.announcementIcon}>📢</div>

                  <div style={styles.announcementContent}>
                    <div style={styles.announcementTop}>
                      <h2 style={styles.announcementTitle}>
                        {announcement.title}
                      </h2>

                      <span style={styles.publishedBadge}>PUBLISHED</span>
                    </div>

                    <p style={styles.announcementText}>
                      {announcement.content}
                    </p>

                    <div style={styles.announcementFooter}>
                      <span>📅 {formatDate(announcement.createdAt)}</span>

                      {announcement.createdBy && (
                        <span>
                          👤 {announcement.createdBy.firstName || ""}{" "}
                          {announcement.createdBy.lastName || ""}
                        </span>
                      )}
                    </div>
                  </div>
                </article>
              ))}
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
    background: "#6d28d9",
    color: "#ffffff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "22px",
    fontWeight: "800",
  },

  logoTitle: {
    fontSize: "17px",
    fontWeight: "800",
    color: "#111827",
  },

  logoSubtitle: {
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

  activeMenu: {
    background: "#ede9fe",
    color: "#6d28d9",
    fontWeight: "700",
  },

  menuIcon: {
    width: "20px",
    textAlign: "center",
    fontSize: "17px",
  },

  bottom: {
    marginTop: "auto",
  },

  main: {
    marginLeft: "245px",
    width: "calc(100% - 245px)",
    minHeight: "100vh",
  },

  header: {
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

  userBox: {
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
    fontSize: "10px",
    color: "#94a3b8",
    marginTop: "2px",
  },

  content: {
    padding: "32px",
    maxWidth: "1500px",
    margin: "0 auto",
  },

  pageTop: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: "24px",
  },

  pageTitle: {
    margin: 0,
    fontSize: "28px",
    fontWeight: "800",
    color: "#111827",
  },

  subtitle: {
    margin: "7px 0 0",
    color: "#94a3b8",
    fontSize: "13px",
  },

  refreshButton: {
    border: "none",
    background: "#6d28d9",
    color: "#ffffff",
    padding: "10px 16px",
    borderRadius: "7px",
    cursor: "pointer",
    fontSize: "12px",
    fontWeight: "700",
  },

  error: {
    background: "#fef2f2",
    border: "1px solid #fecaca",
    color: "#b91c1c",
    padding: "13px 16px",
    borderRadius: "8px",
    marginBottom: "20px",
    fontSize: "13px",
  },

  stats: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
    gap: "18px",
    marginBottom: "24px",
  },

  statCard: {
    background: "#ffffff",
    border: "1px solid #edf0f4",
    borderRadius: "12px",
    padding: "20px",
    display: "flex",
    alignItems: "center",
    gap: "16px",
    boxShadow: "0 2px 8px rgba(15, 23, 42, 0.03)",
  },

  statIcon: {
    width: "48px",
    height: "48px",
    borderRadius: "12px",
    background: "#ede9fe",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "22px",
  },

  statLabel: {
    fontSize: "10px",
    fontWeight: "700",
    color: "#94a3b8",
    letterSpacing: "0.5px",
  },

  statNumber: {
    marginTop: "4px",
    fontSize: "25px",
    fontWeight: "800",
    color: "#111827",
  },

  announcementList: {
    display: "flex",
    flexDirection: "column",
    gap: "18px",
  },

  announcementCard: {
    background: "#ffffff",
    border: "1px solid #edf0f4",
    borderRadius: "12px",
    padding: "22px",
    display: "flex",
    gap: "18px",
    boxShadow: "0 2px 8px rgba(15, 23, 42, 0.03)",
  },

  announcementIcon: {
    width: "48px",
    height: "48px",
    minWidth: "48px",
    borderRadius: "12px",
    background: "#f5f3ff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "22px",
  },

  announcementContent: {
    flex: 1,
  },

  announcementTop: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "12px",
  },

  announcementTitle: {
    margin: 0,
    fontSize: "18px",
    fontWeight: "800",
    color: "#111827",
  },

  publishedBadge: {
    background: "#dcfce7",
    color: "#166534",
    padding: "5px 9px",
    borderRadius: "12px",
    fontSize: "9px",
    fontWeight: "800",
    whiteSpace: "nowrap",
  },

  announcementText: {
    margin: "12px 0 16px",
    fontSize: "13px",
    lineHeight: "1.7",
    color: "#475569",
    whiteSpace: "pre-wrap",
  },

  announcementFooter: {
    display: "flex",
    gap: "20px",
    flexWrap: "wrap",
    fontSize: "11px",
    color: "#94a3b8",
  },

  emptyCard: {
    background: "#ffffff",
    border: "1px solid #edf0f4",
    borderRadius: "12px",
    padding: "70px 20px",
    textAlign: "center",
  },

  emptyIcon: {
    width: "60px",
    height: "60px",
    borderRadius: "50%",
    background: "#f5f3ff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    margin: "0 auto 16px",
    fontSize: "25px",
  },

  emptyTitle: {
    margin: 0,
    fontSize: "18px",
    color: "#334155",
  },

  emptyText: {
    marginTop: "8px",
    color: "#94a3b8",
    fontSize: "13px",
  },

  loading: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "18px",
    color: "#64748b",
  },
};

export default ManagerAnnouncements;
