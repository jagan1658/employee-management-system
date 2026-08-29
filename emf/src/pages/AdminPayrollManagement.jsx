import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/api";

function AdminPayrollManagement() {
  const navigate = useNavigate();

  const [payrolls, setPayrolls] = useState([]);
  const [employees, setEmployees] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const [deletePayroll, setDeletePayroll] = useState(null);

  const [form, setForm] = useState({
    employeeId: "",
    payPeriodStart: "",
    payPeriodEnd: "",
    basicSalary: "",
    allowances: "",
    bonus: "",
    deductions: "",
    tax: "",
    netSalary: "",
    paymentDate: "",
    status: "PENDING",
    notes: "",
  });

  // =====================================================
  // LOAD PAYROLL
  // =====================================================

  const loadPayrolls = async () => {
    try {
      const response = await api.get("/payroll");

      setPayrolls(response.data || []);
    } catch (err) {
      console.error("Payroll loading error:", err);

      setError(
        err.response?.data?.message || "Unable to load payroll records.",
      );
    }
  };

  // =====================================================
  // LOAD EMPLOYEES
  // =====================================================

  const loadEmployees = async () => {
    try {
      const response = await api.get("/employees");

      setEmployees(response.data || []);
    } catch (err) {
      console.error("Employee loading error:", err);

      setError(err.response?.data?.message || "Unable to load employees.");
    }
  };

  // =====================================================
  // LOAD ALL DATA
  // =====================================================

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");

      await Promise.all([loadPayrolls(), loadEmployees()]);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // =====================================================
  // EMPLOYEE NAME
  // =====================================================

  const getEmployeeName = (employee) => {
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

    return `Employee #${employee.id}`;
  };

  // =====================================================
  // EMPLOYEE EMAIL
  // =====================================================

  const getEmployeeEmail = (employee) => {
    return employee?.user?.email || employee?.email || "-";
  };

  // =====================================================
  // EMPLOYEE CODE
  // =====================================================

  const getEmployeeCode = (employee) => {
    return employee?.employeeCode || "-";
  };

  // =====================================================
  // PAYROLL EMPLOYEE NAME
  // =====================================================

  const getPayrollEmployeeName = (payroll) => {
    return getEmployeeName(payroll?.employee);
  };

  // =====================================================
  // FORMAT DATE
  // =====================================================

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

  // =====================================================
  // FORMAT MONEY
  // =====================================================

  const formatMoney = (amount) => {
    const value = Number(amount || 0);

    return value.toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  // =====================================================
  // FORMAT STATUS
  // =====================================================

  const formatStatus = (status) => {
    if (!status) {
      return "UNKNOWN";
    }

    return status.replace(/_/g, " ").toUpperCase();
  };

  // =====================================================
  // FORM CHANGE
  // =====================================================

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // =====================================================
  // CALCULATE NET SALARY
  // =====================================================

  const calculatedNetSalary = useMemo(() => {
    const basic = Number(form.basicSalary || 0);
    const allowances = Number(form.allowances || 0);
    const bonus = Number(form.bonus || 0);
    const deductions = Number(form.deductions || 0);
    const tax = Number(form.tax || 0);

    const result = basic + allowances + bonus - deductions - tax;

    return result >= 0 ? result : 0;
  }, [
    form.basicSalary,
    form.allowances,
    form.bonus,
    form.deductions,
    form.tax,
  ]);

  // =====================================================
  // RESET FORM
  // =====================================================

  const resetForm = () => {
    setForm({
      employeeId: "",
      payPeriodStart: "",
      payPeriodEnd: "",
      basicSalary: "",
      allowances: "",
      bonus: "",
      deductions: "",
      tax: "",
      netSalary: "",
      paymentDate: "",
      status: "PENDING",
      notes: "",
    });

    setEditingId(null);
  };

  // =====================================================
  // OPEN ADD FORM
  // =====================================================

  const openAddForm = () => {
    resetForm();

    setError("");
    setMessage("");

    setShowForm(true);
  };

  // =====================================================
  // OPEN EDIT FORM
  // =====================================================

  const openEditForm = (payroll) => {
    setError("");
    setMessage("");

    setEditingId(payroll.id);

    setForm({
      employeeId: payroll.employee?.id ? String(payroll.employee.id) : "",

      payPeriodStart: payroll.payPeriodStart || "",

      payPeriodEnd: payroll.payPeriodEnd || "",

      basicSalary: payroll.basicSalary ?? "",

      allowances: payroll.allowances ?? "",

      bonus: payroll.bonus ?? "",

      deductions: payroll.deductions ?? "",

      tax: payroll.tax ?? "",

      netSalary: payroll.netSalary ?? "",

      paymentDate: payroll.paymentDate || "",

      status: payroll.status || "PENDING",

      notes: payroll.notes || "",
    });

    setShowForm(true);
  };

  // =====================================================
  // CLOSE FORM
  // =====================================================

  const closeForm = () => {
    if (saving) {
      return;
    }

    setShowForm(false);

    resetForm();
  };

  // =====================================================
  // VALIDATE FORM
  // =====================================================

  const validateForm = () => {
    if (!editingId && !form.employeeId) {
      setError("Please select an employee.");

      return false;
    }

    if (!form.payPeriodStart) {
      setError("Please select the pay period start date.");

      return false;
    }

    if (!form.payPeriodEnd) {
      setError("Please select the pay period end date.");

      return false;
    }

    if (form.payPeriodEnd < form.payPeriodStart) {
      setError("Pay period end date cannot be before start date.");

      return false;
    }

    if (!form.basicSalary || Number(form.basicSalary) <= 0) {
      setError("Please enter a valid basic salary.");

      return false;
    }

    if (calculatedNetSalary < 0) {
      setError("Net salary cannot be negative.");

      return false;
    }

    return true;
  };

  // =====================================================
  // CREATE PAYROLL
  // =====================================================

  const createPayroll = async () => {
    if (!validateForm()) {
      return;
    }

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const payload = {
        payPeriodStart: form.payPeriodStart,

        payPeriodEnd: form.payPeriodEnd,

        basicSalary: Number(form.basicSalary),

        allowances: Number(form.allowances || 0),

        bonus: Number(form.bonus || 0),

        deductions: Number(form.deductions || 0),

        tax: Number(form.tax || 0),

        netSalary: calculatedNetSalary,

        paymentDate: form.paymentDate || null,

        status: form.status || "PENDING",

        notes: form.notes || "",
      };

      await api.post(`/payroll/employee/${form.employeeId}`, payload);

      setMessage("Payroll created successfully.");

      setShowForm(false);

      resetForm();

      await loadPayrolls();
    } catch (err) {
      console.error("Create payroll error:", err);

      setError(err.response?.data?.message || "Unable to create payroll.");
    } finally {
      setSaving(false);
    }
  };

  // =====================================================
  // UPDATE PAYROLL
  // =====================================================

  const updatePayroll = async () => {
    if (!validateForm()) {
      return;
    }

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const payload = {
        payPeriodStart: form.payPeriodStart,

        payPeriodEnd: form.payPeriodEnd,

        basicSalary: Number(form.basicSalary),

        allowances: Number(form.allowances || 0),

        bonus: Number(form.bonus || 0),

        deductions: Number(form.deductions || 0),

        tax: Number(form.tax || 0),

        netSalary: calculatedNetSalary,

        paymentDate: form.paymentDate || null,

        status: form.status || "PENDING",

        notes: form.notes || "",
      };

      await api.put(`/payroll/${editingId}`, payload);

      setMessage("Payroll updated successfully.");

      setShowForm(false);

      resetForm();

      await loadPayrolls();
    } catch (err) {
      console.error("Update payroll error:", err);

      setError(err.response?.data?.message || "Unable to update payroll.");
    } finally {
      setSaving(false);
    }
  };

  // =====================================================
  // SAVE PAYROLL
  // =====================================================

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (editingId) {
      await updatePayroll();
    } else {
      await createPayroll();
    }
  };

  // =====================================================
  // MARK AS PAID
  // =====================================================

  const markAsPaid = async (id) => {
    try {
      setError("");
      setMessage("");

      await api.put(`/payroll/${id}/paid`);

      setMessage("Payroll marked as paid successfully.");

      await loadPayrolls();
    } catch (err) {
      console.error("Mark paid error:", err);

      setError(
        err.response?.data?.message || "Unable to mark payroll as paid.",
      );
    }
  };

  // =====================================================
  // MARK AS PENDING
  // =====================================================

  const markAsPending = async (id) => {
    try {
      setError("");
      setMessage("");

      await api.put(`/payroll/${id}/pending`);

      setMessage("Payroll marked as pending successfully.");

      await loadPayrolls();
    } catch (err) {
      console.error("Mark pending error:", err);

      setError(
        err.response?.data?.message || "Unable to mark payroll as pending.",
      );
    }
  };

  // =====================================================
  // OPEN DELETE
  // =====================================================

  const openDeleteModal = (payroll) => {
    setDeletePayroll(payroll);

    setError("");

    setShowDeleteModal(true);
  };

  // =====================================================
  // CLOSE DELETE
  // =====================================================

  const closeDeleteModal = () => {
    setDeletePayroll(null);

    setShowDeleteModal(false);
  };

  // =====================================================
  // DELETE PAYROLL
  // =====================================================

  const handleDelete = async () => {
    if (!deletePayroll) {
      return;
    }

    try {
      setSaving(true);
      setError("");
      setMessage("");

      await api.delete(`/payroll/${deletePayroll.id}`);

      setMessage("Payroll deleted successfully.");

      closeDeleteModal();

      await loadPayrolls();
    } catch (err) {
      console.error("Delete payroll error:", err);

      setError(err.response?.data?.message || "Unable to delete payroll.");
    } finally {
      setSaving(false);
    }
  };

  // =====================================================
  // FILTER PAYROLL
  // =====================================================

  const filteredPayrolls = payrolls.filter((payroll) => {
    const employeeName = getPayrollEmployeeName(payroll);

    const employeeCode = getEmployeeCode(payroll.employee);

    const employeeEmail = getEmployeeEmail(payroll.employee);

    const text =
      `${employeeName} ${employeeCode} ${employeeEmail}`.toLowerCase();

    const matchesSearch = text.includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "ALL" || payroll.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  // =====================================================
  // STATISTICS
  // =====================================================

  const totalPayroll = payrolls.length;

  const pendingPayroll = payrolls.filter(
    (item) => item.status === "PENDING",
  ).length;

  const paidPayroll = payrolls.filter((item) => item.status === "PAID").length;

  const totalNetSalary = payrolls.reduce(
    (total, item) => total + Number(item.netSalary || 0),
    0,
  );

  // =====================================================
  // INITIAL
  // =====================================================

  const getInitial = (employee) => {
    return getEmployeeName(employee).charAt(0).toUpperCase();
  };

  // =====================================================
  // PAGE
  // =====================================================

  return (
    <div style={styles.app}>
      {/* =================================================
          SIDEBAR
      ================================================= */}

      <aside style={styles.sidebar}>
        <div style={styles.logoArea}>
          <div style={styles.logoIcon}>E</div>

          <div>
            <div style={styles.logoText}>Employee</div>

            <div style={styles.logoSubText}>Management</div>
          </div>
        </div>

        <div style={styles.menuTitle}>MAIN MENU</div>

        <button
          type="button"
          style={styles.menuItem}
          onClick={() => navigate("/admin")}
        >
          <span>▦</span>
          Dashboard
        </button>

        <button
          type="button"
          style={styles.menuItem}
          onClick={() => navigate("/admin/employees")}
        >
          <span>👥</span>
          Employees
        </button>

        <button
          type="button"
          style={styles.menuItem}
          onClick={() => navigate("/admin/departments")}
        >
          <span>▤</span>
          Departments
        </button>

        <button
          type="button"
          style={styles.menuItem}
          onClick={() => navigate("/admin/attendance")}
        >
          <span>◷</span>
          Attendance
        </button>

        <button
          type="button"
          style={styles.menuItem}
          onClick={() => navigate("/admin/leave")}
        >
          <span>▣</span>
          Leave
        </button>

        <button
          type="button"
          style={{
            ...styles.menuItem,
            ...styles.menuItemActive,
          }}
        >
          <span>₹</span>
          Payroll
        </button>

        <button
          type="button"
          style={styles.menuItem}
          onClick={() => navigate("/admin/announcements")}
        >
          <span>▰</span>
          Announcements
        </button>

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

          <button type="button" style={styles.menuItem}>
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

      {/* =================================================
          MAIN AREA
      ================================================= */}

      <div style={styles.mainArea}>
        {/* HEADER */}

        <header style={styles.topHeader}>
          <div style={styles.headerSearch}>
            <span>⌕</span>

            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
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

        {/* CONTENT */}

        <main style={styles.content}>
          <div style={styles.pageHeader}>
            <div>
              <h1 style={styles.pageTitle}>Payroll Management</h1>

              <p style={styles.pageSubtitle}>
                Create, manage and track employee payroll.
              </p>
            </div>

            <button
              type="button"
              style={styles.addButton}
              onClick={openAddForm}
            >
              + Create Payroll
            </button>
          </div>

          {/* SUCCESS */}

          {message && <div style={styles.success}>✓ {message}</div>}

          {/* ERROR */}

          {error && <div style={styles.error}>⚠ {error}</div>}

          {/* =================================================
              STATISTICS
          ================================================= */}

          <div style={styles.cards}>
            <div style={styles.card}>
              <div>
                <div style={styles.cardLabel}>TOTAL PAYROLL</div>

                <div style={styles.cardNumber}>{totalPayroll}</div>
              </div>

              <div style={styles.blueIcon}>₹</div>
            </div>

            <div style={styles.card}>
              <div>
                <div style={styles.cardLabel}>PENDING</div>

                <div style={styles.cardNumber}>{pendingPayroll}</div>
              </div>

              <div style={styles.orangeIcon}>!</div>
            </div>

            <div style={styles.card}>
              <div>
                <div style={styles.cardLabel}>PAID</div>

                <div style={styles.cardNumber}>{paidPayroll}</div>
              </div>

              <div style={styles.greenIcon}>✓</div>
            </div>

            <div style={styles.card}>
              <div>
                <div style={styles.cardLabel}>TOTAL NET SALARY</div>

                <div
                  style={{
                    ...styles.cardNumber,
                    fontSize: "20px",
                  }}
                >
                  ₹ {formatMoney(totalNetSalary)}
                </div>
              </div>

              <div style={styles.purpleIcon}>₹</div>
            </div>
          </div>

          {/* =================================================
              PAYROLL TABLE
          ================================================= */}

          <section style={styles.panel}>
            <div style={styles.panelHeader}>
              <div>
                <h2 style={styles.panelTitle}>Payroll Records</h2>

                <p style={styles.panelSubtitle}>
                  Manage employee salary records.
                </p>
              </div>

              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                style={styles.select}
              >
                <option value="ALL">All Status</option>

                <option value="PENDING">Pending</option>

                <option value="PAID">Paid</option>
              </select>
            </div>

            {loading ? (
              <div style={styles.loading}>Loading payroll records...</div>
            ) : filteredPayrolls.length === 0 ? (
              <div style={styles.empty}>
                <div style={styles.emptyIcon}>₹</div>

                <h3>No Payroll Records</h3>

                <p>Create a payroll record to see it here.</p>
              </div>
            ) : (
              <div style={styles.tableContainer}>
                <table style={styles.table}>
                  <thead>
                    <tr>
                      <th style={styles.th}>EMPLOYEE</th>

                      <th style={styles.th}>PAY PERIOD</th>

                      <th style={styles.th}>BASIC</th>

                      <th style={styles.th}>ALLOWANCES</th>

                      <th style={styles.th}>DEDUCTIONS</th>

                      <th style={styles.th}>TAX</th>

                      <th style={styles.th}>NET SALARY</th>

                      <th style={styles.th}>STATUS</th>

                      <th style={styles.th}>ACTION</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredPayrolls.map((payroll) => (
                      <tr key={payroll.id}>
                        {/* EMPLOYEE */}

                        <td style={styles.td}>
                          <div style={styles.employeeCell}>
                            <div style={styles.smallAvatar}>
                              {getInitial(payroll.employee)}
                            </div>

                            <div>
                              <strong>{getPayrollEmployeeName(payroll)}</strong>

                              <small style={styles.email}>
                                Code: {getEmployeeCode(payroll.employee)}
                              </small>
                            </div>
                          </div>
                        </td>

                        {/* PAY PERIOD */}

                        <td style={styles.td}>
                          <div>{formatDate(payroll.payPeriodStart)}</div>

                          <small style={styles.email}>
                            to {formatDate(payroll.payPeriodEnd)}
                          </small>
                        </td>

                        {/* BASIC */}

                        <td style={styles.td}>
                          ₹ {formatMoney(payroll.basicSalary)}
                        </td>

                        {/* ALLOWANCES */}

                        <td style={styles.td}>
                          ₹ {formatMoney(payroll.allowances)}
                        </td>

                        {/* DEDUCTIONS */}

                        <td style={styles.td}>
                          ₹ {formatMoney(payroll.deductions)}
                        </td>

                        {/* TAX */}

                        <td style={styles.td}>₹ {formatMoney(payroll.tax)}</td>

                        {/* NET */}

                        <td
                          style={{
                            ...styles.td,
                            fontWeight: "800",
                            color: "#111827",
                          }}
                        >
                          ₹ {formatMoney(payroll.netSalary)}
                        </td>

                        {/* STATUS */}

                        <td style={styles.td}>
                          <span
                            style={
                              payroll.status === "PAID"
                                ? styles.paidBadge
                                : styles.pendingBadge
                            }
                          >
                            {formatStatus(payroll.status)}
                          </span>
                        </td>

                        {/* ACTION */}

                        <td style={styles.td}>
                          <div style={styles.actionGroup}>
                            <button
                              type="button"
                              style={styles.editButton}
                              onClick={() => openEditForm(payroll)}
                            >
                              Edit
                            </button>

                            {payroll.status === "PENDING" ? (
                              <button
                                type="button"
                                style={styles.paidButton}
                                onClick={() => markAsPaid(payroll.id)}
                              >
                                Mark Paid
                              </button>
                            ) : (
                              <button
                                type="button"
                                style={styles.pendingButton}
                                onClick={() => markAsPending(payroll.id)}
                              >
                                Pending
                              </button>
                            )}

                            <button
                              type="button"
                              style={styles.deleteButton}
                              onClick={() => openDeleteModal(payroll)}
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

      {/* =================================================
          CREATE / EDIT MODAL
      ================================================= */}

      {showForm && (
        <div style={styles.modalOverlay}>
          <div style={styles.formModal}>
            <div style={styles.modalHeader}>
              <div>
                <h2 style={styles.modalTitle}>
                  {editingId ? "Edit Payroll" : "Create Payroll"}
                </h2>

                <p style={styles.modalSubtitle}>
                  Enter employee salary details.
                </p>
              </div>

              <button
                type="button"
                style={styles.closeButton}
                onClick={closeForm}
                disabled={saving}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              {/* EMPLOYEE */}

              {!editingId && (
                <div style={styles.formGroup}>
                  <label>Employee *</label>

                  <select
                    name="employeeId"
                    value={form.employeeId}
                    onChange={handleChange}
                    style={styles.input}
                    required
                  >
                    <option value="">Select Employee</option>

                    {employees.map((employee) => (
                      <option key={employee.id} value={employee.id}>
                        {getEmployeeName(employee)} —{" "}
                        {getEmployeeCode(employee)}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* DATES */}

              <div style={styles.formGrid}>
                <div style={styles.formGroup}>
                  <label>Pay Period Start *</label>

                  <input
                    type="date"
                    name="payPeriodStart"
                    value={form.payPeriodStart}
                    onChange={handleChange}
                    style={styles.input}
                    required
                  />
                </div>

                <div style={styles.formGroup}>
                  <label>Pay Period End *</label>

                  <input
                    type="date"
                    name="payPeriodEnd"
                    value={form.payPeriodEnd}
                    onChange={handleChange}
                    style={styles.input}
                    required
                  />
                </div>
              </div>

              {/* SALARY */}

              <div style={styles.formGrid}>
                <div style={styles.formGroup}>
                  <label>Basic Salary *</label>

                  <input
                    type="number"
                    name="basicSalary"
                    value={form.basicSalary}
                    onChange={handleChange}
                    min="0"
                    step="0.01"
                    placeholder="0.00"
                    style={styles.input}
                    required
                  />
                </div>

                <div style={styles.formGroup}>
                  <label>Allowances</label>

                  <input
                    type="number"
                    name="allowances"
                    value={form.allowances}
                    onChange={handleChange}
                    min="0"
                    step="0.01"
                    placeholder="0.00"
                    style={styles.input}
                  />
                </div>
              </div>

              {/* BONUS / DEDUCTIONS */}

              <div style={styles.formGrid}>
                <div style={styles.formGroup}>
                  <label>Bonus</label>

                  <input
                    type="number"
                    name="bonus"
                    value={form.bonus}
                    onChange={handleChange}
                    min="0"
                    step="0.01"
                    placeholder="0.00"
                    style={styles.input}
                  />
                </div>

                <div style={styles.formGroup}>
                  <label>Deductions</label>

                  <input
                    type="number"
                    name="deductions"
                    value={form.deductions}
                    onChange={handleChange}
                    min="0"
                    step="0.01"
                    placeholder="0.00"
                    style={styles.input}
                  />
                </div>
              </div>

              {/* TAX / PAYMENT DATE */}

              <div style={styles.formGrid}>
                <div style={styles.formGroup}>
                  <label>Tax</label>

                  <input
                    type="number"
                    name="tax"
                    value={form.tax}
                    onChange={handleChange}
                    min="0"
                    step="0.01"
                    placeholder="0.00"
                    style={styles.input}
                  />
                </div>

                <div style={styles.formGroup}>
                  <label>Payment Date</label>

                  <input
                    type="date"
                    name="paymentDate"
                    value={form.paymentDate}
                    onChange={handleChange}
                    style={styles.input}
                  />
                </div>
              </div>

              {/* STATUS */}

              <div style={styles.formGroup}>
                <label>Status</label>

                <select
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                  style={styles.input}
                >
                  <option value="PENDING">PENDING</option>

                  <option value="PAID">PAID</option>
                </select>
              </div>

              {/* NET SALARY */}

              <div style={styles.netSalaryBox}>
                <span>Calculated Net Salary</span>

                <strong>₹ {formatMoney(calculatedNetSalary)}</strong>
              </div>

              {/* NOTES */}

              <div style={styles.formGroup}>
                <label>Notes</label>

                <textarea
                  name="notes"
                  value={form.notes}
                  onChange={handleChange}
                  rows="3"
                  placeholder="Optional payroll notes..."
                  style={styles.textarea}
                />
              </div>

              {/* FOOTER */}

              <div style={styles.modalFooter}>
                <button
                  type="button"
                  style={styles.cancelButton}
                  onClick={closeForm}
                  disabled={saving}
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
                      ? "Update Payroll"
                      : "Create Payroll"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =================================================
          DELETE MODAL
      ================================================= */}

      {showDeleteModal && deletePayroll && (
        <div style={styles.modalOverlay}>
          <div style={styles.deleteModal}>
            <div style={styles.deleteIcon}>!</div>

            <h2 style={styles.deleteTitle}>Delete Payroll?</h2>

            <p style={styles.deleteText}>
              Are you sure you want to delete the payroll record for{" "}
              <strong>{getPayrollEmployeeName(deletePayroll)}</strong>?
            </p>

            <div style={styles.modalFooter}>
              <button
                type="button"
                style={styles.cancelButton}
                onClick={closeDeleteModal}
                disabled={saving}
              >
                Cancel
              </button>

              <button
                type="button"
                style={styles.confirmDeleteButton}
                onClick={handleDelete}
                disabled={saving}
              >
                {saving ? "Deleting..." : "Delete Payroll"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// =====================================================
// STYLES
// =====================================================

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
    fontSize: "13px",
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
    padding: "11px 17px",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "700",
    fontSize: "12px",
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
    fontWeight: "800",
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
    fontWeight: "800",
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
    fontWeight: "800",
  },

  purpleIcon: {
    width: "44px",
    height: "44px",
    borderRadius: "11px",
    background: "#f3e8ff",
    color: "#7e22ce",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: "800",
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
    minWidth: "1100px",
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
    fontSize: "11px",
    color: "#475569",
    verticalAlign: "middle",
  },

  employeeCell: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    minWidth: "170px",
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
    fontSize: "9px",
  },

  pendingBadge: {
    background: "#fef3c7",
    color: "#92400e",
    padding: "5px 9px",
    borderRadius: "15px",
    fontSize: "9px",
    fontWeight: "700",
  },

  paidBadge: {
    background: "#dcfce7",
    color: "#166534",
    padding: "5px 9px",
    borderRadius: "15px",
    fontSize: "9px",
    fontWeight: "700",
  },

  actionGroup: {
    display: "flex",
    gap: "5px",
    flexWrap: "wrap",
  },

  editButton: {
    border: "none",
    background: "#eff6ff",
    color: "#2563eb",
    padding: "6px 9px",
    borderRadius: "5px",
    cursor: "pointer",
    fontSize: "9px",
    fontWeight: "700",
  },

  paidButton: {
    border: "none",
    background: "#dcfce7",
    color: "#166534",
    padding: "6px 9px",
    borderRadius: "5px",
    cursor: "pointer",
    fontSize: "9px",
    fontWeight: "700",
  },

  pendingButton: {
    border: "none",
    background: "#fff7ed",
    color: "#c2410c",
    padding: "6px 9px",
    borderRadius: "5px",
    cursor: "pointer",
    fontSize: "9px",
    fontWeight: "700",
  },

  deleteButton: {
    border: "none",
    background: "#fee2e2",
    color: "#991b1b",
    padding: "6px 9px",
    borderRadius: "5px",
    cursor: "pointer",
    fontSize: "9px",
    fontWeight: "700",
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
    fontSize: "35px",
    marginBottom: "10px",
  },

  modalOverlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(15, 23, 42, .48)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1000,
    padding: "20px",
  },

  formModal: {
    width: "720px",
    maxWidth: "100%",
    maxHeight: "92vh",
    overflowY: "auto",
    background: "#ffffff",
    borderRadius: "14px",
    padding: "25px",
    boxSizing: "border-box",
  },

  deleteModal: {
    width: "420px",
    maxWidth: "100%",
    background: "#ffffff",
    borderRadius: "14px",
    padding: "30px",
    textAlign: "center",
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

  formGrid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "15px",
  },

  formGroup: {
    display: "flex",
    flexDirection: "column",
    gap: "7px",
    marginBottom: "15px",
  },

  input: {
    width: "100%",
    boxSizing: "border-box",
    border: "1px solid #dbe1e8",
    borderRadius: "7px",
    padding: "10px 11px",
    outline: "none",
    fontSize: "12px",
    background: "#ffffff",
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

  netSalaryBox: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    background: "#f5f3ff",
    border: "1px solid #ddd6fe",
    borderRadius: "9px",
    padding: "13px 15px",
    marginBottom: "17px",
    color: "#5b21b6",
    fontSize: "12px",
  },

  modalFooter: {
    display: "flex",
    justifyContent: "flex-end",
    gap: "10px",
    marginTop: "20px",
    paddingTop: "18px",
    borderTop: "1px solid #edf0f4",
  },

  cancelButton: {
    border: "1px solid #dbe1e8",
    background: "#ffffff",
    padding: "10px 16px",
    borderRadius: "7px",
    cursor: "pointer",
    fontSize: "12px",
  },

  saveButton: {
    border: "none",
    background: "#6d28d9",
    color: "#ffffff",
    padding: "10px 17px",
    borderRadius: "7px",
    cursor: "pointer",
    fontWeight: "700",
    fontSize: "12px",
  },

  deleteIcon: {
    width: "50px",
    height: "50px",
    borderRadius: "50%",
    background: "#fee2e2",
    color: "#dc2626",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    margin: "0 auto 15px",
    fontWeight: "800",
    fontSize: "24px",
  },

  deleteTitle: {
    margin: "0 0 8px",
    fontSize: "20px",
  },

  deleteText: {
    color: "#64748b",
    fontSize: "13px",
    lineHeight: "1.6",
  },

  confirmDeleteButton: {
    border: "none",
    background: "#dc2626",
    color: "#ffffff",
    padding: "10px 17px",
    borderRadius: "7px",
    cursor: "pointer",
    fontWeight: "700",
    fontSize: "12px",
  },
};

export default AdminPayrollManagement;
