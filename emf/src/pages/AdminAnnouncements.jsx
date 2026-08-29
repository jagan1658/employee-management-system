import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/api";

function AdminAnnouncements() {
  const navigate = useNavigate();

  const [announcements, setAnnouncements] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteAnnouncement, setDeleteAnnouncement] = useState(null);

  const [form, setForm] = useState({
    title: "",
    content: "",
    published: false,
  });

  // =====================================================
  // GET LOGGED-IN USER
  // =====================================================

  const getLoggedInUser = () => {
    try {
      const savedUser = localStorage.getItem("user");

      if (!savedUser) {
        return null;
      }

      return JSON.parse(savedUser);
    } catch (err) {
      console.error("Unable to read logged-in user:", err);
      return null;
    }
  };

  // =====================================================
  // LOAD ANNOUNCEMENTS
  // =====================================================

  const loadAnnouncements = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/announcements");

      setAnnouncements(response.data || []);
    } catch (err) {
      console.error("Announcement loading error:", err);

      setError(err.response?.data?.message || "Unable to load announcements.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnnouncements();
  }, []);

  // =====================================================
  // FORM CHANGE
  // =====================================================

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // =====================================================
  // RESET FORM
  // =====================================================

  const resetForm = () => {
    setForm({
      title: "",
      content: "",
      published: false,
    });

    setEditingId(null);
  };

  // =====================================================
  // OPEN CREATE
  // =====================================================

  const openCreateForm = () => {
    resetForm();

    setError("");
    setMessage("");

    setShowForm(true);
  };

  // =====================================================
  // OPEN EDIT
  // =====================================================

  const openEditForm = (announcement) => {
    setError("");
    setMessage("");

    setEditingId(announcement.id);

    setForm({
      title: announcement.title || "",
      content: announcement.content || "",
      published: Boolean(announcement.published),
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
  // VALIDATE
  // =====================================================

  const validateForm = () => {
    if (!form.title.trim()) {
      setError("Announcement title is required.");
      return false;
    }

    if (!form.content.trim()) {
      setError("Announcement content is required.");
      return false;
    }

    return true;
  };

  // =====================================================
  // CREATE
  // =====================================================

  const createAnnouncement = async () => {
    if (!validateForm()) {
      return;
    }

    const user = getLoggedInUser();

    const userId = user?.userId || user?.id || user?.user?.id;

    if (!userId) {
      setError(
        "Logged-in admin information was not found. Please login again.",
      );
      return;
    }

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const payload = {
        title: form.title.trim(),
        content: form.content.trim(),
        published: form.published,
      };

      await api.post(`/announcements?createdByUserId=${userId}`, payload);

      setMessage("Announcement created successfully.");

      setShowForm(false);
      resetForm();

      await loadAnnouncements();
    } catch (err) {
      console.error("Create announcement error:", err);

      setError(err.response?.data?.message || "Unable to create announcement.");
    } finally {
      setSaving(false);
    }
  };

  // =====================================================
  // UPDATE
  // =====================================================

  const updateAnnouncement = async () => {
    if (!validateForm()) {
      return;
    }

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const payload = {
        title: form.title.trim(),
        content: form.content.trim(),
      };

      await api.put(`/announcements/${editingId}`, payload);

      setMessage("Announcement updated successfully.");

      setShowForm(false);
      resetForm();

      await loadAnnouncements();
    } catch (err) {
      console.error("Update announcement error:", err);

      setError(err.response?.data?.message || "Unable to update announcement.");
    } finally {
      setSaving(false);
    }
  };

  // =====================================================
  // SUBMIT
  // =====================================================

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (editingId) {
      await updateAnnouncement();
    } else {
      await createAnnouncement();
    }
  };

  // =====================================================
  // PUBLISH
  // =====================================================

  const publishAnnouncement = async (id) => {
    try {
      setError("");
      setMessage("");

      await api.put(`/announcements/${id}/publish`);

      setMessage("Announcement published successfully.");

      await loadAnnouncements();
    } catch (err) {
      console.error("Publish error:", err);

      setError(
        err.response?.data?.message || "Unable to publish announcement.",
      );
    }
  };

  // =====================================================
  // UNPUBLISH
  // =====================================================

  const unpublishAnnouncement = async (id) => {
    try {
      setError("");
      setMessage("");

      await api.put(`/announcements/${id}/unpublish`);

      setMessage("Announcement unpublished successfully.");

      await loadAnnouncements();
    } catch (err) {
      console.error("Unpublish error:", err);

      setError(
        err.response?.data?.message || "Unable to unpublish announcement.",
      );
    }
  };

  // =====================================================
  // DELETE MODAL
  // =====================================================

  const openDeleteModal = (announcement) => {
    setDeleteAnnouncement(announcement);
    setError("");
    setShowDeleteModal(true);
  };

  const closeDeleteModal = () => {
    if (saving) {
      return;
    }

    setDeleteAnnouncement(null);
    setShowDeleteModal(false);
  };

  // =====================================================
  // DELETE
  // =====================================================

  const handleDelete = async () => {
    if (!deleteAnnouncement) {
      return;
    }

    try {
      setSaving(true);
      setError("");
      setMessage("");

      await api.delete(`/announcements/${deleteAnnouncement.id}`);

      setMessage("Announcement deleted successfully.");

      setDeleteAnnouncement(null);
      setShowDeleteModal(false);

      await loadAnnouncements();
    } catch (err) {
      console.error("Delete announcement error:", err);

      setError(err.response?.data?.message || "Unable to delete announcement.");
    } finally {
      setSaving(false);
    }
  };

  // =====================================================
  // FORMAT DATE
  // =====================================================

  const formatDate = (date) => {
    if (!date) {
      return "-";
    }

    try {
      return new Date(date).toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return date;
    }
  };

  // =====================================================
  // FILTER
  // =====================================================

  const filteredAnnouncements = announcements.filter((announcement) => {
    const text = `${announcement.title || ""} ${
      announcement.content || ""
    }`.toLowerCase();

    const matchesSearch = text.includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "ALL" ||
      (statusFilter === "PUBLISHED" && announcement.published === true) ||
      (statusFilter === "UNPUBLISHED" && announcement.published === false);

    return matchesSearch && matchesStatus;
  });

  // =====================================================
  // STATISTICS
  // =====================================================

  const totalAnnouncements = announcements.length;

  const publishedCount = announcements.filter(
    (item) => item.published === true,
  ).length;

  const unpublishedCount = announcements.filter(
    (item) => item.published === false,
  ).length;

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
          style={styles.menuItem}
          onClick={() => navigate("/admin/payroll")}
        >
          <span>₹</span>
          Payroll
        </button>

        <button
          type="button"
          style={{
            ...styles.menuItem,
            ...styles.menuItemActive,
          }}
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
          MAIN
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
              placeholder="Search announcements..."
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
              <h1 style={styles.pageTitle}>Announcements</h1>

              <p style={styles.pageSubtitle}>
                Create and manage employee announcements.
              </p>
            </div>

            <button
              type="button"
              style={styles.addButton}
              onClick={openCreateForm}
            >
              + Create Announcement
            </button>
          </div>

          {/* MESSAGE */}

          {message && <div style={styles.success}>✓ {message}</div>}

          {error && <div style={styles.error}>⚠ {error}</div>}

          {/* =================================================
              STATISTICS
          ================================================= */}

          <div style={styles.cards}>
            <div style={styles.card}>
              <div>
                <div style={styles.cardLabel}>TOTAL ANNOUNCEMENTS</div>

                <div style={styles.cardNumber}>{totalAnnouncements}</div>
              </div>

              <div style={styles.blueIcon}>▰</div>
            </div>

            <div style={styles.card}>
              <div>
                <div style={styles.cardLabel}>PUBLISHED</div>

                <div style={styles.cardNumber}>{publishedCount}</div>
              </div>

              <div style={styles.greenIcon}>✓</div>
            </div>

            <div style={styles.card}>
              <div>
                <div style={styles.cardLabel}>UNPUBLISHED</div>

                <div style={styles.cardNumber}>{unpublishedCount}</div>
              </div>

              <div style={styles.orangeIcon}>!</div>
            </div>
          </div>

          {/* =================================================
              PANEL
          ================================================= */}

          <section style={styles.panel}>
            <div style={styles.panelHeader}>
              <div>
                <h2 style={styles.panelTitle}>Announcement Records</h2>

                <p style={styles.panelSubtitle}>
                  Manage announcements visible to employees.
                </p>
              </div>

              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                style={styles.select}
              >
                <option value="ALL">All Status</option>

                <option value="PUBLISHED">Published</option>

                <option value="UNPUBLISHED">Unpublished</option>
              </select>
            </div>

            {loading ? (
              <div style={styles.loading}>Loading announcements...</div>
            ) : filteredAnnouncements.length === 0 ? (
              <div style={styles.empty}>
                <div style={styles.emptyIcon}>▰</div>

                <h3>No Announcements</h3>

                <p>Create an announcement to see it here.</p>
              </div>
            ) : (
              <div style={styles.announcementList}>
                {filteredAnnouncements.map((announcement) => (
                  <div key={announcement.id} style={styles.announcementCard}>
                    <div style={styles.announcementTop}>
                      <div style={styles.announcementTitleArea}>
                        <div style={styles.announcementIcon}>▰</div>

                        <div>
                          <h3 style={styles.announcementTitle}>
                            {announcement.title}
                          </h3>

                          <div style={styles.dateText}>
                            Created: {formatDate(announcement.createdAt)}
                          </div>
                        </div>
                      </div>

                      <span
                        style={
                          announcement.published
                            ? styles.publishedBadge
                            : styles.unpublishedBadge
                        }
                      >
                        {announcement.published ? "PUBLISHED" : "UNPUBLISHED"}
                      </span>
                    </div>

                    <div style={styles.announcementContent}>
                      {announcement.content}
                    </div>

                    <div style={styles.announcementFooter}>
                      <div style={styles.updatedText}>
                        Updated: {formatDate(announcement.updatedAt)}
                      </div>

                      <div style={styles.actionGroup}>
                        <button
                          type="button"
                          style={styles.editButton}
                          onClick={() => openEditForm(announcement)}
                        >
                          Edit
                        </button>

                        {announcement.published ? (
                          <button
                            type="button"
                            style={styles.unpublishButton}
                            onClick={() =>
                              unpublishAnnouncement(announcement.id)
                            }
                          >
                            Unpublish
                          </button>
                        ) : (
                          <button
                            type="button"
                            style={styles.publishButton}
                            onClick={() => publishAnnouncement(announcement.id)}
                          >
                            Publish
                          </button>
                        )}

                        <button
                          type="button"
                          style={styles.deleteButton}
                          onClick={() => openDeleteModal(announcement)}
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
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
                  {editingId ? "Edit Announcement" : "Create Announcement"}
                </h2>

                <p style={styles.modalSubtitle}>Enter announcement details.</p>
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
              <div style={styles.formGroup}>
                <label>Title *</label>

                <input
                  type="text"
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  placeholder="Enter announcement title"
                  style={styles.input}
                  maxLength="200"
                  required
                />
              </div>

              <div style={styles.formGroup}>
                <label>Content *</label>

                <textarea
                  name="content"
                  value={form.content}
                  onChange={handleChange}
                  placeholder="Enter announcement content"
                  rows="7"
                  maxLength="5000"
                  style={styles.textarea}
                  required
                />
              </div>

              {!editingId && (
                <label style={styles.checkboxRow}>
                  <input
                    type="checkbox"
                    name="published"
                    checked={form.published}
                    onChange={handleChange}
                  />
                  Publish immediately
                </label>
              )}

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
                      ? "Update Announcement"
                      : "Create Announcement"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =================================================
          DELETE MODAL
      ================================================= */}

      {showDeleteModal && deleteAnnouncement && (
        <div style={styles.modalOverlay}>
          <div style={styles.deleteModal}>
            <div style={styles.deleteIcon}>!</div>

            <h2 style={styles.deleteTitle}>Delete Announcement?</h2>

            <p style={styles.deleteText}>
              Are you sure you want to delete{" "}
              <strong>{deleteAnnouncement.title}</strong>?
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
                {saving ? "Deleting..." : "Delete Announcement"}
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
    color: "#2563eb",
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

  announcementList: {
    display: "flex",
    flexDirection: "column",
    gap: "14px",
  },

  announcementCard: {
    border: "1px solid #edf0f4",
    borderRadius: "10px",
    padding: "18px",
    background: "#ffffff",
  },

  announcementTop: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: "15px",
  },

  announcementTitleArea: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },

  announcementIcon: {
    width: "38px",
    height: "38px",
    borderRadius: "9px",
    background: "#ede9fe",
    color: "#6d28d9",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: "800",
  },

  announcementTitle: {
    margin: 0,
    fontSize: "15px",
    fontWeight: "800",
  },

  dateText: {
    marginTop: "4px",
    fontSize: "10px",
    color: "#94a3b8",
  },

  announcementContent: {
    marginTop: "16px",
    padding: "14px",
    background: "#f8fafc",
    borderRadius: "8px",
    fontSize: "12px",
    color: "#475569",
    lineHeight: "1.7",
    whiteSpace: "pre-wrap",
  },

  announcementFooter: {
    marginTop: "15px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "10px",
  },

  updatedText: {
    fontSize: "10px",
    color: "#94a3b8",
  },

  publishedBadge: {
    background: "#dcfce7",
    color: "#166534",
    padding: "5px 9px",
    borderRadius: "15px",
    fontSize: "9px",
    fontWeight: "700",
  },

  unpublishedBadge: {
    background: "#fef3c7",
    color: "#92400e",
    padding: "5px 9px",
    borderRadius: "15px",
    fontSize: "9px",
    fontWeight: "700",
  },

  actionGroup: {
    display: "flex",
    gap: "6px",
    flexWrap: "wrap",
  },

  editButton: {
    border: "none",
    background: "#eff6ff",
    color: "#2563eb",
    padding: "7px 10px",
    borderRadius: "5px",
    cursor: "pointer",
    fontSize: "9px",
    fontWeight: "700",
  },

  publishButton: {
    border: "none",
    background: "#dcfce7",
    color: "#166534",
    padding: "7px 10px",
    borderRadius: "5px",
    cursor: "pointer",
    fontSize: "9px",
    fontWeight: "700",
  },

  unpublishButton: {
    border: "none",
    background: "#fff7ed",
    color: "#c2410c",
    padding: "7px 10px",
    borderRadius: "5px",
    cursor: "pointer",
    fontSize: "9px",
    fontWeight: "700",
  },

  deleteButton: {
    border: "none",
    background: "#fee2e2",
    color: "#991b1b",
    padding: "7px 10px",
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
    width: "650px",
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

  formGroup: {
    display: "flex",
    flexDirection: "column",
    gap: "7px",
    marginBottom: "17px",
  },

  input: {
    width: "100%",
    boxSizing: "border-box",
    border: "1px solid #dbe1e8",
    borderRadius: "7px",
    padding: "10px 11px",
    outline: "none",
    fontSize: "12px",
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

  checkboxRow: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    fontSize: "12px",
    color: "#475569",
    marginBottom: "15px",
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

export default AdminAnnouncements;
