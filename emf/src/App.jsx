import React from "react";
import { Navigate, Route, Routes } from "react-router-dom";

import { useAuth } from "./context/AuthContext.jsx";

// ===============================
// AUTH PAGES
// ===============================
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";

// ===============================
// DASHBOARDS
// ===============================
import Dashboard from "./pages/Dashboard.jsx";
import AdminDashboard from "./pages/AdminDashboard.jsx";
import EmployeeDashboard from "./pages/EmployeeDashboard.jsx";
import ManagerDashboard from "./pages/ManagerDashboard.jsx";

// ===============================
// ADMIN PAGES
// ===============================
import Employees from "./pages/Employees.jsx";
import DepartmentManagement from "./pages/DepartmentManagement.jsx";
import AttendanceManagement from "./pages/AttendanceManagement.jsx";

// ===============================
// ADMIN - LEAVE / PAYROLL / ANNOUNCEMENTS / REPORTS
// ===============================
import AdminLeaveManagement from "./pages/AdminLeaveManagement.jsx";
import AdminPayrollManagement from "./pages/AdminPayrollManagement.jsx";
import AdminAnnouncements from "./pages/AdminAnnouncements.jsx";
import AdminReports from "./pages/AdminReports.jsx";

// ===============================
// MANAGER PAGES
// ===============================
import ManagerTeam from "./pages/ManagerTeam.jsx";
import ManagerAttendance from "./pages/ManagerAttendance.jsx";
import ManagerLeaveRequests from "./pages/ManagerLeaveRequests.jsx";

// ======================================================
// ROLE HELPER
// ======================================================

function normalizeRole(role) {
  if (!role) {
    return "";
  }

  return String(role).trim().toUpperCase();
}

// ======================================================
// DASHBOARD PATH
// ======================================================

function getDashboardPath(role) {
  const normalizedRole = normalizeRole(role);

  if (normalizedRole === "ADMIN") {
    return "/admin";
  }

  if (normalizedRole === "MANAGER") {
    return "/manager";
  }

  if (normalizedRole === "EMPLOYEE") {
    return "/employee";
  }

  return "/login";
}

// ======================================================
// LOADING SCREEN
// ======================================================

function LoadingScreen() {
  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#f7f8fc",
        fontFamily: "Arial, sans-serif",
        color: "#64748b",
        fontSize: "18px",
      }}
    >
      Loading...
    </div>
  );
}

// ======================================================
// PROTECTED ROUTE
// ======================================================

function ProtectedRoute({ allowedRole, children }) {
  const { user, isAuthenticated, loading } = useAuth();

  // --------------------------------------------------
  // WAIT FOR AUTH CONTEXT
  // --------------------------------------------------

  if (loading) {
    return <LoadingScreen />;
  }

  // --------------------------------------------------
  // NOT LOGGED IN
  // --------------------------------------------------

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  // --------------------------------------------------
  // NORMALIZE ROLES
  // --------------------------------------------------

  const currentRole = normalizeRole(user.role);
  const requiredRole = normalizeRole(allowedRole);

  // --------------------------------------------------
  // INVALID ROLE
  // --------------------------------------------------

  if (!currentRole) {
    return <Navigate to="/login" replace />;
  }

  // --------------------------------------------------
  // ROLE DOES NOT MATCH
  // --------------------------------------------------

  if (currentRole !== requiredRole) {
    return <Navigate to={getDashboardPath(currentRole)} replace />;
  }

  // --------------------------------------------------
  // ROLE MATCHES
  // --------------------------------------------------

  return children;
}

// ======================================================
// DASHBOARD REDIRECT
// ======================================================

function DashboardRedirect() {
  const { user, isAuthenticated, loading } = useAuth();

  // --------------------------------------------------
  // WAIT
  // --------------------------------------------------

  if (loading) {
    return <LoadingScreen />;
  }

  // --------------------------------------------------
  // NOT LOGGED IN
  // --------------------------------------------------

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  // --------------------------------------------------
  // REDIRECT BY ROLE
  // --------------------------------------------------

  const role = normalizeRole(user.role);

  return <Navigate to={getDashboardPath(role)} replace />;
}

// ======================================================
// APP
// ======================================================

