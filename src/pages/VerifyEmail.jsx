import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Loader2, CheckCircle, AlertCircle, Sparkles, Mail } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const VerifyEmail = () => {
  const { user, sendVerifyOtp, verifyEmail } = useAuth();
  const navigate = useNavigate();
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [sent, setSent] = useState(false);
  const inputRefs = useRef([]);

  useEffect(() => {
    if (!user) {
      navigate("/login");
    } else if (user.isAccountVerified) {
      navigate("/");
    }
  }, [user, navigate]);

  const handleSendOtp = async () => {
    setIsSending(true);
    setError("");
    try {
      const data = await sendVerifyOtp();
      if (data.success) {
        setSent(true);
      } else {
        setError(data.message || "Failed to send OTP.");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to send OTP.");
    } finally {
      setIsSending(false);
    }
  };

  const handleChange = (index, value) => {
    if (!/^\d*$/.test(value)) return;
    const newOtp = [...otp];
    newOtp[index] = value.slice(-1);
    setOtp(newOtp);
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    const newOtp = [...otp];
    for (let i = 0; i < pasted.length; i++) {
      newOtp[i] = pasted[i];
    }
    setOtp(newOtp);
    const nextIndex = Math.min(pasted.length, 5);
    inputRefs.current[nextIndex]?.focus();
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    const code = otp.join("");
    if (code.length !== 6) {
      setError("Please enter the 6-digit code.");
      return;
    }
    setIsLoading(true);
    setError("");
    try {
      const data = await verifyEmail(code);
      if (data.success) {
        setSuccess(true);
        setTimeout(() => navigate("/"), 2000);
      } else {
        setError(data.message || "Verification failed.");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Verification failed.");
    } finally {
      setIsLoading(false);
    }
  };

  if (!user) return null;

  return (
    <>
      <style>{`
        .ve-root {
          min-height: 100vh;
          display: flex; align-items: center; justify-content: center;
          background: #0b0c14;
          font-family: 'DM Sans', sans-serif;
          position: relative; overflow: hidden;
        }
        .ve-bg {
          position: absolute; inset: 0;
          background:
            radial-gradient(ellipse 70% 55% at 50% 20%, rgba(155,109,255,0.12) 0%, transparent 60%),
            linear-gradient(145deg, #0b0c14 0%, #0e0f1f 50%, #090e18 100%);
        }
        .ve-card {
          position: relative; z-index: 10;
          width: min(440px, calc(100vw - 32px));
          background: rgba(12,13,24,0.95);
          border: 1px solid rgba(255,255,255,0.07);
          border-radius: 24px; padding: 48px 36px;
          box-shadow: 0 40px 100px rgba(0,0,0,0.5);
          text-align: center;
        }
        .ve-icon {
          width: 64px; height: 64px; border-radius: 18px; margin: 0 auto 24px;
          background: linear-gradient(135deg, rgba(155,109,255,0.15), rgba(61,184,224,0.15));
          border: 1px solid rgba(155,109,255,0.2);
          display: flex; align-items: center; justify-content: center;
          color: #b29fff;
        }
        .ve-title {
          font-family: 'Syne', sans-serif; font-size: 24px; font-weight: 700;
          color: #e8e6f0; margin-bottom: 8px;
        }
        .ve-sub { font-size: 14px; color: #7a7891; margin-bottom: 32px; }
        .ve-sub strong { color: #b29fff; }
        .ve-otp-row { display: flex; gap: 8px; justify-content: center; margin-bottom: 24px; }
        .ve-otp-input {
          width: 48px; height: 56px; text-align: center;
          font-family: 'Syne', sans-serif; font-size: 22px; font-weight: 700;
          background: rgba(255,255,255,0.04); border: 1.5px solid rgba(255,255,255,0.1);
          border-radius: 12px; color: #e8e6f0; outline: none;
          transition: border-color 0.2s, box-shadow 0.2s, background 0.2s;
        }
        .ve-otp-input:focus {
          border-color: rgba(155,109,255,0.4);
          box-shadow: 0 0 0 3px rgba(155,109,255,0.1);
          background: rgba(155,109,255,0.05);
        }
        .ve-error {
          display: flex; align-items: center; justify-content: center; gap: 8px;
          background: rgba(255,84,112,0.08); border: 1px solid rgba(255,84,112,0.2);
          border-radius: 12px; padding: 10px 14px;
          margin-bottom: 20px; font-size: 13px; color: #ff8a9e;
        }
        .ve-btn {
          width: 100%; padding: 14px; border: none; border-radius: 14px;
          font-family: 'Syne', sans-serif; font-size: 15px; font-weight: 600;
          color: white; cursor: pointer;
          background: linear-gradient(135deg, #7c3fff, #3db8e0);
          box-shadow: 0 8px 28px rgba(100,60,220,0.4);
          display: flex; align-items: center; justify-content: center; gap: 8px;
          transition: transform 0.2s, box-shadow 0.3s;
        }
        .ve-btn:hover { transform: translateY(-2px); box-shadow: 0 14px 36px rgba(100,60,220,0.55); }
        .ve-btn:disabled { opacity: 0.5; cursor: not-allowed; transform: none; }
        .ve-resend {
          margin-top: 16px; font-size: 13px; color: #7a7891;
        }
        .ve-resend button {
          background: none; border: none; color: #9b6dff; cursor: pointer;
          font-family: inherit; font-size: 13px; font-weight: 500;
          transition: color 0.2s;
        }
        .ve-resend button:hover { color: #c4a5ff; }
        .ve-resend button:disabled { color: #7a7891; cursor: not-allowed; }
        .ve-success-icon {
          width: 80px; height: 80px; border-radius: 50%; margin: 0 auto 20px;
          background: rgba(45,212,160,0.1); border: 1.5px solid rgba(45,212,160,0.25);
          display: flex; align-items: center; justify-content: center; color: #2dd4a0;
        }
        @keyframes spin { to { transform: rotate(360deg); } }
        .spinner { animation: spin 0.8s linear infinite; }
      `}</style>

      <div className="ve-root">
        <div className="ve-bg" />
        <div className="ve-card">
          {success ? (
            <>
              <div className="ve-success-icon"><CheckCircle size={36} /></div>
              <div className="ve-title">Email Verified!</div>
              <p className="ve-sub">Redirecting to your workspace...</p>
              <Loader2 size={20} className="spinner" style={{ color: "#3db8e0", margin: "0 auto" }} />
            </>
          ) : !sent ? (
            <>
              <div className="ve-icon"><Mail size={28} /></div>
              <div className="ve-title">Verify Your Email</div>
              <p className="ve-sub">
                We'll send a 6-digit code to <strong>{user.email}</strong>
              </p>
              {error && (
                <div className="ve-error"><AlertCircle size={14} />{error}</div>
              )}
              <button className="ve-btn" onClick={handleSendOtp} disabled={isSending}>
                {isSending ? <><Loader2 size={18} className="spinner" />Sending...</> : "Send Verification Code"}
              </button>
            </>
          ) : (
            <>
              <div className="ve-icon"><Sparkles size={28} /></div>
              <div className="ve-title">Enter Verification Code</div>
              <p className="ve-sub">
                We sent a code to <strong>{user.email}</strong>
              </p>
              {error && (
                <div className="ve-error"><AlertCircle size={14} />{error}</div>
              )}
              <form onSubmit={handleVerify}>
                <div className="ve-otp-row">
                  {otp.map((digit, i) => (
                    <input
                      key={i}
                      ref={(el) => (inputRefs.current[i] = el)}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleChange(i, e.target.value)}
                      onKeyDown={(e) => handleKeyDown(i, e)}
                      onPaste={i === 0 ? handlePaste : undefined}
                      className="ve-otp-input"
                      autoFocus={i === 0}
                    />
                  ))}
                </div>
                <button type="submit" className="ve-btn" disabled={isLoading}>
                  {isLoading ? <><Loader2 size={18} className="spinner" />Verifying...</> : "Verify Email"}
                </button>
              </form>
              <div className="ve-resend">
                Didn't receive the code?{" "}
                <button onClick={handleSendOtp} disabled={isSending}>
                  {isSending ? "Sending..." : "Resend"}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
};

export default VerifyEmail;
