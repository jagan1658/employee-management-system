import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/api";
import { useAuth } from "../context/AuthContext";

function AdminDashboard() {
  const navigate = useNavigate();
  const { user: loggedInUser } = useAuth();

  const [users, setUsers] = useState([]);
  const [pendingUsers, setPendingUsers] = useState([]);

  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [activeMenu, setActiveMenu] = useState("Dashboard");

  const [processingUserId, setProcessingUserId] = useState(null);

  // ======================================================
  // HEADER SEARCH
  // ======================================================

  const [searchText, setSearchText] = useState("");
  const [showSearchResults, setShowSearchResults] = useState(false);

  // ======================================================
  // ADMIN PROFILE DROPDOWN
  // ======================================================

  const [showProfile, setShowProfile] = useState(false);

  const profileRef = useRef(null);
  const searchRef = useRef(null);

  // ======================================================
  // LOAD USERS
  // ======================================================

  const loadUsers = async () => {
    try {
      setLoading(true);
      setError("");

      // --------------------------------------------
      // LOAD ALL USERS
      // --------------------------------------------

      const usersResponse = await api.get("/users");

      const allUsers = Array.isArray(usersResponse.data)
        ? usersResponse.data
        : [];

      setUsers(allUsers);

      // --------------------------------------------
      // FIND PENDING USERS DIRECTLY FROM /users
      // --------------------------------------------

      const pendingFromUsers = allUsers.filter(
        (item) => String(item.status || "").toUpperCase() === "PENDING",
      );

      // --------------------------------------------
      // TRY /users/pending
      // --------------------------------------------

      let pendingFromEndpoint = [];

      try {
        const pendingResponse = await api.get("/users/pending");

        if (Array.isArray(pendingResponse.data)) {
          pendingFromEndpoint = pendingResponse.data;
        }
      } catch (pendingError) {
        console.warn(
          "/users/pending endpoint could not be loaded. Using pending users from /users.",
          pendingError,
        );
      }

      // --------------------------------------------
      // COMBINE BOTH SOURCES
      // --------------------------------------------

      const combinedPendingUsers = [
        ...pendingFromEndpoint,
        ...pendingFromUsers,
      ];

      // Remove duplicate users using ID
      const uniquePendingUsers = combinedPendingUsers.filter(
        (item, index, array) =>
          index ===
          array.findIndex((other) => String(other.id) === String(item.id)),
      );

      setPendingUsers(uniquePendingUsers);
    } catch (err) {
      console.error("Error loading users:", err);

      setUsers([]);
      setPendingUsers([]);

      setError(
        err.response?.data?.message ||
          "Unable to load users. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  // ======================================================
  // CLOSE SEARCH / PROFILE WHEN CLICKING OUTSIDE
  // ======================================================

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setShowSearchResults(false);
      }

      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setShowProfile(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  // ======================================================
  // APPROVE USER
  // ======================================================

  const approveUser = async (id) => {
    try {
      setProcessingUserId(id);
      setError("");
      setMessage("");

      await api.put(`/users/${id}/approve`);

      setMessage("User approved successfully.");

      await loadUsers();
    } catch (err) {
      console.error("Approve error:", err);

      setError(err.response?.data?.message || "Unable to approve user.");
    } finally {
      setProcessingUserId(null);
    }
  };

  // ======================================================
  // REJECT USER
  // ======================================================

  const rejectUser = async (id) => {
    try {
      setProcessingUserId(id);
      setError("");
      setMessage("");

      await api.put(`/users/${id}/reject`);

      setMessage("User rejected successfully.");

      await loadUsers();
    } catch (err) {
      console.error("Reject error:", err);

      setError(err.response?.data?.message || "Unable to reject user.");
    } finally {
      setProcessingUserId(null);
    }
  };

  // ======================================================
  // LOGOUT
  // ======================================================

  const handleLogout = () => {
    localStorage.clear();
    navigate("/login");
  };

  // ======================================================
  // SIDEBAR NAVIGATION
  // ======================================================

  const handleMenuClick = (menuName) => {
    setActiveMenu(menuName);

    switch (menuName) {
      case "Dashboard":
        navigate("/admin");
        break;

      case "Employees":
        navigate("/admin/employees");
        break;

      case "Departments":
        navigate("/admin/departments");
        break;

      case "Attendance":
        navigate("/admin/attendance");
        break;

      case "Leave":
        navigate("/admin/leave");
        break;

      case "Payroll":
        navigate("/admin/payroll");
        break;

      case "Announcements":
        navigate("/admin/announcements");
        break;

      case "Reports":
        navigate("/admin/reports");
        break;

      default:
        break;
    }
  };

  // ======================================================
  // STATISTICS
  // ======================================================

  const totalUsers = users.length;

  const approvedUsers = users.filter(
    (item) => String(item.status || "").toUpperCase() === "APPROVED",
  ).length;

  const pendingCount = pendingUsers.length;

  const rejectedUsers = users.filter(
    (item) => String(item.status || "").toUpperCase() === "REJECTED",
  ).length;

  // ======================================================
  // ADMIN DETAILS
  // ======================================================

  const adminDetails = useMemo(() => {
    const loggedEmail = loggedInUser?.email;

    const matchingUser = users.find(
      (item) =>
        loggedEmail &&
        item.email &&
        item.email.toLowerCase() === loggedEmail.toLowerCase(),
    );

    return matchingUser || loggedInUser || {};
  }, [loggedInUser, users]);

  const adminFirstName =
    adminDetails.firstName || loggedInUser?.firstName || "Admin";

  const adminLastName = adminDetails.lastName || loggedInUser?.lastName || "";

  const adminFullName = `${adminFirstName} ${adminLastName}`.trim();

  const adminEmail =
    adminDetails.email || loggedInUser?.email || "Email not available";

  const adminRole = adminDetails.role || loggedInUser?.role || "ADMIN";

  const adminStatus = adminDetails.status || loggedInUser?.status || "APPROVED";

  const adminInitial = adminFirstName.charAt(0).toUpperCase() || "A";

  // ======================================================
  // SEARCH
  // ======================================================

  const searchResults = useMemo(() => {
    const value = searchText.trim().toLowerCase();

    if (!value) {
      return [];
    }

    return users
      .filter((item) => {
        const fullName = `${item.firstName || ""} ${item.lastName || ""}`
          .trim()
          .toLowerCase();

        const email = (item.email || "").toLowerCase();

        const role = (item.role || "").toLowerCase();

        const status = (item.status || "").toLowerCase();

        const employeeCode = (item.employeeCode || "").toLowerCase();

        return (
          fullName.includes(value) ||
          email.includes(value) ||
          role.includes(value) ||
          status.includes(value) ||
          employeeCode.includes(value)
        );
      })
      .slice(0, 8);
  }, [searchText, users]);

  const handleSearchChange = (event) => {
    const value = event.target.value;

    setSearchText(value);

    if (value.trim()) {
      setShowSearchResults(true);
    } else {
      setShowSearchResults(false);
    }
  };

  const handleSearchResultClick = (selectedUser) => {
    setShowSearchResults(false);
    setSearchText("");

    navigate("/admin/employees", {
      state: {
        searchEmployee: selectedUser,
      },
    });
  };

  const handleSearchKeyDown = (event) => {
    if (event.key === "Escape") {
      setSearchText("");
      setShowSearchResults(false);
    }

    if (event.key === "Enter") {
      if (searchResults.length > 0) {
        handleSearchResultClick(searchResults[0]);
      } else if (searchText.trim()) {
        navigate("/admin/employees", {
          state: {
            searchText: searchText.trim(),
          },
        });

        setShowSearchResults(false);
      }
    }
  };

  // ======================================================
  // MENU ITEMS
  // ======================================================

  const menuItems = [
    {
      name: "Dashboard",
      icon: "▦",
    },
    {
      name: "Employees",
      icon: "👥",
    },
    {
      name: "Departments",
      icon: "▤",
    },
    {
      name: "Attendance",
      icon: "◷",
    },
    {
      name: "Leave",
      icon: "▣",
    },
    {
      name: "Payroll",
      icon: "₹",
    },
    {
      name: "Announcements",
      icon: "▰",
    },
    {
      name: "Reports",
      icon: "▥",
    },
  ];

  // ======================================================
  // PAGE
  // ======================================================

  return (
    <div style={styles.app}>
      {/* ==================================================
          SIDEBAR
      ================================================== */}

      <aside style={styles.sidebar}>
        <div style={styles.logoArea}>
          <div style={styles.logoIcon}>E</div>

          <div>
            <div style={styles.logoText}>Employee</div>

            <div style={styles.logoSubText}>Management</div>
          </div>
        </div>

        <div style={styles.menuTitle}>MAIN MENU</div>

        <nav>
          {menuItems.map((item) => (
            <button
              key={item.name}
              type="button"
              onClick={() => handleMenuClick(item.name)}
              style={{
                ...styles.menuItem,
                ...(activeMenu === item.name ? styles.menuItemActive : {}),
              }}
            >
              <span style={styles.menuIcon}>{item.icon}</span>

              <span>{item.name}</span>
            </button>
          ))}
        </nav>

        <div style={styles.sidebarBottom}>
          <div style={styles.menuTitle}>SYSTEM</div>

          <button
            type="button"
            onClick={() => navigate("/admin/settings")}
            style={styles.menuItem}
          >
            <span style={styles.menuIcon}>⚙</span>

            <span>Settings</span>
          </button>

          <button
            type="button"
            onClick={handleLogout}
            style={{
              ...styles.menuItem,
              color: "#ef4444",
              marginTop: "8px",
            }}
          >
            <span style={styles.menuIcon}>↪</span>

            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* ==================================================
          MAIN AREA
      ================================================== */}

      <div style={styles.mainArea}>
        {/* ==================================================
            HEADER
        ================================================== */}

        <header style={styles.topHeader}>
          {/* SEARCH */}

          <div style={styles.searchWrapper} ref={searchRef}>
            <div style={styles.searchBox}>
              <span style={styles.searchIcon}>⌕</span>

              <input
                type="text"
                placeholder="Search anything..."
                value={searchText}
                onChange={handleSearchChange}
                onFocus={() => {
                  if (searchText.trim()) {
                    setShowSearchResults(true);
                  }
                }}
                onKeyDown={handleSearchKeyDown}
                style={styles.searchInput}
              />

              {searchText && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchText("");
                    setShowSearchResults(false);
                  }}
                  style={styles.clearSearchButton}
                >
                  ×
                </button>
              )}
            </div>

            {showSearchResults && searchText.trim() && (
              <div style={styles.searchResults}>
                {searchResults.length === 0 ? (
                  <div style={styles.noSearchResults}>
                    <div style={styles.noSearchIcon}>🔍</div>

                    <div>
                      <strong>No results found</strong>

                      <p>Try employee name, email, role or status.</p>
                    </div>
                  </div>
                ) : (
                  <>
                    <div style={styles.searchResultTitle}>Employees</div>

                    {searchResults.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSearchResultClick(item)}
                        style={styles.searchResultItem}
                      >
                        <div style={styles.searchResultAvatar}>
                          {(item.firstName || "U").charAt(0).toUpperCase()}
                        </div>

                        <div style={styles.searchResultDetails}>
                          <strong>
                            {item.firstName || ""} {item.lastName || ""}
                          </strong>

                          <span>{item.email || "No email"}</span>
                        </div>

                        <div style={styles.searchResultRight}>
                          <span>{item.role || "USER"}</span>

                          <small>{item.status || ""}</small>
                        </div>
                      </button>
                    ))}

                    <button
                      type="button"
                      style={styles.viewAllSearch}
                      onClick={() => {
                        navigate("/admin/employees", {
                          state: {
                            searchText: searchText.trim(),
                          },
                        });

                        setShowSearchResults(false);
                      }}
                    >
                      View all employee results →
                    </button>
                  </>
                )}
              </div>
            )}
          </div>

          {/* HEADER RIGHT */}

          <div style={styles.headerRight}>
            {/* NOTIFICATION */}

            <div style={styles.notificationWrapper}>
              <button
                type="button"
                style={styles.headerButton}
                onClick={() => {
                  if (pendingUsers.length > 0) {
                    setMessage(
                      `${pendingUsers.length} employee approval${
                        pendingUsers.length > 1 ? "s" : ""
                      } waiting for review.`,
                    );
                  } else {
                    setMessage("You have no pending employee approvals.");
                  }
                }}
                title="Notifications"
              >
                🔔
                {pendingUsers.length > 0 && (
                  <span style={styles.notificationBadge}>
                    {pendingUsers.length}
                  </span>
                )}
              </button>
            </div>

            {/* ADMIN PROFILE */}

            <div style={styles.profileWrapper} ref={profileRef}>
              <button
                type="button"
                onClick={() => setShowProfile((previous) => !previous)}
                style={styles.profileButton}
              >
                <div style={styles.avatar}>{adminInitial}</div>

                <div style={styles.profileText}>
                  <div style={styles.profileName}>{adminFullName}</div>

                  <div style={styles.profileRole}>Administrator</div>
                </div>

                <span style={styles.arrow}>{showProfile ? "⌃" : "⌄"}</span>
              </button>

              {showProfile && (
                <div style={styles.profileDropdown}>
                  <div style={styles.profileDropdownHeader}>
                    <div style={styles.largeAvatar}>{adminInitial}</div>

                    <div>
                      <strong>{adminFullName}</strong>

                      <span>Administrator</span>
                    </div>
                  </div>

                  <div style={styles.profileDivider} />

                  <div style={styles.profileInfo}>
                    <div style={styles.profileInfoRow}>
                      <span style={styles.profileInfoLabel}>Name</span>

                      <strong>{adminFullName}</strong>
                    </div>

                    <div style={styles.profileInfoRow}>
                      <span style={styles.profileInfoLabel}>Email</span>

                      <strong style={styles.emailValue}>{adminEmail}</strong>
                    </div>

                    <div style={styles.profileInfoRow}>
                      <span style={styles.profileInfoLabel}>Role</span>

                      <span style={styles.adminRoleBadge}>{adminRole}</span>
                    </div>

                    <div style={styles.profileInfoRow}>
                      <span style={styles.profileInfoLabel}>Status</span>

                      <span style={styles.adminStatusBadge}>{adminStatus}</span>
                    </div>

                    {adminDetails.id && (
                      <div style={styles.profileInfoRow}>
                        <span style={styles.profileInfoLabel}>User ID</span>

                        <strong>{adminDetails.id}</strong>
                      </div>
                    )}
                  </div>

                  <div style={styles.profileDivider} />

                  <button
                    type="button"
                    style={styles.profileLogout}
                    onClick={handleLogout}
                  >
                    ↪ &nbsp; Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* ==================================================
            CONTENT
        ================================================== */}

        <main style={styles.content}>
          {/* PAGE HEADER */}

          <div style={styles.pageHeader}>
            <div>
              <h1 style={styles.pageTitle}>Dashboard</h1>

              <p style={styles.pageSubtitle}>
                Welcome back, {adminFirstName}. Here's what's happening today.
              </p>
            </div>

            <div style={styles.dateBox}>
              <span>📅</span>

              <span>{new Date().toLocaleDateString()}</span>
            </div>
          </div>

          {/* MESSAGES */}

          {message && <div style={styles.success}>✓ {message}</div>}

          {error && <div style={styles.error}>⚠ {error}</div>}

          {/* ==================================================
              STATISTICS
          ================================================== */}

          <div style={styles.cards}>
            {/* TOTAL */}

            <div style={styles.statCard}>
              <div style={styles.statTop}>
                <div>
                  <p style={styles.statLabel}>TOTAL EMPLOYEES</p>

                  <h2 style={styles.statNumber}>{totalUsers}</h2>

                  <p style={styles.statInfo}>All registered users</p>
                </div>

                <div style={styles.statIconBlue}>👥</div>
              </div>
            </div>

            {/* APPROVED */}

            <div style={styles.statCard}>
              <div style={styles.statTop}>
                <div>
                  <p style={styles.statLabel}>APPROVED</p>

                  <h2 style={styles.statNumber}>{approvedUsers}</h2>

                  <p style={styles.statInfo}>Active approved users</p>
                </div>

                <div style={styles.statIconGreen}>✓</div>
              </div>
            </div>

            {/* PENDING */}

            <div
              style={{
                ...styles.statCard,
                ...(pendingCount > 0 ? styles.pendingStatCard : {}),
              }}
            >
              <div style={styles.statTop}>
                <div>
                  <p style={styles.statLabel}>PENDING APPROVALS</p>

                  <h2
                    style={{
                      ...styles.statNumber,
                      ...(pendingCount > 0 ? styles.pendingNumber : {}),
                    }}
                  >
                    {pendingCount}
                  </h2>

                  <p style={styles.statInfo}>Waiting for review</p>
                </div>

                <div style={styles.statIconOrange}>⏳</div>
              </div>
            </div>

            {/* REJECTED */}

            <div style={styles.statCard}>
              <div style={styles.statTop}>
                <div>
                  <p style={styles.statLabel}>REJECTED</p>

                  <h2 style={styles.statNumber}>{rejectedUsers}</h2>

                  <p style={styles.statInfo}>Rejected accounts</p>
                </div>

                <div style={styles.statIconRed}>✕</div>
              </div>
            </div>
          </div>

          {/* ==================================================
              IMPORTANT: PENDING APPROVALS
          ================================================== */}

          <section
            style={{
              ...styles.panel,
              ...(pendingUsers.length > 0 ? styles.approvalPanel : {}),
            }}
          >
            <div style={styles.panelHeader}>
              <div>
                <div style={styles.approvalTitleRow}>
                  <h2 style={styles.panelTitle}>Pending Employee Approvals</h2>

                  {pendingUsers.length > 0 && (
                    <span style={styles.attentionBadge}>ACTION REQUIRED</span>
                  )}
                </div>

                <p style={styles.panelSubtitle}>
                  Review and approve newly registered employee accounts.
                </p>
              </div>

              <span
                style={{
                  ...styles.pendingBadge,
                  ...(pendingUsers.length > 0 ? styles.pendingBadgeActive : {}),
                }}
              >
                {pendingUsers.length} Pending
              </span>
            </div>

            {loading ? (
              <div style={styles.loading}>Loading approval requests...</div>
            ) : pendingUsers.length === 0 ? (
              <div style={styles.empty}>
                <div style={styles.emptyIcon}>✓</div>

                <strong>No pending approvals</strong>

                <p>All employee accounts have been reviewed.</p>
              </div>
            ) : (
              <div style={styles.approvalList}>
                {pendingUsers.map((item) => {
                  const fullName =
                    `${item.firstName || ""} ${item.lastName || ""}`.trim() ||
                    "Unnamed Employee";

                  const initial = (item.firstName || item.email || "U")
                    .charAt(0)
                    .toUpperCase();

                  const isProcessing = processingUserId === item.id;

                  return (
                    <div key={item.id} style={styles.approvalCard}>
                      <div style={styles.approvalEmployee}>
                        <div style={styles.approvalAvatar}>{initial}</div>

                        <div style={styles.approvalDetails}>
                          <strong>{fullName}</strong>

                          <span>{item.email || "Email not available"}</span>

                          <div style={styles.approvalMeta}>
                            <span>Role: {item.role || "EMPLOYEE"}</span>

                            <span>User ID: {item.id}</span>
                          </div>
                        </div>
                      </div>

                      <div style={styles.approvalStatusArea}>
                        <span style={styles.pendingLarge}>PENDING</span>
                      </div>

                      <div style={styles.approvalActions}>
                        <button
                          type="button"
                          disabled={isProcessing}
                          style={{
                            ...styles.approveButton,
                            ...(isProcessing ? styles.disabledButton : {}),
                          }}
                          onClick={() => approveUser(item.id)}
                        >
                          {isProcessing ? "Processing..." : "✓ Approve"}
                        </button>

                        <button
                          type="button"
                          disabled={isProcessing}
                          style={{
                            ...styles.rejectButton,
                            ...(isProcessing ? styles.disabledButton : {}),
                          }}
                          onClick={() => rejectUser(item.id)}
                        >
                          {isProcessing ? "Please wait..." : "✕ Reject"}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* ==================================================
              MIDDLE SECTION
          ================================================== */}

          <div style={styles.dashboardGrid}>
            {/* EMPLOYEE OVERVIEW */}

            <section style={styles.panel}>
              <div style={styles.panelHeader}>
                <div>
                  <h2 style={styles.panelTitle}>Employee Overview</h2>

                  <p style={styles.panelSubtitle}>
                    Current employee account statistics
                  </p>
                </div>

                <button
                  type="button"
                  style={styles.viewButton}
                  onClick={() => navigate("/admin/employees")}
                >
                  View Details
                </button>
              </div>

              <div style={styles.overviewBody}>
                <div style={styles.circleChart}>
                  <div style={styles.circleInner}>
                    <strong>{totalUsers}</strong>

                    <span>Total</span>
                  </div>
                </div>

                <div style={styles.legend}>
                  <div style={styles.legendItem}>
                    <span
                      style={{
                        ...styles.legendDot,
                        background: "#2563eb",
                      }}
                    />

                    <span>Approved</span>

                    <strong>{approvedUsers}</strong>
                  </div>

                  <div style={styles.legendItem}>
                    <span
                      style={{
                        ...styles.legendDot,
                        background: "#f59e0b",
                      }}
                    />

                    <span>Pending</span>

                    <strong>{pendingCount}</strong>
                  </div>

                  <div style={styles.legendItem}>
                    <span
                      style={{
                        ...styles.legendDot,
                        background: "#ef4444",
                      }}
                    />

                    <span>Rejected</span>

                    <strong>{rejectedUsers}</strong>
                  </div>
                </div>
              </div>
            </section>

            {/* QUICK ACTIONS */}

            <section style={styles.panel}>
              <div style={styles.panelHeader}>
                <div>
                  <h2 style={styles.panelTitle}>Quick Actions</h2>

                  <p style={styles.panelSubtitle}>
                    Common administration tasks
                  </p>
                </div>
              </div>

              <div style={styles.quickActions}>
                <button
                  type="button"
                  style={styles.actionButton}
                  onClick={() => navigate("/admin/employees")}
                >
                  <span style={styles.actionIcon}>👥</span>

                  <span>
                    <strong>Employees</strong>

                    <small>Manage employees</small>
                  </span>
                </button>

                <button
                  type="button"
                  style={styles.actionButton}
                  onClick={() => navigate("/admin/departments")}
                >
                  <span style={styles.actionIcon}>▤</span>

                  <span>
                    <strong>Departments</strong>

                    <small>Manage departments</small>
                  </span>
                </button>

                <button
                  type="button"
                  style={styles.actionButton}
                  onClick={() => navigate("/admin/attendance")}
                >
                  <span style={styles.actionIcon}>◷</span>

                  <span>
                    <strong>Attendance</strong>

                    <small>Manage attendance</small>
                  </span>
                </button>

                <button
                  type="button"
                  style={styles.actionButton}
                  onClick={() => navigate("/admin/leave")}
                >
                  <span style={styles.actionIcon}>▣</span>

                  <span>
                    <strong>Leave Requests</strong>

                    <small>Review requests</small>
                  </span>
                </button>

                <button
                  type="button"
                  style={styles.actionButton}
                  onClick={() => navigate("/admin/payroll")}
                >
                  <span style={styles.actionIcon}>₹</span>

                  <span>
                    <strong>Payroll</strong>

                    <small>Manage payroll</small>
                  </span>
                </button>

                <button
                  type="button"
                  style={styles.actionButton}
                  onClick={() => navigate("/admin/announcements")}
                >
                  <span style={styles.actionIcon}>▰</span>

                  <span>
                    <strong>Announcements</strong>

                    <small>Manage announcements</small>
                  </span>
                </button>
              </div>
            </section>
          </div>

          {/* ==================================================
              ALL EMPLOYEES
          ================================================== */}

          <section style={styles.panel}>
            <div style={styles.panelHeader}>
              <div>
                <h2 style={styles.panelTitle}>All Employees</h2>

                <p style={styles.panelSubtitle}>Current employee accounts</p>
              </div>

              <button
                type="button"
                style={styles.viewButton}
                onClick={() => navigate("/admin/employees")}
              >
                Manage Employees
              </button>
            </div>

            {loading ? (
              <div style={styles.loading}>Loading employees...</div>
            ) : users.length === 0 ? (
              <div style={styles.empty}>No employees found.</div>
            ) : (
              <div style={styles.tableContainer}>
                <table style={styles.table}>
                  <thead>
                    <tr>
                      <th style={styles.th}>EMPLOYEE</th>

                      <th style={styles.th}>EMAIL</th>

                      <th style={styles.th}>ROLE</th>

                      <th style={styles.th}>STATUS</th>
                    </tr>
                  </thead>

                  <tbody>
                    {users.map((item) => {
                      const status = String(item.status || "").toUpperCase();

                      return (
                        <tr key={item.id}>
                          <td style={styles.td}>
                            <div style={styles.employeeCell}>
                              <div style={styles.smallAvatar}>
                                {(item.firstName || "U")
                                  .charAt(0)
                                  .toUpperCase()}
                              </div>

                              <strong>
                                {item.firstName} {item.lastName}
                              </strong>
                            </div>
                          </td>

                          <td style={styles.td}>{item.email}</td>

                          <td style={styles.td}>
                            <span style={styles.roleBadge}>{item.role}</span>
                          </td>

                          <td style={styles.td}>
                            {status === "APPROVED" && (
                              <span style={styles.approvedBadge}>APPROVED</span>
                            )}

                            {status === "PENDING" && (
                              <span style={styles.pending}>PENDING</span>
                            )}

                            {status === "REJECTED" && (
                              <span style={styles.rejectedBadge}>REJECTED</span>
                            )}

                            {status !== "APPROVED" &&
                              status !== "PENDING" &&
                              status !== "REJECTED" && (
                                <span style={styles.roleBadge}>
                                  {status || "UNKNOWN"}
                                </span>
                              )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </main>
      </div>
    </div>
  );
}

// ======================================================
// STYLES
// ======================================================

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
    zIndex: 20,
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
    marginTop: "10px",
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
    transition: "0.2s",
  },

  menuItemActive: {
    background: "#ede9fe",
    color: "#6d28d9",
    fontWeight: "700",
  },

  menuIcon: {
    width: "20px",
    textAlign: "center",
    fontSize: "17px",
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
    boxSizing: "border-box",
    position: "relative",
    zIndex: 10,
  },

  searchWrapper: {
    position: "relative",
    width: "330px",
  },

  searchBox: {
    width: "100%",
    height: "40px",
    background: "#f8fafc",
    border: "1px solid #e5e7eb",
    borderRadius: "9px",
    display: "flex",
    alignItems: "center",
    padding: "0 12px",
    boxSizing: "border-box",
  },

  searchIcon: {
    fontSize: "22px",
    color: "#94a3b8",
    marginRight: "8px",
  },

  searchInput: {
    border: "none",
    outline: "none",
    background: "transparent",
    width: "100%",
    fontSize: "13px",
    color: "#1e293b",
  },

  clearSearchButton: {
    border: "none",
    background: "transparent",
    color: "#94a3b8",
    cursor: "pointer",
    fontSize: "20px",
    padding: "0 2px",
    lineHeight: 1,
  },

  searchResults: {
    position: "absolute",
    top: "48px",
    left: 0,
    right: 0,
    background: "#ffffff",
    border: "1px solid #e5e7eb",
    borderRadius: "10px",
    boxShadow: "0 12px 30px rgba(15, 23, 42, 0.12)",
    overflow: "hidden",
    zIndex: 100,
  },

  searchResultTitle: {
    padding: "10px 14px",
    fontSize: "10px",
    fontWeight: "800",
    color: "#94a3b8",
    letterSpacing: "0.8px",
    background: "#fafbfc",
    borderBottom: "1px solid #f1f5f9",
  },

  searchResultItem: {
    width: "100%",
    border: "none",
    background: "#ffffff",
    padding: "11px 13px",
    display: "flex",
    alignItems: "center",
    gap: "10px",
    textAlign: "left",
    cursor: "pointer",
    borderBottom: "1px solid #f1f5f9",
  },

  searchResultAvatar: {
    width: "32px",
    height: "32px",
    borderRadius: "50%",
    background: "#ede9fe",
    color: "#6d28d9",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "12px",
    fontWeight: "800",
    flexShrink: 0,
  },

  searchResultDetails: {
    display: "flex",
    flexDirection: "column",
    gap: "3px",
    flex: 1,
    minWidth: 0,
  },

  searchResultRight: {
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-end",
    gap: "3px",
    fontSize: "9px",
    color: "#64748b",
  },

  viewAllSearch: {
    width: "100%",
    border: "none",
    background: "#faf5ff",
    color: "#6d28d9",
    padding: "11px",
    cursor: "pointer",
    fontSize: "11px",
    fontWeight: "700",
  },

  noSearchResults: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    padding: "18px 14px",
    color: "#64748b",
  },

  noSearchIcon: {
    fontSize: "20px",
  },

  headerRight: {
    display: "flex",
    alignItems: "center",
    gap: "20px",
  },

  notificationWrapper: {
    position: "relative",
  },

  headerButton: {
    border: "none",
    background: "#f8fafc",
    width: "40px",
    height: "40px",
    borderRadius: "50%",
    cursor: "pointer",
    fontSize: "17px",
    position: "relative",
  },

  notificationBadge: {
    position: "absolute",
    top: "-2px",
    right: "-2px",
    minWidth: "17px",
    height: "17px",
    borderRadius: "50%",
    background: "#ef4444",
    color: "#ffffff",
    fontSize: "9px",
    fontWeight: "800",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    border: "2px solid #ffffff",
  },

  profileWrapper: {
    position: "relative",
  },

  profileButton: {
    border: "none",
    background: "transparent",
    display: "flex",
    alignItems: "center",
    gap: "10px",
    cursor: "pointer",
    padding: "5px 2px",
    textAlign: "left",
  },

  avatar: {
    width: "38px",
    height: "38px",
    borderRadius: "50%",
    background: "#7c3aed",
    color: "white",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: "700",
    fontSize: "17px",
    flexShrink: 0,
  },

  profileText: {
    minWidth: "75px",
  },

  profileName: {
    fontSize: "13px",
    fontWeight: "700",
    color: "#1e293b",
  },

  profileRole: {
    fontSize: "11px",
    color: "#94a3b8",
    marginTop: "2px",
  },

  arrow: {
    color: "#64748b",
    marginLeft: "4px",
    fontSize: "15px",
  },

  profileDropdown: {
    position: "absolute",
    top: "54px",
    right: 0,
    width: "310px",
    background: "#ffffff",
    border: "1px solid #e5e7eb",
    borderRadius: "12px",
    boxShadow: "0 15px 35px rgba(15, 23, 42, 0.15)",
    overflow: "hidden",
    zIndex: 200,
  },

  profileDropdownHeader: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    padding: "18px",
  },

  largeAvatar: {
    width: "48px",
    height: "48px",
    borderRadius: "50%",
    background: "#7c3aed",
    color: "#ffffff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "19px",
    fontWeight: "800",
    flexShrink: 0,
  },

  profileDivider: {
    height: "1px",
    background: "#eef0f4",
  },

  profileInfo: {
    padding: "14px 18px",
  },

  profileInfoRow: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "12px",
    padding: "8px 0",
    fontSize: "12px",
  },

  profileInfoLabel: {
    color: "#94a3b8",
    fontSize: "11px",
  },

  emailValue: {
    maxWidth: "185px",
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
    color: "#334155",
  },

  adminRoleBadge: {
    background: "#ede9fe",
    color: "#6d28d9",
    padding: "5px 9px",
    borderRadius: "12px",
    fontSize: "9px",
    fontWeight: "800",
  },

  adminStatusBadge: {
    background: "#dcfce7",
    color: "#166534",
    padding: "5px 9px",
    borderRadius: "12px",
    fontSize: "9px",
    fontWeight: "800",
  },

  profileLogout: {
    width: "100%",
    border: "none",
    background: "#ffffff",
    color: "#ef4444",
    padding: "13px 18px",
    textAlign: "left",
    cursor: "pointer",
    fontSize: "12px",
    fontWeight: "700",
  },

  content: {
    padding: "30px 32px",
    maxWidth: "1600px",
    margin: "0 auto",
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
    color: "#111827",
  },

  pageSubtitle: {
    margin: "7px 0 0",
    color: "#94a3b8",
    fontSize: "13px",
  },

  dateBox: {
    background: "#ffffff",
    border: "1px solid #e5e7eb",
    borderRadius: "8px",
    padding: "10px 14px",
    display: "flex",
    alignItems: "center",
    gap: "8px",
    color: "#64748b",
    fontSize: "12px",
  },

  success: {
    background: "#ecfdf5",
    border: "1px solid #a7f3d0",
    color: "#047857",
    padding: "12px 16px",
    borderRadius: "8px",
    marginBottom: "20px",
    fontSize: "13px",
  },

  error: {
    background: "#fef2f2",
    border: "1px solid #fecaca",
    color: "#b91c1c",
    padding: "12px 16px",
    borderRadius: "8px",
    marginBottom: "20px",
    fontSize: "13px",
  },

  cards: {
    display: "grid",
    gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
    gap: "18px",
    marginBottom: "20px",
  },

  statCard: {
    background: "#ffffff",
    border: "1px solid #edf0f4",
    borderRadius: "12px",
    padding: "21px",
    boxShadow: "0 2px 8px rgba(15, 23, 42, 0.03)",
  },

  pendingStatCard: {
    border: "1px solid #fed7aa",
    boxShadow: "0 3px 12px rgba(245, 158, 11, 0.12)",
  },

  pendingNumber: {
    color: "#c2410c",
  },

  statTop: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },

  statLabel: {
    margin: 0,
    color: "#94a3b8",
    fontSize: "10px",
    fontWeight: "800",
    letterSpacing: "0.7px",
  },

  statNumber: {
    margin: "8px 0 5px",
    fontSize: "29px",
    fontWeight: "800",
    color: "#111827",
  },

  statInfo: {
    margin: 0,
    fontSize: "11px",
    color: "#94a3b8",
  },

  statIconBlue: {
    width: "44px",
    height: "44px",
    borderRadius: "11px",
    background: "#eff6ff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "20px",
  },

  statIconGreen: {
    width: "44px",
    height: "44px",
    borderRadius: "11px",
    background: "#ecfdf5",
    color: "#059669",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "20px",
  },

  statIconOrange: {
    width: "44px",
    height: "44px",
    borderRadius: "11px",
    background: "#fffbeb",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "20px",
  },

  statIconRed: {
    width: "44px",
    height: "44px",
    borderRadius: "11px",
    background: "#fef2f2",
    color: "#dc2626",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "20px",
  },

  dashboardGrid: {
    display: "grid",
    gridTemplateColumns: "1.1fr 0.9fr",
    gap: "20px",
    marginBottom: "20px",
  },

  panel: {
    background: "#ffffff",
    border: "1px solid #edf0f4",
    borderRadius: "12px",
    padding: "22px",
    marginBottom: "20px",
    boxShadow: "0 2px 8px rgba(15, 23, 42, 0.03)",
  },

  approvalPanel: {
    border: "1px solid #fed7aa",
    boxShadow: "0 4px 14px rgba(245, 158, 11, 0.10)",
  },

  panelHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "20px",
  },

  approvalTitleRow: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    flexWrap: "wrap",
  },

  panelTitle: {
    margin: 0,
    fontSize: "16px",
    fontWeight: "800",
    color: "#111827",
  },

  panelSubtitle: {
    margin: "5px 0 0",
    fontSize: "11px",
    color: "#94a3b8",
  },

  attentionBadge: {
    background: "#fff7ed",
    color: "#c2410c",
    border: "1px solid #fed7aa",
    padding: "5px 9px",
    borderRadius: "15px",
    fontSize: "9px",
    fontWeight: "800",
    letterSpacing: "0.4px",
  },

  viewButton: {
    border: "1px solid #ddd6fe",
    background: "#faf5ff",
    color: "#6d28d9",
    padding: "8px 12px",
    borderRadius: "7px",
    cursor: "pointer",
    fontSize: "11px",
    fontWeight: "700",
  },

  overviewBody: {
    display: "flex",
    alignItems: "center",
    gap: "35px",
    minHeight: "175px",
  },

  circleChart: {
    width: "145px",
    height: "145px",
    borderRadius: "50%",
    background:
      "conic-gradient(#2563eb 0deg 230deg, #f59e0b 230deg 290deg, #ef4444 290deg 360deg)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },

  circleInner: {
    width: "105px",
    height: "105px",
    borderRadius: "50%",
    background: "#ffffff",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
  },

  legend: {
    flex: 1,
  },

  legendItem: {
    display: "flex",
    alignItems: "center",
    gap: "9px",
    marginBottom: "18px",
    fontSize: "12px",
    color: "#64748b",
  },

  legendDot: {
    width: "9px",
    height: "9px",
    borderRadius: "50%",
  },

  quickActions: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "10px",
  },

  actionButton: {
    border: "1px solid #eef0f4",
    background: "#fafbfc",
    borderRadius: "9px",
    padding: "13px",
    display: "flex",
    alignItems: "center",
    gap: "11px",
    cursor: "pointer",
    textAlign: "left",
  },

  actionIcon: {
    width: "36px",
    height: "36px",
    borderRadius: "9px",
    background: "#f3e8ff",
    color: "#7c3aed",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "16px",
  },

  pendingBadge: {
    background: "#f1f5f9",
    color: "#64748b",
    padding: "7px 11px",
    borderRadius: "20px",
    fontSize: "11px",
    fontWeight: "700",
  },

  pendingBadgeActive: {
    background: "#fff7ed",
    color: "#c2410c",
  },

  approvalList: {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },

  approvalCard: {
    border: "1px solid #f1f5f9",
    background: "#fcfcfd",
    borderRadius: "10px",
    padding: "15px",
    display: "grid",
    gridTemplateColumns: "1fr auto auto",
    alignItems: "center",
    gap: "20px",
  },

  approvalEmployee: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    minWidth: 0,
  },

  approvalAvatar: {
    width: "45px",
    height: "45px",
    borderRadius: "50%",
    background: "#ede9fe",
    color: "#6d28d9",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "16px",
    fontWeight: "800",
    flexShrink: 0,
  },

  approvalDetails: {
    display: "flex",
    flexDirection: "column",
    gap: "4px",
    minWidth: 0,
  },

  approvalMeta: {
    display: "flex",
    gap: "15px",
    flexWrap: "wrap",
    marginTop: "3px",
    fontSize: "10px",
    color: "#94a3b8",
  },

  approvalStatusArea: {
    display: "flex",
    alignItems: "center",
  },

  pendingLarge: {
    background: "#fef3c7",
    color: "#92400e",
    padding: "6px 10px",
    borderRadius: "15px",
    fontSize: "9px",
    fontWeight: "800",
  },

  approvalActions: {
    display: "flex",
    alignItems: "center",
    gap: "7px",
  },

  approveButton: {
    background: "#16a34a",
    color: "#ffffff",
    border: "none",
    padding: "8px 12px",
    borderRadius: "6px",
    cursor: "pointer",
    fontSize: "10px",
    fontWeight: "700",
  },

  rejectButton: {
    background: "#dc2626",
    color: "#ffffff",
    border: "none",
    padding: "8px 12px",
    borderRadius: "6px",
    cursor: "pointer",
    fontSize: "10px",
    fontWeight: "700",
  },

  disabledButton: {
    opacity: 0.55,
    cursor: "not-allowed",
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
    letterSpacing: "0.5px",
    borderBottom: "1px solid #edf0f4",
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
    fontSize: "12px",
  },

  roleBadge: {
    background: "#f1f5f9",
    color: "#475569",
    padding: "5px 9px",
    borderRadius: "5px",
    fontSize: "10px",
    fontWeight: "700",
  },

  pending: {
    background: "#fef3c7",
    color: "#92400e",
    padding: "5px 9px",
    borderRadius: "15px",
    fontSize: "10px",
    fontWeight: "700",
  },

  approvedBadge: {
    background: "#dcfce7",
    color: "#166534",
    padding: "5px 9px",
    borderRadius: "15px",
    fontSize: "10px",
    fontWeight: "700",
  },

  rejectedBadge: {
    background: "#fee2e2",
    color: "#991b1b",
    padding: "5px 9px",
    borderRadius: "15px",
    fontSize: "10px",
    fontWeight: "700",
  },

  loading: {
    textAlign: "center",
    padding: "35px",
    color: "#94a3b8",
    fontSize: "13px",
  },

  empty: {
    textAlign: "center",
    padding: "40px 20px",
    color: "#94a3b8",
  },

  emptyIcon: {
    width: "45px",
    height: "45px",
    borderRadius: "50%",
    background: "#dcfce7",
    color: "#16a34a",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    margin: "0 auto 12px",
    fontSize: "20px",
    fontWeight: "800",
  },
};

export default AdminDashboard;
