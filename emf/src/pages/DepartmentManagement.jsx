import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/api";

function DepartmentManagement() {
  const navigate = useNavigate();

  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingDepartment, setEditingDepartment] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
  });

  const [filter, setFilter] = useState("ALL");

  // ==========================================
  // LOAD DEPARTMENTS
  // ==========================================

  const loadDepartments = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/departments");

      setDepartments(response.data);
    } catch (err) {
      console.error("Error loading departments:", err);

      setError(err.response?.data?.message || "Unable to load departments.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDepartments();
  }, []);

  // ==========================================
  // FORM INPUT
  // ==========================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }));
  };

  // ==========================================
  // OPEN ADD FORM
  // ==========================================

  const handleAddDepartment = () => {
    setEditingDepartment(null);

    setFormData({
      name: "",
      description: "",
    });

    setMessage("");
    setError("");

    setShowForm(true);
  };

  // ==========================================
  // OPEN EDIT FORM
  // ==========================================

  const handleEditDepartment = (department) => {
    setEditingDepartment(department);

    setFormData({
      name: department.name || "",
      description: department.description || "",
    });

    setMessage("");
    setError("");

    setShowForm(true);
  };

  // ==========================================
  // CLOSE FORM
  // ==========================================

  const closeForm = () => {
    setShowForm(false);

    setEditingDepartment(null);

    setFormData({
      name: "",
      description: "",
    });
  };

  // ==========================================
  // CREATE / UPDATE DEPARTMENT
  // ==========================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      setError("Department name is required.");
      return;
    }

    try {
      setError("");
      setMessage("");

      const departmentData = {
        name: formData.name.trim(),
        description: formData.description.trim(),
      };

      if (editingDepartment) {
        await api.put(`/departments/${editingDepartment.id}`, departmentData);

        setMessage("Department updated successfully.");
      } else {
        await api.post("/departments", departmentData);

        setMessage("Department created successfully.");
      }

      closeForm();

      await loadDepartments();
    } catch (err) {
      console.error("Department save error:", err);

      setError(
        err.response?.data?.message ||
          err.response?.data ||
          "Unable to save department.",
      );
    }
  };

  // ==========================================
  // ACTIVATE / DEACTIVATE
  // ==========================================

  const toggleDepartmentStatus = async (department) => {
    try {
      setError("");
      setMessage("");

      if (department.active) {
        await api.put(`/departments/${department.id}/deactivate`);

        setMessage(`${department.name} department deactivated successfully.`);
      } else {
        await api.put(`/departments/${department.id}/activate`);

        setMessage(`${department.name} department activated successfully.`);
      }

      await loadDepartments();
    } catch (err) {
      console.error("Status update error:", err);

      setError("Unable to update department status.");
    }
  };

  // ==========================================
  // DELETE DEPARTMENT
  // ==========================================

  const handleDeleteDepartment = async (department) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete the ${department.name} department?`,
    );

    if (!confirmed) {
      return;
    }

    try {
      setError("");
      setMessage("");

      await api.delete(`/departments/${department.id}`);

      setMessage(`${department.name} department deleted successfully.`);

      await loadDepartments();
    } catch (err) {
      console.error("Delete department error:", err);

      setError(err.response?.data?.message || "Unable to delete department.");
    }
  };

  // ==========================================
  // FILTER DEPARTMENTS
  // ==========================================

  const filteredDepartments = departments.filter((department) => {
    if (filter === "ACTIVE") {
      return department.active === true;
    }

    if (filter === "INACTIVE") {
      return department.active === false;
    }

    return true;
  });

  const totalDepartments = departments.length;

  const activeDepartments = departments.filter(
    (department) => department.active === true,
  ).length;

  const inactiveDepartments = departments.filter(
    (department) => department.active === false,
  ).length;

  return (
    <div style={styles.page}>
      {/* HEADER */}

      <div style={styles.header}>
        <div>
          <button style={styles.backButton} onClick={() => navigate("/admin")}>
            ← Back to Dashboard
          </button>

          <h1 style={styles.title}>Department Management</h1>

          <p style={styles.subtitle}>
            Create, update, activate, deactivate, and manage departments.
          </p>
        </div>

        <button style={styles.addButton} onClick={handleAddDepartment}>
          + Add Department
        </button>
      </div>

      {/* MESSAGES */}

      {message && <div style={styles.success}>✓ {message}</div>}

      {error && <div style={styles.error}>⚠ {error}</div>}

      {/* STATISTICS */}

      <div style={styles.stats}>
        <div style={styles.statCard}>
          <p style={styles.statLabel}>TOTAL DEPARTMENTS</p>

          <h2 style={styles.statNumber}>{totalDepartments}</h2>
        </div>

        <div style={styles.statCard}>
          <p style={styles.statLabel}>ACTIVE</p>

          <h2 style={styles.statNumber}>{activeDepartments}</h2>
        </div>

        <div style={styles.statCard}>
          <p style={styles.statLabel}>INACTIVE</p>

          <h2 style={styles.statNumber}>{inactiveDepartments}</h2>
        </div>
      </div>

      {/* FILTERS */}

      <div style={styles.filterSection}>
        <button
          onClick={() => setFilter("ALL")}
          style={{
            ...styles.filterButton,
            ...(filter === "ALL" ? styles.activeFilter : {}),
          }}
        >
          All ({totalDepartments})
        </button>

        <button
          onClick={() => setFilter("ACTIVE")}
          style={{
            ...styles.filterButton,
            ...(filter === "ACTIVE" ? styles.activeFilter : {}),
          }}
        >
          Active ({activeDepartments})
        </button>

        <button
          onClick={() => setFilter("INACTIVE")}
          style={{
            ...styles.filterButton,
            ...(filter === "INACTIVE" ? styles.activeFilter : {}),
          }}
        >
          Inactive ({inactiveDepartments})
        </button>
      </div>

      {/* DEPARTMENT TABLE */}

      <div style={styles.tableCard}>
        {loading ? (
          <div style={styles.loading}>Loading departments...</div>
        ) : filteredDepartments.length === 0 ? (
          <div style={styles.empty}>
            <div style={styles.emptyIcon}>▤</div>

            <h3>No Departments Found</h3>

            <p>There are no departments in this category.</p>

            {filter === "ALL" && (
              <button style={styles.addButton} onClick={handleAddDepartment}>
                + Create First Department
              </button>
            )}
          </div>
        ) : (
          <div style={styles.tableContainer}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>ID</th>
                  <th style={styles.th}>DEPARTMENT</th>
                  <th style={styles.th}>DESCRIPTION</th>
                  <th style={styles.th}>STATUS</th>
                  <th style={styles.th}>CREATED</th>
                  <th style={styles.th}>ACTIONS</th>
                </tr>
              </thead>

              <tbody>
                {filteredDepartments.map((department) => (
                  <tr key={department.id}>
                    <td style={styles.td}>#{department.id}</td>

                    <td style={styles.td}>
                      <strong>{department.name}</strong>
                    </td>

                    <td style={styles.td}>
                      {department.description || "No description"}
                    </td>

                    <td style={styles.td}>
                      <span
                        style={
                          department.active
                            ? styles.activeBadge
                            : styles.inactiveBadge
                        }
                      >
                        {department.active ? "ACTIVE" : "INACTIVE"}
                      </span>
                    </td>

                    <td style={styles.td}>
                      {department.createdAt
                        ? new Date(department.createdAt).toLocaleDateString()
                        : "-"}
                    </td>

                    <td style={styles.td}>
                      <button
                        style={styles.editButton}
                        onClick={() => handleEditDepartment(department)}
                      >
                        Edit
                      </button>

                      <button
                        style={
                          department.active
                            ? styles.deactivateButton
                            : styles.activateButton
                        }
                        onClick={() => toggleDepartmentStatus(department)}
                      >
                        {department.active ? "Deactivate" : "Activate"}
                      </button>

                      <button
                        style={styles.deleteButton}
                        onClick={() => handleDeleteDepartment(department)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ADD / EDIT MODAL */}

      {showForm && (
        <div style={styles.modalOverlay}>
          <div style={styles.modal}>
            <div style={styles.modalHeader}>
              <div>
                <h2 style={styles.modalTitle}>
                  {editingDepartment ? "Edit Department" : "Add Department"}
                </h2>

                <p style={styles.modalSubtitle}>
                  {editingDepartment
                    ? "Update the department information."
                    : "Create a new department."}
                </p>
              </div>

              <button style={styles.closeButton} onClick={closeForm}>
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div style={styles.formGroup}>
                <label style={styles.label}>Department Name *</label>

                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter department name"
                  style={styles.input}
                />
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Description</label>

                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Enter department description"
                  rows="5"
                  style={styles.textarea}
                />
              </div>

              <div style={styles.formActions}>
                <button
                  type="button"
                  style={styles.cancelButton}
                  onClick={closeForm}
                >
                  Cancel
                </button>

                <button type="submit" style={styles.saveButton}>
                  {editingDepartment
                    ? "Update Department"
                    : "Create Department"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    background: "#f7f8fc",
    padding: "30px",
    fontFamily: "Inter, Arial, Helvetica, sans-serif",
    color: "#1e293b",
    boxSizing: "border-box",
  },

  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "28px",
  },

  backButton: {
    border: "none",
    background: "transparent",
    color: "#6d28d9",
    fontWeight: "700",
    cursor: "pointer",
    padding: "0",
    marginBottom: "14px",
  },

  title: {
    margin: 0,
    fontSize: "28px",
    fontWeight: "800",
    color: "#111827",
  },

  subtitle: {
    margin: "7px 0 0",
    color: "#64748b",
    fontSize: "14px",
  },

  addButton: {
    background: "#6d28d9",
    color: "#ffffff",
    border: "none",
    borderRadius: "8px",
    padding: "12px 18px",
    cursor: "pointer",
    fontWeight: "700",
    fontSize: "13px",
  },

  success: {
    background: "#ecfdf5",
    border: "1px solid #a7f3d0",
    color: "#047857",
    padding: "13px 16px",
    borderRadius: "8px",
    marginBottom: "20px",
  },

  error: {
    background: "#fef2f2",
    border: "1px solid #fecaca",
    color: "#b91c1c",
    padding: "13px 16px",
    borderRadius: "8px",
    marginBottom: "20px",
  },

  stats: {
    display: "grid",
    gridTemplateColumns: "repeat(3, 1fr)",
    gap: "18px",
    marginBottom: "22px",
  },

  statCard: {
    background: "#ffffff",
    border: "1px solid #e5e7eb",
    borderRadius: "12px",
    padding: "22px",
  },

  statLabel: {
    margin: 0,
    color: "#94a3b8",
    fontSize: "11px",
    fontWeight: "800",
    letterSpacing: "0.6px",
  },

  statNumber: {
    margin: "10px 0 0",
    fontSize: "30px",
    color: "#111827",
  },

  filterSection: {
    display: "flex",
    gap: "10px",
    marginBottom: "20px",
  },

  filterButton: {
    background: "#ffffff",
    border: "1px solid #e5e7eb",
    color: "#64748b",
    padding: "9px 15px",
    borderRadius: "7px",
    cursor: "pointer",
    fontWeight: "600",
  },

  activeFilter: {
    background: "#ede9fe",
    color: "#6d28d9",
    border: "1px solid #c4b5fd",
  },

  tableCard: {
    background: "#ffffff",
    border: "1px solid #e5e7eb",
    borderRadius: "12px",
    padding: "20px",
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
    padding: "13px 10px",
    background: "#fafbfc",
    color: "#94a3b8",
    fontSize: "11px",
    borderBottom: "1px solid #e5e7eb",
  },

  td: {
    padding: "15px 10px",
    borderBottom: "1px solid #f1f5f9",
    fontSize: "13px",
    color: "#475569",
  },

  activeBadge: {
    background: "#dcfce7",
    color: "#166534",
    padding: "6px 10px",
    borderRadius: "20px",
    fontSize: "10px",
    fontWeight: "800",
  },

  inactiveBadge: {
    background: "#fee2e2",
    color: "#991b1b",
    padding: "6px 10px",
    borderRadius: "20px",
    fontSize: "10px",
    fontWeight: "800",
  },

  editButton: {
    border: "none",
    background: "#eff6ff",
    color: "#2563eb",
    padding: "7px 10px",
    borderRadius: "6px",
    cursor: "pointer",
    marginRight: "6px",
    fontSize: "11px",
    fontWeight: "700",
  },

  activateButton: {
    border: "none",
    background: "#dcfce7",
    color: "#166534",
    padding: "7px 10px",
    borderRadius: "6px",
    cursor: "pointer",
    marginRight: "6px",
    fontSize: "11px",
    fontWeight: "700",
  },

  deactivateButton: {
    border: "none",
    background: "#fff7ed",
    color: "#c2410c",
    padding: "7px 10px",
    borderRadius: "6px",
    cursor: "pointer",
    marginRight: "6px",
    fontSize: "11px",
    fontWeight: "700",
  },

  deleteButton: {
    border: "none",
    background: "#fef2f2",
    color: "#dc2626",
    padding: "7px 10px",
    borderRadius: "6px",
    cursor: "pointer",
    fontSize: "11px",
    fontWeight: "700",
  },

  loading: {
    textAlign: "center",
    padding: "50px",
    color: "#94a3b8",
  },

  empty: {
    textAlign: "center",
    padding: "60px 20px",
    color: "#94a3b8",
  },

  emptyIcon: {
    fontSize: "40px",
    marginBottom: "15px",
    color: "#6d28d9",
  },

  modalOverlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(15, 23, 42, 0.45)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1000,
    padding: "20px",
  },

  modal: {
    width: "100%",
    maxWidth: "520px",
    background: "#ffffff",
    borderRadius: "14px",
    padding: "25px",
    boxShadow: "0 20px 50px rgba(0,0,0,0.2)",
  },

  modalHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: "24px",
  },

  modalTitle: {
    margin: 0,
    fontSize: "20px",
    color: "#111827",
  },

  modalSubtitle: {
    margin: "6px 0 0",
    color: "#94a3b8",
    fontSize: "13px",
  },

  closeButton: {
    border: "none",
    background: "#f1f5f9",
    width: "34px",
    height: "34px",
    borderRadius: "50%",
    cursor: "pointer",
  },

  formGroup: {
    marginBottom: "18px",
  },

  label: {
    display: "block",
    marginBottom: "7px",
    fontSize: "13px",
    fontWeight: "700",
    color: "#334155",
  },

  input: {
    width: "100%",
    padding: "11px 12px",
    border: "1px solid #d1d5db",
    borderRadius: "8px",
    boxSizing: "border-box",
    outline: "none",
    fontSize: "14px",
  },

  textarea: {
    width: "100%",
    padding: "11px 12px",
    border: "1px solid #d1d5db",
    borderRadius: "8px",
    boxSizing: "border-box",
    outline: "none",
    fontSize: "14px",
    resize: "vertical",
    fontFamily: "inherit",
  },

  formActions: {
    display: "flex",
    justifyContent: "flex-end",
    gap: "10px",
    marginTop: "25px",
  },

  cancelButton: {
    border: "1px solid #d1d5db",
    background: "#ffffff",
    color: "#475569",
    padding: "10px 16px",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "700",
  },

  saveButton: {
    border: "none",
    background: "#6d28d9",
    color: "#ffffff",
    padding: "10px 16px",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "700",
  },
};

export default DepartmentManagement;
