import { createContext, useContext, useEffect, useState } from "react";

const AuthContext = createContext(null);

const AUTH_STORAGE_KEY = "user";

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // =========================================================
  // LOAD USER FROM SESSION STORAGE
  // =========================================================

  useEffect(() => {
    try {
      const savedUser = sessionStorage.getItem(AUTH_STORAGE_KEY);

      if (savedUser) {
        const parsedUser = JSON.parse(savedUser);

        if (
          parsedUser &&
          typeof parsedUser === "object" &&
          parsedUser.role &&
          (parsedUser.userId || parsedUser.id)
        ) {
          setUser(parsedUser);

          console.log("RESTORED USER:", parsedUser);
          console.log("RESTORED ROLE:", parsedUser.role);
          console.log("RESTORED ID:", parsedUser.userId || parsedUser.id);
        } else {
          sessionStorage.removeItem(AUTH_STORAGE_KEY);
          setUser(null);
        }
      } else {
        setUser(null);
      }
    } catch (error) {
      console.error("Error loading saved user:", error);

      sessionStorage.removeItem(AUTH_STORAGE_KEY);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  // =========================================================
  // LOGIN
  // =========================================================

  const login = (userData) => {
    if (!userData) {
      return;
    }

    // Keep the exact user object returned by backend.
    const loggedInUser = {
      ...userData,
    };

    console.log("LOGIN USER:", loggedInUser);
    console.log("LOGIN ROLE:", loggedInUser.role);
    console.log("LOGIN ID:", loggedInUser.id || loggedInUser.userId);

    // IMPORTANT:
    // sessionStorage belongs to the current browser tab.
    // Therefore Employee/Manager/Admin tabs can have
    // separate login sessions.
    sessionStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(loggedInUser));

    setUser(loggedInUser);
  };

  // =========================================================
  // LOGOUT
  // =========================================================

  const logout = () => {
    sessionStorage.removeItem(AUTH_STORAGE_KEY);

    // Remove authentication-related values from this tab.
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("authUser");

    setUser(null);
  };

  // =========================================================
  // AUTHENTICATION STATUS
  // =========================================================

  const isAuthenticated = !!user;

  // =========================================================
  // ROLE HELPERS
  // =========================================================

  const isAdmin = String(user?.role || "").toUpperCase() === "ADMIN";

  const isManager = String(user?.role || "").toUpperCase() === "MANAGER";

  const isEmployee = String(user?.role || "").toUpperCase() === "EMPLOYEE";

  // =========================================================
  // CONTEXT VALUE
  // =========================================================

  const value = {
    user,
    setUser,
    login,
    logout,
    isAuthenticated,
    isAdmin,
    isManager,
    isEmployee,
    loading,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// =========================================================
// USE AUTH HOOK
// =========================================================

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside an AuthProvider");
  }

  return context;
};

export default AuthContext;
