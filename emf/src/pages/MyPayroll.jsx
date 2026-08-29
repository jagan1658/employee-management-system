import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const API_BASE_URL = "http://localhost:8080/api";

const MyPayroll = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [payrolls, setPayrolls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (user?.userId) {
      loadPayroll();
    }
  }, [user]);

  const loadPayroll = async () => {
    try {
      setLoading(true);
      setError("");

      let employeeId = user?.employeeId;

      if (!employeeId && user?.userId) {
        const employeeResponse = await axios.get(
          `${API_BASE_URL}/employees/user/${user.userId}`,
        );

        employeeId = employeeResponse.data?.id;
      }

      if (!employeeId) {
        throw new Error(
          "Employee record could not be found for the logged-in user.",
        );
      }

      const response = await axios.get(
        `${API_BASE_URL}/payroll/employee/${employeeId}`,
      );

      setPayrolls(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      console.error("Error loading payroll:", err);

      if (err.response?.data?.message) {
        setError(err.response.data.message);
      } else if (typeof err.response?.data === "string") {
        setError(err.response.data);
      } else {
        setError(err.message || "Failed to load payroll information.");
      }
    } finally {
      setLoading(false);
    }
  };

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

  const formatMoney = (amount) => {
    const value = Number(amount || 0);

    return value.toLocaleString("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  const getStatusClass = (status) => {
    return status === "PAID" ? "status-paid" : "status-pending";
  };

  const goDashboard = () => {
    navigate("/employee");
  };

  const goAttendance = () => {
    // IMPORTANT:
    // Attendance is already inside EmployeeDashboard.
    // There is NO /employee/attendance route.
    navigate("/employee");
  };

  const goLeave = () => {
    navigate("/employee/leave");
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

  const paidPayrolls = payrolls.filter(
    (payroll) => payroll.status === "PAID",
  ).length;

  const pendingPayrolls = payrolls.filter(
    (payroll) => payroll.status === "PENDING",
  ).length;

  const totalNetSalary = payrolls.reduce(
    (total, payroll) => total + Number(payroll.netSalary || 0),
    0,
  );

  if (loading) {
    return (
      <div className="my-payroll-page">
        <style>{styles}</style>

        <div className="payroll-loading">
          <div className="payroll-spinner"></div>
          <p>Loading payroll information...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="my-payroll-page">
      <style>{styles}</style>

      {/* SIDEBAR */}

      <aside className="payroll-sidebar">
        <div className="payroll-logo">
          <div className="payroll-logo-icon">E</div>

          <div>
            <div className="payroll-logo-title">Employee</div>
            <div className="payroll-logo-subtitle">Management</div>
          </div>
        </div>

        <div className="payroll-menu-title">MAIN MENU</div>

        <nav>
          <button className="payroll-menu-item" onClick={goDashboard}>
            <span>▦</span>
            <span>Dashboard</span>
          </button>

          <button className="payroll-menu-item" onClick={goLeave}>
            <span>▣</span>
            <span>My Leave</span>
          </button>

          <button className="payroll-menu-item" onClick={goAttendance}>
            <span>◷</span>
            <span>Attendance</span>
          </button>

          <button
            className="payroll-menu-item payroll-menu-active"
            onClick={() => {}}
          >
            <span>₹</span>
            <span>Payroll</span>
          </button>

          <button className="payroll-menu-item" onClick={goAnnouncements}>
            <span>▰</span>
            <span>Announcements</span>
          </button>
        </nav>

        <div className="payroll-sidebar-bottom">
          <div className="payroll-menu-title">SYSTEM</div>

          <button
            className="payroll-menu-item payroll-logout"
            onClick={handleLogout}
          >
            <span>↪</span>
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* MAIN */}

      <div className="payroll-main">
        <header className="payroll-header">
          <div>
            <h2>Payroll</h2>
            <p>View your salary and payroll history</p>
          </div>

          <div className="payroll-user">
            <div className="payroll-avatar">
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

        <main className="payroll-content">
          <div className="payroll-page-title">
            <div>
              <h1>My Payroll</h1>
              <p>View your salary and payroll history.</p>
            </div>

            <button className="refresh-button" onClick={loadPayroll}>
              ↻ Refresh
            </button>
          </div>

          {error && (
            <div className="payroll-error">
              <strong>Error:</strong> {error}
            </div>
          )}

          {/* SUMMARY */}

          <div className="payroll-summary-grid">
            <div className="payroll-summary-card">
              <div className="summary-icon">💰</div>

              <div>
                <p>Total Payroll</p>
                <h2>{payrolls.length}</h2>
              </div>
            </div>

            <div className="payroll-summary-card">
              <div className="summary-icon paid-icon">✓</div>

              <div>
                <p>Paid</p>
                <h2>{paidPayrolls}</h2>
              </div>
            </div>

            <div className="payroll-summary-card">
              <div className="summary-icon pending-icon">⏳</div>

              <div>
                <p>Pending</p>
                <h2>{pendingPayrolls}</h2>
              </div>
            </div>

            <div className="payroll-summary-card">
              <div className="summary-icon salary-icon">₹</div>

              <div>
                <p>Total Net Salary</p>
                <h2>{formatMoney(totalNetSalary)}</h2>
              </div>
            </div>
          </div>

          {/* PAYROLL HISTORY */}

          <div className="payroll-container">
            <div className="payroll-container-header">
              <div>
                <h2>Payroll History</h2>
                <p>Your salary records</p>
              </div>
            </div>

            {payrolls.length === 0 ? (
              <div className="empty-payroll">
                <div className="empty-payroll-icon">💰</div>

                <h3>No Payroll Records</h3>

                <p>No payroll information has been created for you yet.</p>
              </div>
            ) : (
              <div className="payroll-table-wrapper">
                <table className="payroll-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Pay Period</th>
                      <th>Basic Salary</th>
                      <th>Allowances</th>
                      <th>Bonus</th>
                      <th>Deductions</th>
                      <th>Tax</th>
                      <th>Net Salary</th>
                      <th>Payment Date</th>
                      <th>Status</th>
                      <th>Notes</th>
                    </tr>
                  </thead>

                  <tbody>
                    {payrolls.map((payroll, index) => (
                      <tr key={payroll.id || index}>
                        <td>
                          <span className="record-number">{index + 1}</span>
                        </td>

                        <td>
                          <div className="pay-period">
                            <strong>
                              {formatDate(payroll.payPeriodStart)}
                            </strong>

                            <span>to</span>

                            <strong>{formatDate(payroll.payPeriodEnd)}</strong>
                          </div>
                        </td>

                        <td>{formatMoney(payroll.basicSalary)}</td>

                        <td>{formatMoney(payroll.allowances)}</td>

                        <td>{formatMoney(payroll.bonus)}</td>

                        <td className="deduction">
                          {formatMoney(payroll.deductions)}
                        </td>

                        <td className="deduction">
                          {formatMoney(payroll.tax)}
                        </td>

                        <td>
                          <strong className="net-salary">
                            {formatMoney(payroll.netSalary)}
                          </strong>
                        </td>

                        <td>{formatDate(payroll.paymentDate)}</td>

                        <td>
                          <span
                            className={`payroll-status ${getStatusClass(
                              payroll.status,
                            )}`}
                          >
                            {payroll.status || "PENDING"}
                          </span>
                        </td>

                        <td>
                          <span className="payroll-notes">
                            {payroll.notes || "-"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

const styles = `
.my-payroll-page {
  min-height: 100vh;
  display: flex;
  background: #f5f7fb;
  color: #1f2937;
  font-family: Arial, Helvetica, sans-serif;
}

.payroll-sidebar {
  width: 240px;
  min-height: 100vh;
  background: white;
  border-right: 1px solid #e5e7eb;
  padding: 24px 16px;
  box-sizing: border-box;
  position: fixed;
  left: 0;
  top: 0;
  bottom: 0;
}

.payroll-logo {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 4px 8px 28px;
}

.payroll-logo-icon {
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

.payroll-logo-title {
  font-size: 16px;
  font-weight: 700;
}

.payroll-logo-subtitle {
  color: #64748b;
  font-size: 13px;
  margin-top: 2px;
}

.payroll-menu-title {
  font-size: 11px;
  font-weight: 700;
  color: #94a3b8;
  margin: 12px 10px;
  letter-spacing: .7px;
}

.payroll-menu-item {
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

.payroll-menu-item:hover {
  background: #f1f5f9;
}

.payroll-menu-active {
  background: #eff6ff;
  color: #2563eb;
  font-weight: 700;
}

.payroll-logout {
  color: #ef4444;
}

.payroll-sidebar-bottom {
  position: absolute;
  left: 16px;
  right: 16px;
  bottom: 20px;
}

.payroll-main {
  margin-left: 240px;
  width: calc(100% - 240px);
  min-height: 100vh;
}

.payroll-header {
  height: 76px;
  background: white;
  border-bottom: 1px solid #e5e7eb;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 30px;
  box-sizing: border-box;
}

.payroll-header h2 {
  margin: 0 0 4px;
  font-size: 20px;
}

.payroll-header p {
  margin: 0;
  color: #64748b;
  font-size: 13px;
}

.payroll-user {
  display: flex;
  align-items: center;
  gap: 10px;
}

.payroll-user strong {
  display: block;
  font-size: 13px;
}

.payroll-user span {
  display: block;
  color: #64748b;
  font-size: 12px;
  margin-top: 3px;
}

.payroll-avatar {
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

.payroll-content {
  padding: 30px;
}

.payroll-page-title {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.payroll-page-title h1 {
  margin: 0 0 5px;
  font-size: 28px;
}

.payroll-page-title p {
  margin: 0;
  color: #64748b;
  font-size: 14px;
}

.refresh-button {
  border: 1px solid #d1d5db;
  background: white;
  color: #475569;
  padding: 10px 16px;
  border-radius: 7px;
  cursor: pointer;
  font-weight: 600;
}

.refresh-button:hover {
  background: #f8fafc;
}

.payroll-error {
  margin-bottom: 20px;
  padding: 14px 18px;
  border-radius: 8px;
  border: 1px solid #fecaca;
  background: #fef2f2;
  color: #b91c1c;
}

.payroll-summary-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 18px;
  margin-bottom: 25px;
}

.payroll-summary-card {
  display: flex;
  align-items: center;
  gap: 15px;
  min-height: 110px;
  padding: 20px;
  border-radius: 12px;
  background: white;
  border: 1px solid #e5e7eb;
  box-shadow: 0 2px 8px rgba(0,0,0,.04);
}

.summary-icon {
  width: 50px;
  height: 50px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  border-radius: 10px;
  background: #eff6ff;
  font-size: 23px;
}

.paid-icon {
  background: #ecfdf5;
}

.pending-icon {
  background: #fffbeb;
}

.salary-icon {
  background: #f5f3ff;
  font-size: 25px;
  font-weight: 700;
}

.payroll-summary-card p {
  margin: 0 0 7px;
  color: #6b7280;
  font-size: 13px;
}

.payroll-summary-card h2 {
  margin: 0;
  color: #111827;
  font-size: 22px;
}

.payroll-container {
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0,0,0,.04);
  overflow: hidden;
}

.payroll-container-header {
  padding: 22px 24px;
  border-bottom: 1px solid #e5e7eb;
}

.payroll-container-header h2 {
  margin: 0 0 5px;
  font-size: 20px;
}

.payroll-container-header p {
  margin: 0;
  color: #6b7280;
  font-size: 14px;
}

.payroll-table-wrapper {
  width: 100%;
  overflow-x: auto;
}

.payroll-table {
  width: 100%;
  min-width: 1250px;
  border-collapse: collapse;
}

.payroll-table th {
  padding: 14px 16px;
  text-align: left;
  background: #f9fafb;
  color: #4b5563;
  border-bottom: 1px solid #e5e7eb;
  font-size: 12px;
  font-weight: 700;
  white-space: nowrap;
}

.payroll-table td {
  padding: 16px;
  border-bottom: 1px solid #f0f1f3;
  font-size: 13px;
  white-space: nowrap;
}

.payroll-table tbody tr:hover {
  background: #fafafa;
}

.record-number {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: #eff6ff;
  color: #2563eb;
  font-weight: 700;
}

.pay-period {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.pay-period span {
  color: #9ca3af;
  font-size: 11px;
}

.deduction {
  color: #dc2626;
}

.net-salary {
  color: #059669;
  font-size: 14px;
}

.payroll-status {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 75px;
  padding: 6px 11px;
  border-radius: 20px;
  font-size: 11px;
  font-weight: 700;
}

.status-paid {
  background: #dcfce7;
  color: #166534;
}

.status-pending {
  background: #fef3c7;
  color: #92400e;
}

.payroll-notes {
  display: inline-block;
  max-width: 180px;
  overflow: hidden;
  text-overflow: ellipsis;
  color: #6b7280;
}

.empty-payroll {
  padding: 70px 20px;
  text-align: center;
}

.empty-payroll-icon {
  margin-bottom: 15px;
  font-size: 45px;
}

.empty-payroll h3 {
  margin: 0 0 8px;
  font-size: 20px;
}

.empty-payroll p {
  margin: 0;
  color: #6b7280;
  font-size: 14px;
}

.payroll-loading {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 100%;
}

.payroll-loading p {
  margin-top: 15px;
  color: #6b7280;
}

.payroll-spinner {
  width: 42px;
  height: 42px;
  border: 4px solid #e5e7eb;
  border-top-color: #2563eb;
  border-radius: 50%;
  animation: payroll-spin .8s linear infinite;
}

@keyframes payroll-spin {
  to {
    transform: rotate(360deg);
  }
}

@media (max-width: 1100px) {
  .payroll-summary-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 700px) {
  .payroll-sidebar {
    display: none;
  }

  .payroll-main {
    margin-left: 0;
    width: 100%;
  }

  .payroll-content {
    padding: 18px;
  }

  .payroll-header {
    padding: 0 18px;
  }

  .payroll-summary-grid {
    grid-template-columns: 1fr;
  }

  .payroll-page-title {
    flex-direction: column;
    align-items: flex-start;
    gap: 15px;
  }
}
`;

export default MyPayroll;
