import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const API_BASE_URL = "http://localhost:8080/api";

function AttendanceManagement() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [attendance, setAttendance] = useState([]);
  const [employees, setEmployees] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [filterDate, setFilterDate] = useState("");
  const [searchText, setSearchText] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingAttendance, setEditingAttendance] = useState(null);

  const [formData, setFormData] = useState({
    employeeId: "",
    attendanceDate: "",
    clockIn: "",
    clockOut: "",
    status: "PRESENT",
    remarks: "",
  });

  // =====================================================
  // LOAD ATTENDANCE
  // =====================================================

  const loadAttendance = async () => {
    try {
      setLoading(true);
      setError("");

      let url = `${API_BASE_URL}/attendance`;

      if (filterDate) {
        url = `${API_BASE_URL}/attendance/date?date=${filterDate}`;
      }

      const response = await fetch(url);

      if (!response.ok) {
        throw new Error("Failed to load attendance");
      }

      const data = await response.json();

      setAttendance(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Failed to load attendance");
    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // LOAD EMPLOYEES
  // =====================================================

  const loadEmployees = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/employees`);

      if (!response.ok) {
        throw new Error("Failed to load employees");
      }

      const data = await response.json();

      setEmployees(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Employee loading error:", err);
    }
  };

  useEffect(() => {
    loadAttendance();
    loadEmployees();
  }, []);

  // =====================================================
  // FILTER BY DATE
  // =====================================================

  const handleDateFilter = async () => {
    await loadAttendance();
  };

  const clearDateFilter = async () => {
    setFilterDate("");

    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_BASE_URL}/attendance`);

      if (!response.ok) {
        throw new Error("Failed to load attendance");
      }

      const data = await response.json();

      setAttendance(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Failed to load attendance");
    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // FORM CHANGE
  // =====================================================

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // =====================================================
  // OPEN ADD FORM
  // =====================================================

  const openAddForm = () => {
    setEditingAttendance(null);

    setFormData({
      employeeId: "",
      attendanceDate: new Date().toISOString().split("T")[0],
      clockIn: "",
      clockOut: "",
      status: "PRESENT",
      remarks: "",
    });

    setError("");
    setSuccess("");
    setShowForm(true);
  };

  // =====================================================
  // OPEN EDIT FORM
  // =====================================================

  const openEditForm = (record) => {
    setEditingAttendance(record);

    setFormData({
      employeeId: record.employee?.id || "",
      attendanceDate: record.attendanceDate || "",
      clockIn: record.clockIn || "",
      clockOut: record.clockOut || "",
      status: record.status || "PRESENT",
      remarks: record.remarks || "",
    });

    setError("");
    setSuccess("");
    setShowForm(true);
  };

  // =====================================================
  // CLOSE FORM
  // =====================================================

  const closeForm = () => {
    setShowForm(false);
    setEditingAttendance(null);
  };

  // =====================================================
  // SUBMIT FORM
  // =====================================================

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!user?.id) {
      setError("Logged-in user ID was not found.");
      return;
    }

    if (!editingAttendance && !formData.employeeId) {
      setError("Please select an employee.");
      return;
    }

    if (!formData.attendanceDate) {
      setError("Please select an attendance date.");
      return;
    }

    try {
      const payload = {
        attendanceDate: formData.attendanceDate,
        clockIn: formData.clockIn || null,
        clockOut: formData.clockOut || null,
        status: formData.status,
        remarks: formData.remarks || null,
      };

      let url;
      let method;

      if (editingAttendance) {
        url =
          `${API_BASE_URL}/attendance/` +
          `${editingAttendance.id}` +
          `?updatedByUserId=${user.id}`;

        method = "PUT";
      } else {
        url =
          `${API_BASE_URL}/attendance/manual/` +
          `${formData.employeeId}` +
          `?updatedByUserId=${user.id}`;

        method = "POST";
      }

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const responseText = await response.text();

      if (!response.ok) {
        throw new Error(responseText || "Failed to save attendance");
      }

      setSuccess(
        editingAttendance
          ? "Attendance updated successfully."
          : "Attendance added successfully.",
      );

      setShowForm(false);
      setEditingAttendance(null);

      await loadAttendance();
    } catch (err) {
      setError(err.message || "Failed to save attendance");
    }
  };

  // =====================================================
  // DELETE ATTENDANCE
  // =====================================================

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this attendance record?",
    );

    if (!confirmed) {
      return;
    }

    try {
      setError("");
      setSuccess("");

      const response = await fetch(`${API_BASE_URL}/attendance/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const responseText = await response.text();

        throw new Error(responseText || "Failed to delete attendance");
      }

      setSuccess("Attendance deleted successfully.");

      await loadAttendance();
    } catch (err) {
      setError(err.message || "Failed to delete attendance");
    }
  };

  // =====================================================
  // SEARCH
  // =====================================================

  const filteredAttendance = attendance.filter((record) => {
    if (!searchText.trim()) {
      return true;
    }

    const search = searchText.toLowerCase();

    const employee = record.employee;

    const firstName = employee?.user?.firstName || "";
    const lastName = employee?.user?.lastName || "";
    const employeeCode = employee?.employeeCode || "";
    const designation = employee?.designation || "";

    return (
      firstName.toLowerCase().includes(search) ||
      lastName.toLowerCase().includes(search) ||
      employeeCode.toLowerCase().includes(search) ||
      designation.toLowerCase().includes(search)
    );
  });

  // =====================================================
  // EMPLOYEE NAME
  // =====================================================

  const getEmployeeName = (record) => {
    const employee = record.employee;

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

    if (employee.employeeCode) {
      return employee.employeeCode;
    }

    return `Employee #${employee.id}`;
  };

  // =====================================================
  // EMPLOYEE CODE
  // =====================================================

  const getEmployeeCode = (record) => {
    return record.employee?.employeeCode || "-";
  };

  // =====================================================
  // STATUS DISPLAY
  // =====================================================

  const formatStatus = (status) => {
    if (!status) {
      return "-";
    }

    return status
      .replaceAll("_", " ")
      .toLowerCase()
      .replace(/\b\w/g, (letter) => letter.toUpperCase());
  };

  // =====================================================
  // COUNTS
  // =====================================================

  const totalRecords = attendance.length;

  const presentCount = attendance.filter(
    (item) => item.status === "PRESENT",
  ).length;

  const absentCount = attendance.filter(
    (item) => item.status === "ABSENT",
  ).length;

  const lateCount = attendance.filter((item) => item.status === "LATE").length;

  // =====================================================
  // STYLES
  // =====================================================

  const styles = {
    page: {
      minHeight: "100vh",
      background: "#f4f6f9",
      padding: "30px",
      fontFamily: "Arial, sans-serif",
    },

    container: {
      maxWidth: "1400px",
      margin: "0 auto",
    },

    backButton: {
      border: "none",
      background: "transparent",
      cursor: "pointer",
      fontSize: "15px",
      marginBottom: "20px",
      padding: "0",
    },

    header: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: "25px",
      gap: "20px",
      flexWrap: "wrap",
    },

    title: {
      margin: 0,
      fontSize: "30px",
      color: "#222",
    },

    subtitle: {
      marginTop: "8px",
      color: "#666",
    },

    addButton: {
      border: "none",
      background: "#2563eb",
      color: "white",
      padding: "12px 18px",
      borderRadius: "8px",
      cursor: "pointer",
      fontWeight: "bold",
    },

    cards: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
      gap: "18px",
      marginBottom: "25px",
    },

    card: {
      background: "white",
      borderRadius: "12px",
      padding: "20px",
      boxShadow: "0 2px 10px rgba(0,0,0,0.08)",
    },

    cardTitle: {
      color: "#666",
      fontSize: "14px",
      fontWeight: "bold",
    },

    cardNumber: {
      fontSize: "30px",
      fontWeight: "bold",
      marginTop: "10px",
    },

    toolbar: {
      background: "white",
      padding: "18px",
      borderRadius: "12px",
      display: "flex",
      gap: "12px",
      flexWrap: "wrap",
      marginBottom: "20px",
      boxShadow: "0 2px 10px rgba(0,0,0,0.06)",
    },

    input: {
      padding: "10px 12px",
      border: "1px solid #ccc",
      borderRadius: "7px",
      fontSize: "14px",
    },

    secondaryButton: {
      padding: "10px 14px",
      border: "1px solid #ccc",
      background: "white",
      borderRadius: "7px",
      cursor: "pointer",
    },

    tableWrapper: {
      background: "white",
      borderRadius: "12px",
      overflowX: "auto",
      boxShadow: "0 2px 10px rgba(0,0,0,0.06)",
    },

    table: {
      width: "100%",
      borderCollapse: "collapse",
      minWidth: "1000px",
    },

    th: {
      textAlign: "left",
      padding: "14px",
      background: "#f8fafc",
      borderBottom: "1px solid #ddd",
      fontSize: "13px",
    },

    td: {
      padding: "14px",
      borderBottom: "1px solid #eee",
      fontSize: "14px",
    },

    actionButton: {
      border: "none",
      background: "transparent",
      cursor: "pointer",
      marginRight: "10px",
      fontWeight: "bold",
    },

    deleteButton: {
      color: "#dc2626",
    },

    status: {
      display: "inline-block",
      padding: "5px 9px",
      borderRadius: "20px",
      fontSize: "12px",
      fontWeight: "bold",
      background: "#eef2ff",
    },

    message: {
      padding: "12px",
      borderRadius: "8px",
      marginBottom: "15px",
      background: "#fff7ed",
      color: "#9a3412",
    },

    success: {
      padding: "12px",
      borderRadius: "8px",
      marginBottom: "15px",
      background: "#ecfdf5",
      color: "#047857",
    },

    modalOverlay: {
      position: "fixed",
      inset: 0,
      background: "rgba(0,0,0,0.5)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "20px",
      zIndex: 1000,
    },

    modal: {
      background: "white",
      width: "100%",
      maxWidth: "600px",
      maxHeight: "90vh",
      overflowY: "auto",
      borderRadius: "12px",
      padding: "25px",
    },

    formGrid: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
      gap: "15px",
    },

    formGroup: {
      display: "flex",
      flexDirection: "column",
      gap: "7px",
    },

    label: {
      fontWeight: "bold",
      fontSize: "14px",
    },

    textarea: {
      minHeight: "90px",
      resize: "vertical",
      padding: "10px",
      border: "1px solid #ccc",
      borderRadius: "7px",
    },

    formActions: {
      display: "flex",
      justifyContent: "flex-end",
      gap: "10px",
      marginTop: "20px",
    },
  };

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        {/* =============================================
            BACK
        ============================================== */}

        <button
          style={styles.backButton}
          onClick={() => {
            navigate("/admin");
          }}
        >
          ← Back to Dashboard
        </button>

        {/* =============================================
            HEADER
        ============================================== */}

        <div style={styles.header}>
          <div>
            <h1 style={styles.title}>Attendance Management</h1>

            <p style={styles.subtitle}>
              View, add, update, correct, and manage employee attendance.
            </p>
          </div>

          <button style={styles.addButton} onClick={openAddForm}>
            + Add Attendance
          </button>
        </div>

        {/* =============================================
            MESSAGES
        ============================================== */}

        {error && <div style={styles.message}>{error}</div>}

        {success && <div style={styles.success}>{success}</div>}

        {/* =============================================
            STATISTICS
        ============================================== */}

        <div style={styles.cards}>
          <div style={styles.card}>
            <div style={styles.cardTitle}>TOTAL RECORDS</div>

            <div style={styles.cardNumber}>{totalRecords}</div>
          </div>

          <div style={styles.card}>
            <div style={styles.cardTitle}>PRESENT</div>

            <div style={styles.cardNumber}>{presentCount}</div>
          </div>

          <div style={styles.card}>
            <div style={styles.cardTitle}>ABSENT</div>

            <div style={styles.cardNumber}>{absentCount}</div>
          </div>

          <div style={styles.card}>
            <div style={styles.cardTitle}>LATE</div>

            <div style={styles.cardNumber}>{lateCount}</div>
          </div>
        </div>

        {/* =============================================
            FILTERS
        ============================================== */}

        <div style={styles.toolbar}>
          <input
            type="text"
            placeholder="Search employee..."
            value={searchText}
            onChange={(event) => setSearchText(event.target.value)}
            style={styles.input}
          />

          <input
            type="date"
            value={filterDate}
            onChange={(event) => setFilterDate(event.target.value)}
            style={styles.input}
          />

          <button style={styles.secondaryButton} onClick={handleDateFilter}>
            Filter Date
          </button>

          <button style={styles.secondaryButton} onClick={clearDateFilter}>
            Clear
          </button>

          <button style={styles.secondaryButton} onClick={loadAttendance}>
            Refresh
          </button>
        </div>

        {/* =============================================
            TABLE
        ============================================== */}

        <div style={styles.tableWrapper}>
          {loading ? (
            <div style={{ padding: "30px" }}>Loading attendance...</div>
          ) : filteredAttendance.length === 0 ? (
            <div style={{ padding: "30px" }}>No attendance records found.</div>
          ) : (
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>ID</th>
                  <th style={styles.th}>EMPLOYEE</th>
                  <th style={styles.th}>CODE</th>
                  <th style={styles.th}>DATE</th>
                  <th style={styles.th}>CLOCK IN</th>
                  <th style={styles.th}>CLOCK OUT</th>
                  <th style={styles.th}>STATUS</th>
                  <th style={styles.th}>REMARKS</th>
                  <th style={styles.th}>MANUAL</th>
                  <th style={styles.th}>ACTIONS</th>
                </tr>
              </thead>

              <tbody>
                {filteredAttendance.map((record) => (
                  <tr key={record.id}>
                    <td style={styles.td}>#{record.id}</td>

                    <td style={styles.td}>{getEmployeeName(record)}</td>

                    <td style={styles.td}>{getEmployeeCode(record)}</td>

                    <td style={styles.td}>{record.attendanceDate || "-"}</td>

                    <td style={styles.td}>{record.clockIn || "-"}</td>

                    <td style={styles.td}>{record.clockOut || "-"}</td>

                    <td style={styles.td}>
                      <span style={styles.status}>
                        {formatStatus(record.status)}
                      </span>
                    </td>

                    <td style={styles.td}>{record.remarks || "-"}</td>

                    <td style={styles.td}>
                      {record.manuallyUpdated ? "YES" : "NO"}
                    </td>

                    <td style={styles.td}>
                      <button
                        style={styles.actionButton}
                        onClick={() => openEditForm(record)}
                      >
                        Edit
                      </button>

                      <button
                        style={{
                          ...styles.actionButton,
                          ...styles.deleteButton,
                        }}
                        onClick={() => handleDelete(record.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* =============================================
            ADD / EDIT MODAL
        ============================================== */}

        {showForm && (
          <div style={styles.modalOverlay}>
            <div style={styles.modal}>
              <h2>
                {editingAttendance ? "Edit Attendance" : "Add Attendance"}
              </h2>

              <form onSubmit={handleSubmit}>
                <div style={styles.formGrid}>
                  {/* EMPLOYEE */}

                  <div style={styles.formGroup}>
                    <label style={styles.label}>Employee</label>

                    <select
                      name="employeeId"
                      value={formData.employeeId}
                      onChange={handleChange}
                      disabled={!!editingAttendance}
                      required={!editingAttendance}
                      style={styles.input}
                    >
                      <option value="">Select Employee</option>

                      {employees.map((employee) => (
                        <option key={employee.id} value={employee.id}>
                          {employee.employeeCode
                            ? `${employee.employeeCode} - `
                            : ""}

                          {employee.user
                            ? `${employee.user.firstName || ""}
                               ${employee.user.lastName || ""}`
                            : `Employee #${employee.id}`}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* DATE */}

                  <div style={styles.formGroup}>
                    <label style={styles.label}>Attendance Date</label>

                    <input
                      type="date"
                      name="attendanceDate"
                      value={formData.attendanceDate}
                      onChange={handleChange}
                      required
                      style={styles.input}
                    />
                  </div>

                  {/* CLOCK IN */}

                  <div style={styles.formGroup}>
                    <label style={styles.label}>Clock In</label>

                    <input
                      type="time"
                      name="clockIn"
                      value={formData.clockIn}
                      onChange={handleChange}
                      style={styles.input}
                    />
                  </div>

                  {/* CLOCK OUT */}

                  <div style={styles.formGroup}>
                    <label style={styles.label}>Clock Out</label>

                    <input
                      type="time"
                      name="clockOut"
                      value={formData.clockOut}
                      onChange={handleChange}
                      style={styles.input}
                    />
                  </div>

                  {/* STATUS */}

                  <div style={styles.formGroup}>
                    <label style={styles.label}>Status</label>

                    <select
                      name="status"
                      value={formData.status}
                      onChange={handleChange}
                      required
                      style={styles.input}
                    >
                      <option value="PRESENT">Present</option>

                      <option value="ABSENT">Absent</option>

                      <option value="LATE">Late</option>

                      <option value="HALF_DAY">Half Day</option>

                      <option value="ON_LEAVE">On Leave</option>
                    </select>
                  </div>
                </div>

                {/* REMARKS */}

                <div
                  style={{
                    ...styles.formGroup,
                    marginTop: "15px",
                  }}
                >
                  <label style={styles.label}>Remarks</label>

                  <textarea
                    name="remarks"
                    value={formData.remarks}
                    onChange={handleChange}
                    placeholder="Optional remarks"
                    style={styles.textarea}
                  />
                </div>

                {/* FORM ACTIONS */}

                <div style={styles.formActions}>
                  <button
                    type="button"
                    style={styles.secondaryButton}
                    onClick={closeForm}
                  >
                    Cancel
                  </button>

                  <button type="submit" style={styles.addButton}>
                    {editingAttendance
                      ? "Update Attendance"
                      : "Save Attendance"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default AttendanceManagement;
