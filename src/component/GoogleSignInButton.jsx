import React from "react";
import { GoogleLogin } from "@react-oauth/google";
import { useAuth } from "../context/AuthContext";

const GoogleSignInButton = ({ onSuccess, onError }) => {
  const { googleLogin } = useAuth();

  const handleSuccess = async (credentialResponse) => {
    try {
      const data = await googleLogin(credentialResponse.credential);
      if (data.success) {
        onSuccess?.(data);
      } else {
        onError?.(data.message || "Google sign-in failed.");
      }
    } catch (err) {
      onError?.(err.response?.data?.message || "Google sign-in failed.");
    }
  };

  return (
    <div style={{ display: "flex", justifyContent: "center" }}>
      <GoogleLogin
        onSuccess={handleSuccess}
        onError={() => onError?.("Google sign-in was cancelled.")}
        theme="filled_black"
        shape="pill"
        size="large"
        width="100%"
        text="continue_with"
      />
    </div>
  );
};

export default GoogleSignInButton;