function App() {
  return (
    <Routes>
      {/* ==================================================
          LOGIN
      ================================================== */}

      <Route path="/login" element={<Login />} />

      {/* ==================================================
          REGISTER
      ================================================== */}

      <Route path="/register" element={<Register />} />

      {/* ==================================================
          ROOT
      ================================================== */}

      <Route path="/" element={<DashboardRedirect />} />

      {/* ==================================================
          DASHBOARD
      ================================================== */}

      <Route path="/dashboard" element={<DashboardRedirect />} />

      {/* ==================================================
          OLD DASHBOARD
      ================================================== */}

      <Route
        path="/dashboard-old"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />

      {/* ==================================================
          ADMIN DASHBOARD
      ================================================== */}

      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRole="ADMIN">
            <AdminDashboard />
          </ProtectedRoute>
        }
      />

      {/* ==================================================
          ADMIN - EMPLOYEES
      ================================================== */}

      <Route
        path="/admin/employees"
        element={
          <ProtectedRoute allowedRole="ADMIN">
            <Employees />
          </ProtectedRoute>
        }
      />

      {/* ==================================================
          ADMIN - DEPARTMENTS
      ================================================== */}

      <Route
        path="/admin/departments"
        element={
          <ProtectedRoute allowedRole="ADMIN">
            <DepartmentManagement />
          </ProtectedRoute>
        }
      />

      {/* ==================================================
          ADMIN - ATTENDANCE
      ================================================== */}

      <Route
        path="/admin/attendance"
        element={
          <ProtectedRoute allowedRole="ADMIN">
            <AttendanceManagement />
          </ProtectedRoute>
        }
      />

      {/* ==================================================
          ADMIN - LEAVE
      ================================================== */}

      <Route
        path="/admin/leave"
        element={
          <ProtectedRoute allowedRole="ADMIN">
            <AdminLeaveManagement />
          </ProtectedRoute>
        }
      />

      {/* Keep /admin/leaves as an additional working path */}
      <Route
        path="/admin/leaves"
        element={
          <ProtectedRoute allowedRole="ADMIN">
            <AdminLeaveManagement />
          </ProtectedRoute>
        }
      />

      {/* ==================================================
          ADMIN - PAYROLL
      ================================================== */}

      <Route
        path="/admin/payroll"
        element={
          <ProtectedRoute allowedRole="ADMIN">
            <AdminPayrollManagement />
          </ProtectedRoute>
        }
      />

      {/* ==================================================
          ADMIN - ANNOUNCEMENTS
      ================================================== */}

      <Route
        path="/admin/announcements"
        element={
          <ProtectedRoute allowedRole="ADMIN">
            <AdminAnnouncements />
          </ProtectedRoute>
        }
      />

      {/* ==================================================
          ADMIN - REPORTS
      ================================================== */}

      <Route
        path="/admin/reports"
        element={
          <ProtectedRoute allowedRole="ADMIN">
            <AdminReports />
          </ProtectedRoute>
        }
      />

      {/* ==================================================
          EMPLOYEE DASHBOARD
      ================================================== */}

      <Route
        path="/employee"
        element={
          <ProtectedRoute allowedRole="EMPLOYEE">
            <EmployeeDashboard />
          </ProtectedRoute>
        }
      />

      {/* ==================================================
          EMPLOYEE - ATTENDANCE
      ================================================== */}

      <Route
        path="/employee/attendance"
        element={
          <ProtectedRoute allowedRole="EMPLOYEE">
            <EmployeeDashboard />
          </ProtectedRoute>
        }
      />

      {/* ==================================================
          EMPLOYEE - LEAVE
      ================================================== */}

      <Route
        path="/employee/leave"
        element={
          <ProtectedRoute allowedRole="EMPLOYEE">
            <EmployeeDashboard />
          </ProtectedRoute>
        }
      />

      {/* ==================================================
          EMPLOYEE - PAYROLL
      ================================================== */}

      <Route
        path="/employee/payroll"
        element={
          <ProtectedRoute allowedRole="EMPLOYEE">
            <EmployeeDashboard />
          </ProtectedRoute>
        }
      />

      {/* ==================================================
          EMPLOYEE - ANNOUNCEMENTS
      ================================================== */}

      <Route
        path="/employee/announcements"
        element={
          <ProtectedRoute allowedRole="EMPLOYEE">
            <EmployeeDashboard />
          </ProtectedRoute>
        }
      />

      {/* ==================================================
          MANAGER DASHBOARD
      ================================================== */}

      <Route
        path="/manager"
        element={
          <ProtectedRoute allowedRole="MANAGER">
            <ManagerDashboard />
          </ProtectedRoute>
        }
      />

      {/* ==================================================
          MANAGER - MY TEAM
      ================================================== */}

      <Route
        path="/manager/team"
        element={
          <ProtectedRoute allowedRole="MANAGER">
            <ManagerTeam />
          </ProtectedRoute>
        }
      />

      {/* ==================================================
          MANAGER - ATTENDANCE
      ================================================== */}

      <Route
        path="/manager/attendance"
        element={
          <ProtectedRoute allowedRole="MANAGER">
            <ManagerAttendance />
          </ProtectedRoute>
        }
      />

      {/* ==================================================
          MANAGER - LEAVE REQUESTS
      ================================================== */}

      <Route
        path="/manager/leaves"
        element={
          <ProtectedRoute allowedRole="MANAGER">
            <ManagerLeaveRequests />
          </ProtectedRoute>
        }
      />

      {/* Keep /manager/leave as an additional working path */}
      <Route
        path="/manager/leave"
        element={
          <ProtectedRoute allowedRole="MANAGER">
            <ManagerLeaveRequests />
          </ProtectedRoute>
        }
      />

      {/* ==================================================
          FALLBACK
      ================================================== */}

      <Route path="*" element={<DashboardRedirect />} />
    </Routes>
  );
}

export default App;
