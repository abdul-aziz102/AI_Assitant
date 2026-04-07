import React, { createContext, useContext, useState, useEffect } from "react";
import { supabase } from "../utils/supabase";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  // Transform Supabase user to app-friendly format
  const formatUser = (supaUser) => {
    if (!supaUser) return null;
    return {
      ...supaUser,
      name: supaUser.user_metadata?.name || supaUser.email?.split("@")[0] || "",
      email: supaUser.email,
      isAccountVerified: !!supaUser.email_confirmed_at,
    };
  };

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(formatUser(session?.user ?? null));
      setLoading(false);
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setSession(session);
        setUser(formatUser(session?.user ?? null));
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  const login = async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) return { success: false, message: error.message };
    return { success: true, user: data.user };
  };

  const signup = async (name, email, password) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { name } },
    });
    if (error) return { success: false, message: error.message };
    return { success: true, user: data.user };
  };

  const googleLogin = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
    });
    if (error) return { success: false, message: error.message };
    return { success: true };
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setSession(null);
  };

  const sendResetOtp = async (email) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email);
    if (error) return { success: false, message: error.message };
    return { success: true, message: "Password reset email sent." };
  };

  const resetPassword = async (_email, _otp, newPassword) => {
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) return { success: false, message: error.message };
    return { success: true, message: "Password reset successfully!" };
  };

  // Helper to get the access token for API calls
  const getAccessToken = async () => {
    const { data } = await supabase.auth.getSession();
    return data.session?.access_token ?? null;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        loading,
        login,
        signup,
        googleLogin,
        logout,
        sendResetOtp,
        resetPassword,
        getAccessToken,
        // Map user fields for backward compatibility
        get userProfile() {
          if (!user) return null;
          return {
            name: user.user_metadata?.name || user.email?.split("@")[0],
            email: user.email,
            isAccountVerified: !!user.email_confirmed_at,
          };
        },
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
