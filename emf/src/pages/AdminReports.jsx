import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const API_BASE_URL = "http://localhost:8080/api";

function AdminReports() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ======================================================
  // LOAD REPORT
  // ======================================================

  useEffect(() => {
    loadReport();
  }, []);

  const loadReport = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_BASE_URL}/reports`);

      if (!response.ok) {
        throw new Error(`Failed to load report (${response.status})`);
      }

      const data = await response.json();
      setReport(data);
    } catch (err) {
      console.error("Report loading error:", err);
      setError(err.message || "Unable to load reports. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // ======================================================
  // LOGOUT
  // ======================================================

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/login");
  };

  // ======================================================
  // FORMAT CURRENCY
  // ======================================================

  const formatCurrency = (value) => {
    if (value === null || value === undefined) {
      return "₹0.00";
    }

    return `₹${Number(value).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  };

  // ======================================================
  // FORMAT DATE
  // ======================================================

  const formatDate = (date) => {
    if (!date) {
      return "-";
    }

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return date;
    }

    return parsedDate.toLocaleDateString("en-IN");
  };

  // ======================================================
  // STATUS CLASS
  // ======================================================

  const getStatusClass = (status) => {
    if (!status) {
      return "status-default";
    }

    switch (status.toUpperCase()) {
      case "APPROVED":
      case "PAID":
      case "PRESENT":
        return "status-success";

      case "PENDING":
      case "LATE":
        return "status-warning";

      case "REJECTED":
      case "ABSENT":
        return "status-danger";

      case "HALF_DAY":
      case "ON_LEAVE":
        return "status-info";

      default:
        return "status-default";
    }
  };

  // ======================================================
  // PRINT REPORT
  // ======================================================

  const handlePrint = () => {
    window.print();
  };

  // ======================================================
  // LOADING
  // ======================================================

  if (loading) {
    return (
      <div style={styles.loadingPage}>
        <div style={styles.loadingCard}>
          <div style={styles.spinner}></div>
          <h3>Loading Reports...</h3>
          <p>Please wait while we collect the report data.</p>
        </div>
      </div>
    );
  }

  // ======================================================
  // ERROR
  // ======================================================

  if (error) {
    return (
      <div style={styles.page}>
        <div style={styles.errorCard}>
          <h2>Unable to Load Reports</h2>
          <p>{error}</p>

          <div style={styles.errorButtons}>
            <button style={styles.primaryButton} onClick={loadReport}>
              Try Again
            </button>

            <button
              style={styles.secondaryButton}
              onClick={() => navigate("/admin")}
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!report) {
    return (
      <div style={styles.errorCard}>
        <h2>No Report Data</h2>
        <button style={styles.primaryButton} onClick={() => navigate("/admin")}>
          Back to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div style={styles.page}>
      {/* ==================================================
          HEADER
      ================================================== */}

      <header style={styles.header} className="report-header">
        <div>
          <h1 style={styles.headerTitle}>Reports</h1>
          <p style={styles.headerSubtitle}>
            Complete Employee Management System Reports
          </p>
        </div>

        <div style={styles.headerRight}>
          {user && (
            <div style={styles.userInfo}>
              <strong>
                {user.firstName || "Admin"} {user.lastName || ""}
              </strong>
              <span>Administrator</span>
            </div>
          )}

          <button
            style={styles.dashboardButton}
            onClick={() => navigate("/admin")}
          >
            Dashboard
          </button>

          <button style={styles.printButton} onClick={handlePrint}>
            Print Report
          </button>

          <button style={styles.logoutButton} onClick={handleLogout}>
            Logout
          </button>
        </div>
      </header>

      {/* ==================================================
          MAIN CONTENT
      ================================================== */}

      <main style={styles.container} className="report-content">
        {/* ==================================================
            REPORT TITLE
        ================================================== */}

        <section style={styles.titleSection}>
          <div>
            <h2 style={styles.pageTitle}>Management Reports</h2>
            <p style={styles.pageDescription}>
              Overview of employees, attendance, leaves and payroll.
            </p>
          </div>

          <button style={styles.refreshButton} onClick={loadReport}>
            ↻ Refresh
          </button>
        </section>

        {/* ==================================================
            EMPLOYEE SUMMARY
        ================================================== */}

        <section>
          <h2 style={styles.sectionTitle}>Employee Summary</h2>

          <div style={styles.cardGrid}>
            <SummaryCard
              title="Total Employees"
              value={report.totalEmployees}
              icon="👥"
              description="All employees"
            />

            <SummaryCard
              title="Active Employees"
              value={report.activeEmployees}
              icon="✓"
              description="Currently active"
            />

            <SummaryCard
              title="Inactive Employees"
              value={report.inactiveEmployees}
              icon="○"
              description="Currently inactive"
            />
          </div>
        </section>

        {/* ==================================================
            ATTENDANCE SUMMARY
        ================================================== */}

        <section>
          <h2 style={styles.sectionTitle}>Attendance Summary</h2>

          <div style={styles.cardGrid}>
            <SummaryCard
              title="Total Records"
              value={report.totalAttendanceRecords}
              icon="📊"
              description="Attendance records"
            />

            <SummaryCard
              title="Present"
              value={report.presentDays}
              icon="✓"
              description="Present days"
            />

            <SummaryCard
              title="Absent"
              value={report.absentDays}
              icon="✕"
              description="Absent days"
            />

            <SummaryCard
              title="Late"
              value={report.lateDays}
              icon="⏰"
              description="Late records"
            />

            <SummaryCard
              title="Half Day"
              value={report.halfDays}
              icon="◐"
              description="Half-day records"
            />

            <SummaryCard
              title="On Leave"
              value={report.onLeaveDays}
              icon="🏖"
              description="Leave attendance"
            />
          </div>
        </section>

        {/* ==================================================
            LEAVE SUMMARY
        ================================================== */}

        <section>
          <h2 style={styles.sectionTitle}>Leave Summary</h2>

          <div style={styles.cardGrid}>
            <SummaryCard
              title="Total Requests"
              value={report.totalLeaveRequests}
              icon="📝"
              description="All leave requests"
            />

            <SummaryCard
              title="Pending"
              value={report.pendingLeaves}
              icon="⏳"
              description="Waiting for review"
            />

            <SummaryCard
              title="Approved"
              value={report.approvedLeaves}
              icon="✓"
              description="Approved requests"
            />

            <SummaryCard
              title="Rejected"
              value={report.rejectedLeaves}
              icon="✕"
              description="Rejected requests"
            />
          </div>
        </section>

        {/* ==================================================
            PAYROLL SUMMARY
        ================================================== */}

        <section>
          <h2 style={styles.sectionTitle}>Payroll Summary</h2>

          <div style={styles.cardGrid}>
            <SummaryCard
              title="Payroll Records"
              value={report.totalPayrollRecords}
              icon="💰"
              description="Total payroll records"
            />

            <SummaryCard
              title="Paid Payrolls"
              value={report.paidPayrolls}
              icon="✓"
              description="Paid payroll records"
            />

            <SummaryCard
              title="Pending Payrolls"
              value={report.pendingPayrolls}
              icon="⏳"
              description="Pending payments"
            />
          </div>

          <div style={styles.salaryGrid}>
            <MoneyCard
              title="Total Basic Salary"
              value={report.totalBasicSalary}
            />

            <MoneyCard
              title="Total Allowances"
              value={report.totalAllowances}
            />

            <MoneyCard
              title="Total Deductions"
              value={report.totalDeductions}
            />

            <MoneyCard title="Total Tax" value={report.totalTax} />

            <MoneyCard
              title="Total Net Salary"
              value={report.totalNetSalary}
              highlight
            />
          </div>
        </section>

        {/* ==================================================
            EMPLOYEE REPORT
        ================================================== */}

        <section style={styles.tableSection}>
          <h2 style={styles.sectionTitle}>Employee Report</h2>

          <div style={styles.tableWrapper}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>ID</th>
                  <th style={styles.th}>Employee Code</th>
                  <th style={styles.th}>Name</th>
                  <th style={styles.th}>Email</th>
                  <th style={styles.th}>Department</th>
                  <th style={styles.th}>Designation</th>
                  <th style={styles.th}>Status</th>
                  <th style={styles.th}>Joining Date</th>
                  <th style={styles.th}>Salary</th>
                </tr>
              </thead>

              <tbody>
                {report.employees?.length > 0 ? (
                  report.employees.map((employee) => (
                    <tr key={employee.id}>
                      <td style={styles.td}>{employee.id}</td>

                      <td style={styles.td}>
                        <strong>{employee.employeeCode || "-"}</strong>
                      </td>

                      <td style={styles.td}>
                        {employee.firstName || ""} {employee.lastName || ""}
                      </td>

                      <td style={styles.td}>{employee.email || "-"}</td>

                      <td style={styles.td}>{employee.department || "-"}</td>

                      <td style={styles.td}>{employee.designation || "-"}</td>

                      <td style={styles.td}>
                        <span
                          className={
                            employee.active ? "status-success" : "status-danger"
                          }
                          style={styles.status}
                        >
                          {employee.active ? "ACTIVE" : "INACTIVE"}
                        </span>
                      </td>

                      <td style={styles.td}>
                        {formatDate(employee.joiningDate)}
                      </td>

                      <td style={styles.td}>
                        {formatCurrency(employee.salary)}
                      </td>
                    </tr>
                  ))
                ) : (
                  <EmptyRow colSpan={9} />
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* ==================================================
            ATTENDANCE REPORT
        ================================================== */}

        <section style={styles.tableSection}>
          <h2 style={styles.sectionTitle}>Attendance Report</h2>

          <div style={styles.tableWrapper}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>ID</th>
                  <th style={styles.th}>Employee</th>
                  <th style={styles.th}>Code</th>
                  <th style={styles.th}>Date</th>
                  <th style={styles.th}>Clock In</th>
                  <th style={styles.th}>Clock Out</th>
                  <th style={styles.th}>Status</th>
                  <th style={styles.th}>Manual</th>
                  <th style={styles.th}>Remarks</th>
                </tr>
              </thead>

              <tbody>
                {report.attendance?.length > 0 ? (
                  report.attendance.map((record) => (
                    <tr key={record.id}>
                      <td style={styles.td}>{record.id}</td>

                      <td style={styles.td}>
                        <strong>{record.employeeName || "-"}</strong>
                      </td>

                      <td style={styles.td}>{record.employeeCode || "-"}</td>

                      <td style={styles.td}>
                        {formatDate(record.attendanceDate)}
                      </td>

                      <td style={styles.td}>{record.clockIn || "-"}</td>

                      <td style={styles.td}>{record.clockOut || "-"}</td>

                      <td style={styles.td}>
                        <span
                          className={getStatusClass(record.status)}
                          style={styles.status}
                        >
                          {record.status || "-"}
                        </span>
                      </td>

                      <td style={styles.td}>
                        {record.manuallyUpdated ? "YES" : "NO"}
                      </td>

                      <td style={styles.td}>{record.remarks || "-"}</td>
                    </tr>
                  ))
                ) : (
                  <EmptyRow colSpan={9} />
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* ==================================================
            LEAVE REPORT
        ================================================== */}

        <section style={styles.tableSection}>
          <h2 style={styles.sectionTitle}>Leave Report</h2>

          <div style={styles.tableWrapper}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>ID</th>
                  <th style={styles.th}>Employee</th>
                  <th style={styles.th}>Code</th>
                  <th style={styles.th}>Leave Type</th>
                  <th style={styles.th}>Start Date</th>
                  <th style={styles.th}>End Date</th>
                  <th style={styles.th}>Reason</th>
                  <th style={styles.th}>Status</th>
                  <th style={styles.th}>Created At</th>
                  <th style={styles.th}>Review Comment</th>
                </tr>
              </thead>

              <tbody>
                {report.leaves?.length > 0 ? (
                  report.leaves.map((leave) => (
                    <tr key={leave.id}>
                      <td style={styles.td}>{leave.id}</td>

                      <td style={styles.td}>
                        <strong>{leave.employeeName || "-"}</strong>
                      </td>

                      <td style={styles.td}>{leave.employeeCode || "-"}</td>

                      <td style={styles.td}>{leave.leaveType || "-"}</td>

                      <td style={styles.td}>{formatDate(leave.startDate)}</td>

                      <td style={styles.td}>{formatDate(leave.endDate)}</td>

                      <td style={styles.td}>{leave.reason || "-"}</td>

                      <td style={styles.td}>
                        <span
                          className={getStatusClass(leave.status)}
                          style={styles.status}
                        >
                          {leave.status || "-"}
                        </span>
                      </td>

                      <td style={styles.td}>
                        {leave.createdAt
                          ? new Date(leave.createdAt).toLocaleString("en-IN")
                          : "-"}
                      </td>

                      <td style={styles.td}>{leave.reviewComment || "-"}</td>
                    </tr>
                  ))
                ) : (
                  <EmptyRow colSpan={10} />
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* ==================================================
            PAYROLL REPORT
        ================================================== */}

        <section style={styles.tableSection}>
          <h2 style={styles.sectionTitle}>Payroll Report</h2>

          <div style={styles.tableWrapper}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>ID</th>
                  <th style={styles.th}>Employee</th>
                  <th style={styles.th}>Code</th>
                  <th style={styles.th}>Period Start</th>
                  <th style={styles.th}>Period End</th>
                  <th style={styles.th}>Basic Salary</th>
                  <th style={styles.th}>Allowances</th>
                  <th style={styles.th}>Bonus</th>
                  <th style={styles.th}>Deductions</th>
                  <th style={styles.th}>Tax</th>
                  <th style={styles.th}>Net Salary</th>
                  <th style={styles.th}>Payment Date</th>
                  <th style={styles.th}>Status</th>
                </tr>
              </thead>

              <tbody>
                {report.payroll?.length > 0 ? (
                  report.payroll.map((payroll) => (
                    <tr key={payroll.id}>
                      <td style={styles.td}>{payroll.id}</td>

                      <td style={styles.td}>
                        <strong>{payroll.employeeName || "-"}</strong>
                      </td>

                      <td style={styles.td}>{payroll.employeeCode || "-"}</td>

                      <td style={styles.td}>
                        {formatDate(payroll.payPeriodStart)}
                      </td>

                      <td style={styles.td}>
                        {formatDate(payroll.payPeriodEnd)}
                      </td>

                      <td style={styles.td}>
                        {formatCurrency(payroll.basicSalary)}
                      </td>

                      <td style={styles.td}>
                        {formatCurrency(payroll.allowances)}
                      </td>

                      <td style={styles.td}>{formatCurrency(payroll.bonus)}</td>

                      <td style={styles.td}>
                        {formatCurrency(payroll.deductions)}
                      </td>

                      <td style={styles.td}>{formatCurrency(payroll.tax)}</td>

                      <td style={styles.td}>
                        <strong>{formatCurrency(payroll.netSalary)}</strong>
                      </td>

                      <td style={styles.td}>
                        {formatDate(payroll.paymentDate)}
                      </td>

                      <td style={styles.td}>
                        <span
                          className={getStatusClass(payroll.status)}
                          style={styles.status}
                        >
                          {payroll.status || "-"}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <EmptyRow colSpan={13} />
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>

      {/* ==================================================
          PRINT STYLES
      ================================================== */}

      <style>
        {`
          * {
            box-sizing: border-box;
          }

          body {
            margin: 0;
            font-family: Arial, Helvetica, sans-serif;
            background: #f8fafc;
          }

          .status-success {
            background: #dcfce7 !important;
            color: #166534 !important;
          }

          .status-warning {
            background: #fef3c7 !important;
            color: #92400e !important;
          }

          .status-danger {
            background: #fee2e2 !important;
            color: #991b1b !important;
          }

          .status-info {
            background: #dbeafe !important;
            color: #1e40af !important;
          }

          .status-default {
            background: #e2e8f0 !important;
            color: #334155 !important;
          }

          @media print {
            body {
              background: white !important;
            }

            .report-header {
              display: none !important;
            }

            .report-content {
              padding: 10px !important;
              max-width: none !important;
            }

            .tableSection {
              break-inside: avoid;
            }

            table {
              font-size: 9px !important;
            }

            button {
              display: none !important;
            }
          }
        `}
      </style>
    </div>
  );
}

// ======================================================
// SUMMARY CARD
// ======================================================

function SummaryCard({ title, value, icon, description }) {
  return (
    <div style={styles.summaryCard}>
      <div style={styles.summaryIcon}>{icon}</div>

      <div style={styles.summaryContent}>
        <p style={styles.summaryTitle}>{title}</p>

        <h3 style={styles.summaryValue}>{value ?? 0}</h3>

        <p style={styles.summaryDescription}>{description}</p>
      </div>
    </div>
  );
}

// ======================================================
// MONEY CARD
// ======================================================

function MoneyCard({ title, value, highlight = false }) {
  const formattedValue =
    value === null || value === undefined
      ? "₹0.00"
      : `₹${Number(value).toLocaleString("en-IN", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}`;

  return (
    <div
      style={{
        ...styles.moneyCard,
        ...(highlight ? styles.highlightMoneyCard : {}),
      }}
    >
      <p style={styles.moneyTitle}>{title}</p>

      <h3 style={styles.moneyValue}>{formattedValue}</h3>
    </div>
  );
}

// ======================================================
// EMPTY ROW
// ======================================================

function EmptyRow({ colSpan }) {
  return (
    <tr>
      <td
        colSpan={colSpan}
        style={{
          ...styles.td,
          textAlign: "center",
          padding: "30px",
          color: "#64748b",
        }}
      >
        No records found.
      </td>
    </tr>
  );
}

// ======================================================
// STYLES
// ======================================================

const styles = {
  page: {
    minHeight: "100vh",
    background: "#f8fafc",
    color: "#0f172a",
  },

  loadingPage: {
    minHeight: "100vh",
    background: "#f8fafc",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
  },

  loadingCard: {
    background: "#ffffff",
    padding: "40px",
    borderRadius: "14px",
    textAlign: "center",
    boxShadow: "0 10px 30px rgba(15, 23, 42, 0.08)",
  },

  spinner: {
    width: "38px",
    height: "38px",
    border: "4px solid #e2e8f0",
    borderTop: "4px solid #2563eb",
    borderRadius: "50%",
    margin: "0 auto 20px",
    animation: "spin 1s linear infinite",
  },

  header: {
    background: "#0f172a",
    color: "#ffffff",
    padding: "18px 30px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "20px",
    flexWrap: "wrap",
  },

  headerTitle: {
    margin: 0,
    fontSize: "26px",
  },

  headerSubtitle: {
    margin: "5px 0 0",
    color: "#cbd5e1",
    fontSize: "14px",
  },

  headerRight: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    flexWrap: "wrap",
  },

  userInfo: {
    display: "flex",
    flexDirection: "column",
    marginRight: "8px",
    fontSize: "13px",
  },

  dashboardButton: {
    border: "1px solid #475569",
    background: "#1e293b",
    color: "#ffffff",
    padding: "10px 14px",
    borderRadius: "7px",
    cursor: "pointer",
  },

  printButton: {
    border: "none",
    background: "#2563eb",
    color: "#ffffff",
    padding: "10px 14px",
    borderRadius: "7px",
    cursor: "pointer",
    fontWeight: "600",
  },

  logoutButton: {
    border: "none",
    background: "#dc2626",
    color: "#ffffff",
    padding: "10px 14px",
    borderRadius: "7px",
    cursor: "pointer",
  },

  container: {
    maxWidth: "1500px",
    margin: "0 auto",
    padding: "30px",
  },

  titleSection: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "20px",
    marginBottom: "30px",
  },

  pageTitle: {
    margin: 0,
    fontSize: "30px",
  },

  pageDescription: {
    color: "#64748b",
    marginTop: "8px",
  },

  refreshButton: {
    border: "none",
    background: "#0f172a",
    color: "#ffffff",
    padding: "11px 18px",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "600",
  },

  sectionTitle: {
    fontSize: "21px",
    margin: "30px 0 15px",
  },

  cardGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
    gap: "18px",
  },

  summaryCard: {
    background: "#ffffff",
    border: "1px solid #e2e8f0",
    borderRadius: "12px",
    padding: "20px",
    display: "flex",
    alignItems: "center",
    gap: "15px",
    boxShadow: "0 4px 15px rgba(15, 23, 42, 0.04)",
  },

  summaryIcon: {
    width: "50px",
    height: "50px",
    borderRadius: "10px",
    background: "#eff6ff",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    fontSize: "22px",
  },

  summaryContent: {
    minWidth: 0,
  },

  summaryTitle: {
    margin: 0,
    color: "#64748b",
    fontSize: "13px",
    fontWeight: "600",
  },

  summaryValue: {
    margin: "5px 0",
    fontSize: "26px",
  },

  summaryDescription: {
    margin: 0,
    color: "#94a3b8",
    fontSize: "12px",
  },

  salaryGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "18px",
    marginTop: "18px",
  },

  moneyCard: {
    background: "#ffffff",
    border: "1px solid #e2e8f0",
    borderRadius: "12px",
    padding: "20px",
    boxShadow: "0 4px 15px rgba(15, 23, 42, 0.04)",
  },

  highlightMoneyCard: {
    border: "2px solid #2563eb",
  },

  moneyTitle: {
    margin: 0,
    color: "#64748b",
    fontSize: "13px",
    fontWeight: "600",
  },

  moneyValue: {
    margin: "8px 0 0",
    fontSize: "24px",
  },

  tableSection: {
    marginTop: "35px",
  },

  tableWrapper: {
    background: "#ffffff",
    border: "1px solid #e2e8f0",
    borderRadius: "12px",
    overflowX: "auto",
    boxShadow: "0 4px 15px rgba(15, 23, 42, 0.04)",
  },

  table: {
    width: "100%",
    borderCollapse: "collapse",
    minWidth: "900px",
  },

  th: {
    background: "#f1f5f9",
    color: "#334155",
    textAlign: "left",
    padding: "13px 12px",
    fontSize: "12px",
    borderBottom: "1px solid #e2e8f0",
    whiteSpace: "nowrap",
  },

  td: {
    padding: "13px 12px",
    borderBottom: "1px solid #e2e8f0",
    fontSize: "13px",
    whiteSpace: "nowrap",
  },

  status: {
    display: "inline-block",
    padding: "5px 9px",
    borderRadius: "999px",
    fontSize: "11px",
    fontWeight: "700",
  },

  errorCard: {
    maxWidth: "600px",
    margin: "80px auto",
    padding: "35px",
    background: "#ffffff",
    borderRadius: "14px",
    textAlign: "center",
    boxShadow: "0 10px 30px rgba(15, 23, 42, 0.08)",
  },

  errorButtons: {
    display: "flex",
    justifyContent: "center",
    gap: "12px",
    marginTop: "20px",
  },

  primaryButton: {
    border: "none",
    background: "#2563eb",
    color: "#ffffff",
    padding: "11px 18px",
    borderRadius: "7px",
    cursor: "pointer",
  },

  secondaryButton: {
    border: "1px solid #cbd5e1",
    background: "#ffffff",
    color: "#334155",
    padding: "11px 18px",
    borderRadius: "7px",
    cursor: "pointer",
  },
};

export default AdminReports;
