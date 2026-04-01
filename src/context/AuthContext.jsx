import React, { createContext, useContext, useState, useEffect } from "react";
import axios from "axios";

const AuthContext = createContext();

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const { data } = await axios.get(`${API_URL}/api/auth/user`, {
        withCredentials: true,
      });
      if (data.success) {
        setUser(data.user);
      }
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    const { data } = await axios.post(
      `${API_URL}/api/auth/login`,
      { email, password },
      { withCredentials: true }
    );
    if (data.success) {
      setUser(data.user);
    }
    return data;
  };

  const signup = async (name, email, password) => {
    const { data } = await axios.post(
      `${API_URL}/api/auth/register`,
      { name, email, password },
      { withCredentials: true }
    );
    if (data.success) {
      setUser(data.user);
    }
    return data;
  };

  const googleLogin = async (credential) => {
    const { data } = await axios.post(
      `${API_URL}/api/auth/google`,
      { credential },
      { withCredentials: true }
    );
    if (data.success) {
      setUser(data.user);
    }
    return data;
  };

  const sendVerifyOtp = async () => {
    const { data } = await axios.post(
      `${API_URL}/api/auth/send-verify-otp`,
      {},
      { withCredentials: true }
    );
    return data;
  };

  const verifyEmail = async (otp) => {
    const { data } = await axios.post(
      `${API_URL}/api/auth/verify-email`,
      { otp },
      { withCredentials: true }
    );
    if (data.success) {
      setUser((prev) => prev ? { ...prev, isAccountVerified: true } : prev);
    }
    return data;
  };

  const sendResetOtp = async (email) => {
    const { data } = await axios.post(`${API_URL}/api/auth/send-reset-otp`, { email });
    return data;
  };

  const resetPassword = async (email, otp, newPassword) => {
    const { data } = await axios.post(`${API_URL}/api/auth/reset-password`, {
      email,
      otp,
      newPassword,
    });
    return data;
  };

  const logout = async () => {
    try {
      await axios.post(`${API_URL}/api/auth/logout`, {}, { withCredentials: true });
    } catch {
      // ignore
    }
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        signup,
        googleLogin,
        logout,
        sendVerifyOtp,
        verifyEmail,
        sendResetOtp,
        resetPassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
