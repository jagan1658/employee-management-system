import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import api from "../api/api";
import { useAuth } from "../context/AuthContext";

// ======================================================
// FORMATTERS
// ======================================================

const formatTime = (time) => {
  if (!time) return "--";

  const [hours, minutes] = time.split(":");

  const date = new Date();
  date.setHours(Number(hours), Number(minutes), 0, 0);

  return date.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
};

const formatDate = (date) => {
  if (!date) return "--";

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

const formatDateTime = (date) => {
  if (!date) return "--";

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

const formatMoney = (amount) => {
  const value = Number(amount || 0);

  return value.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

const formatStatus = (status) => {
  if (!status) return "UNKNOWN";

  return String(status).replace(/_/g, " ").toUpperCase();
};

// ======================================================
// EMPLOYEE DASHBOARD
// ======================================================

function EmployeeDashboard() {
  const navigate = useNavigate();
  const location = useLocation();

  // ====================================================
  // AUTH CONTEXT
  // IMPORTANT:
  // Always use AuthContext for the logged-in user.
  // Do NOT use localStorage userId here.
  // ====================================================

  const { user: authUser, logout } = useAuth();

  // ====================================================
  // USER / EMPLOYEE
  // ====================================================

  const [user, setUser] = useState(null);
  const [employee, setEmployee] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showProfile, setShowProfile] = useState(false);

  // ====================================================
  // ATTENDANCE
  // ====================================================

  const [attendance, setAttendance] = useState(null);
  const [attendanceHistory, setAttendanceHistory] = useState([]);

  const [attendanceLoading, setAttendanceLoading] = useState(false);
  const [attendanceActionLoading, setAttendanceActionLoading] = useState(false);

  const [attendanceError, setAttendanceError] = useState("");
  const [attendanceMessage, setAttendanceMessage] = useState("");

  // ====================================================
  // LEAVE
  // ====================================================

  const [leaveRequests, setLeaveRequests] = useState([]);

  const [leaveLoading, setLeaveLoading] = useState(false);
  const [leaveSaving, setLeaveSaving] = useState(false);

  const [leaveError, setLeaveError] = useState("");
  const [leaveMessage, setLeaveMessage] = useState("");

  const [showLeaveForm, setShowLeaveForm] = useState(false);

  const [leaveForm, setLeaveForm] = useState({
    leaveType: "",
    startDate: "",
    endDate: "",
    reason: "",
  });

  // ====================================================
  // PAYROLL
  // ====================================================

  const [payrolls, setPayrolls] = useState([]);
  const [payrollLoading, setPayrollLoading] = useState(false);
  const [payrollError, setPayrollError] = useState("");

  // ====================================================
  // ANNOUNCEMENTS
  // ====================================================

  const [announcements, setAnnouncements] = useState([]);

  const [announcementLoading, setAnnouncementLoading] = useState(false);
  const [announcementError, setAnnouncementError] = useState("");

  // ====================================================
  // LOAD USER + EMPLOYEE
  // ====================================================

  useEffect(() => {
    const loadUser = async () => {
      try {
        setLoading(true);
        setError("");

        // =================================================
        // IMPORTANT FIX
        // Use AuthContext user.
        //
        // Previously this component was doing:
        //
        // localStorage.getItem("userId")
        //
        // That could contain another user's ID.
        //
        // Example:
        // AuthContext = Jagan / ID 3
        // localStorage userId = 9
        //
        // Then EmployeeDashboard loaded Admin ID 9.
        // =================================================

        if (!authUser) {
          navigate("/login");
          return;
        }

        const userId = authUser.id ?? authUser.userId;

        if (!userId) {
          throw new Error("Logged-in user ID was not found.");
        }

        console.log("EMPLOYEE DASHBOARD AUTH USER:", authUser);
        console.log("EMPLOYEE DASHBOARD USER ID:", userId);
        console.log("EMPLOYEE DASHBOARD ROLE:", authUser.role);

        // =================================================
        // SAFETY CHECK
        // Employee Dashboard should only be used by EMPLOYEE
        // =================================================

        if (authUser.role !== "EMPLOYEE") {
          console.warn(
            "EmployeeDashboard opened with non-employee role:",
            authUser.role,
          );

          if (authUser.role === "ADMIN") {
            navigate("/admin");
            return;
          }

          if (authUser.role === "MANAGER") {
            navigate("/manager");
            return;
          }

          navigate("/login");
          return;
        }

        // =================================================
        // SET USER FROM AUTH CONTEXT
        // =================================================

        setUser(authUser);

        // =================================================
        // LOAD EMPLOYEE RECORD
        // =================================================

        let employeeData = null;

        // -------------------------------------------------
        // FIRST TRY:
        // /employees/user/{userId}
        // -------------------------------------------------

        try {
          const employeeResponse = await api.get(`/employees/user/${userId}`);

          employeeData = employeeResponse.data;

          console.log("DIRECT EMPLOYEE RECORD:", employeeData);
        } catch (firstError) {
          console.warn(
            "Direct employee lookup failed. Trying /employees.",
            firstError,
          );

          // -------------------------------------------------
          // FALLBACK:
          // Load all employees
          // -------------------------------------------------

          const employeesResponse = await api.get("/employees");

          const employees = Array.isArray(employeesResponse.data)
            ? employeesResponse.data
            : [];

          console.log("ALL EMPLOYEES:", employees);

          // -------------------------------------------------
          // FIND EMPLOYEE BELONGING TO LOGGED-IN USER
          // -------------------------------------------------

          employeeData = employees.find((item) => {
            const employeeUserId =
              item?.user?.id ?? item?.userId ?? item?.user?.userId;

            console.log(
              "CHECKING EMPLOYEE:",
              item,
              "USER ID:",
              employeeUserId,
              "LOGGED USER ID:",
              userId,
            );

            return String(employeeUserId) === String(userId);
          });

          console.log("MATCHED EMPLOYEE:", employeeData);
        }

        // =================================================
        // EMPLOYEE NOT FOUND
        // =================================================

        if (!employeeData) {
          throw new Error("Employee record not found for the logged-in user.");
        }

        // =================================================
        // SET EMPLOYEE
        // =================================================

        setEmployee(employeeData);

        console.log("EMPLOYEE DASHBOARD READY:", {
          user: authUser,
          employee: employeeData,
        });
      } catch (err) {
        console.error("Employee dashboard loading error:", err);

        setError(
          err.response?.data?.message ||
            err.message ||
            "Unable to load employee details.",
        );
      } finally {
        setLoading(false);
      }
    };

    loadUser();
  }, [authUser, navigate]);

  // ====================================================
  // LOAD ATTENDANCE
  // ====================================================

  const loadAttendance = async () => {
    if (!employee?.id) return;

    try {
      setAttendanceLoading(true);
      setAttendanceError("");
      setAttendanceMessage("");

      const todayResponse = await api.get(`/attendance/today/${employee.id}`);

      if (todayResponse.status === 204) {
        setAttendance(null);
      } else {
        setAttendance(todayResponse.data);
      }

      const historyResponse = await api.get(
        `/attendance/employee/${employee.id}`,
      );

      setAttendanceHistory(historyResponse.data || []);
    } catch (err) {
      console.error("Attendance loading error:", err);

      setAttendanceError(
        err.response?.data?.message || "Unable to load attendance.",
      );
    } finally {
      setAttendanceLoading(false);
    }
  };

  // ====================================================
  // CLOCK IN
  // ====================================================

  const handleClockIn = async () => {
    if (!employee?.id) {
      setAttendanceError("Employee record not found.");
      return;
    }

    try {
      setAttendanceActionLoading(true);
      setAttendanceError("");
      setAttendanceMessage("");

      const response = await api.post(`/attendance/clock-in/${employee.id}`);

      setAttendance(response.data);

      setAttendanceMessage(
        "Clock in successful. Your attendance has been marked.",
      );

      await loadAttendance();
    } catch (err) {
      console.error("Clock in error:", err);

      setAttendanceError(err.response?.data?.message || "Unable to clock in.");
    } finally {
      setAttendanceActionLoading(false);
    }
  };

  // ====================================================
  // CLOCK OUT
  // ====================================================

  const handleClockOut = async () => {
    if (!employee?.id) {
      setAttendanceError("Employee record not found.");
      return;
    }

    try {
      setAttendanceActionLoading(true);
      setAttendanceError("");
      setAttendanceMessage("");

      const response = await api.put(`/attendance/clock-out/${employee.id}`);

      setAttendance(response.data);

      setAttendanceMessage(
        "Clock out successful. Your attendance has been updated.",
      );

      await loadAttendance();
    } catch (err) {
      console.error("Clock out error:", err);

      setAttendanceError(err.response?.data?.message || "Unable to clock out.");
    } finally {
      setAttendanceActionLoading(false);
    }
  };

  // ====================================================
  // LOAD LEAVE
  // ====================================================

  const loadLeaveRequests = async () => {
    if (!employee?.id) return;

    try {
      setLeaveLoading(true);
      setLeaveError("");

      const response = await api.get(`/leaves/employee/${employee.id}`);

      setLeaveRequests(response.data || []);
    } catch (err) {
      console.error("Leave loading error:", err);

      setLeaveError(
        err.response?.data?.message || "Unable to load leave requests.",
      );
    } finally {
      setLeaveLoading(false);
    }
  };

  // ====================================================
  // APPLY LEAVE
  // ====================================================

  const handleLeaveSubmit = async (event) => {
    event.preventDefault();

    if (!employee?.id) {
      setLeaveError("Employee record not found.");
      return;
    }

    if (!leaveForm.leaveType) {
      setLeaveError("Please select a leave type.");
      return;
    }

    if (!leaveForm.startDate) {
      setLeaveError("Please select the start date.");
      return;
    }

    if (!leaveForm.endDate) {
      setLeaveError("Please select the end date.");
      return;
    }

    if (leaveForm.endDate < leaveForm.startDate) {
      setLeaveError("End date cannot be before start date.");
      return;
    }

    if (!leaveForm.reason.trim()) {
      setLeaveError("Please enter the leave reason.");
      return;
    }

    try {
      setLeaveSaving(true);
      setLeaveError("");
      setLeaveMessage("");

      const payload = {
        leaveType: leaveForm.leaveType,
        startDate: leaveForm.startDate,
        endDate: leaveForm.endDate,
        reason: leaveForm.reason.trim(),
      };

      await api.post(`/leaves/employee/${employee.id}`, payload);

      setLeaveMessage("Leave request submitted successfully.");

      setLeaveForm({
        leaveType: "",
        startDate: "",
        endDate: "",
        reason: "",
      });

      setShowLeaveForm(false);

      await loadLeaveRequests();
    } catch (err) {
      console.error("Leave submit error:", err);

      setLeaveError(
        err.response?.data?.message || "Unable to submit leave request.",
      );
    } finally {
      setLeaveSaving(false);
    }
  };

  // ====================================================
  // CANCEL LEAVE
  // ====================================================

  const handleCancelLeave = async (leaveId) => {
    if (!employee?.id) return;

    const confirmed = window.confirm(
      "Are you sure you want to cancel this leave request?",
    );

    if (!confirmed) return;

    try {
      setLeaveLoading(true);
      setLeaveError("");
      setLeaveMessage("");

      await api.put(`/leaves/${leaveId}/cancel?employeeId=${employee.id}`);

      setLeaveMessage("Leave request cancelled successfully.");

      await loadLeaveRequests();
    } catch (err) {
      console.error("Cancel leave error:", err);

      setLeaveError(
        err.response?.data?.message || "Unable to cancel leave request.",
      );
    } finally {
      setLeaveLoading(false);
    }
  };

  // ====================================================
  // LOAD PAYROLL
  // ====================================================

  const loadPayroll = async () => {
    if (!employee?.id) return;

    try {
      setPayrollLoading(true);
      setPayrollError("");

      const response = await api.get("/payroll");

      const allPayrolls = Array.isArray(response.data) ? response.data : [];

      const employeePayrolls = allPayrolls.filter((payroll) => {
        const payrollEmployeeId = payroll?.employee?.id ?? payroll?.employeeId;

        return String(payrollEmployeeId) === String(employee.id);
      });

      setPayrolls(employeePayrolls);
    } catch (err) {
      console.error("Payroll loading error:", err);

      setPayrollError(
        err.response?.data?.message || "Unable to load payroll information.",
      );
    } finally {
      setPayrollLoading(false);
    }
  };

  // ====================================================
  // LOAD ANNOUNCEMENTS
  // ====================================================

  const loadAnnouncements = async () => {
    try {
      setAnnouncementLoading(true);
      setAnnouncementError("");

      const response = await api.get("/announcements/published");

      setAnnouncements(response.data || []);
    } catch (err) {
      console.error("Announcements loading error:", err);

      setAnnouncementError(
        err.response?.data?.message || "Unable to load announcements.",
      );
    } finally {
      setAnnouncementLoading(false);
    }
  };

  // ====================================================
  // LOAD DATA WHEN EMPLOYEE IS AVAILABLE
  // ====================================================

  useEffect(() => {
    if (!employee?.id) return;

    if (location.pathname === "/employee/attendance") {
      loadAttendance();
    }

    if (location.pathname === "/employee/leave") {
      loadLeaveRequests();
    }

    if (location.pathname === "/employee/payroll") {
      loadPayroll();
    }

    if (location.pathname === "/employee/announcements") {
      loadAnnouncements();
    }
  }, [location.pathname, employee?.id]);

  // ====================================================
  // LOGOUT
  // ====================================================

  const handleLogout = () => {
    // Use AuthContext logout.
    // Do not use localStorage.clear().
    logout();
    navigate("/login");
  };

  // ====================================================
  // NAVIGATION
  // ====================================================

  const handleMenuClick = (menu) => {
    if (menu === "Dashboard") {
      navigate("/employee");
      return;
    }

    if (menu === "Attendance") {
      navigate("/employee/attendance");
      return;
    }

    if (menu === "Leave") {
      navigate("/employee/leave");
      return;
    }

    if (menu === "Payroll") {
      navigate("/employee/payroll");
      return;
    }

    if (menu === "Announcements") {
      navigate("/employee/announcements");
    }
  };

  // ====================================================
  // ACTIVE MENU
  // ====================================================

  const getActiveMenu = () => {
    if (location.pathname === "/employee/attendance") {
      return "Attendance";
    }

    if (location.pathname === "/employee/leave") {
      return "Leave";
    }

    if (location.pathname === "/employee/payroll") {
      return "Payroll";
    }

    if (location.pathname === "/employee/announcements") {
      return "Announcements";
    }

    return "Dashboard";
  };

  const activeMenu = getActiveMenu();

  // ====================================================
  // PROFILE
  // ====================================================

  const toggleProfile = () => {
    setShowProfile((previous) => !previous);
  };

  // ====================================================
  // COMMON HEADER
  // ====================================================

  const getPageTitle = () => {
    if (activeMenu === "Attendance") {
      return "Attendance";
    }

    if (activeMenu === "Leave") {
      return "Leave";
    }

    if (activeMenu === "Payroll") {
      return "Payroll";
    }

    if (activeMenu === "Announcements") {
      return "Announcements";
    }

    return "Employee Dashboard";
  };

  const getPageSubtitle = () => {
    if (activeMenu === "Attendance") {
      return "Track your daily attendance and working hours";
    }

    if (activeMenu === "Leave") {
      return "Manage your leave requests";
    }

    if (activeMenu === "Payroll") {
      return "View your salary and payroll information";
    }

    if (activeMenu === "Announcements") {
      return "Company announcements and important updates";
    }

    return "Welcome back to your employee portal";
  };

  // ====================================================
  // LOADING
  // ====================================================

  if (loading) {
    return (
      <div style={styles.loadingPage}>
        <div style={styles.loadingBox}>Loading employee dashboard...</div>
      </div>
    );
  }

  // ====================================================
  // ERROR
  // ====================================================

  if (error) {
    return (
      <div style={styles.errorPage}>
        <div style={styles.errorCard}>
          <div style={styles.errorIcon}>!</div>

          <h2>Unable to Load Dashboard</h2>

          <p>{error}</p>

          <button
            style={styles.primaryButton}
            onClick={() => window.location.reload()}
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  // ====================================================
  // SIDEBAR
  // ====================================================

  const Sidebar = () => (
    <aside style={styles.sidebar}>
      <div style={styles.logoArea}>
        <div style={styles.logoIcon}>EMS</div>

        <div>
          <div style={styles.logoText}>Employee</div>

          <div style={styles.logoSubText}>Management System</div>
        </div>
      </div>

      <div style={styles.profileCard}>
        <div style={styles.profileCardAvatar}>
          {user?.firstName ? user.firstName.charAt(0).toUpperCase() : "U"}
        </div>

        <div style={styles.profileCardText}>
          <strong>
            {user?.firstName || ""} {user?.lastName || ""}
          </strong>

          <span>{employee?.designation || "Employee"}</span>
        </div>
      </div>

      <div style={styles.menuTitle}>MAIN MENU</div>

      <nav>
        <button
          onClick={() => handleMenuClick("Dashboard")}
          style={{
            ...styles.menuItem,
            ...(activeMenu === "Dashboard" ? styles.menuItemActive : {}),
          }}
        >
          <span style={styles.menuIcon}>🏠</span>

          <span>Dashboard</span>
        </button>

        <button
          onClick={() => handleMenuClick("Attendance")}
          style={{
            ...styles.menuItem,
            ...(activeMenu === "Attendance" ? styles.menuItemActive : {}),
          }}
        >
          <span style={styles.menuIcon}>◷</span>

          <span>Attendance</span>
        </button>

        <button
          onClick={() => handleMenuClick("Leave")}
          style={{
            ...styles.menuItem,
            ...(activeMenu === "Leave" ? styles.menuItemActive : {}),
          }}
        >
          <span style={styles.menuIcon}>📄</span>

          <span>Leave</span>
        </button>

        <button
          onClick={() => handleMenuClick("Payroll")}
          style={{
            ...styles.menuItem,
            ...(activeMenu === "Payroll" ? styles.menuItemActive : {}),
          }}
        >
          <span style={styles.menuIcon}>💰</span>

          <span>Payroll</span>
        </button>

        <button
          onClick={() => handleMenuClick("Announcements")}
          style={{
            ...styles.menuItem,
            ...(activeMenu === "Announcements" ? styles.menuItemActive : {}),
          }}
        >
          <span style={styles.menuIcon}>📢</span>

          <span>Announcements</span>
        </button>
      </nav>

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
  );

  // ====================================================
  // HEADER
  // ====================================================

  const Header = () => (
    <header style={styles.topHeader}>
      <div>
        <h2 style={styles.headerTitle}>{getPageTitle()}</h2>

        <p style={styles.headerSubtitle}>{getPageSubtitle()}</p>
      </div>

      <div
        style={{
          ...styles.headerRight,
          ...styles.profileClickable,
        }}
        onClick={toggleProfile}
      >
        <div style={styles.avatar}>
          {user?.firstName ? user.firstName.charAt(0).toUpperCase() : "U"}
        </div>

        <div>
          <div style={styles.profileName}>
            {user?.firstName} {user?.lastName}
          </div>

          <div style={styles.profileRole}>{user?.role || "EMPLOYEE"}</div>
        </div>

        <span style={styles.profileArrow}>{showProfile ? "▲" : "▼"}</span>

        {showProfile && (
          <div
            style={styles.profileDropdown}
            onClick={(event) => event.stopPropagation()}
          >
            <div style={styles.profileDropdownHeader}>
              <div style={styles.profileDropdownAvatar}>
                {user?.firstName ? user.firstName.charAt(0).toUpperCase() : "U"}
              </div>

              <div>
                <strong>
                  {user?.firstName || ""} {user?.lastName || ""}
                </strong>

                <span>{user?.role || "EMPLOYEE"}</span>
              </div>
            </div>

            <div style={styles.profileDetails}>
              <div style={styles.profileDetailRow}>
                <span>Name</span>

                <strong>
                  {user?.firstName || "-"} {user?.lastName || ""}
                </strong>
              </div>

              <div style={styles.profileDetailRow}>
                <span>Email</span>

                <strong>{user?.email || "-"}</strong>
              </div>

              <div style={styles.profileDetailRow}>
                <span>Employee ID</span>

                <strong>#{employee?.id || user?.id || "-"}</strong>
              </div>

              <div style={styles.profileDetailRow}>
                <span>Role</span>

                <strong>{user?.role || "EMPLOYEE"}</strong>
              </div>

              <div style={styles.profileDetailRow}>
                <span>Status</span>

                <strong style={styles.greenText}>{user?.status || "-"}</strong>
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  );

  // ====================================================
  // DASHBOARD PAGE
  // ====================================================

  const DashboardPage = () => (
    <main style={styles.content}>
      <div style={styles.pageHeader}>
        <div>
          <h1 style={styles.pageTitle}>Welcome, {user?.firstName}!</h1>

          <p style={styles.pageSubtitle}>
            Here is an overview of your employee account.
          </p>
        </div>

        <div style={styles.statusBadge}>{user?.status || "APPROVED"}</div>
      </div>

      <section style={styles.panel}>
        <div style={styles.panelHeader}>
          <div>
            <h2 style={styles.panelTitle}>My Profile</h2>

            <p style={styles.panelSubtitle}>
              Your registered employee information
            </p>
          </div>
        </div>

        <div style={styles.infoGrid}>
          <div style={styles.infoItem}>
            <span>First Name</span>

            <strong>{user?.firstName || "-"}</strong>
          </div>

          <div style={styles.infoItem}>
            <span>Last Name</span>

            <strong>{user?.lastName || "-"}</strong>
          </div>

          <div style={styles.infoItem}>
            <span>Email</span>

            <strong>{user?.email || "-"}</strong>
          </div>

          <div style={styles.infoItem}>
            <span>Employee Code</span>

            <strong>{employee?.employeeCode || "-"}</strong>
          </div>

          <div style={styles.infoItem}>
            <span>Designation</span>

            <strong>{employee?.designation || "-"}</strong>
          </div>

          <div style={styles.infoItem}>
            <span>Salary</span>

            <strong>₹ {formatMoney(employee?.salary)}</strong>
          </div>

          <div style={styles.infoItem}>
            <span>Joining Date</span>

            <strong>{formatDate(employee?.joiningDate)}</strong>
          </div>

          <div style={styles.infoItem}>
            <span>Role</span>

            <strong>{user?.role || "EMPLOYEE"}</strong>
          </div>

          <div style={styles.infoItem}>
            <span>Account Status</span>

            <strong style={styles.greenText}>{user?.status || "-"}</strong>
          </div>
        </div>
      </section>

      <section>
        <div style={styles.sectionHeader}>
          <div>
            <h2 style={styles.sectionTitle}>Employee Services</h2>

            <p style={styles.sectionSubtitle}>
              Access your employee management features
            </p>
          </div>
        </div>

        <div style={styles.cards}>
          <div style={styles.serviceCard}>
            <div
              style={{
                ...styles.serviceIcon,
                background: "#e0f2fe",
              }}
            >
              📄
            </div>

            <h3 style={styles.serviceCardTitle}>Leave Management</h3>

            <p>Apply for leave and view your leave requests.</p>

            <button
              style={styles.primaryButton}
              onClick={() => handleMenuClick("Leave")}
            >
              Open
            </button>
          </div>

          <div style={styles.serviceCard}>
            <div
              style={{
                ...styles.serviceIcon,
                background: "#e0f7fa",
              }}
            >
              ◷
            </div>

            <h3 style={styles.serviceCardTitle}>Attendance</h3>

            <p>Clock in, clock out and view your attendance records.</p>

            <button
              style={styles.primaryButton}
              onClick={() => handleMenuClick("Attendance")}
            >
              Open
            </button>
          </div>

          <div style={styles.serviceCard}>
            <div
              style={{
                ...styles.serviceIcon,
                background: "#e0f2fe",
              }}
            >
              ₹
            </div>

            <h3 style={styles.serviceCardTitle}>Payroll</h3>

            <p>View your salary and payroll information.</p>

            <button
              style={styles.primaryButton}
              onClick={() => handleMenuClick("Payroll")}
            >
              Open
            </button>
          </div>

          <div style={styles.serviceCard}>
            <div
              style={{
                ...styles.serviceIcon,
                background: "#e0f2fe",
              }}
            >
              📢
            </div>

            <h3 style={styles.serviceCardTitle}>Announcements</h3>

            <p>Read the latest company announcements.</p>

            <button
              style={styles.primaryButton}
              onClick={() => handleMenuClick("Announcements")}
            >
              Open
            </button>
          </div>
        </div>
      </section>
    </main>
  );

  // ====================================================
  // ATTENDANCE PAGE
  // ====================================================

  const AttendancePage = () => (
    <main style={styles.content}>
      <div style={styles.pageHeader}>
        <div>
          <h1 style={styles.pageTitle}>My Attendance</h1>

          <p style={styles.pageSubtitle}>
            Mark your attendance and view your attendance history.
          </p>
        </div>

        <button onClick={loadAttendance} style={styles.secondaryButton}>
          ↻ Refresh
        </button>
      </div>

      {attendanceError && (
        <div style={styles.errorMessage}>{attendanceError}</div>
      )}

      {attendanceMessage && (
        <div style={styles.successMessage}>{attendanceMessage}</div>
      )}

      {attendanceLoading ? (
        <section style={styles.panel}>
          <div style={styles.loadingSmall}>Loading attendance...</div>
        </section>
      ) : (
        <>
          <section style={styles.panel}>
            <div style={styles.panelHeader}>
              <div>
                <h2 style={styles.panelTitle}>Today's Attendance</h2>

                <p style={styles.panelSubtitle}>
                  {new Date().toLocaleDateString("en-IN", {
                    weekday: "long",
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </p>
              </div>

              <div
                style={{
                  ...styles.attendanceStatus,
                  background:
                    attendance?.status === "PRESENT"
                      ? "#dcfce7"
                      : attendance?.status === "LATE"
                        ? "#fef3c7"
                        : attendance?.status === "ABSENT"
                          ? "#fee2e2"
                          : "#e0f2fe",
                  color:
                    attendance?.status === "PRESENT"
                      ? "#166534"
                      : attendance?.status === "LATE"
                        ? "#92400e"
                        : attendance?.status === "ABSENT"
                          ? "#991b1b"
                          : "#0369a1",
                }}
              >
                {attendance?.status || "NOT MARKED"}
              </div>
            </div>

            <div style={styles.attendanceGrid}>
              <div style={styles.attendanceBox}>
                <span>Clock In</span>

                <strong>
                  {attendance?.clockIn ? formatTime(attendance.clockIn) : "--"}
                </strong>
              </div>

              <div style={styles.attendanceBox}>
                <span>Clock Out</span>

                <strong>
                  {attendance?.clockOut
                    ? formatTime(attendance.clockOut)
                    : "--"}
                </strong>
              </div>

              <div style={styles.attendanceBox}>
                <span>Attendance Type</span>

                <strong>
                  {attendance
                    ? attendance.manuallyUpdated
                      ? "MANUAL"
                      : "AUTOMATIC"
                    : "--"}
                </strong>
              </div>
            </div>

            <div style={styles.attendanceActions}>
              {!attendance && (
                <button
                  onClick={handleClockIn}
                  disabled={attendanceActionLoading}
                  style={{
                    ...styles.greenButton,
                    opacity: attendanceActionLoading ? 0.6 : 1,
                  }}
                >
                  {attendanceActionLoading ? "Processing..." : "✓ Clock In"}
                </button>
              )}

              {attendance && !attendance.clockOut && (
                <button
                  onClick={handleClockOut}
                  disabled={attendanceActionLoading}
                  style={{
                    ...styles.redButton,
                    opacity: attendanceActionLoading ? 0.6 : 1,
                  }}
                >
                  {attendanceActionLoading ? "Processing..." : "↪ Clock Out"}
                </button>
              )}

              {attendance?.clockOut && (
                <div style={styles.completedMessage}>
                  ✓ Today's attendance is completed.
                </div>
              )}
            </div>
          </section>

          <section style={styles.panel}>
            <div style={styles.panelHeader}>
              <div>
                <h2 style={styles.panelTitle}>Attendance History</h2>

                <p style={styles.panelSubtitle}>
                  Your previous attendance records
                </p>
              </div>
            </div>

            {attendanceHistory.length === 0 ? (
              <div style={styles.empty}>
                <div style={styles.emptyIcon}>◷</div>

                <h3>No Attendance Records</h3>

                <p>Your attendance history will appear here.</p>
              </div>
            ) : (
              <div style={styles.tableWrapper}>
                <table style={styles.table}>
                  <thead>
                    <tr>
                      <th style={styles.th}>Date</th>

                      <th style={styles.th}>Clock In</th>

                      <th style={styles.th}>Clock Out</th>

                      <th style={styles.th}>Status</th>

                      <th style={styles.th}>Type</th>
                    </tr>
                  </thead>

                  <tbody>
                    {attendanceHistory.map((record) => (
                      <tr key={record.id}>
                        <td style={styles.td}>
                          {formatDate(record.attendanceDate)}
                        </td>

                        <td style={styles.td}>
                          {record.clockIn ? formatTime(record.clockIn) : "--"}
                        </td>

                        <td style={styles.td}>
                          {record.clockOut ? formatTime(record.clockOut) : "--"}
                        </td>

                        <td style={styles.td}>
                          <span style={styles.statusBadgeSmall}>
                            {formatStatus(record.status)}
                          </span>
                        </td>

                        <td style={styles.td}>
                          {record.manuallyUpdated ? "Manual" : "Employee"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </main>
  );

  // ====================================================
  // LEAVE PAGE
  // ====================================================

  const LeavePage = () => (
    <main style={styles.content}>
      <div style={styles.pageHeader}>
        <div>
          <h1 style={styles.pageTitle}>Leave</h1>

          <p style={styles.pageSubtitle}>
            Apply for leave and view your leave requests.
          </p>
        </div>

        <button
          style={styles.primaryButton}
          onClick={() => {
            setLeaveError("");
            setLeaveMessage("");
            setShowLeaveForm(true);
          }}
        >
          + Apply Leave
        </button>
      </div>

      {leaveError && <div style={styles.errorMessage}>{leaveError}</div>}

      {leaveMessage && <div style={styles.successMessage}>{leaveMessage}</div>}

      {showLeaveForm && (
        <section style={styles.panel}>
          <div style={styles.panelHeader}>
            <div>
              <h2 style={styles.panelTitle}>Apply for Leave</h2>

              <p style={styles.panelSubtitle}>Submit a new leave request.</p>
            </div>

            <button
              style={styles.closeButton}
              onClick={() => {
                if (!leaveSaving) {
                  setShowLeaveForm(false);
                }
              }}
            >
              ×
            </button>
          </div>

          <form onSubmit={handleLeaveSubmit}>
            <div style={styles.formGrid}>
              <div style={styles.formGroup}>
                <label>Leave Type *</label>

                <select
                  value={leaveForm.leaveType}
                  onChange={(event) =>
                    setLeaveForm((previous) => ({
                      ...previous,
                      leaveType: event.target.value,
                    }))
                  }
                  style={styles.input}
                  required
                >
                  <option value="">Select Leave Type</option>

                  <option value="CASUAL">Casual Leave</option>

                  <option value="SICK">Sick Leave</option>

                  <option value="ANNUAL">Annual Leave</option>

                  <option value="MATERNITY">Maternity Leave</option>

                  <option value="PATERNITY">Paternity Leave</option>

                  <option value="UNPAID">Unpaid Leave</option>

                  <option value="OTHER">Other</option>
                </select>
              </div>

              <div style={styles.formGroup}>
                <label>Start Date *</label>

                <input
                  type="date"
                  value={leaveForm.startDate}
                  onChange={(event) =>
                    setLeaveForm((previous) => ({
                      ...previous,
                      startDate: event.target.value,
                    }))
                  }
                  style={styles.input}
                  required
                />
              </div>

              <div style={styles.formGroup}>
                <label>End Date *</label>

                <input
                  type="date"
                  value={leaveForm.endDate}
                  onChange={(event) =>
                    setLeaveForm((previous) => ({
                      ...previous,
                      endDate: event.target.value,
                    }))
                  }
                  style={styles.input}
                  required
                />
              </div>
            </div>

            <div style={styles.formGroup}>
              <label>Reason *</label>

              <textarea
                value={leaveForm.reason}
                onChange={(event) =>
                  setLeaveForm((previous) => ({
                    ...previous,
                    reason: event.target.value,
                  }))
                }
                rows="4"
                placeholder="Enter your reason for leave..."
                style={styles.textarea}
                required
              />
            </div>

            <div style={styles.formActions}>
              <button
                type="button"
                style={styles.secondaryButton}
                onClick={() => {
                  if (!leaveSaving) {
                    setShowLeaveForm(false);
                  }
                }}
                disabled={leaveSaving}
              >
                Cancel
              </button>

              <button
                type="submit"
                style={styles.primaryButton}
                disabled={leaveSaving}
              >
                {leaveSaving ? "Submitting..." : "Submit Leave Request"}
              </button>
            </div>
          </form>
        </section>
      )}

      <section style={styles.panel}>
        <div style={styles.panelHeader}>
          <div>
            <h2 style={styles.panelTitle}>My Leave Requests</h2>

            <p style={styles.panelSubtitle}>
              Your submitted leave requests and their current status.
            </p>
          </div>

          <button style={styles.secondaryButton} onClick={loadLeaveRequests}>
            ↻ Refresh
          </button>
        </div>

        {leaveLoading ? (
          <div style={styles.loadingSmall}>Loading leave requests...</div>
        ) : leaveRequests.length === 0 ? (
          <div style={styles.empty}>
            <div style={styles.emptyIcon}>📄</div>

            <h3>No Leave Requests</h3>

            <p>You have not submitted any leave requests yet.</p>
          </div>
        ) : (
          <div style={styles.tableWrapper}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Type</th>

                  <th style={styles.th}>Start Date</th>

                  <th style={styles.th}>End Date</th>

                  <th style={styles.th}>Reason</th>

                  <th style={styles.th}>Status</th>

                  <th style={styles.th}>Review Comment</th>

                  <th style={styles.th}>Action</th>
                </tr>
              </thead>

              <tbody>
                {leaveRequests.map((leave) => (
                  <tr key={leave.id}>
                    <td style={styles.td}>{formatStatus(leave.leaveType)}</td>

                    <td style={styles.td}>{formatDate(leave.startDate)}</td>

                    <td style={styles.td}>{formatDate(leave.endDate)}</td>

                    <td style={styles.td}>{leave.reason || "-"}</td>

                    <td style={styles.td}>
                      <span
                        style={{
                          ...styles.leaveStatusBadge,
                          background:
                            leave.status === "APPROVED"
                              ? "#dcfce7"
                              : leave.status === "REJECTED"
                                ? "#fee2e2"
                                : leave.status === "CANCELLED"
                                  ? "#e2e8f0"
                                  : "#fef3c7",
                          color:
                            leave.status === "APPROVED"
                              ? "#166534"
                              : leave.status === "REJECTED"
                                ? "#991b1b"
                                : leave.status === "CANCELLED"
                                  ? "#475569"
                                  : "#92400e",
                        }}
                      >
                        {formatStatus(leave.status)}
                      </span>
                    </td>

                    <td style={styles.td}>{leave.reviewComment || "-"}</td>

                    <td style={styles.td}>
                      {leave.status === "PENDING" && (
                        <button
                          style={styles.cancelLeaveButton}
                          onClick={() => handleCancelLeave(leave.id)}
                        >
                          Cancel
                        </button>
                      )}

                      {leave.status !== "PENDING" && "-"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );

  // ====================================================
  // PAYROLL PAGE
  // ====================================================

  const PayrollPage = () => (
    <main style={styles.content}>
      <div style={styles.pageHeader}>
        <div>
          <h1 style={styles.pageTitle}>Payroll</h1>

          <p style={styles.pageSubtitle}>
            View your salary and payroll information.
          </p>
        </div>

        <button style={styles.secondaryButton} onClick={loadPayroll}>
          ↻ Refresh
        </button>
      </div>

      {payrollError && <div style={styles.errorMessage}>{payrollError}</div>}

      <section style={styles.panel}>
        <div style={styles.panelHeader}>
          <div>
            <h2 style={styles.panelTitle}>Salary Information</h2>

            <p style={styles.panelSubtitle}>
              Your current employee salary details.
            </p>
          </div>
        </div>

        <div style={styles.infoGrid}>
          <div style={styles.infoItem}>
            <span>Employee Code</span>

            <strong>{employee?.employeeCode || "-"}</strong>
          </div>

          <div style={styles.infoItem}>
            <span>Designation</span>

            <strong>{employee?.designation || "-"}</strong>
          </div>

          <div style={styles.infoItem}>
            <span>Monthly Salary</span>

            <strong>₹ {formatMoney(employee?.salary)}</strong>
          </div>
        </div>
      </section>

      <section style={styles.panel}>
        <div style={styles.panelHeader}>
          <div>
            <h2 style={styles.panelTitle}>Payroll History</h2>

            <p style={styles.panelSubtitle}>
              Your payroll records from the system.
            </p>
          </div>
        </div>

        {payrollLoading ? (
          <div style={styles.loadingSmall}>Loading payroll information...</div>
        ) : payrolls.length === 0 ? (
          <div style={styles.empty}>
            <div style={styles.emptyIcon}>₹</div>

            <h3>No Payroll Records</h3>

            <p>Payroll records will appear here once they are created.</p>
          </div>
        ) : (
          <div style={styles.tableWrapper}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Pay Period</th>

                  <th style={styles.th}>Basic Salary</th>

                  <th style={styles.th}>Allowances</th>

                  <th style={styles.th}>Bonus</th>

                  <th style={styles.th}>Deductions</th>

                  <th style={styles.th}>Tax</th>

                  <th style={styles.th}>Net Salary</th>

                  <th style={styles.th}>Payment Date</th>

                  <th style={styles.th}>Status</th>

                  <th style={styles.th}>Notes</th>
                </tr>
              </thead>

              <tbody>
                {payrolls.map((payroll) => (
                  <tr key={payroll.id}>
                    <td style={styles.td}>
                      {formatDate(payroll.payPeriodStart)} -{" "}
                      {formatDate(payroll.payPeriodEnd)}
                    </td>

                    <td style={styles.td}>
                      ₹ {formatMoney(payroll.basicSalary)}
                    </td>

                    <td style={styles.td}>
                      ₹ {formatMoney(payroll.allowances)}
                    </td>

                    <td style={styles.td}>₹ {formatMoney(payroll.bonus)}</td>

                    <td style={styles.td}>
                      ₹ {formatMoney(payroll.deductions)}
                    </td>

                    <td style={styles.td}>₹ {formatMoney(payroll.tax)}</td>

                    <td
                      style={{
                        ...styles.td,
                        fontWeight: "800",
                      }}
                    >
                      ₹ {formatMoney(payroll.netSalary)}
                    </td>

                    <td style={styles.td}>{formatDate(payroll.paymentDate)}</td>

                    <td style={styles.td}>
                      <span
                        style={{
                          ...styles.leaveStatusBadge,
                          background:
                            payroll.status === "PAID" ? "#dcfce7" : "#fef3c7",
                          color:
                            payroll.status === "PAID" ? "#166534" : "#92400e",
                        }}
                      >
                        {formatStatus(payroll.status)}
                      </span>
                    </td>

                    <td style={styles.td}>{payroll.notes || "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );

  // ====================================================
  // ANNOUNCEMENTS PAGE
  // ====================================================

  const AnnouncementsPage = () => (
    <main style={styles.content}>
      <div style={styles.pageHeader}>
        <div>
          <h1 style={styles.pageTitle}>Announcements</h1>

          <p style={styles.pageSubtitle}>
            Stay updated with the latest company information.
          </p>
        </div>

        <button style={styles.secondaryButton} onClick={loadAnnouncements}>
          ↻ Refresh
        </button>
      </div>

      {announcementError && (
        <div style={styles.errorMessage}>{announcementError}</div>
      )}

      {announcementLoading ? (
        <section style={styles.panel}>
          <div style={styles.loadingSmall}>Loading announcements...</div>
        </section>
      ) : announcements.length === 0 ? (
        <section style={styles.panel}>
          <div style={styles.empty}>
            <div style={styles.emptyIcon}>📢</div>

            <h3>No Announcements</h3>

            <p>There are currently no published company announcements.</p>
          </div>
        </section>
      ) : (
        <div style={styles.announcementGrid}>
          {announcements.map((announcement) => (
            <article key={announcement.id} style={styles.announcementCard}>
              <div style={styles.announcementTop}>
                <div style={styles.announcementIcon}>📢</div>

                <span style={styles.publishedBadge}>PUBLISHED</span>
              </div>

              <h2 style={styles.announcementTitle}>
                {announcement.title || "Announcement"}
              </h2>

              <p style={styles.announcementContent}>
                {announcement.content || ""}
              </p>

              <div style={styles.announcementFooter}>
                Published {formatDateTime(announcement.createdAt)}
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );

  // ====================================================
  // PAGE CONTENT
  // ====================================================

  const renderPage = () => {
    if (activeMenu === "Attendance") {
      return <AttendancePage />;
    }

    if (activeMenu === "Leave") {
      return <LeavePage />;
    }

    if (activeMenu === "Payroll") {
      return <PayrollPage />;
    }

    if (activeMenu === "Announcements") {
      return <AnnouncementsPage />;
    }

    return <DashboardPage />;
  };

  // ====================================================
  // MAIN RETURN
  // ====================================================

  return (
    <div style={styles.app}>
      <Sidebar />

      <div style={styles.mainArea}>
        <Header />

        {renderPage()}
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
    background: "#eef7ff",
    fontFamily: "Inter, Arial, Helvetica, sans-serif",
    color: "#16325c",
  },

  sidebar: {
    width: "245px",
    minHeight: "100vh",
    background: "#dbeeff",
    padding: "22px 16px",
    boxSizing: "border-box",
    position: "fixed",
    left: 0,
    top: 0,
    bottom: 0,
    display: "flex",
    flexDirection: "column",
    zIndex: 100,
    borderRight: "1px solid #b9dcfa",
  },

  logoArea: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    padding: "4px 8px 24px",
    borderBottom: "1px solid rgba(37,99,235,0.15)",
  },

  logoIcon: {
    width: "46px",
    height: "46px",
    borderRadius: "12px",
    background: "#2563eb",
    color: "#ffffff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "15px",
    fontWeight: "800",
  },

  logoText: {
    fontSize: "17px",
    fontWeight: "800",
    color: "#16427c",
  },

  logoSubText: {
    fontSize: "11px",
    color: "#47698f",
    marginTop: "3px",
  },

  profileCard: {
    marginTop: "22px",
    marginBottom: "20px",
    padding: "14px",
    background: "#c7e3ff",
    border: "1px solid #a9d3f8",
    borderRadius: "12px",
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },

  profileCardAvatar: {
    width: "42px",
    height: "42px",
    borderRadius: "50%",
    background: "#2563eb",
    color: "#ffffff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: "800",
  },

  profileCardText: {
    display: "flex",
    flexDirection: "column",
    gap: "4px",
    minWidth: 0,
  },

  profileCardTextStrong: {
    color: "#123c73",
  },

  profileCardTextSpan: {
    color: "#47698f",
    fontSize: "11px",
  },

  menuTitle: {
    fontSize: "10px",
    fontWeight: "700",
    color: "#55789f",
    letterSpacing: "1px",
    padding: "0 12px",
    marginBottom: "8px",
    marginTop: "6px",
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
    color: "#16427c",
    fontSize: "14px",
    cursor: "pointer",
    textAlign: "left",
    marginBottom: "4px",
  },

  menuItemActive: {
    background: "#2563eb",
    color: "#ffffff",
    fontWeight: "700",
    boxShadow: "0 4px 12px rgba(37,99,235,0.25)",
  },

  menuIcon: {
    width: "20px",
    textAlign: "center",
    fontSize: "16px",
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
    minHeight: "76px",
    background: "#ffffff",
    borderBottom: "1px solid #cfe4f7",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "16px 32px",
    boxSizing: "border-box",
  },

  headerTitle: {
    margin: 0,
    fontSize: "20px",
    fontWeight: "800",
    color: "#123c73",
  },

  headerSubtitle: {
    margin: "5px 0 0",
    color: "#6d8eaf",
    fontSize: "11px",
  },

  headerRight: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },

  profileClickable: {
    position: "relative",
    cursor: "pointer",
    padding: "6px 8px",
    borderRadius: "10px",
  },

  avatar: {
    width: "40px",
    height: "40px",
    borderRadius: "50%",
    background: "#2563eb",
    color: "#ffffff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: "800",
  },

  profileName: {
    fontSize: "13px",
    fontWeight: "700",
    color: "#123c73",
  },

  profileRole: {
    fontSize: "11px",
    color: "#6d8eaf",
    marginTop: "2px",
  },

  profileArrow: {
    marginLeft: "4px",
    fontSize: "9px",
    color: "#6d8eaf",
  },

  profileDropdown: {
    position: "absolute",
    top: "calc(100% + 10px)",
    right: 0,
    width: "330px",
    background: "#ffffff",
    border: "1px solid #cfe4f7",
    borderRadius: "12px",
    boxShadow: "0 12px 30px rgba(15, 70, 120, 0.14)",
    padding: "16px",
    zIndex: 1000,
  },

  profileDropdownHeader: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    paddingBottom: "14px",
    borderBottom: "1px solid #e5f1fb",
  },

  profileDropdownAvatar: {
    width: "44px",
    height: "44px",
    borderRadius: "50%",
    background: "#dbeeff",
    color: "#2563eb",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "18px",
    fontWeight: "800",
  },

  profileDetails: {
    paddingTop: "8px",
  },

  profileDetailRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "15px",
    padding: "10px 0",
    borderBottom: "1px solid #edf5fb",
    fontSize: "11px",
  },

  greenText: {
    color: "#16a34a",
  },

  content: {
    padding: "30px 32px",
    maxWidth: "1500px",
    margin: "0 auto",
  },

  pageHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "24px",
    gap: "20px",
  },

  pageTitle: {
    margin: 0,
    fontSize: "28px",
    fontWeight: "800",
    color: "#0f2f59",
  },

  pageSubtitle: {
    margin: "7px 0 0",
    color: "#6284a8",
    fontSize: "13px",
  },

  statusBadge: {
    background: "#dff5e7",
    color: "#166534",
    padding: "8px 13px",
    borderRadius: "20px",
    fontSize: "11px",
    fontWeight: "800",
  },

  panel: {
    background: "#ffffff",
    border: "1px solid #dcecf8",
    borderRadius: "12px",
    padding: "22px",
    marginBottom: "24px",
    boxShadow: "0 2px 8px rgba(30, 100, 160, 0.04)",
  },

  panelHeader: {
    marginBottom: "20px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "15px",
  },

  panelTitle: {
    margin: 0,
    fontSize: "17px",
    fontWeight: "800",
    color: "#123c73",
  },

  panelSubtitle: {
    margin: "5px 0 0",
    fontSize: "11px",
    color: "#7d9bb9",
  },

  infoGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
    gap: "14px",
  },

  infoItem: {
    display: "flex",
    flexDirection: "column",
    gap: "7px",
    padding: "15px",
    background: "#f0f8ff",
    border: "1px solid #dcecf8",
    borderRadius: "9px",
  },

  sectionHeader: {
    marginBottom: "16px",
  },

  sectionTitle: {
    margin: 0,
    fontSize: "18px",
    fontWeight: "800",
    color: "#123c73",
  },

  sectionSubtitle: {
    margin: "5px 0 0",
    fontSize: "11px",
    color: "#7d9bb9",
  },

  cards: {
    display: "grid",
    gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
    gap: "18px",
  },

  serviceCard: {
    background: "#ffffff",
    border: "1px solid #dcecf8",
    borderRadius: "12px",
    padding: "20px",
    boxShadow: "0 2px 8px rgba(30, 100, 160, 0.04)",
  },

  serviceIcon: {
    width: "42px",
    height: "42px",
    borderRadius: "10px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "19px",
    marginBottom: "15px",
  },

  serviceCardTitle: {
    margin: 0,
    fontSize: "15px",
    fontWeight: "800",
    color: "#123c73",
  },

  primaryButton: {
    marginTop: "12px",
    background: "#2563eb",
    color: "#ffffff",
    border: "none",
    padding: "10px 16px",
    borderRadius: "7px",
    cursor: "pointer",
    fontSize: "12px",
    fontWeight: "700",
  },

  secondaryButton: {
    background: "#ffffff",
    color: "#24527e",
    border: "1px solid #b9d8f0",
    padding: "9px 14px",
    borderRadius: "7px",
    cursor: "pointer",
    fontSize: "11px",
    fontWeight: "700",
  },

  greenButton: {
    background: "#16a34a",
    color: "#ffffff",
    border: "none",
    padding: "11px 20px",
    borderRadius: "7px",
    cursor: "pointer",
    fontSize: "12px",
    fontWeight: "700",
  },

  redButton: {
    background: "#dc2626",
    color: "#ffffff",
    border: "none",
    padding: "11px 20px",
    borderRadius: "7px",
    cursor: "pointer",
    fontSize: "12px",
    fontWeight: "700",
  },

  attendanceStatus: {
    padding: "8px 14px",
    borderRadius: "20px",
    fontSize: "11px",
    fontWeight: "800",
  },

  attendanceGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
    gap: "16px",
    marginTop: "20px",
  },

  attendanceBox: {
    background: "#f0f8ff",
    border: "1px solid #dcecf8",
    borderRadius: "10px",
    padding: "18px",
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },

  attendanceActions: {
    marginTop: "22px",
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },

  completedMessage: {
    color: "#166534",
    background: "#f0fdf4",
    padding: "10px 14px",
    borderRadius: "7px",
    fontSize: "12px",
  },

  tableWrapper: {
    width: "100%",
    overflowX: "auto",
  },

  table: {
    width: "100%",
    borderCollapse: "collapse",
    minWidth: "850px",
  },

  th: {
    textAlign: "left",
    padding: "12px",
    background: "#eef7ff",
    borderBottom: "1px solid #cfe4f7",
    color: "#365d84",
    fontSize: "11px",
    fontWeight: "800",
  },

  td: {
    padding: "13px 12px",
    borderBottom: "1px solid #e5f0f8",
    color: "#365d84",
    fontSize: "11px",
    verticalAlign: "top",
  },

  statusBadgeSmall: {
    display: "inline-block",
    padding: "5px 9px",
    borderRadius: "15px",
    background: "#e0f2fe",
    color: "#0369a1",
    fontSize: "10px",
    fontWeight: "800",
  },

  leaveStatusBadge: {
    display: "inline-block",
    padding: "6px 9px",
    borderRadius: "15px",
    fontSize: "10px",
    fontWeight: "800",
  },

  cancelLeaveButton: {
    background: "#fee2e2",
    color: "#991b1b",
    border: "none",
    padding: "6px 10px",
    borderRadius: "6px",
    cursor: "pointer",
    fontSize: "10px",
    fontWeight: "700",
  },

  errorMessage: {
    background: "#fef2f2",
    border: "1px solid #fecaca",
    color: "#991b1b",
    padding: "12px 16px",
    borderRadius: "8px",
    marginBottom: "20px",
    fontSize: "12px",
  },

  successMessage: {
    background: "#f0fdf4",
    border: "1px solid #bbf7d0",
    color: "#166534",
    padding: "12px 16px",
    borderRadius: "8px",
    marginBottom: "20px",
    fontSize: "12px",
  },

  formGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
    gap: "16px",
    marginBottom: "16px",
  },

  formGroup: {
    display: "flex",
    flexDirection: "column",
    gap: "7px",
    marginBottom: "16px",
  },

  input: {
    width: "100%",
    boxSizing: "border-box",
    padding: "10px 12px",
    border: "1px solid #b9d8f0",
    borderRadius: "7px",
    fontSize: "12px",
    outline: "none",
    background: "#ffffff",
    color: "#16325c",
  },

  textarea: {
    width: "100%",
    boxSizing: "border-box",
    padding: "10px 12px",
    border: "1px solid #b9d8f0",
    borderRadius: "7px",
    fontSize: "12px",
    resize: "vertical",
    outline: "none",
    fontFamily: "inherit",
    color: "#16325c",
  },

  formActions: {
    display: "flex",
    justifyContent: "flex-end",
    gap: "10px",
    marginTop: "10px",
  },

  closeButton: {
    border: "none",
    background: "transparent",
    fontSize: "25px",
    color: "#6284a8",
    cursor: "pointer",
  },

  announcementGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
    gap: "18px",
  },

  announcementCard: {
    background: "#ffffff",
    border: "1px solid #dcecf8",
    borderRadius: "12px",
    padding: "22px",
    boxShadow: "0 2px 8px rgba(30, 100, 160, 0.04)",
  },

  announcementTop: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: "15px",
  },

  announcementIcon: {
    width: "42px",
    height: "42px",
    borderRadius: "10px",
    background: "#e0f2fe",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "19px",
  },

  publishedBadge: {
    background: "#dcfce7",
    color: "#166534",
    padding: "6px 9px",
    borderRadius: "15px",
    fontSize: "9px",
    fontWeight: "800",
  },

  announcementTitle: {
    margin: "0 0 10px",
    fontSize: "18px",
    color: "#123c73",
  },

  announcementContent: {
    margin: 0,
    color: "#6284a8",
    fontSize: "13px",
    lineHeight: "1.7",
    whiteSpace: "pre-wrap",
  },

  announcementFooter: {
    marginTop: "18px",
    paddingTop: "12px",
    borderTop: "1px solid #e5f0f8",
    color: "#7d9bb9",
    fontSize: "10px",
  },

  empty: {
    textAlign: "center",
    padding: "45px 20px",
    color: "#7d9bb9",
  },

  emptyIcon: {
    width: "48px",
    height: "48px",
    borderRadius: "50%",
    background: "#e0f2fe",
    color: "#0284c7",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    margin: "0 auto 12px",
    fontSize: "20px",
  },

  loadingPage: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "#eef7ff",
  },

  loadingBox: {
    color: "#6284a8",
    fontSize: "16px",
  },

  loadingSmall: {
    textAlign: "center",
    padding: "40px",
    color: "#7d9bb9",
    fontSize: "13px",
  },

  errorPage: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "#eef7ff",
    padding: "20px",
    boxSizing: "border-box",
  },

  errorCard: {
    width: "100%",
    maxWidth: "500px",
    background: "#ffffff",
    border: "1px solid #fecaca",
    borderRadius: "14px",
    padding: "30px",
    textAlign: "center",
    boxShadow: "0 10px 30px rgba(15, 70, 120, 0.08)",
  },

  errorIcon: {
    width: "45px",
    height: "45px",
    borderRadius: "50%",
    background: "#fee2e2",
    color: "#991b1b",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    margin: "0 auto 15px",
    fontWeight: "800",
  },
};

export default EmployeeDashboard;
