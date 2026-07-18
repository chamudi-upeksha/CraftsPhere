import React, { createContext, useContext, useState, useEffect } from "react";
import api from "../services/api";

/**
 * Global Authentication Context.
 * Used to provide and consume authentication state throughout the application.
 */
const AuthContext = createContext(null);

/**
 * AuthProvider Component
 *
 * Manages the global authentication state for the entire CraftSphere application.
 * It handles loading the user from local storage, verifying the session with the backend,
 * logging in, registering, and logging out.
 *
 * @component
 * @param {Object} props - React props.
 * @param {React.ReactNode} props.children - The child components wrapped by the provider.
 * @returns {JSX.Element} The AuthContext Provider.
 */
export const AuthProvider = ({ children }) => {
  // Global state for storing the current authenticated user's data
  const [user, setUser] = useState(null);

  // Loading state to prevent rendering protected routes before checking auth status
  const [loading, setLoading] = useState(true);

  /**
   * Effect hook to initialize authentication when the application loads.
   * It checks for an existing token in localStorage and validates it.
   */
  useEffect(() => {
    const initializeAuth = async () => {
      const storedToken = localStorage.getItem("craftsphere_token");
      const storedUser = localStorage.getItem("craftsphere_user");

      if (storedToken && storedUser) {
        try {
          // Immediately load user from local storage to provide a snappy UI experience
          setUser(JSON.parse(storedUser));

          // Verify the token with the backend API to ensure it hasn't expired or been revoked
          const res = await api.get("/user");
          if (res.data.success) {
            // Update the global state and local storage with fresh data from the server
            setUser(res.data.data);
            localStorage.setItem(
              "craftsphere_user",
              JSON.stringify(res.data.data),
            );
          } else {
            // If the token is invalid according to the server, clear everything
            logoutLocal();
          }
        } catch (err) {
          console.error("Auth validation failed, logging out locally", err);
          // If the network request fails or auth is unauthorized (401), force a local logout
          logoutLocal();
        }
      }
      // Finished loading, the app can now render routes
      setLoading(false);
    };

    initializeAuth();
  }, []);

  /**
   * Authenticates a user using their email and password.
   *
   * @async
   * @function login
   * @param {string} email - The user's email address.
   * @param {string} password - The user's password.
   * @returns {Promise<Object>} An object containing success status and optionally a message.
   */
  const login = async (email, password) => {
    setLoading(true);
    try {
      // Send login credentials to the backend API
      const res = await api.post("/login", { email: email.trim(), password });

      if (res.data.success) {
        const { token, user } = res.data.data;

        // Save the authentication token and user data in local storage for persistence
        localStorage.setItem("craftsphere_token", token);
        localStorage.setItem("craftsphere_user", JSON.stringify(user));

        // Update the global state so the app knows the user is logged in
        setUser(user);
        return { success: true };
      } else {
        return { success: false, message: res.data.message };
      }
    } catch (err) {
      // Catch any network or validation errors from the backend and pass them to the UI
      return {
        success: false,
        message:
          err.response?.data?.message || "Login failed. Please try again.",
      };
    } finally {
      setLoading(false);
    }
  };

  /**
   * Registers a new user account (Buyer or Seller).
   *
   * @async
   * @function register
   * @param {Object} formData - The registration form data (name, email, password, role).
   * @returns {Promise<Object>} An object containing success status and error messages.
   */
  const register = async (formData) => {
    setLoading(true);
    try {
      // Send registration data to the backend API
      const res = await api.post("/register", formData);

      if (res.data.success) {
        const { token, user } = res.data.data;

        // Save the generated token and user data to automatically log them in
        localStorage.setItem("craftsphere_token", token);
        localStorage.setItem("craftsphere_user", JSON.stringify(user));

        // Update global state
        setUser(user);
        return { success: true };
      } else {
        return { success: false, message: res.data.message };
      }
    } catch (err) {
      const response = err.response?.data;
      let message =
        response?.message || "Registration failed. Please check inputs.";

      // Extract specific validation error messages (like "email already exists")
      if (response?.data && typeof response.data === "object") {
        const validationMessages = Object.values(response.data)
          .flat()
          .filter(Boolean)
          .join(" ");

        if (validationMessages) {
          message = `${message}: ${validationMessages}`;
        }
      }

      return {
        success: false,
        message,
      };
    } finally {
      setLoading(false);
    }
  };

  /**
   * Logs out the current user by notifying the backend to revoke the token,
   * and clearing the local state.
   *
   * @async
   * @function logout
   * @returns {Promise<void>}
   */
  const logout = async () => {
    setLoading(true);
    try {
      // Hit the logout endpoint to invalidate the Sanctum token on the server
      await api.post("/logout");
    } catch (err) {
      console.error("Logout request failed", err);
    } finally {
      // Even if the server request fails, forcefully clear local auth data
      logoutLocal();
      setLoading(false);
    }
  };

  /**
   * Helper function to clear user data from local storage and React state.
   * This is used internally during logout or when a token is found to be invalid.
   *
   * @function logoutLocal
   */
  const logoutLocal = () => {
    localStorage.removeItem("craftsphere_token");
    localStorage.removeItem("craftsphere_user");
    setUser(null);
  };

  // Provide the user data and authentication methods to the rest of the app
  return (
    <AuthContext.Provider
      value={{ user, setUser, loading, login, register, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
};

/**
 * Custom React Hook for easily accessing the authentication context.
 *
 * @function useAuth
 * @returns {Object} The AuthContext value containing user state and methods.
 */
export const useAuth = () => useContext(AuthContext);
