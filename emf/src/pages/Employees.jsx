import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/api";

function Employees() {
  const navigate = useNavigate();

  const [employees, setEmployees] = useState([]);
  const [users, setUsers] = useState([]);
  const [departments, setDepartments] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [form, setForm] = useState({
    employeeCode: "",
    userId: "",
    departmentId: "",
    managerId: "",
    designation: "",
    phone: "",
    address: "",
    dateOfBirth: "",
    joiningDate: "",
    salary: "",
    emergencyContactName: "",
    emergencyContactPhone: "",
  });

  // ==========================================
  // LOAD EMPLOYEES
  // ==========================================

  const loadEmployees = async () => {
    try {
      const response = await api.get("/employees");
      setEmployees(response.data || []);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "Unable to load employees.");
    }
  };

  // ==========================================
  // LOAD USERS
  // ==========================================

  const loadUsers = async () => {
    try {
      const response = await api.get("/users");
      setUsers(response.data || []);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "Unable to load users.");
    }
  };

  // ==========================================
  // LOAD DEPARTMENTS
  // ==========================================

  const loadDepartments = async () => {
    try {
      const response = await api.get("/departments");
      setDepartments(response.data || []);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "Unable to load departments.");
    }
  };

  // ==========================================
  // LOAD ALL DATA
  // ==========================================

  const loadData = async () => {
    setLoading(true);
    setError("");

    await Promise.all([loadEmployees(), loadUsers(), loadDepartments()]);

    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  // ==========================================
  // FORM CHANGE
  // ==========================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // ==========================================
  // RESET FORM
  // ==========================================

  const resetForm = () => {
    setForm({
      employeeCode: "",
      userId: "",
      departmentId: "",
      managerId: "",
      designation: "",
      phone: "",
      address: "",
      dateOfBirth: "",
      joiningDate: "",
      salary: "",
      emergencyContactName: "",
      emergencyContactPhone: "",
    });

    setEditingId(null);
  };

  // ==========================================
  // OPEN ADD FORM
  // ==========================================

  const openAddForm = () => {
    resetForm();
    setError("");
    setMessage("");
    setShowForm(true);
  };

  // ==========================================
  // OPEN EDIT FORM
  // ==========================================

  const openEditForm = (employee) => {
    setError("");
    setMessage("");

    setEditingId(employee.id);

    setForm({
      employeeCode: employee.employeeCode || "",
      userId: employee.user?.id || "",
      departmentId: employee.department?.id || "",
      managerId: employee.manager?.id || "",
      designation: employee.designation || "",
      phone: employee.phone || "",
      address: employee.address || "",
      dateOfBirth: employee.dateOfBirth || "",
      joiningDate: employee.joiningDate || "",
      salary: employee.salary || "",
      emergencyContactName: employee.emergencyContactName || "",
      emergencyContactPhone: employee.emergencyContactPhone || "",
    });

    setShowForm(true);
  };

  // ==========================================
  // SAVE EMPLOYEE
  // ==========================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    setSaving(true);
    setError("");
    setMessage("");

    try {
      if (!form.employeeCode.trim()) {
        throw new Error("Employee code is required.");
      }

      if (!form.joiningDate) {
        throw new Error("Joining date is required.");
      }

      if (!editingId && !form.userId) {
        throw new Error("Please select a user account.");
      }

      const employeeData = {
        employeeCode: form.employeeCode.trim(),

        user: form.userId
          ? {
              id: Number(form.userId),
            }
          : undefined,

        department: form.departmentId
          ? {
              id: Number(form.departmentId),
            }
          : null,

        manager: form.managerId
          ? {
              id: Number(form.managerId),
            }
          : null,

        designation: form.designation || null,
        phone: form.phone || null,
        address: form.address || null,
        dateOfBirth: form.dateOfBirth || null,
        joiningDate: form.joiningDate,
        salary: form.salary ? Number(form.salary) : null,
        emergencyContactName: form.emergencyContactName || null,
        emergencyContactPhone: form.emergencyContactPhone || null,
      };

      if (editingId) {
        await api.put(`/employees/${editingId}`, employeeData);

        setMessage("Employee updated successfully.");
      } else {
        await api.post("/employees", employeeData);

        setMessage("Employee created successfully.");
      }

      setShowForm(false);
      resetForm();

      await loadEmployees();
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to save employee.",
      );
    } finally {
      setSaving(false);
    }
  };

  // ==========================================
  // ACTIVATE / DEACTIVATE
  // ==========================================

  const toggleEmployeeStatus = async (employee) => {
    try {
      setError("");
      setMessage("");

      if (employee.active) {
        await api.put(`/employees/${employee.id}/deactivate`);

        setMessage("Employee deactivated successfully.");
      } else {
        await api.put(`/employees/${employee.id}/activate`);

        setMessage("Employee activated successfully.");
      }

      await loadEmployees();
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.message || "Unable to change employee status.",
      );
    }
  };

  // ==========================================
  // DELETE EMPLOYEE
  // ==========================================

  const deleteEmployee = async (employee) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${getEmployeeName(employee)}?`,
    );

    if (!confirmed) {
      return;
    }

    try {
      setError("");
      setMessage("");

      await api.delete(`/employees/${employee.id}`);

      setMessage("Employee deleted successfully.");

      await loadEmployees();
    } catch (err) {
      console.error(err);

      setError(err.response?.data?.message || "Unable to delete employee.");
    }
  };

  // ==========================================
  // EMPLOYEE NAME
  // ==========================================

  const getEmployeeName = (employee) => {
    const firstName = employee.user?.firstName || "";

    const lastName = employee.user?.lastName || "";

    const name = `${firstName} ${lastName}`.trim();

    return name || employee.employeeCode || "Unknown Employee";
  };

  // ==========================================
  // EMPLOYEE INITIAL
  // ==========================================

  const getInitial = (employee) => {
    return getEmployeeName(employee).charAt(0).toUpperCase();
  };

  // ==========================================
  // FILTER EMPLOYEES
  // ==========================================

  const filteredEmployees = employees.filter((employee) => {
    const name = getEmployeeName(employee);

    const email = employee.user?.email || "";

    const code = employee.employeeCode || "";

    const designation = employee.designation || "";

    const text = `${name} ${email} ${code} ${designation}`.toLowerCase();

    const matchesSearch = text.includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "ALL" ||
      (statusFilter === "ACTIVE" && employee.active) ||
      (statusFilter === "INACTIVE" && !employee.active);

    return matchesSearch && matchesStatus;
  });

  // ==========================================
  // COUNTS
  // ==========================================

  const totalEmployees = employees.length;

  const activeEmployees = employees.filter(
    (employee) => employee.active,
  ).length;

  const inactiveEmployees = employees.filter(
    (employee) => !employee.active,
  ).length;

  // ==========================================
  // PAGE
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
          style={{
            ...styles.menuItem,
            ...styles.menuItemActive,
          }}
        >
          <span>👥</span>
          Employees
        </button>

        {/* ==================================
            FIX 1: DEPARTMENTS
        ================================== */}

        <button
          type="button"
          style={styles.menuItem}
          onClick={() => navigate("/admin/departments")}
        >
          <span>▤</span>
          Departments
        </button>

        {/* ==================================
            FIX 2: ATTENDANCE
        ================================== */}

        <button
          type="button"
          style={styles.menuItem}
          onClick={() => navigate("/admin/attendance")}
        >
          <span>◷</span>
          Attendance
        </button>

        {/* LEAVE */}

        <button
          type="button"
          style={styles.menuItem}
          onClick={() => navigate("/admin/leave")}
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

        {/* SYSTEM */}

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
          MAIN
      ====================================== */}

      <div style={styles.mainArea}>
        {/* HEADER */}

        <header style={styles.topHeader}>
          <div style={styles.headerSearch}>
            <span>⌕</span>

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search employees..."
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

        {/* ======================================
            CONTENT
        ====================================== */}

        <main style={styles.content}>
          <div style={styles.pageHeader}>
            <div>
              <h1 style={styles.pageTitle}>Employees</h1>

              <p style={styles.pageSubtitle}>
                Manage your organization's employees.
              </p>
            </div>

            <button
              type="button"
              style={styles.addButton}
              onClick={openAddForm}
            >
              + Add Employee
            </button>
          </div>

          {/* MESSAGES */}

          {message && <div style={styles.success}>✓ {message}</div>}

          {error && <div style={styles.error}>⚠ {error}</div>}

          {/* ==================================
              CARDS
          ================================== */}

          <div style={styles.cards}>
            <div style={styles.card}>
              <div>
                <div style={styles.cardLabel}>TOTAL EMPLOYEES</div>

                <div style={styles.cardNumber}>{totalEmployees}</div>
              </div>

              <div style={styles.blueIcon}>👥</div>
            </div>

            <div style={styles.card}>
              <div>
                <div style={styles.cardLabel}>ACTIVE</div>

                <div style={styles.cardNumber}>{activeEmployees}</div>
              </div>

              <div style={styles.greenIcon}>✓</div>
            </div>

            <div style={styles.card}>
              <div>
                <div style={styles.cardLabel}>INACTIVE</div>

                <div style={styles.cardNumber}>{inactiveEmployees}</div>
              </div>

              <div style={styles.redIcon}>!</div>
            </div>
          </div>

          {/* ==================================
              EMPLOYEE TABLE
          ================================== */}

          <section style={styles.panel}>
            <div style={styles.panelHeader}>
              <div>
                <h2 style={styles.panelTitle}>Employee List</h2>

                <p style={styles.panelSubtitle}>View and manage employees.</p>
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                style={styles.select}
              >
                <option value="ALL">All Employees</option>

                <option value="ACTIVE">Active</option>

                <option value="INACTIVE">Inactive</option>
              </select>
            </div>

            {loading ? (
              <div style={styles.loading}>Loading employees...</div>
            ) : filteredEmployees.length === 0 ? (
              <div style={styles.empty}>No employees found.</div>
            ) : (
              <div style={styles.tableContainer}>
                <table style={styles.table}>
                  <thead>
                    <tr>
                      <th style={styles.th}>EMPLOYEE</th>

                      <th style={styles.th}>CODE</th>

                      <th style={styles.th}>DEPARTMENT</th>

                      <th style={styles.th}>DESIGNATION</th>

                      <th style={styles.th}>JOINING DATE</th>

                      <th style={styles.th}>STATUS</th>

                      <th style={styles.th}>ACTIONS</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredEmployees.map((employee) => (
                      <tr key={employee.id}>
                        <td style={styles.td}>
                          <div style={styles.employeeCell}>
                            <div style={styles.smallAvatar}>
                              {getInitial(employee)}
                            </div>

                            <div>
                              <strong>{getEmployeeName(employee)}</strong>

                              <small style={styles.email}>
                                {employee.user?.email || "No email"}
                              </small>
                            </div>
                          </div>
                        </td>

                        <td style={styles.td}>{employee.employeeCode}</td>

                        <td style={styles.td}>
                          {employee.department?.name || "Not assigned"}
                        </td>

                        <td style={styles.td}>{employee.designation || "-"}</td>

                        <td style={styles.td}>{employee.joiningDate || "-"}</td>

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

                        <td style={styles.td}>
                          <div style={styles.actionGroup}>
                            <button
                              type="button"
                              style={styles.editButton}
                              onClick={() => openEditForm(employee)}
                            >
                              Edit
                            </button>

                            <button
                              type="button"
                              style={
                                employee.active
                                  ? styles.deactivateButton
                                  : styles.activateButton
                              }
                              onClick={() => toggleEmployeeStatus(employee)}
                            >
                              {employee.active ? "Deactivate" : "Activate"}
                            </button>

                            <button
                              type="button"
                              style={styles.deleteButton}
                              onClick={() => deleteEmployee(employee)}
                            >
                              Delete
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

      {/* ======================================
          ADD / EDIT MODAL
      ====================================== */}

      {showForm && (
        <div style={styles.modalOverlay}>
          <div style={styles.modal}>
            <div style={styles.modalHeader}>
              <div>
                <h2 style={styles.modalTitle}>
                  {editingId ? "Edit Employee" : "Add Employee"}
                </h2>

                <p style={styles.modalSubtitle}>
                  {editingId
                    ? "Update employee information."
                    : "Create a new employee record."}
                </p>
              </div>

              <button
                type="button"
                style={styles.closeButton}
                onClick={() => {
                  setShowForm(false);
                  resetForm();
                }}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div style={styles.formGrid}>
                <div style={styles.field}>
                  <label>Employee Code *</label>

                  <input
                    name="employeeCode"
                    value={form.employeeCode}
                    onChange={handleChange}
                    placeholder="EMP001"
                    required
                    style={styles.input}
                  />
                </div>

                <div style={styles.field}>
                  <label>User Account *</label>

                  <select
                    name="userId"
                    value={form.userId}
                    onChange={handleChange}
                    disabled={!!editingId}
                    required={!editingId}
                    style={styles.input}
                  >
                    <option value="">Select User</option>

                    {users.map((user) => (
                      <option key={user.id} value={user.id}>
                        {user.firstName} {user.lastName} - {user.email}
                      </option>
                    ))}
                  </select>
                </div>

                <div style={styles.field}>
                  <label>Department</label>

                  <select
                    name="departmentId"
                    value={form.departmentId}
                    onChange={handleChange}
                    style={styles.input}
                  >
                    <option value="">Select Department</option>

                    {departments.map((department) => (
                      <option key={department.id} value={department.id}>
                        {department.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div style={styles.field}>
                  <label>Manager</label>

                  <select
                    name="managerId"
                    value={form.managerId}
                    onChange={handleChange}
                    style={styles.input}
                  >
                    <option value="">No Manager</option>

                    {employees
                      .filter((employee) => employee.id !== editingId)
                      .map((employee) => (
                        <option key={employee.id} value={employee.id}>
                          {getEmployeeName(employee)}
                        </option>
                      ))}
                  </select>
                </div>

                <div style={styles.field}>
                  <label>Designation</label>

                  <input
                    name="designation"
                    value={form.designation}
                    onChange={handleChange}
                    placeholder="Software Developer"
                    style={styles.input}
                  />
                </div>

                <div style={styles.field}>
                  <label>Phone</label>

                  <input
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="9876543210"
                    style={styles.input}
                  />
                </div>

                <div style={styles.field}>
                  <label>Date of Birth</label>

                  <input
                    type="date"
                    name="dateOfBirth"
                    value={form.dateOfBirth}
                    onChange={handleChange}
                    style={styles.input}
                  />
                </div>

                <div style={styles.field}>
                  <label>Joining Date *</label>

                  <input
                    type="date"
                    name="joiningDate"
                    value={form.joiningDate}
                    onChange={handleChange}
                    required
                    style={styles.input}
                  />
                </div>

                <div style={styles.field}>
                  <label>Salary</label>

                  <input
                    type="number"
                    step="0.01"
                    name="salary"
                    value={form.salary}
                    onChange={handleChange}
                    placeholder="50000"
                    style={styles.input}
                  />
                </div>

                <div style={styles.field}>
                  <label>Emergency Contact Name</label>

                  <input
                    name="emergencyContactName"
                    value={form.emergencyContactName}
                    onChange={handleChange}
                    style={styles.input}
                  />
                </div>

                <div style={styles.field}>
                  <label>Emergency Contact Phone</label>

                  <input
                    name="emergencyContactPhone"
                    value={form.emergencyContactPhone}
                    onChange={handleChange}
                    style={styles.input}
                  />
                </div>

                <div
                  style={{
                    ...styles.field,
                    gridColumn: "1 / -1",
                  }}
                >
                  <label>Address</label>

                  <textarea
                    name="address"
                    value={form.address}
                    onChange={handleChange}
                    rows="3"
                    style={styles.input}
                  />
                </div>
              </div>

              <div style={styles.modalFooter}>
                <button
                  type="button"
                  style={styles.cancelButton}
                  onClick={() => {
                    setShowForm(false);
                    resetForm();
                  }}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  style={styles.saveButton}
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingId
                      ? "Update Employee"
                      : "Create Employee"}
                </button>
              </div>
            </form>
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

  addButton: {
    border: "none",
    background: "#6d28d9",
    color: "#ffffff",
    padding: "11px 18px",
    borderRadius: "8px",
    fontSize: "12px",
    fontWeight: "700",
    cursor: "pointer",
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

  cards: {
    display: "grid",
    gridTemplateColumns: "repeat(3, 1fr)",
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
  },

  email: {
    display: "block",
    marginTop: "3px",
    color: "#94a3b8",
    fontSize: "10px",
  },

  activeBadge: {
    background: "#dcfce7",
    color: "#166534",
    padding: "5px 9px",
    borderRadius: "15px",
    fontSize: "10px",
    fontWeight: "700",
  },

  inactiveBadge: {
    background: "#fee2e2",
    color: "#991b1b",
    padding: "5px 9px",
    borderRadius: "15px",
    fontSize: "10px",
    fontWeight: "700",
  },

  actionGroup: {
    display: "flex",
    gap: "5px",
    flexWrap: "wrap",
  },

  editButton: {
    border: "none",
    background: "#ede9fe",
    color: "#6d28d9",
    padding: "6px 9px",
    borderRadius: "5px",
    cursor: "pointer",
    fontSize: "10px",
  },

  activateButton: {
    border: "none",
    background: "#dcfce7",
    color: "#166534",
    padding: "6px 9px",
    borderRadius: "5px",
    cursor: "pointer",
    fontSize: "10px",
  },

  deactivateButton: {
    border: "none",
    background: "#fef3c7",
    color: "#92400e",
    padding: "6px 9px",
    borderRadius: "5px",
    cursor: "pointer",
    fontSize: "10px",
  },

  deleteButton: {
    border: "none",
    background: "#fee2e2",
    color: "#991b1b",
    padding: "6px 9px",
    borderRadius: "5px",
    cursor: "pointer",
    fontSize: "10px",
  },

  loading: {
    textAlign: "center",
    padding: "50px",
    color: "#94a3b8",
  },

  empty: {
    textAlign: "center",
    padding: "50px",
    color: "#94a3b8",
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
    width: "850px",
    maxWidth: "100%",
    maxHeight: "90vh",
    overflowY: "auto",
    background: "#ffffff",
    borderRadius: "14px",
    padding: "25px",
    boxSizing: "border-box",
  },

  modalHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: "25px",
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

  formGrid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "17px",
  },

  field: {
    display: "flex",
    flexDirection: "column",
    gap: "7px",
  },

  input: {
    padding: "10px 11px",
    border: "1px solid #dbe1e8",
    borderRadius: "7px",
    outline: "none",
    fontSize: "12px",
    boxSizing: "border-box",
  },

  modalFooter: {
    display: "flex",
    justifyContent: "flex-end",
    gap: "10px",
    marginTop: "25px",
    paddingTop: "20px",
    borderTop: "1px solid #edf0f4",
  },

  cancelButton: {
    border: "1px solid #dbe1e8",
    background: "#ffffff",
    padding: "10px 16px",
    borderRadius: "7px",
    cursor: "pointer",
  },

  saveButton: {
    border: "none",
    background: "#6d28d9",
    color: "#ffffff",
    padding: "10px 17px",
    borderRadius: "7px",
    cursor: "pointer",
    fontWeight: "700",
  },
};

export default Employees;
