import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/api";

function ManagerLeaveRequests() {
  const navigate = useNavigate();

  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [processingId, setProcessingId] = useState(null);

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const managerId = user?.userId || user?.id;

  useEffect(() => {
    loadLeaveRequests();
  }, []);

  const loadLeaveRequests = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/leaves/pending");

      setLeaves(response.data || []);
    } catch (err) {
      console.error("ERROR LOADING LEAVE REQUESTS:", err);

      setError("Unable to load leave requests.");
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (leaveId) => {
    const comment = window.prompt("Enter approval comment (optional):");

    try {
      setProcessingId(leaveId);

      await api.put(`/leaves/${leaveId}/approve`, null, {
        params: {
          reviewedBy: managerId,
          comment: comment || "",
        },
      });

      alert("Leave request approved successfully.");

      await loadLeaveRequests();
    } catch (err) {
      console.error("ERROR APPROVING LEAVE:", err);

      alert(err.response?.data?.message || "Unable to approve leave request.");
    } finally {
      setProcessingId(null);
    }
  };

  const handleReject = async (leaveId) => {
    const comment = window.prompt("Enter rejection reason:");

    if (comment === null) {
      return;
    }

    try {
      setProcessingId(leaveId);

      await api.put(`/leaves/${leaveId}/reject`, null, {
        params: {
          reviewedBy: managerId,
          comment: comment || "",
        },
      });

      alert("Leave request rejected successfully.");

      await loadLeaveRequests();
    } catch (err) {
      console.error("ERROR REJECTING LEAVE:", err);

      alert(err.response?.data?.message || "Unable to reject leave request.");
    } finally {
      setProcessingId(null);
    }
  };

  const handleBack = () => {
    navigate("/manager");
  };

  if (loading) {
    return (
      <div style={styles.center}>
        <h2>Loading leave requests...</h2>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      {/* HEADER */}

      <header style={styles.header}>
        <div>
          <h1 style={styles.title}>Leave Requests</h1>

          <p style={styles.subtitle}>Review leave requests from employees</p>
        </div>

        <button style={styles.backButton} onClick={handleBack}>
          ← Back to Dashboard
        </button>
      </header>

      {/* CONTENT */}

      <main style={styles.content}>
        {error && <div style={styles.error}>{error}</div>}

        {/* SUMMARY */}

        <div style={styles.summaryCard}>
          <div>
            <span style={styles.summaryLabel}>Pending Requests</span>

            <strong style={styles.summaryNumber}>{leaves.length}</strong>
          </div>

          <div style={styles.summaryIcon}>📝</div>
        </div>

        {/* TABLE */}

        <section style={styles.tableCard}>
          <div style={styles.tableHeader}>
            <h2>Pending Leave Requests</h2>

            <button style={styles.refreshButton} onClick={loadLeaveRequests}>
              ↻ Refresh
            </button>
          </div>

          {leaves.length === 0 ? (
            <div style={styles.empty}>
              <div style={styles.emptyIcon}>✓</div>

              <h3>No Pending Leave Requests</h3>

              <p>There are currently no leave requests waiting for approval.</p>
            </div>
          ) : (
            <div style={styles.tableWrapper}>
              <table style={styles.table}>
                <thead>
                  <tr>
                    <th style={styles.th}>Employee</th>
                    <th style={styles.th}>Leave Type</th>
                    <th style={styles.th}>Start Date</th>
                    <th style={styles.th}>End Date</th>
                    <th style={styles.th}>Reason</th>
                    <th style={styles.th}>Status</th>
                    <th style={styles.th}>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {leaves.map((leave) => (
                    <tr key={leave.id}>
                      <td style={styles.td}>
                        <strong>
                          {leave.employee?.user?.firstName || "Employee"}{" "}
                          {leave.employee?.user?.lastName || ""}
                        </strong>
                      </td>

                      <td style={styles.td}>{leave.leaveType || "-"}</td>

                      <td style={styles.td}>{leave.startDate || "-"}</td>

                      <td style={styles.td}>{leave.endDate || "-"}</td>

                      <td
                        style={{
                          ...styles.td,
                          maxWidth: "250px",
                        }}
                      >
                        {leave.reason || "-"}
                      </td>

                      <td style={styles.td}>
                        <span style={styles.pending}>{leave.status}</span>
                      </td>

                      <td style={styles.td}>
                        <div style={styles.actions}>
                          <button
                            style={styles.approveButton}
                            disabled={processingId === leave.id}
                            onClick={() => handleApprove(leave.id)}
                          >
                            {processingId === leave.id
                              ? "Processing..."
                              : "Approve"}
                          </button>

                          <button
                            style={styles.rejectButton}
                            disabled={processingId === leave.id}
                            onClick={() => handleReject(leave.id)}
                          >
                            Reject
                          </button>
                        </div>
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
  );
}

const styles = {
  container: {
    minHeight: "100vh",
    background: "#f7f8fc",
    fontFamily: "Arial, sans-serif",
  },

  header: {
    background: "#ffffff",
    borderBottom: "1px solid #e5e7eb",
    padding: "25px 35px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },

  title: {
    margin: 0,
    color: "#1e293b",
  },

  subtitle: {
    marginTop: "6px",
    color: "#94a3b8",
  },

  backButton: {
    background: "#6d28d9",
    color: "#ffffff",
    border: "none",
    padding: "10px 18px",
    borderRadius: "7px",
    cursor: "pointer",
    fontWeight: "bold",
  },

  content: {
    padding: "35px",
  },

  summaryCard: {
    background: "#ffffff",
    border: "1px solid #e5e7eb",
    borderRadius: "12px",
    padding: "22px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    maxWidth: "300px",
    marginBottom: "25px",
  },

  summaryLabel: {
    display: "block",
    color: "#64748b",
    fontSize: "14px",
    marginBottom: "8px",
  },

  summaryNumber: {
    fontSize: "30px",
    color: "#6d28d9",
  },

  summaryIcon: {
    fontSize: "32px",
  },

  tableCard: {
    background: "#ffffff",
    border: "1px solid #e5e7eb",
    borderRadius: "12px",
    padding: "25px",
  },

  tableHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "20px",
  },

  refreshButton: {
    background: "#f1f5f9",
    color: "#334155",
    border: "1px solid #cbd5e1",
    padding: "8px 15px",
    borderRadius: "6px",
    cursor: "pointer",
  },

  tableWrapper: {
    overflowX: "auto",
  },

  table: {
    width: "100%",
    borderCollapse: "collapse",
  },

  th: {
    textAlign: "left",
    padding: "14px",
    background: "#f8fafc",
    borderBottom: "1px solid #e5e7eb",
    color: "#475569",
    fontSize: "13px",
  },

  td: {
    padding: "14px",
    borderBottom: "1px solid #e5e7eb",
    color: "#475569",
    fontSize: "14px",
  },

  pending: {
    background: "#fef3c7",
    color: "#92400e",
    padding: "5px 10px",
    borderRadius: "20px",
    fontSize: "12px",
    fontWeight: "bold",
  },

  actions: {
    display: "flex",
    gap: "8px",
  },

  approveButton: {
    background: "#16a34a",
    color: "white",
    border: "none",
    padding: "7px 12px",
    borderRadius: "5px",
    cursor: "pointer",
  },

  rejectButton: {
    background: "#dc2626",
    color: "white",
    border: "none",
    padding: "7px 12px",
    borderRadius: "5px",
    cursor: "pointer",
  },

  empty: {
    textAlign: "center",
    padding: "60px 20px",
    color: "#64748b",
  },

  emptyIcon: {
    fontSize: "45px",
    color: "#16a34a",
  },

  error: {
    background: "#fee2e2",
    color: "#b91c1c",
    padding: "15px",
    borderRadius: "8px",
    marginBottom: "20px",
  },

  center: {
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    fontFamily: "Arial, sans-serif",
  },
};

export default ManagerLeaveRequests;
