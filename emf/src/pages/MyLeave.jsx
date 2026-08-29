import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const API_BASE_URL = "http://localhost:8080/api";

const MyLeave = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [leaves, setLeaves] = useState([]);
  const [employee, setEmployee] = useState(null);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showForm, setShowForm] = useState(false);

  const [formData, setFormData] = useState({
    leaveType: "CASUAL",
    startDate: "",
    endDate: "",
    reason: "",
  });

  // =====================================================
  // LOAD EMPLOYEE + LEAVE HISTORY
  // =====================================================

  useEffect(() => {
    loadEmployeeAndLeaves();
  }, [user]);

  const loadEmployeeAndLeaves = async () => {
    try {
      setLoading(true);
      setError("");

      let employeeId = user?.employeeId;

      // If employeeId is not present in AuthContext,
      // find employee using logged-in user ID.
      if (!employeeId && user?.userId) {
        const employeeResponse = await axios.get(
          `${API_BASE_URL}/employees/user/${user.userId}`,
        );

        employeeId = employeeResponse.data?.id;

        setEmployee(employeeResponse.data);
      }

      if (!employeeId) {
        throw new Error(
          "Employee record could not be found for the logged-in user.",
        );
      }

      if (!employee) {
        try {
          const employeeResponse = await axios.get(
            `${API_BASE_URL}/employees/${employeeId}`,
          );

          setEmployee(employeeResponse.data);
        } catch {
          // Employee data is optional for displaying leave history.
        }
      }

      const leaveResponse = await axios.get(
        `${API_BASE_URL}/leaves/employee/${employeeId}`,
      );

      setLeaves(Array.isArray(leaveResponse.data) ? leaveResponse.data : []);
    } catch (err) {
      console.error("Error loading leave information:", err);

      if (err.response?.data?.message) {
        setError(err.response.data.message);
      } else if (typeof err.response?.data === "string") {
        setError(err.response.data);
      } else {
        setError(err.message || "Failed to load your leave information.");
      }
    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // NAVIGATION
  // =====================================================

  const goDashboard = () => {
    navigate("/employee");
  };

  const goAttendance = () => {
    // Attendance already exists inside EmployeeDashboard.
    // Do NOT navigate to /employee/attendance.
    navigate("/employee");
  };

  const goPayroll = () => {
    navigate("/employee/payroll");
  };

  const goAnnouncements = () => {
    navigate("/employee");
  };

  const handleLogout = () => {
    if (typeof logout === "function") {
      logout();
    } else {
      localStorage.clear();
      navigate("/login");
    }
  };

  // =====================================================
  // FORM
  // =====================================================

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const resetForm = () => {
    setFormData({
      leaveType: "CASUAL",
      startDate: "",
      endDate: "",
      reason: "",
    });

    setShowForm(false);
  };

  // =====================================================
  // APPLY LEAVE
  // =====================================================

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setSubmitting(true);
      setError("");
      setSuccess("");

      let employeeId = user?.employeeId;

      if (!employeeId && user?.userId) {
        const employeeResponse = await axios.get(
          `${API_BASE_URL}/employees/user/${user.userId}`,
        );

        employeeId = employeeResponse.data?.id;
      }

      if (!employeeId) {
        throw new Error("Employee record could not be found.");
      }

      if (!formData.startDate || !formData.endDate) {
        throw new Error("Please select both start date and end date.");
      }

      if (formData.endDate < formData.startDate) {
        throw new Error("End date cannot be before start date.");
      }

      if (!formData.reason.trim()) {
        throw new Error("Please enter a reason for your leave.");
      }

      const payload = {
        leaveType: formData.leaveType,
        startDate: formData.startDate,
        endDate: formData.endDate,
        reason: formData.reason.trim(),
      };

      await axios.post(
        `${API_BASE_URL}/leaves/employee/${employeeId}`,
        payload,
      );

      setSuccess("Leave request submitted successfully.");

      resetForm();

      await loadEmployeeAndLeaves();
    } catch (err) {
      console.error("Apply leave error:", err);

      if (err.response?.data?.message) {
        setError(err.response.data.message);
      } else if (typeof err.response?.data === "string") {
        setError(err.response.data);
      } else {
        setError(err.message || "Unable to submit leave request.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  // =====================================================
  // CANCEL LEAVE
  // =====================================================

  const handleCancelLeave = async (leaveId) => {
    if (
      !window.confirm("Are you sure you want to cancel this leave request?")
    ) {
      return;
    }

    try {
      setError("");
      setSuccess("");

      let employeeId = user?.employeeId;

      if (!employeeId && user?.userId) {
        const employeeResponse = await axios.get(
          `${API_BASE_URL}/employees/user/${user.userId}`,
        );

        employeeId = employeeResponse.data?.id;
      }

      await axios.put(
        `${API_BASE_URL}/leaves/${leaveId}/cancel?employeeId=${employeeId}`,
      );

      setSuccess("Leave request cancelled successfully.");

      await loadEmployeeAndLeaves();
    } catch (err) {
      console.error("Cancel leave error:", err);

      if (err.response?.data?.message) {
        setError(err.response.data.message);
      } else if (typeof err.response?.data === "string") {
        setError(err.response.data);
      } else {
        setError(err.message || "Unable to cancel leave request.");
      }
    }
  };

  // =====================================================
  // HELPERS
  // =====================================================

  const formatDate = (date) => {
    if (!date) {
      return "-";
    }

    try {
      return new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
    } catch {
      return date;
    }
  };

  const getStatusClass = (status) => {
    switch (status) {
      case "APPROVED":
        return "status-approved";

      case "REJECTED":
        return "status-rejected";

      case "CANCELLED":
        return "status-cancelled";

      default:
        return "status-pending";
    }
  };

  const formatLeaveType = (type) => {
    if (!type) {
      return "-";
    }

    return type
      .replaceAll("_", " ")
      .toLowerCase()
      .replace(/\b\w/g, (letter) => letter.toUpperCase());
  };

  const pendingCount = leaves.filter(
    (leave) => leave.status === "PENDING",
  ).length;

  const approvedCount = leaves.filter(
    (leave) => leave.status === "APPROVED",
  ).length;

  const rejectedCount = leaves.filter(
    (leave) => leave.status === "REJECTED",
  ).length;

  // =====================================================
  // LOADING
  // =====================================================

  if (loading) {
    return (
      <div className="my-leave-page">
        <style>{styles}</style>

        <div className="leave-loading">
          <div className="leave-spinner"></div>
          <p>Loading your leave information...</p>
        </div>
      </div>
    );
  }

  // =====================================================
  // PAGE
  // =====================================================

  return (
    <div className="my-leave-page">
      <style>{styles}</style>

      {/* SIDEBAR */}

      <aside className="leave-sidebar">
        <div className="leave-logo">
          <div className="leave-logo-icon">E</div>

          <div>
            <div className="leave-logo-title">Employee</div>
            <div className="leave-logo-subtitle">Management</div>
          </div>
        </div>

        <div className="leave-menu-title">MAIN MENU</div>

        <nav>
          <button className="leave-menu-item" onClick={goDashboard}>
            <span>▦</span>
            <span>Dashboard</span>
          </button>

          <button
            className="leave-menu-item leave-menu-active"
            onClick={() => {}}
          >
            <span>▣</span>
            <span>My Leave</span>
          </button>

          <button className="leave-menu-item" onClick={goAttendance}>
            <span>◷</span>
            <span>Attendance</span>
          </button>

          <button className="leave-menu-item" onClick={goPayroll}>
            <span>₹</span>
            <span>Payroll</span>
          </button>

          <button className="leave-menu-item" onClick={goAnnouncements}>
            <span>▰</span>
            <span>Announcements</span>
          </button>
        </nav>

        <div className="leave-sidebar-bottom">
          <div className="leave-menu-title">SYSTEM</div>

          <button
            className="leave-menu-item logout-item"
            onClick={handleLogout}
          >
            <span>↪</span>
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* MAIN */}

      <div className="leave-main">
        <header className="leave-header">
          <div>
            <h2>My Leave</h2>
            <p>Manage your leave requests</p>
          </div>

          <div className="leave-user">
            <div className="leave-avatar">
              {user?.firstName ? user.firstName.charAt(0).toUpperCase() : "U"}
            </div>

            <div>
              <strong>
                {user?.firstName || ""} {user?.lastName || ""}
              </strong>
              <span>Employee</span>
            </div>
          </div>
        </header>

        <main className="leave-content">
          <div className="leave-page-title">
            <div>
              <h1>My Leave</h1>
              <p>Apply for leave and view your leave history.</p>
            </div>

            <button
              className="apply-leave-button"
              onClick={() => {
                setError("");
                setSuccess("");
                setShowForm(true);
              }}
            >
              + Apply Leave
            </button>
          </div>

          {error && <div className="leave-error">{error}</div>}

          {success && <div className="leave-success">{success}</div>}

          {/* SUMMARY */}

          <div className="leave-summary-grid">
            <div className="leave-summary-card">
              <div className="leave-summary-icon">▣</div>
              <div>
                <p>Total Requests</p>
                <h2>{leaves.length}</h2>
              </div>
            </div>

            <div className="leave-summary-card">
              <div className="leave-summary-icon pending">⏳</div>
              <div>
                <p>Pending</p>
                <h2>{pendingCount}</h2>
              </div>
            </div>

            <div className="leave-summary-card">
              <div className="leave-summary-icon approved">✓</div>
              <div>
                <p>Approved</p>
                <h2>{approvedCount}</h2>
              </div>
            </div>

            <div className="leave-summary-card">
              <div className="leave-summary-icon rejected">×</div>
              <div>
                <p>Rejected</p>
                <h2>{rejectedCount}</h2>
              </div>
            </div>
          </div>

          {/* APPLY FORM */}

          {showForm && (
            <div className="leave-form-container">
              <div className="leave-form-header">
                <div>
                  <h2>Apply for Leave</h2>
                  <p>Enter the details for your leave request.</p>
                </div>

                <button className="close-button" onClick={resetForm}>
                  ×
                </button>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="form-grid">
                  <div className="form-group">
                    <label>Leave Type</label>

                    <select
                      name="leaveType"
                      value={formData.leaveType}
                      onChange={handleChange}
                    >
                      <option value="OTHER">Other</option>
                      <option value="UNPAID">Unpaid</option>
                      <option value="CASUAL">Casual</option>
                      <option value="MATERNITY">Maternity</option>
                      <option value="SICK">Sick</option>
                      <option value="ANNUAL">Annual</option>
                      <option value="PATERNITY">Paternity</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label>Start Date</label>

                    <input
                      type="date"
                      name="startDate"
                      value={formData.startDate}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>End Date</label>

                    <input
                      type="date"
                      name="endDate"
                      value={formData.endDate}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="form-group full-width">
                    <label>Reason</label>

                    <textarea
                      name="reason"
                      value={formData.reason}
                      onChange={handleChange}
                      placeholder="Enter reason for leave..."
                      rows="4"
                      maxLength="1000"
                      required
                    />
                  </div>
                </div>

                <div className="form-actions">
                  <button
                    type="button"
                    className="cancel-button"
                    onClick={resetForm}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="submit-button"
                    disabled={submitting}
                  >
                    {submitting ? "Submitting..." : "Submit Leave"}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* LEAVE HISTORY */}

          <section className="leave-container">
            <div className="leave-container-header">
              <div>
                <h2>Leave History</h2>
                <p>Your submitted leave requests</p>
              </div>

              <button
                className="refresh-button"
                onClick={loadEmployeeAndLeaves}
              >
                ↻ Refresh
              </button>
            </div>

            {leaves.length === 0 ? (
              <div className="empty-leave">
                <div className="empty-leave-icon">▣</div>
                <h3>No Leave Requests</h3>
                <p>You have not submitted any leave requests yet.</p>
              </div>
            ) : (
              <div className="leave-table-wrapper">
                <table className="leave-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Leave Type</th>
                      <th>Start Date</th>
                      <th>End Date</th>
                      <th>Reason</th>
                      <th>Status</th>
                      <th>Review Comment</th>
                      <th>Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {leaves.map((leave, index) => (
                      <tr key={leave.id || index}>
                        <td>
                          <span className="leave-number">{index + 1}</span>
                        </td>

                        <td>
                          <strong>{formatLeaveType(leave.leaveType)}</strong>
                        </td>

                        <td>{formatDate(leave.startDate)}</td>

                        <td>{formatDate(leave.endDate)}</td>

                        <td>
                          <span className="reason-text">
                            {leave.reason || "-"}
                          </span>
                        </td>

                        <td>
                          <span
                            className={`leave-status ${getStatusClass(
                              leave.status,
                            )}`}
                          >
                            {leave.status || "PENDING"}
                          </span>
                        </td>

                        <td>{leave.reviewComment || "-"}</td>

                        <td>
                          {leave.status === "PENDING" ? (
                            <button
                              className="cancel-leave-button"
                              onClick={() => handleCancelLeave(leave.id)}
                            >
                              Cancel
                            </button>
                          ) : (
                            "-"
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
    </div>
  );
};

const styles = `
.my-leave-page {
  min-height: 100vh;
  display: flex;
  background: #f5f7fb;
  color: #1f2937;
  font-family: Arial, Helvetica, sans-serif;
}

.leave-sidebar {
  width: 240px;
  min-height: 100vh;
  background: #ffffff;
  border-right: 1px solid #e5e7eb;
  padding: 24px 16px;
  box-sizing: border-box;
  position: fixed;
  left: 0;
  top: 0;
  bottom: 0;
}

.leave-logo {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 4px 8px 28px;
}

.leave-logo-icon {
  width: 42px;
  height: 42px;
  border-radius: 10px;
  background: #2563eb;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 21px;
  font-weight: 700;
}

.leave-logo-title {
  font-size: 16px;
  font-weight: 700;
}

.leave-logo-subtitle {
  color: #64748b;
  font-size: 13px;
  margin-top: 2px;
}

.leave-menu-title {
  font-size: 11px;
  font-weight: 700;
  color: #94a3b8;
  margin: 12px 10px;
  letter-spacing: .7px;
}

.leave-menu-item {
  width: 100%;
  border: none;
  background: transparent;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 13px;
  border-radius: 8px;
  margin-bottom: 5px;
  color: #475569;
  font-size: 14px;
  cursor: pointer;
  text-align: left;
}

.leave-menu-item:hover {
  background: #f1f5f9;
}

.leave-menu-active {
  background: #eff6ff;
  color: #2563eb;
  font-weight: 700;
}

.logout-item {
  color: #ef4444;
}

.leave-sidebar-bottom {
  position: absolute;
  left: 16px;
  right: 16px;
  bottom: 20px;
}

.leave-main {
  margin-left: 240px;
  width: calc(100% - 240px);
  min-height: 100vh;
}

.leave-header {
  height: 76px;
  background: white;
  border-bottom: 1px solid #e5e7eb;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 30px;
  box-sizing: border-box;
}

.leave-header h2 {
  margin: 0 0 4px;
  font-size: 20px;
}

.leave-header p {
  margin: 0;
  color: #64748b;
  font-size: 13px;
}

.leave-user {
  display: flex;
  align-items: center;
  gap: 10px;
}

.leave-user strong {
  display: block;
  font-size: 13px;
}

.leave-user span {
  display: block;
  color: #64748b;
  font-size: 12px;
  margin-top: 3px;
}

.leave-avatar {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  background: #dbeafe;
  color: #2563eb;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
}

.leave-content {
  padding: 30px;
}

.leave-page-title {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
  margin-bottom: 24px;
}

.leave-page-title h1 {
  margin: 0 0 5px;
  font-size: 28px;
}

.leave-page-title p {
  margin: 0;
  color: #64748b;
  font-size: 14px;
}

.apply-leave-button,
.submit-button {
  border: none;
  background: #2563eb;
  color: white;
  padding: 11px 18px;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
}

.apply-leave-button:hover,
.submit-button:hover {
  background: #1d4ed8;
}

.leave-error,
.leave-success {
  padding: 14px 18px;
  border-radius: 8px;
  margin-bottom: 20px;
}

.leave-error {
  background: #fef2f2;
  color: #b91c1c;
  border: 1px solid #fecaca;
}

.leave-success {
  background: #ecfdf5;
  color: #047857;
  border: 1px solid #a7f3d0;
}

.leave-summary-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 18px;
  margin-bottom: 24px;
}

.leave-summary-card {
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 14px;
}

.leave-summary-icon {
  width: 46px;
  height: 46px;
  border-radius: 10px;
  background: #eff6ff;
  color: #2563eb;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
}

.leave-summary-icon.pending {
  background: #fffbeb;
  color: #d97706;
}

.leave-summary-icon.approved {
  background: #ecfdf5;
  color: #059669;
}

.leave-summary-icon.rejected {
  background: #fef2f2;
  color: #dc2626;
}

.leave-summary-card p {
  margin: 0 0 5px;
  color: #64748b;
  font-size: 12px;
}

.leave-summary-card h2 {
  margin: 0;
  font-size: 22px;
}

.leave-form-container,
.leave-container {
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  overflow: hidden;
  margin-bottom: 24px;
}

.leave-form-header,
.leave-container-header {
  padding: 20px 24px;
  border-bottom: 1px solid #e5e7eb;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.leave-form-header h2,
.leave-container-header h2 {
  margin: 0 0 5px;
  font-size: 19px;
}

.leave-form-header p,
.leave-container-header p {
  margin: 0;
  color: #64748b;
  font-size: 13px;
}

.close-button {
  border: none;
  background: #f1f5f9;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  font-size: 20px;
  cursor: pointer;
}

.form-grid {
  padding: 24px;
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 18px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 7px;
}

.full-width {
  grid-column: 1 / -1;
}

.form-group label {
  font-size: 13px;
  font-weight: 600;
}

.form-group input,
.form-group select,
.form-group textarea {
  border: 1px solid #d1d5db;
  border-radius: 7px;
  padding: 10px 12px;
  font-family: inherit;
  font-size: 14px;
  outline: none;
}

.form-group input:focus,
.form-group select:focus,
.form-group textarea:focus {
  border-color: #2563eb;
}

.form-actions {
  padding: 18px 24px;
  border-top: 1px solid #e5e7eb;
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.cancel-button,
.refresh-button {
  border: 1px solid #d1d5db;
  background: white;
  color: #475569;
  padding: 10px 16px;
  border-radius: 7px;
  cursor: pointer;
  font-weight: 600;
}

.refresh-button:hover,
.cancel-button:hover {
  background: #f8fafc;
}

.leave-table-wrapper {
  overflow-x: auto;
}

.leave-table {
  width: 100%;
  min-width: 1050px;
  border-collapse: collapse;
}

.leave-table th {
  background: #f8fafc;
  padding: 13px 15px;
  text-align: left;
  font-size: 12px;
  color: #475569;
  border-bottom: 1px solid #e5e7eb;
  white-space: nowrap;
}

.leave-table td {
  padding: 15px;
  border-bottom: 1px solid #f0f1f3;
  font-size: 13px;
  white-space: nowrap;
}

.leave-number {
  width: 27px;
  height: 27px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: #eff6ff;
  color: #2563eb;
  font-weight: 700;
}

.reason-text {
  display: inline-block;
  max-width: 220px;
  overflow: hidden;
  text-overflow: ellipsis;
}

.leave-status {
  display: inline-flex;
  padding: 6px 11px;
  border-radius: 20px;
  font-size: 11px;
  font-weight: 700;
}

.status-approved {
  background: #dcfce7;
  color: #166534;
}

.status-rejected {
  background: #fee2e2;
  color: #991b1b;
}

.status-cancelled {
  background: #f1f5f9;
  color: #475569;
}

.status-pending {
  background: #fef3c7;
  color: #92400e;
}

.cancel-leave-button {
  border: none;
  background: #fee2e2;
  color: #b91c1c;
  padding: 7px 11px;
  border-radius: 6px;
  cursor: pointer;
  font-size: 12px;
  font-weight: 600;
}

.empty-leave {
  padding: 65px 20px;
  text-align: center;
}

.empty-leave-icon {
  font-size: 42px;
  margin-bottom: 12px;
}

.empty-leave h3 {
  margin: 0 0 7px;
}

.empty-leave p {
  margin: 0;
  color: #64748b;
  font-size: 14px;
}

.leave-loading {
  min-height: 100vh;
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.leave-spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #e5e7eb;
  border-top-color: #2563eb;
  border-radius: 50%;
  animation: leave-spin .8s linear infinite;
}

.leave-loading p {
  color: #64748b;
  margin-top: 15px;
}

@keyframes leave-spin {
  to {
    transform: rotate(360deg);
  }
}

@media (max-width: 1000px) {
  .leave-summary-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .leave-sidebar {
    width: 210px;
  }

  .leave-main {
    margin-left: 210px;
    width: calc(100% - 210px);
  }
}

@media (max-width: 700px) {
  .leave-sidebar {
    display: none;
  }

  .leave-main {
    margin-left: 0;
    width: 100%;
  }

  .leave-content {
    padding: 18px;
  }

  .leave-summary-grid,
  .form-grid {
    grid-template-columns: 1fr;
  }

  .full-width {
    grid-column: auto;
  }

  .leave-page-title {
    flex-direction: column;
    align-items: flex-start;
  }

  .leave-header {
    padding: 0 18px;
  }
}
`;

export default MyLeave;
