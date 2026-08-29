import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/api";

function AdminLeaveManagement() {
  const navigate = useNavigate();

  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);

  const [filter, setFilter] = useState("ALL");
  const [search, setSearch] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [pendingCount, setPendingCount] = useState(0);

  const [showReviewModal, setShowReviewModal] = useState(false);

  const [selectedLeave, setSelectedLeave] = useState(null);

  const [reviewAction, setReviewAction] = useState("");

  const [comment, setComment] = useState("");

  const [processing, setProcessing] = useState(false);

  // ==========================================
  // LOAD ALL LEAVES
  // ==========================================

  const loadLeaves = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/leaves");

      setLeaves(response.data || []);
    } catch (err) {
      console.error("Error loading leaves:", err);

      setError(err.response?.data?.message || "Unable to load leave requests.");
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // LOAD PENDING COUNT
  // ==========================================

  const loadPendingCount = async () => {
    try {
      const response = await api.get("/leaves/count/pending");

      setPendingCount(response.data || 0);
    } catch (err) {
      console.error("Error loading pending count:", err);
    }
  };

  // ==========================================
  // INITIAL LOAD
  // ==========================================

  useEffect(() => {
    loadLeaves();
    loadPendingCount();
  }, []);

  // ==========================================
  // GET EMPLOYEE NAME
  // ==========================================

  const getEmployeeName = (leave) => {
    const employee = leave.employee;

    if (!employee) {
      return "Unknown Employee";
    }

    if (employee.user) {
      const firstName = employee.user.firstName || "";

      const lastName = employee.user.lastName || "";

      const fullName = `${firstName} ${lastName}`.trim();

      if (fullName) {
        return fullName;
      }
    }

    if (employee.firstName || employee.lastName) {
      return `${employee.firstName || ""} ${employee.lastName || ""}`.trim();
    }

    if (employee.employeeCode) {
      return employee.employeeCode;
    }

    return "Unknown Employee";
  };

  // ==========================================
  // GET EMPLOYEE EMAIL
  // ==========================================

  const getEmployeeEmail = (leave) => {
    return leave.employee?.user?.email || leave.employee?.email || "-";
  };

  // ==========================================
  // GET EMPLOYEE CODE
  // ==========================================

  const getEmployeeCode = (leave) => {
    return leave.employee?.employeeCode || "-";
  };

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
  // FORMAT LEAVE TYPE
  // ==========================================

  const formatLeaveType = (type) => {
    if (!type) {
      return "-";
    }

    return type
      .replace(/_/g, " ")
      .toLowerCase()
      .replace(/\b\w/g, (letter) => letter.toUpperCase());
  };

  // ==========================================
  // FORMAT STATUS
  // ==========================================

  const formatStatus = (status) => {
    if (!status) {
      return "UNKNOWN";
    }

    return status.replace(/_/g, " ").toUpperCase();
  };

  // ==========================================
  // FILTER LEAVES
  // ==========================================

  const filteredLeaves = leaves.filter((leave) => {
    const employeeName = getEmployeeName(leave);

    const employeeEmail = getEmployeeEmail(leave);

    const employeeCode = getEmployeeCode(leave);

    const leaveType = formatLeaveType(leave.leaveType);

    const text =
      `${employeeName} ${employeeEmail} ${employeeCode} ${leaveType}`.toLowerCase();

    const matchesSearch = text.includes(search.toLowerCase());

    const status = leave.status || "";

    const matchesFilter = filter === "ALL" || status === filter;

    return matchesSearch && matchesFilter;
  });

  // ==========================================
  // COUNTS
  // ==========================================

  const totalLeaves = leaves.length;

  const approvedLeaves = leaves.filter(
    (leave) => leave.status === "APPROVED",
  ).length;

  const rejectedLeaves = leaves.filter(
    (leave) => leave.status === "REJECTED",
  ).length;

  const pendingLeaves = leaves.filter(
    (leave) => leave.status === "PENDING",
  ).length;

  // ==========================================
  // OPEN REVIEW MODAL
  // ==========================================

  const openReviewModal = (leave, action) => {
    setSelectedLeave(leave);
    setReviewAction(action);
    setComment("");
    setError("");
    setSuccess("");
    setShowReviewModal(true);
  };

  // ==========================================
  // CLOSE REVIEW MODAL
  // ==========================================

  const closeReviewModal = () => {
    if (processing) {
      return;
    }

    setShowReviewModal(false);
    setSelectedLeave(null);
    setReviewAction("");
    setComment("");
  };

  // ==========================================
  // GET CURRENT ADMIN ID
  // ==========================================

  const getAdminId = () => {
    try {
      const storedUser = localStorage.getItem("user");

      if (!storedUser) {
        return null;
      }

      const user = JSON.parse(storedUser);

      return user.id || user.userId || user.user_id || null;
    } catch (err) {
      console.error("Unable to read logged-in user:", err);

      return null;
    }
  };

  // ==========================================
  // APPROVE / REJECT LEAVE
  // ==========================================

  const handleReview = async () => {
    if (!selectedLeave) {
      return;
    }

    const adminId = getAdminId();

    if (!adminId) {
      setError("Admin user information not found. Please login again.");
      return;
    }

    setProcessing(true);
    setError("");
    setSuccess("");

    try {
      const encodedComment = encodeURIComponent(comment.trim());

      if (reviewAction === "APPROVE") {
        await api.put(
          `/leaves/${selectedLeave.id}/approve?reviewedBy=${adminId}&comment=${encodedComment}`,
        );

        setSuccess("Leave request approved successfully.");
      } else if (reviewAction === "REJECT") {
        await api.put(
          `/leaves/${selectedLeave.id}/reject?reviewedBy=${adminId}&comment=${encodedComment}`,
        );

        setSuccess("Leave request rejected successfully.");
      }

      closeReviewModal();

      await loadLeaves();
      await loadPendingCount();
    } catch (err) {
      console.error("Error reviewing leave:", err);

      setError(
        err.response?.data?.message || "Unable to update leave request.",
      );
    } finally {
      setProcessing(false);
    }
  };

  // ==========================================
  // INITIAL
  // ==========================================

  const getInitial = (leave) => {
    return getEmployeeName(leave).charAt(0).toUpperCase();
  };

  // ==========================================
  // SIDEBAR
  // ==========================================

  return (
    <div style={styles.app}>
      {/* ======================================
          SIDEBAR
      ====================================== */}

      <aside style={styles.sidebar}>
        <div style={styles.logoArea}>
          <div style={styles.logoIcon}>E</div>

          <div>
            <div style={styles.logoText}>Employee</div>

            <div style={styles.logoSubText}>Management</div>
          </div>
        </div>

        <div style={styles.menuTitle}>MAIN MENU</div>

        {/* DASHBOARD */}

        <button
          type="button"
          style={styles.menuItem}
          onClick={() => navigate("/admin")}
        >
          <span>▦</span>
          Dashboard
        </button>

        {/* EMPLOYEES */}

        <button
          type="button"
          style={styles.menuItem}
          onClick={() => navigate("/admin/employees")}
        >
          <span>👥</span>
          Employees
        </button>

        {/* DEPARTMENTS */}

        <button
          type="button"
          style={styles.menuItem}
          onClick={() => navigate("/admin/departments")}
        >
          <span>▤</span>
          Departments
        </button>

        {/* ATTENDANCE */}

        <button
          type="button"
          style={styles.menuItem}
          onClick={() => navigate("/admin/attendance")}
        >
          <span>◷</span>
          Attendance
        </button>

        {/* LEAVE - ACTIVE */}

        <button
          type="button"
          style={{
            ...styles.menuItem,
            ...styles.menuItemActive,
          }}
        >
          <span>▣</span>
          Leave
        </button>

        {/* PAYROLL */}

        <button
          type="button"
          style={styles.menuItem}
          onClick={() => navigate("/admin/payroll")}
        >
          <span>₹</span>
          Payroll
        </button>

        {/* ANNOUNCEMENTS */}

        <button
          type="button"
          style={styles.menuItem}
          onClick={() => navigate("/admin/announcements")}
        >
          <span>▰</span>
          Announcements
        </button>

        {/* REPORTS */}

        <button
          type="button"
          style={styles.menuItem}
          onClick={() => navigate("/admin/reports")}
        >
          <span>▥</span>
          Reports
        </button>

        <div style={styles.sidebarBottom}>
          <div style={styles.menuTitle}>SYSTEM</div>

          <button
            type="button"
            style={styles.menuItem}
            onClick={() => navigate("/admin/settings")}
          >
            <span>⚙</span>
            Settings
          </button>

          <button
            type="button"
            style={{
              ...styles.menuItem,
              color: "#ef4444",
            }}
            onClick={() => {
              localStorage.clear();
              navigate("/login");
            }}
          >
            <span>↪</span>
            Logout
          </button>
        </div>
      </aside>

      {/* ======================================
          MAIN AREA
      ====================================== */}

      <div style={styles.mainArea}>
        {/* HEADER */}

        <header style={styles.topHeader}>
          <div style={styles.headerSearch}>
            <span>⌕</span>

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search leave requests..."
              style={styles.headerSearchInput}
            />
          </div>

          <div style={styles.profile}>
            <div style={styles.avatar}>A</div>

            <div>
              <div style={styles.profileName}>Admin</div>

              <div style={styles.profileRole}>Administrator</div>
            </div>
          </div>
        </header>

        {/* CONTENT */}

        <main style={styles.content}>
          <div style={styles.pageHeader}>
            <div>
              <h1 style={styles.pageTitle}>Leave Management</h1>

              <p style={styles.pageSubtitle}>
                Review and manage employee leave requests.
              </p>
            </div>

            <div style={styles.pendingBox}>
              <span>Pending Requests</span>

              <strong>{pendingCount}</strong>
            </div>
          </div>

          {/* SUCCESS */}

          {success && <div style={styles.success}>✓ {success}</div>}

          {/* ERROR */}

          {error && <div style={styles.error}>⚠ {error}</div>}

          {/* ==================================
              STATISTICS
          ================================== */}

          <div style={styles.cards}>
            <div style={styles.card}>
              <div>
                <div style={styles.cardLabel}>TOTAL REQUESTS</div>

                <div style={styles.cardNumber}>{totalLeaves}</div>
              </div>

              <div style={styles.blueIcon}>▣</div>
            </div>

            <div style={styles.card}>
              <div>
                <div style={styles.cardLabel}>PENDING</div>

                <div style={styles.cardNumber}>{pendingLeaves}</div>
              </div>

              <div style={styles.orangeIcon}>!</div>
            </div>

            <div style={styles.card}>
              <div>
                <div style={styles.cardLabel}>APPROVED</div>

                <div style={styles.cardNumber}>{approvedLeaves}</div>
              </div>

              <div style={styles.greenIcon}>✓</div>
            </div>

            <div style={styles.card}>
              <div>
                <div style={styles.cardLabel}>REJECTED</div>

                <div style={styles.cardNumber}>{rejectedLeaves}</div>
              </div>

              <div style={styles.redIcon}>×</div>
            </div>
          </div>

          {/* ==================================
              LEAVE REQUEST TABLE
          ================================== */}

          <section style={styles.panel}>
            <div style={styles.panelHeader}>
              <div>
                <h2 style={styles.panelTitle}>Leave Requests</h2>

                <p style={styles.panelSubtitle}>
                  Review employee leave applications.
                </p>
              </div>

              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                style={styles.select}
              >
                <option value="ALL">All Requests</option>

                <option value="PENDING">Pending</option>

                <option value="APPROVED">Approved</option>

                <option value="REJECTED">Rejected</option>

                <option value="CANCELLED">Cancelled</option>
              </select>
            </div>

            {loading ? (
              <div style={styles.loading}>Loading leave requests...</div>
            ) : filteredLeaves.length === 0 ? (
              <div style={styles.empty}>
                <div style={styles.emptyIcon}>▣</div>

                <div>No leave requests found.</div>
              </div>
            ) : (
              <div style={styles.tableContainer}>
                <table style={styles.table}>
                  <thead>
                    <tr>
                      <th style={styles.th}>EMPLOYEE</th>

                      <th style={styles.th}>LEAVE TYPE</th>

                      <th style={styles.th}>FROM</th>

                      <th style={styles.th}>TO</th>

                      <th style={styles.th}>REASON</th>

                      <th style={styles.th}>STATUS</th>

                      <th style={styles.th}>ACTION</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredLeaves.map((leave) => (
                      <tr key={leave.id}>
                        {/* EMPLOYEE */}

                        <td style={styles.td}>
                          <div style={styles.employeeCell}>
                            <div style={styles.smallAvatar}>
                              {getInitial(leave)}
                            </div>

                            <div>
                              <strong>{getEmployeeName(leave)}</strong>

                              <small style={styles.email}>
                                {getEmployeeEmail(leave)}
                              </small>
                            </div>
                          </div>
                        </td>

                        {/* LEAVE TYPE */}

                        <td style={styles.td}>
                          {formatLeaveType(leave.leaveType)}
                        </td>

                        {/* FROM */}

                        <td style={styles.td}>{formatDate(leave.startDate)}</td>

                        {/* TO */}

                        <td style={styles.td}>{formatDate(leave.endDate)}</td>

                        {/* REASON */}

                        <td style={styles.reasonTd}>{leave.reason || "-"}</td>

                        {/* STATUS */}

                        <td style={styles.td}>
                          <span
                            style={
                              leave.status === "APPROVED"
                                ? styles.approvedBadge
                                : leave.status === "REJECTED"
                                  ? styles.rejectedBadge
                                  : leave.status === "PENDING"
                                    ? styles.pendingBadge
                                    : styles.cancelledBadge
                            }
                          >
                            {formatStatus(leave.status)}
                          </span>
                        </td>

                        {/* ACTION */}

                        <td style={styles.td}>
                          {leave.status === "PENDING" ? (
                            <div style={styles.actionGroup}>
                              <button
                                type="button"
                                style={styles.approveButton}
                                onClick={() =>
                                  openReviewModal(leave, "APPROVE")
                                }
                              >
                                Approve
                              </button>

                              <button
                                type="button"
                                style={styles.rejectButton}
                                onClick={() => openReviewModal(leave, "REJECT")}
                              >
                                Reject
                              </button>
                            </div>
                          ) : (
                            <span style={styles.noAction}>—</span>
                          )}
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

      {/* ======================================
          REVIEW MODAL
      ====================================== */}

      {showReviewModal && selectedLeave && (
        <div style={styles.modalOverlay}>
          <div style={styles.modal}>
            <div style={styles.modalHeader}>
              <div>
                <h2 style={styles.modalTitle}>
                  {reviewAction === "APPROVE"
                    ? "Approve Leave"
                    : "Reject Leave"}
                </h2>

                <p style={styles.modalSubtitle}>
                  Review the employee's leave request.
                </p>
              </div>

              <button
                type="button"
                style={styles.closeButton}
                onClick={closeReviewModal}
                disabled={processing}
              >
                ×
              </button>
            </div>

            {/* REQUEST DETAILS */}

            <div style={styles.reviewDetails}>
              <div style={styles.reviewRow}>
                <span>Employee</span>

                <strong>{getEmployeeName(selectedLeave)}</strong>
              </div>

              <div style={styles.reviewRow}>
                <span>Leave Type</span>

                <strong>{formatLeaveType(selectedLeave.leaveType)}</strong>
              </div>

              <div style={styles.reviewRow}>
                <span>Duration</span>

                <strong>
                  {formatDate(selectedLeave.startDate)} -{" "}
                  {formatDate(selectedLeave.endDate)}
                </strong>
              </div>

              <div style={styles.reviewReason}>
                <span>Reason</span>

                <p>{selectedLeave.reason || "No reason provided."}</p>
              </div>
            </div>

            {/* COMMENT */}

            <div style={styles.commentField}>
              <label>Review Comment</label>

              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder={
                  reviewAction === "APPROVE"
                    ? "Optional approval comment..."
                    : "Optional rejection comment..."
                }
                rows="4"
                style={styles.textarea}
              />
            </div>

            {/* FOOTER */}

            <div style={styles.modalFooter}>
              <button
                type="button"
                style={styles.cancelButton}
                onClick={closeReviewModal}
                disabled={processing}
              >
                Cancel
              </button>

              <button
                type="button"
                style={
                  reviewAction === "APPROVE"
                    ? styles.confirmApproveButton
                    : styles.confirmRejectButton
                }
                onClick={handleReview}
                disabled={processing}
              >
                {processing
                  ? "Processing..."
                  : reviewAction === "APPROVE"
                    ? "Approve Leave"
                    : "Reject Leave"}
              </button>
            </div>
          </div>
        </div>
      )}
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
  },

  logoSubText: {
    fontSize: "12px",
    color: "#94a3b8",
  },

  menuTitle: {
    fontSize: "10px",
    fontWeight: "700",
    color: "#94a3b8",
    letterSpacing: "1px",
    padding: "0 12px",
    marginBottom: "8px",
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

  sidebarBottom: {
    marginTop: "auto",
  },

  mainArea: {
    marginLeft: "245px",
    width: "calc(100% - 245px)",
    minHeight: "100vh",
  },

  topHeader: {
    height: "76px",
    background: "#ffffff",
    borderBottom: "1px solid #e5e7eb",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "0 32px",
  },

  headerSearch: {
    width: "350px",
    height: "40px",
    background: "#f8fafc",
    border: "1px solid #e5e7eb",
    borderRadius: "9px",
    display: "flex",
    alignItems: "center",
    gap: "8px",
    padding: "0 12px",
    color: "#94a3b8",
  },

  headerSearchInput: {
    width: "100%",
    border: "none",
    outline: "none",
    background: "transparent",
  },

  profile: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },

  avatar: {
    width: "38px",
    height: "38px",
    borderRadius: "50%",
    background: "#7c3aed",
    color: "#ffffff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: "700",
  },

  profileName: {
    fontSize: "13px",
    fontWeight: "700",
  },

  profileRole: {
    fontSize: "11px",
    color: "#94a3b8",
  },

  content: {
    padding: "30px 32px",
  },

  pageHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "28px",
  },

  pageTitle: {
    margin: 0,
    fontSize: "28px",
    fontWeight: "800",
  },

  pageSubtitle: {
    margin: "7px 0 0",
    color: "#94a3b8",
    fontSize: "13px",
  },

  pendingBox: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    background: "#fff7ed",
    border: "1px solid #fed7aa",
    color: "#c2410c",
    padding: "10px 15px",
    borderRadius: "9px",
    fontSize: "12px",
    fontWeight: "600",
  },

  cards: {
    display: "grid",
    gridTemplateColumns: "repeat(4, 1fr)",
    gap: "18px",
    marginBottom: "20px",
  },

  card: {
    background: "#ffffff",
    border: "1px solid #edf0f4",
    borderRadius: "12px",
    padding: "21px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },

  cardLabel: {
    fontSize: "10px",
    fontWeight: "800",
    color: "#94a3b8",
    letterSpacing: ".7px",
  },

  cardNumber: {
    fontSize: "29px",
    fontWeight: "800",
    marginTop: "8px",
  },

  blueIcon: {
    width: "44px",
    height: "44px",
    borderRadius: "11px",
    background: "#eff6ff",
    color: "#2563eb",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },

  orangeIcon: {
    width: "44px",
    height: "44px",
    borderRadius: "11px",
    background: "#fff7ed",
    color: "#ea580c",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },

  greenIcon: {
    width: "44px",
    height: "44px",
    borderRadius: "11px",
    background: "#ecfdf5",
    color: "#059669",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },

  redIcon: {
    width: "44px",
    height: "44px",
    borderRadius: "11px",
    background: "#fef2f2",
    color: "#dc2626",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },

  panel: {
    background: "#ffffff",
    border: "1px solid #edf0f4",
    borderRadius: "12px",
    padding: "22px",
  },

  panelHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "20px",
  },

  panelTitle: {
    margin: 0,
    fontSize: "16px",
    fontWeight: "800",
  },

  panelSubtitle: {
    margin: "5px 0 0",
    fontSize: "11px",
    color: "#94a3b8",
  },

  select: {
    padding: "9px 12px",
    border: "1px solid #e5e7eb",
    borderRadius: "7px",
    background: "#ffffff",
    outline: "none",
    fontSize: "12px",
  },

  tableContainer: {
    overflowX: "auto",
  },

  table: {
    width: "100%",
    borderCollapse: "collapse",
  },

  th: {
    textAlign: "left",
    padding: "12px 10px",
    background: "#fafbfc",
    color: "#94a3b8",
    fontSize: "10px",
    fontWeight: "800",
    letterSpacing: ".5px",
  },

  td: {
    padding: "13px 10px",
    borderBottom: "1px solid #f1f5f9",
    fontSize: "12px",
    color: "#475569",
    verticalAlign: "middle",
  },

  reasonTd: {
    padding: "13px 10px",
    borderBottom: "1px solid #f1f5f9",
    fontSize: "12px",
    color: "#475569",
    maxWidth: "180px",
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },

  employeeCell: {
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
    fontWeight: "800",
    flexShrink: 0,
  },

  email: {
    display: "block",
    marginTop: "3px",
    color: "#94a3b8",
    fontSize: "10px",
  },

  pendingBadge: {
    background: "#fef3c7",
    color: "#92400e",
    padding: "5px 9px",
    borderRadius: "15px",
    fontSize: "10px",
    fontWeight: "700",
  },

  approvedBadge: {
    background: "#dcfce7",
    color: "#166534",
    padding: "5px 9px",
    borderRadius: "15px",
    fontSize: "10px",
    fontWeight: "700",
  },

  rejectedBadge: {
    background: "#fee2e2",
    color: "#991b1b",
    padding: "5px 9px",
    borderRadius: "15px",
    fontSize: "10px",
    fontWeight: "700",
  },

  cancelledBadge: {
    background: "#f1f5f9",
    color: "#475569",
    padding: "5px 9px",
    borderRadius: "15px",
    fontSize: "10px",
    fontWeight: "700",
  },

  actionGroup: {
    display: "flex",
    gap: "6px",
    flexWrap: "wrap",
  },

  approveButton: {
    border: "none",
    background: "#dcfce7",
    color: "#166534",
    padding: "7px 10px",
    borderRadius: "6px",
    cursor: "pointer",
    fontSize: "10px",
    fontWeight: "700",
  },

  rejectButton: {
    border: "none",
    background: "#fee2e2",
    color: "#991b1b",
    padding: "7px 10px",
    borderRadius: "6px",
    cursor: "pointer",
    fontSize: "10px",
    fontWeight: "700",
  },

  noAction: {
    color: "#cbd5e1",
  },

  loading: {
    textAlign: "center",
    padding: "50px",
    color: "#94a3b8",
  },

  empty: {
    textAlign: "center",
    padding: "60px",
    color: "#94a3b8",
  },

  emptyIcon: {
    fontSize: "30px",
    marginBottom: "10px",
  },

  success: {
    background: "#ecfdf5",
    border: "1px solid #a7f3d0",
    color: "#047857",
    padding: "12px 16px",
    borderRadius: "8px",
    marginBottom: "20px",
  },

  error: {
    background: "#fef2f2",
    border: "1px solid #fecaca",
    color: "#b91c1c",
    padding: "12px 16px",
    borderRadius: "8px",
    marginBottom: "20px",
  },

  modalOverlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(15, 23, 42, .45)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1000,
    padding: "20px",
  },

  modal: {
    width: "600px",
    maxWidth: "100%",
    background: "#ffffff",
    borderRadius: "14px",
    padding: "25px",
    boxSizing: "border-box",
  },

  modalHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: "22px",
  },

  modalTitle: {
    margin: 0,
    fontSize: "21px",
    fontWeight: "800",
  },

  modalSubtitle: {
    margin: "5px 0 0",
    color: "#94a3b8",
    fontSize: "12px",
  },

  closeButton: {
    border: "none",
    background: "#f1f5f9",
    width: "34px",
    height: "34px",
    borderRadius: "50%",
    cursor: "pointer",
    fontSize: "22px",
  },

  reviewDetails: {
    background: "#f8fafc",
    border: "1px solid #e5e7eb",
    borderRadius: "9px",
    padding: "15px",
    marginBottom: "20px",
  },

  reviewRow: {
    display: "flex",
    justifyContent: "space-between",
    gap: "20px",
    padding: "8px 0",
    borderBottom: "1px solid #e5e7eb",
    fontSize: "12px",
  },

  reviewReason: {
    paddingTop: "12px",
    fontSize: "12px",
  },

  commentField: {
    display: "flex",
    flexDirection: "column",
    gap: "7px",
  },

  textarea: {
    width: "100%",
    boxSizing: "border-box",
    border: "1px solid #dbe1e8",
    borderRadius: "7px",
    padding: "10px",
    outline: "none",
    fontSize: "12px",
    resize: "vertical",
  },

  modalFooter: {
    display: "flex",
    justifyContent: "flex-end",
    gap: "10px",
    marginTop: "22px",
    paddingTop: "18px",
    borderTop: "1px solid #edf0f4",
  },

  cancelButton: {
    border: "1px solid #dbe1e8",
    background: "#ffffff",
    padding: "10px 16px",
    borderRadius: "7px",
    cursor: "pointer",
  },

  confirmApproveButton: {
    border: "none",
    background: "#16a34a",
    color: "#ffffff",
    padding: "10px 17px",
    borderRadius: "7px",
    cursor: "pointer",
    fontWeight: "700",
  },

  confirmRejectButton: {
    border: "none",
    background: "#dc2626",
    color: "#ffffff",
    padding: "10px 17px",
    borderRadius: "7px",
    cursor: "pointer",
    fontWeight: "700",
  },
};

export default AdminLeaveManagement;
