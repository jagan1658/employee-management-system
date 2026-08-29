import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/api";

function ManagerDashboard() {
  const navigate = useNavigate();

  // ==========================================
  // STATE
  // ==========================================

  const [user, setUser] = useState(null);

  const [announcements, setAnnouncements] = useState([]);

  const [loadingUser, setLoadingUser] = useState(true);
  const [loadingAnnouncements, setLoadingAnnouncements] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);

  const [announcementOpen, setAnnouncementOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [editProfileOpen, setEditProfileOpen] = useState(false);

  const [error, setError] = useState("");
  const [announcementError, setAnnouncementError] = useState("");
  const [profileError, setProfileError] = useState("");
  const [profileSuccess, setProfileSuccess] = useState("");

  const [profileForm, setProfileForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
  });

  // ==========================================
  // LOAD USER
  // ==========================================

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      setLoadingUser(true);
      setError("");

      const savedUser = localStorage.getItem("user");

      if (!savedUser) {
        navigate("/login");
        return;
      }

      const storedUser = JSON.parse(savedUser);

      const userId =
        storedUser.userId ||
        storedUser.id ||
        storedUser.user?.id ||
        storedUser.user?.userId;

      if (!userId) {
        setError("User ID was not found. Please login again.");
        return;
      }

      const response = await api.get(`/users/${userId}`);

      const loadedUser = response.data;

      setUser(loadedUser);

      setProfileForm({
        firstName: loadedUser?.firstName || "",
        lastName: loadedUser?.lastName || "",
        email: loadedUser?.email || "",
      });
    } catch (err) {
      console.error("Error loading manager user:", err);

      setError(
        err.response?.data?.message || "Unable to load manager details.",
      );
    } finally {
      setLoadingUser(false);
    }
  };

  // ==========================================
  // LOAD ANNOUNCEMENTS
  // ==========================================

  const loadAnnouncements = async () => {
    try {
      setLoadingAnnouncements(true);
      setAnnouncementError("");

      const response = await api.get("/announcements/published");

      const data = Array.isArray(response.data) ? response.data : [];

      setAnnouncements(data);
    } catch (err) {
      console.error("Error loading announcements:", err);

      setAnnouncementError(
        err.response?.data?.message || "Unable to load announcements.",
      );
    } finally {
      setLoadingAnnouncements(false);
    }
  };

  // ==========================================
  // OPEN ANNOUNCEMENTS
  // ==========================================

  const openAnnouncements = async () => {
    setAnnouncementOpen(true);
    await loadAnnouncements();
  };

  // ==========================================
  // CLOSE ANNOUNCEMENTS
  // ==========================================

  const closeAnnouncements = () => {
    setAnnouncementOpen(false);
    setAnnouncementError("");
  };

  // ==========================================
  // OPEN PROFILE
  // ==========================================

  const openProfile = () => {
    setProfileError("");
    setProfileSuccess("");

    setProfileForm({
      firstName: user?.firstName || "",
      lastName: user?.lastName || "",
      email: user?.email || "",
    });

    setProfileOpen(true);
  };

  // ==========================================
  // CLOSE PROFILE
  // ==========================================

  const closeProfile = () => {
    if (savingProfile) {
      return;
    }

    setProfileOpen(false);
    setEditProfileOpen(false);
    setProfileError("");
    setProfileSuccess("");
  };

  // ==========================================
  // OPEN EDIT PROFILE
  // ==========================================

  const openEditProfile = () => {
    setProfileError("");
    setProfileSuccess("");

    setProfileForm({
      firstName: user?.firstName || "",
      lastName: user?.lastName || "",
      email: user?.email || "",
    });

    setEditProfileOpen(true);
  };

  // ==========================================
  // CLOSE EDIT PROFILE
  // ==========================================

  const closeEditProfile = () => {
    if (savingProfile) {
      return;
    }

    setEditProfileOpen(false);
    setProfileError("");
  };

  // ==========================================
  // PROFILE FORM CHANGE
  // ==========================================

  const handleProfileChange = (event) => {
    const { name, value } = event.target;

    setProfileForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // ==========================================
  // SAVE PROFILE
  // ==========================================

  const handleSaveProfile = async (event) => {
    event.preventDefault();

    try {
      setSavingProfile(true);
      setProfileError("");
      setProfileSuccess("");

      const userId = user?.id;

      if (!userId) {
        setProfileError("User ID was not found. Please login again.");
        return;
      }

      if (!profileForm.firstName.trim()) {
        setProfileError("First name is required.");
        return;
      }

      if (!profileForm.lastName.trim()) {
        setProfileError("Last name is required.");
        return;
      }

      if (!profileForm.email.trim()) {
        setProfileError("Email is required.");
        return;
      }

      const updatedUserData = {
        ...user,
        firstName: profileForm.firstName.trim(),
        lastName: profileForm.lastName.trim(),
        email: profileForm.email.trim(),
      };

      const response = await api.put(`/users/${userId}`, updatedUserData);

      const updatedUser = response.data || updatedUserData;

      setUser(updatedUser);

      setProfileForm({
        firstName: updatedUser?.firstName || "",
        lastName: updatedUser?.lastName || "",
        email: updatedUser?.email || "",
      });

      // Keep localStorage user information updated.
      try {
        const savedUser = localStorage.getItem("user");

        if (savedUser) {
          const storedUser = JSON.parse(savedUser);

          const updatedStoredUser = {
            ...storedUser,
            id: updatedUser?.id || storedUser.id,
            userId: updatedUser?.id || storedUser.userId,
            firstName: updatedUser?.firstName || storedUser.firstName || "",
            lastName: updatedUser?.lastName || storedUser.lastName || "",
            email: updatedUser?.email || storedUser.email || "",
            role: updatedUser?.role || storedUser.role,
            status: updatedUser?.status || storedUser.status,
          };

          localStorage.setItem("user", JSON.stringify(updatedStoredUser));
        }
      } catch (storageError) {
        console.error("Unable to update localStorage user:", storageError);
      }

      setProfileSuccess("Profile updated successfully.");

      setTimeout(() => {
        setEditProfileOpen(false);
      }, 800);
    } catch (err) {
      console.error("Error updating manager profile:", err);

      setProfileError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          "Unable to update profile.",
      );
    } finally {
      setSavingProfile(false);
    }
  };

  // ==========================================
  // LOGOUT
  // ==========================================

  const handleLogout = () => {
    localStorage.clear();
    navigate("/login");
  };

  // ==========================================
  // NAVIGATION
  // ==========================================

  const handleDashboard = () => {
    navigate("/manager");
  };

  const handleTeam = () => {
    navigate("/manager/team");
  };

  const handleAttendance = () => {
    navigate("/manager/attendance");
  };

  const handleLeave = () => {
    navigate("/manager/leaves");
  };

  // ==========================================
  // FORMAT DATE
  // ==========================================

  const formatDate = (dateValue) => {
    if (!dateValue) {
      return "--";
    }

    try {
      const date = new Date(dateValue);

      if (Number.isNaN(date.getTime())) {
        return dateValue;
      }

      return date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
    } catch {
      return dateValue;
    }
  };

  // ==========================================
  // GET USER INITIAL
  // ==========================================

  const getUserInitial = () => {
    if (user?.firstName) {
      return user.firstName.charAt(0).toUpperCase();
    }

    if (user?.email) {
      return user.email.charAt(0).toUpperCase();
    }

    return "M";
  };

  // ==========================================
  // GET USER NAME
  // ==========================================

  const getUserName = () => {
    const firstName = user?.firstName || "";
    const lastName = user?.lastName || "";

    const fullName = `${firstName} ${lastName}`.trim();

    return fullName || "Manager";
  };

  // ==========================================
  // LOADING USER
  // ==========================================

  if (loadingUser) {
    return (
      <div style={styles.loadingPage}>
        <div style={styles.loadingText}>Loading manager dashboard...</div>
      </div>
    );
  }

  // ==========================================
  // MAIN PAGE
  // ==========================================

  return (
    <div style={styles.app}>
      {/* ======================================
          SIDEBAR
      ======================================= */}

      <aside style={styles.sidebar}>
        {/* LOGO */}

        <div style={styles.logoArea}>
          <div style={styles.logoIcon}>E</div>

          <div>
            <div style={styles.logoText}>Employee</div>

            <div style={styles.logoSubText}>Management</div>
          </div>
        </div>

        {/* MENU TITLE */}

        <div style={styles.menuTitle}>MAIN MENU</div>

        {/* MENU */}

        <nav>
          {/* DASHBOARD */}

          <button
            onClick={handleDashboard}
            style={{
              ...styles.menuItem,
              ...styles.menuItemActive,
            }}
          >
            <span style={styles.menuIcon}>▦</span>

            <span>Dashboard</span>
          </button>

          {/* MY TEAM */}

          <button onClick={handleTeam} style={styles.menuItem}>
            <span style={styles.menuIcon}>👥</span>

            <span>My Team</span>
          </button>

          {/* ATTENDANCE */}

          <button onClick={handleAttendance} style={styles.menuItem}>
            <span style={styles.menuIcon}>◷</span>

            <span>Attendance</span>
          </button>

          {/* LEAVE */}

          <button onClick={handleLeave} style={styles.menuItem}>
            <span style={styles.menuIcon}>▣</span>

            <span>Leave Requests</span>
          </button>

          {/* ANNOUNCEMENTS */}

          <button onClick={openAnnouncements} style={styles.menuItem}>
            <span style={styles.menuIcon}>▰</span>

            <span>Announcements</span>
          </button>
        </nav>

        {/* SYSTEM */}

        <div style={styles.sidebarBottom}>
          <div style={styles.menuTitle}>SYSTEM</div>

          <button
            onClick={handleLogout}
            style={{
              ...styles.menuItem,
              color: "#ef4444",
            }}
          >
            <span style={styles.menuIcon}>↪</span>

            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* ======================================
          MAIN AREA
      ====================================== */}

      <div style={styles.mainArea}>
        {/* ====================================
            TOP HEADER
        ==================================== */}

        <header style={styles.topHeader}>
          <div>
            <h2 style={styles.headerTitle}>Manager Dashboard</h2>

            <p style={styles.headerSubtitle}>
              Manage your team and stay updated
            </p>
          </div>

          {/* ==================================
              CLICKABLE PROFILE
          ================================== */}

          <button
            onClick={openProfile}
            style={styles.profileButton}
            title="Open manager profile"
          >
            <div style={styles.headerRight}>
              <div style={styles.avatar}>{getUserInitial()}</div>

              <div style={styles.profileInfo}>
                <div style={styles.profileName}>{getUserName()}</div>

                <div style={styles.profileRole}>{user?.role || "MANAGER"}</div>
              </div>

              <div style={styles.profileArrow}>⌄</div>
            </div>
          </button>
        </header>

        {/* ====================================
            CONTENT
        ==================================== */}

        <main style={styles.content}>
          {/* ERROR */}

          {error && <div style={styles.error}>{error}</div>}

          {/* ==================================
              WELCOME
          ================================== */}

          <section style={styles.welcomeSection}>
            <h1 style={styles.welcomeTitle}>
              Welcome, {user?.firstName || "Manager"}!
            </h1>

            <p style={styles.welcomeSubtitle}>
              Here is your manager dashboard.
            </p>
          </section>

          {/* ==================================
              DASHBOARD CARDS
          ================================== */}

          <div style={styles.cards}>
            {/* MY TEAM */}

            <div style={styles.card}>
              <div style={styles.cardIcon}>👥</div>

              <h2 style={styles.cardTitle}>My Team</h2>

              <p style={styles.cardText}>Manage employees assigned to you.</p>

              <button onClick={handleTeam} style={styles.cardButton}>
                View Team
              </button>
            </div>

            {/* LEAVE REQUESTS */}

            <div style={styles.card}>
              <div style={styles.cardIcon}>▣</div>

              <h2 style={styles.cardTitle}>Leave Requests</h2>

              <p style={styles.cardText}>
                Review leave requests from your team.
              </p>

              <button onClick={handleLeave} style={styles.cardButton}>
                Review
              </button>
            </div>

            {/* ATTENDANCE */}

            <div style={styles.card}>
              <div style={styles.cardIcon}>◷</div>

              <h2 style={styles.cardTitle}>Attendance</h2>

              <p style={styles.cardText}>Monitor your team's attendance.</p>

              <button onClick={handleAttendance} style={styles.cardButton}>
                View Attendance
              </button>
            </div>

            {/* ANNOUNCEMENTS */}

            <div style={styles.card}>
              <div style={styles.announcementCardIcon}>📢</div>

              <h2 style={styles.cardTitle}>Announcements</h2>

              <p style={styles.cardText}>
                View important company announcements.
              </p>

              <button onClick={openAnnouncements} style={styles.cardButton}>
                View
              </button>
            </div>
          </div>

          {/* ==================================
              QUICK ANNOUNCEMENT PREVIEW
          ================================== */}

          <section style={styles.previewPanel}>
            <div style={styles.previewHeader}>
              <div>
                <h2 style={styles.previewTitle}>Latest Announcements</h2>

                <p style={styles.previewSubtitle}>
                  Stay updated with important company information.
                </p>
              </div>

              <button onClick={openAnnouncements} style={styles.previewButton}>
                View All
              </button>
            </div>

            <div style={styles.previewContent}>
              <div style={styles.previewIcon}>📢</div>

              <div>
                <h3 style={styles.previewMessageTitle}>
                  Company Announcements
                </h3>

                <p style={styles.previewMessage}>
                  Click "View All" to see the latest published announcements.
                </p>
              </div>
            </div>
          </section>
        </main>
      </div>

      {/* ======================================
          PROFILE MODAL
      ====================================== */}

      {profileOpen && (
        <div style={styles.modalOverlay} onClick={closeProfile}>
          <div
            style={styles.profileModal}
            onClick={(event) => event.stopPropagation()}
          >
            {/* PROFILE HEADER */}

            <div style={styles.profileModalHeader}>
              <div>
                <h2 style={styles.profileModalTitle}>Manager Profile</h2>

                <p style={styles.profileModalSubtitle}>
                  View and manage your account information
                </p>
              </div>

              <button
                onClick={closeProfile}
                style={styles.closeButton}
                disabled={savingProfile}
              >
                ×
              </button>
            </div>

            {/* PROFILE BODY */}

            {!editProfileOpen ? (
              <div style={styles.profileModalBody}>
                {/* LARGE AVATAR */}

                <div style={styles.largeProfileAvatar}>{getUserInitial()}</div>

                <h2 style={styles.largeProfileName}>{getUserName()}</h2>

                <div style={styles.largeProfileRole}>
                  {user?.role || "MANAGER"}
                </div>

                {/* PROFILE DETAILS */}

                <div style={styles.profileDetails}>
                  <div style={styles.profileDetailRow}>
                    <div style={styles.profileDetailIcon}>👤</div>

                    <div style={styles.profileDetailContent}>
                      <div style={styles.profileDetailLabel}>First Name</div>

                      <div style={styles.profileDetailValue}>
                        {user?.firstName || "--"}
                      </div>
                    </div>
                  </div>

                  <div style={styles.profileDetailRow}>
                    <div style={styles.profileDetailIcon}>👤</div>

                    <div style={styles.profileDetailContent}>
                      <div style={styles.profileDetailLabel}>Last Name</div>

                      <div style={styles.profileDetailValue}>
                        {user?.lastName || "--"}
                      </div>
                    </div>
                  </div>

                  <div style={styles.profileDetailRow}>
                    <div style={styles.profileDetailIcon}>✉</div>

                    <div style={styles.profileDetailContent}>
                      <div style={styles.profileDetailLabel}>Email</div>

                      <div style={styles.profileDetailValue}>
                        {user?.email || "--"}
                      </div>
                    </div>
                  </div>

                  <div style={styles.profileDetailRow}>
                    <div style={styles.profileDetailIcon}>🛡</div>

                    <div style={styles.profileDetailContent}>
                      <div style={styles.profileDetailLabel}>Role</div>

                      <div style={styles.profileDetailValue}>
                        {user?.role || "MANAGER"}
                      </div>
                    </div>
                  </div>

                  <div style={styles.profileDetailRow}>
                    <div style={styles.profileDetailIcon}>#</div>

                    <div style={styles.profileDetailContent}>
                      <div style={styles.profileDetailLabel}>User ID</div>

                      <div style={styles.profileDetailValue}>
                        {user?.id || "--"}
                      </div>
                    </div>
                  </div>

                  <div style={styles.profileDetailRow}>
                    <div style={styles.profileDetailIcon}>✓</div>

                    <div style={styles.profileDetailContent}>
                      <div style={styles.profileDetailLabel}>Status</div>

                      <div>
                        <span
                          style={
                            user?.status === "APPROVED"
                              ? styles.approvedBadge
                              : styles.statusBadge
                          }
                        >
                          {user?.status || "--"}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* PROFILE ACTIONS */}

                <div style={styles.profileActions}>
                  <button
                    onClick={openEditProfile}
                    style={styles.editProfileButton}
                  >
                    ✎ Edit Profile
                  </button>

                  <button
                    onClick={closeProfile}
                    style={styles.profileCloseButton}
                  >
                    Close
                  </button>
                </div>
              </div>
            ) : (
              /* ==================================
                 EDIT PROFILE
              ================================== */

              <form onSubmit={handleSaveProfile} style={styles.editProfileBody}>
                <div style={styles.editProfileHeading}>
                  <h3 style={styles.editProfileTitle}>Edit Profile</h3>

                  <p style={styles.editProfileSubtitle}>
                    Update your personal account information.
                  </p>
                </div>

                {/* ERROR */}

                {profileError && (
                  <div style={styles.profileError}>{profileError}</div>
                )}

                {/* SUCCESS */}

                {profileSuccess && (
                  <div style={styles.profileSuccess}>{profileSuccess}</div>
                )}

                {/* FIRST NAME */}

                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>First Name</label>

                  <input
                    type="text"
                    name="firstName"
                    value={profileForm.firstName}
                    onChange={handleProfileChange}
                    style={styles.formInput}
                    placeholder="Enter first name"
                    disabled={savingProfile}
                  />
                </div>

                {/* LAST NAME */}

                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Last Name</label>

                  <input
                    type="text"
                    name="lastName"
                    value={profileForm.lastName}
                    onChange={handleProfileChange}
                    style={styles.formInput}
                    placeholder="Enter last name"
                    disabled={savingProfile}
                  />
                </div>

                {/* EMAIL */}

                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Email</label>

                  <input
                    type="email"
                    name="email"
                    value={profileForm.email}
                    onChange={handleProfileChange}
                    style={styles.formInput}
                    placeholder="Enter email"
                    disabled={savingProfile}
                  />
                </div>

                {/* ROLE READ ONLY */}

                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Role</label>

                  <input
                    type="text"
                    value={user?.role || "MANAGER"}
                    style={{
                      ...styles.formInput,
                      background: "#f8fafc",
                      color: "#64748b",
                    }}
                    disabled
                  />
                </div>

                {/* EDIT ACTIONS */}

                <div style={styles.editActions}>
                  <button
                    type="button"
                    onClick={closeEditProfile}
                    style={styles.cancelButton}
                    disabled={savingProfile}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    style={{
                      ...styles.saveButton,
                      opacity: savingProfile ? 0.7 : 1,
                    }}
                    disabled={savingProfile}
                  >
                    {savingProfile ? "Saving..." : "Save Changes"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* ======================================
          ANNOUNCEMENTS MODAL
      ====================================== */}

      {announcementOpen && (
        <div style={styles.modalOverlay} onClick={closeAnnouncements}>
          <div
            style={styles.modal}
            onClick={(event) => event.stopPropagation()}
          >
            {/* MODAL HEADER */}

            <div style={styles.modalHeader}>
              <div>
                <h2 style={styles.modalTitle}>Company Announcements</h2>

                <p style={styles.modalSubtitle}>
                  Latest published announcements
                </p>
              </div>

              <button onClick={closeAnnouncements} style={styles.closeButton}>
                ×
              </button>
            </div>

            {/* MODAL BODY */}

            <div style={styles.modalBody}>
              {/* TOOLBAR */}

              <div style={styles.modalToolbar}>
                <span style={styles.announcementCount}>
                  {announcements.length}{" "}
                  {announcements.length === 1
                    ? "Announcement"
                    : "Announcements"}
                </span>

                <button
                  onClick={loadAnnouncements}
                  disabled={loadingAnnouncements}
                  style={{
                    ...styles.refreshButton,
                    opacity: loadingAnnouncements ? 0.6 : 1,
                    cursor: loadingAnnouncements ? "not-allowed" : "pointer",
                  }}
                >
                  {loadingAnnouncements ? "Refreshing..." : "↻ Refresh"}
                </button>
              </div>

              {/* ERROR */}

              {announcementError && (
                <div style={styles.modalError}>{announcementError}</div>
              )}

              {/* LOADING */}

              {loadingAnnouncements ? (
                <div style={styles.modalLoading}>
                  <div style={styles.loadingCircle}>⟳</div>

                  <p>Loading announcements...</p>
                </div>
              ) : announcements.length === 0 ? (
                /* EMPTY */

                <div style={styles.emptyAnnouncements}>
                  <div style={styles.emptyIcon}>📢</div>

                  <h3 style={styles.emptyTitle}>No Announcements</h3>

                  <p style={styles.emptyText}>
                    There are currently no published announcements.
                  </p>
                </div>
              ) : (
                /* ANNOUNCEMENT LIST */

                <div style={styles.announcementList}>
                  {announcements.map((announcement) => (
                    <article
                      key={announcement.id}
                      style={styles.announcementItem}
                    >
                      <div style={styles.announcementItemTop}>
                        <div style={styles.announcementItemIcon}>📢</div>

                        <div style={styles.announcementItemHeader}>
                          <h3 style={styles.announcementTitle}>
                            {announcement.title || "Untitled Announcement"}
                          </h3>

                          <div style={styles.announcementMeta}>
                            <span>{formatDate(announcement.createdAt)}</span>

                            <span style={styles.publishedBadge}>PUBLISHED</span>
                          </div>
                        </div>
                      </div>

                      <div style={styles.announcementContent}>
                        {announcement.content ||
                          "No announcement content available."}
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>

            {/* MODAL FOOTER */}

            <div style={styles.modalFooter}>
              <button
                onClick={closeAnnouncements}
                style={styles.modalCloseButton}
              >
                Close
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

  // ========================================
  // SIDEBAR
  // ========================================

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
    zIndex: 10,
  },

  logoArea: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    padding: "4px 10px 28px",
  },

  logoIcon: {
    width: "54px",
    height: "54px",
    borderRadius: "14px",
    background: "#6d28d9",
    color: "#ffffff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "27px",
    fontWeight: "800",
  },

  logoText: {
    fontSize: "20px",
    fontWeight: "800",
    color: "#111827",
  },

  logoSubText: {
    fontSize: "13px",
    color: "#94a3b8",
    marginTop: "4px",
  },

  menuTitle: {
    fontSize: "10px",
    fontWeight: "700",
    color: "#94a3b8",
    letterSpacing: "1px",
    padding: "0 12px",
    marginBottom: "10px",
    marginTop: "12px",
  },

  menuItem: {
    width: "100%",
    border: "none",
    background: "transparent",
    padding: "14px 14px",
    borderRadius: "9px",
    display: "flex",
    alignItems: "center",
    gap: "12px",
    color: "#64748b",
    fontSize: "15px",
    cursor: "pointer",
    textAlign: "left",
    marginBottom: "5px",
  },

  menuItemActive: {
    background: "#ede9fe",
    color: "#6d28d9",
    fontWeight: "700",
  },

  menuIcon: {
    width: "22px",
    textAlign: "center",
    fontSize: "18px",
  },

  sidebarBottom: {
    marginTop: "auto",
  },

  // ========================================
  // MAIN
  // ========================================

  mainArea: {
    marginLeft: "245px",
    width: "calc(100% - 245px)",
    minHeight: "100vh",
  },

  topHeader: {
    minHeight: "86px",
    background: "#ffffff",
    borderBottom: "1px solid #e5e7eb",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "16px 42px",
    boxSizing: "border-box",
  },

  headerTitle: {
    margin: 0,
    fontSize: "20px",
    fontWeight: "800",
    color: "#111827",
  },

  headerSubtitle: {
    margin: "6px 0 0",
    color: "#94a3b8",
    fontSize: "12px",
  },

  // ========================================
  // CLICKABLE PROFILE
  // ========================================

  profileButton: {
    border: "none",
    background: "transparent",
    padding: "7px 10px",
    margin: 0,
    borderRadius: "12px",
    cursor: "pointer",
    textAlign: "left",
    transition: "background 0.2s ease",
  },

  headerRight: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },

  avatar: {
    width: "48px",
    height: "48px",
    borderRadius: "50%",
    background: "#7c3aed",
    color: "#ffffff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: "800",
    fontSize: "18px",
    flexShrink: 0,
  },

  profileInfo: {
    minWidth: "100px",
  },

  profileName: {
    fontSize: "14px",
    fontWeight: "700",
    color: "#111827",
  },

  profileRole: {
    fontSize: "11px",
    color: "#94a3b8",
    marginTop: "3px",
  },

  profileArrow: {
    fontSize: "18px",
    color: "#94a3b8",
    marginLeft: "2px",
  },

  // ========================================
  // CONTENT
  // ========================================

  content: {
    padding: "42px 44px",
    maxWidth: "1500px",
    margin: "0 auto",
    boxSizing: "border-box",
  },

  // ========================================
  // ERROR
  // ========================================

  error: {
    background: "#fef2f2",
    border: "1px solid #fecaca",
    color: "#b91c1c",
    padding: "12px 16px",
    borderRadius: "8px",
    marginBottom: "24px",
    fontSize: "13px",
  },

  // ========================================
  // WELCOME
  // ========================================

  welcomeSection: {
    textAlign: "center",
    padding: "18px 0 42px",
  },

  welcomeTitle: {
    margin: 0,
    fontSize: "48px",
    lineHeight: "1.1",
    fontWeight: "500",
    color: "#111111",
  },

  welcomeSubtitle: {
    margin: "18px 0 0",
    color: "#94a3b8",
    fontSize: "21px",
  },

  // ========================================
  // CARDS
  // ========================================

  cards: {
    display: "grid",
    gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
    gap: "24px",
    marginBottom: "30px",
  },

  card: {
    background: "#ffffff",
    border: "1px solid #e5e7eb",
    borderRadius: "14px",
    minHeight: "350px",
    padding: "30px 24px",
    boxSizing: "border-box",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    textAlign: "center",
    boxShadow: "0 2px 8px rgba(15, 23, 42, 0.03)",
  },

  cardIcon: {
    fontSize: "36px",
    height: "54px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "#5b21b6",
    marginBottom: "16px",
  },

  announcementCardIcon: {
    fontSize: "36px",
    height: "54px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: "16px",
  },

  cardTitle: {
    margin: "0 0 20px",
    fontSize: "25px",
    fontWeight: "700",
    color: "#64748b",
  },

  cardText: {
    margin: 0,
    color: "#64748b",
    fontSize: "18px",
    lineHeight: "1.55",
    minHeight: "105px",
    maxWidth: "210px",
  },

  cardButton: {
    marginTop: "auto",
    background: "#6d28d9",
    color: "#ffffff",
    border: "none",
    borderRadius: "7px",
    padding: "12px 20px",
    fontSize: "13px",
    fontWeight: "700",
    cursor: "pointer",
  },

  // ========================================
  // PREVIEW PANEL
  // ========================================

  previewPanel: {
    background: "#ffffff",
    border: "1px solid #e5e7eb",
    borderRadius: "14px",
    padding: "25px",
    boxShadow: "0 2px 8px rgba(15, 23, 42, 0.03)",
  },

  previewHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "20px",
  },

  previewTitle: {
    margin: 0,
    fontSize: "19px",
    fontWeight: "800",
    color: "#111827",
  },

  previewSubtitle: {
    margin: "5px 0 0",
    fontSize: "12px",
    color: "#94a3b8",
  },

  previewButton: {
    background: "#6d28d9",
    color: "#ffffff",
    border: "none",
    borderRadius: "7px",
    padding: "10px 16px",
    fontSize: "12px",
    fontWeight: "700",
    cursor: "pointer",
  },

  previewContent: {
    display: "flex",
    alignItems: "center",
    gap: "16px",
    padding: "20px",
    borderRadius: "10px",
    background: "#faf9ff",
    border: "1px solid #ede9fe",
  },

  previewIcon: {
    width: "48px",
    height: "48px",
    borderRadius: "50%",
    background: "#ede9fe",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "22px",
  },

  previewMessageTitle: {
    margin: 0,
    fontSize: "14px",
    fontWeight: "800",
    color: "#334155",
  },

  previewMessage: {
    margin: "5px 0 0",
    fontSize: "12px",
    color: "#94a3b8",
  },

  // ========================================
  // GENERAL MODAL
  // ========================================

  modalOverlay: {
    position: "fixed",
    left: 0,
    top: 0,
    right: 0,
    bottom: 0,
    background: "rgba(15, 23, 42, 0.55)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "30px",
    boxSizing: "border-box",
    zIndex: 1000,
  },

  // ========================================
  // PROFILE MODAL
  // ========================================

  profileModal: {
    width: "100%",
    maxWidth: "620px",
    maxHeight: "90vh",
    background: "#ffffff",
    borderRadius: "18px",
    display: "flex",
    flexDirection: "column",
    boxShadow: "0 20px 50px rgba(15, 23, 42, 0.25)",
    overflow: "hidden",
  },

  profileModalHeader: {
    padding: "22px 26px",
    borderBottom: "1px solid #e5e7eb",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },

  profileModalTitle: {
    margin: 0,
    fontSize: "22px",
    fontWeight: "800",
    color: "#111827",
  },

  profileModalSubtitle: {
    margin: "5px 0 0",
    fontSize: "12px",
    color: "#94a3b8",
  },

  profileModalBody: {
    padding: "28px",
    overflowY: "auto",
  },

  largeProfileAvatar: {
    width: "86px",
    height: "86px",
    borderRadius: "50%",
    background: "#7c3aed",
    color: "#ffffff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "32px",
    fontWeight: "800",
    margin: "0 auto 14px",
  },

  largeProfileName: {
    margin: 0,
    textAlign: "center",
    fontSize: "25px",
    fontWeight: "800",
    color: "#111827",
  },

  largeProfileRole: {
    marginTop: "6px",
    textAlign: "center",
    color: "#7c3aed",
    fontSize: "12px",
    fontWeight: "800",
    letterSpacing: "0.8px",
  },

  profileDetails: {
    marginTop: "28px",
    border: "1px solid #e5e7eb",
    borderRadius: "12px",
    overflow: "hidden",
  },

  profileDetailRow: {
    display: "flex",
    alignItems: "center",
    gap: "14px",
    padding: "15px 17px",
    borderBottom: "1px solid #f1f5f9",
  },

  profileDetailIcon: {
    width: "38px",
    height: "38px",
    borderRadius: "9px",
    background: "#f5f3ff",
    color: "#6d28d9",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "16px",
    flexShrink: 0,
  },

  profileDetailContent: {
    flex: 1,
  },

  profileDetailLabel: {
    fontSize: "10px",
    color: "#94a3b8",
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: "0.6px",
    marginBottom: "4px",
  },

  profileDetailValue: {
    fontSize: "14px",
    color: "#334155",
    fontWeight: "600",
    wordBreak: "break-word",
  },

  approvedBadge: {
    display: "inline-block",
    background: "#dcfce7",
    color: "#166534",
    borderRadius: "20px",
    padding: "5px 10px",
    fontSize: "10px",
    fontWeight: "800",
  },

  statusBadge: {
    display: "inline-block",
    background: "#f1f5f9",
    color: "#475569",
    borderRadius: "20px",
    padding: "5px 10px",
    fontSize: "10px",
    fontWeight: "800",
  },

  profileActions: {
    display: "flex",
    justifyContent: "flex-end",
    gap: "10px",
    marginTop: "24px",
  },

  editProfileButton: {
    background: "#6d28d9",
    color: "#ffffff",
    border: "none",
    borderRadius: "8px",
    padding: "11px 18px",
    fontSize: "12px",
    fontWeight: "700",
    cursor: "pointer",
  },

  profileCloseButton: {
    background: "#f1f5f9",
    color: "#475569",
    border: "none",
    borderRadius: "8px",
    padding: "11px 18px",
    fontSize: "12px",
    fontWeight: "700",
    cursor: "pointer",
  },

  // ========================================
  // EDIT PROFILE
  // ========================================

  editProfileBody: {
    padding: "28px",
    overflowY: "auto",
  },

  editProfileHeading: {
    marginBottom: "22px",
  },

  editProfileTitle: {
    margin: 0,
    fontSize: "19px",
    fontWeight: "800",
    color: "#111827",
  },

  editProfileSubtitle: {
    margin: "5px 0 0",
    fontSize: "12px",
    color: "#94a3b8",
  },

  formGroup: {
    marginBottom: "18px",
  },

  formLabel: {
    display: "block",
    marginBottom: "7px",
    fontSize: "12px",
    fontWeight: "700",
    color: "#475569",
  },

  formInput: {
    width: "100%",
    boxSizing: "border-box",
    border: "1px solid #dbe2ea",
    borderRadius: "8px",
    padding: "12px 13px",
    fontSize: "13px",
    color: "#1e293b",
    outline: "none",
    background: "#ffffff",
  },

  profileError: {
    background: "#fef2f2",
    border: "1px solid #fecaca",
    color: "#b91c1c",
    padding: "11px 13px",
    borderRadius: "8px",
    marginBottom: "18px",
    fontSize: "12px",
  },

  profileSuccess: {
    background: "#f0fdf4",
    border: "1px solid #bbf7d0",
    color: "#166534",
    padding: "11px 13px",
    borderRadius: "8px",
    marginBottom: "18px",
    fontSize: "12px",
  },

  editActions: {
    display: "flex",
    justifyContent: "flex-end",
    gap: "10px",
    marginTop: "24px",
  },

  cancelButton: {
    background: "#f1f5f9",
    color: "#475569",
    border: "none",
    borderRadius: "8px",
    padding: "11px 18px",
    fontSize: "12px",
    fontWeight: "700",
    cursor: "pointer",
  },

  saveButton: {
    background: "#6d28d9",
    color: "#ffffff",
    border: "none",
    borderRadius: "8px",
    padding: "11px 20px",
    fontSize: "12px",
    fontWeight: "700",
    cursor: "pointer",
  },

  // ========================================
  // ANNOUNCEMENT MODAL
  // ========================================

  modal: {
    width: "100%",
    maxWidth: "900px",
    maxHeight: "90vh",
    background: "#ffffff",
    borderRadius: "16px",
    display: "flex",
    flexDirection: "column",
    boxShadow: "0 20px 50px rgba(15, 23, 42, 0.25)",
    overflow: "hidden",
  },

  modalHeader: {
    padding: "22px 26px",
    borderBottom: "1px solid #e5e7eb",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },

  modalTitle: {
    margin: 0,
    fontSize: "22px",
    fontWeight: "800",
    color: "#111827",
  },

  modalSubtitle: {
    margin: "5px 0 0",
    fontSize: "12px",
    color: "#94a3b8",
  },

  closeButton: {
    width: "34px",
    height: "34px",
    border: "none",
    borderRadius: "50%",
    background: "#f1f5f9",
    color: "#475569",
    fontSize: "24px",
    cursor: "pointer",
    lineHeight: "1",
  },

  modalBody: {
    padding: "22px 26px",
    overflowY: "auto",
    flex: 1,
  },

  modalToolbar: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: "18px",
  },

  announcementCount: {
    fontSize: "12px",
    fontWeight: "700",
    color: "#64748b",
  },

  refreshButton: {
    background: "#6d28d9",
    color: "#ffffff",
    border: "none",
    borderRadius: "7px",
    padding: "9px 14px",
    fontSize: "11px",
    fontWeight: "700",
  },

  modalError: {
    background: "#fef2f2",
    border: "1px solid #fecaca",
    color: "#b91c1c",
    padding: "12px 14px",
    borderRadius: "8px",
    marginBottom: "18px",
    fontSize: "12px",
  },

  modalLoading: {
    minHeight: "250px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    color: "#94a3b8",
    fontSize: "13px",
  },

  loadingCircle: {
    fontSize: "34px",
    color: "#6d28d9",
    marginBottom: "10px",
  },

  // ========================================
  // ANNOUNCEMENT LIST
  // ========================================

  announcementList: {
    display: "flex",
    flexDirection: "column",
    gap: "14px",
  },

  announcementItem: {
    border: "1px solid #e5e7eb",
    borderRadius: "11px",
    padding: "18px",
    background: "#ffffff",
  },

  announcementItemTop: {
    display: "flex",
    gap: "13px",
    alignItems: "flex-start",
  },

  announcementItemIcon: {
    width: "42px",
    height: "42px",
    borderRadius: "10px",
    background: "#ede9fe",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "19px",
    flexShrink: 0,
  },

  announcementItemHeader: {
    flex: 1,
  },

  announcementTitle: {
    margin: 0,
    fontSize: "16px",
    fontWeight: "800",
    color: "#1e293b",
  },

  announcementMeta: {
    display: "flex",
    alignItems: "center",
    gap: "9px",
    marginTop: "6px",
    color: "#94a3b8",
    fontSize: "10px",
  },

  publishedBadge: {
    background: "#dcfce7",
    color: "#166534",
    borderRadius: "10px",
    padding: "4px 8px",
    fontSize: "8px",
    fontWeight: "800",
  },

  announcementContent: {
    marginTop: "15px",
    paddingTop: "14px",
    borderTop: "1px solid #f1f5f9",
    color: "#475569",
    fontSize: "13px",
    lineHeight: "1.7",
    whiteSpace: "pre-wrap",
  },

  // ========================================
  // EMPTY
  // ========================================

  emptyAnnouncements: {
    minHeight: "260px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    textAlign: "center",
  },

  emptyIcon: {
    width: "60px",
    height: "60px",
    borderRadius: "50%",
    background: "#f5f3ff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "26px",
    marginBottom: "12px",
  },

  emptyTitle: {
    margin: 0,
    fontSize: "17px",
    fontWeight: "800",
    color: "#475569",
  },

  emptyText: {
    margin: "7px 0 0",
    color: "#94a3b8",
    fontSize: "12px",
  },

  // ========================================
  // MODAL FOOTER
  // ========================================

  modalFooter: {
    padding: "16px 26px",
    borderTop: "1px solid #e5e7eb",
    display: "flex",
    justifyContent: "flex-end",
  },

  modalCloseButton: {
    background: "#f1f5f9",
    color: "#475569",
    border: "none",
    borderRadius: "7px",
    padding: "10px 18px",
    fontSize: "12px",
    fontWeight: "700",
    cursor: "pointer",
  },

  // ========================================
  // LOADING PAGE
  // ========================================

  loadingPage: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "#f7f8fc",
  },

  loadingText: {
    fontSize: "18px",
    color: "#64748b",
  },
};

export default ManagerDashboard;
