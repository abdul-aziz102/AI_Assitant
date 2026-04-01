import React, { useState, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Loader2, CheckCircle, AlertCircle, KeyRound, Mail, Eye, EyeOff, ArrowLeft } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const ForgotPassword = () => {
  const { sendResetOtp, resetPassword } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1); // 1: email, 2: otp, 3: new password, 4: success
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const inputRefs = useRef([]);

  const handleSendOtp = async (e) => {
    e.preventDefault();
    if (!email.trim()) { setError("Email is required."); return; }
    setIsLoading(true);
    setError("");
    try {
      const data = await sendResetOtp(email);
      if (data.success) setStep(2);
      else setError(data.message || "Failed to send reset code.");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to send reset code.");
    } finally { setIsLoading(false); }
  };

  const handleOtpChange = (index, value) => {
    if (!/^\d*$/.test(value)) return;
    const newOtp = [...otp];
    newOtp[index] = value.slice(-1);
    setOtp(newOtp);
    if (value && index < 5) inputRefs.current[index + 1]?.focus();
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) inputRefs.current[index - 1]?.focus();
  };

  const handleOtpPaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    const newOtp = [...otp];
    for (let i = 0; i < pasted.length; i++) newOtp[i] = pasted[i];
    setOtp(newOtp);
    inputRefs.current[Math.min(pasted.length, 5)]?.focus();
  };

  const handleVerifyOtp = (e) => {
    e.preventDefault();
    const code = otp.join("");
    if (code.length !== 6) { setError("Please enter the 6-digit code."); return; }
    setError("");
    setStep(3);
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (newPassword.length < 8) { setError("Password must be at least 8 characters."); return; }
    if (newPassword !== confirmPassword) { setError("Passwords do not match."); return; }
    setIsLoading(true);
    setError("");
    try {
      const data = await resetPassword(email, otp.join(""), newPassword);
      if (data.success) setStep(4);
      else setError(data.message || "Reset failed.");
    } catch (err) {
      setError(err.response?.data?.message || "Reset failed.");
    } finally { setIsLoading(false); }
  };

  return (
    <>
      <style>{`
        .fp-root {
          min-height: 100vh; display: flex; align-items: center; justify-content: center;
          background: #0b0c14; font-family: 'DM Sans', sans-serif;
          position: relative; overflow: hidden;
        }
        .fp-bg {
          position: absolute; inset: 0;
          background:
            radial-gradient(ellipse 70% 55% at 50% 20%, rgba(155,109,255,0.12) 0%, transparent 60%),
            linear-gradient(145deg, #0b0c14 0%, #0e0f1f 50%, #090e18 100%);
        }
        .fp-card {
          position: relative; z-index: 10;
          width: min(440px, calc(100vw - 32px));
          background: rgba(12,13,24,0.95);
          border: 1px solid rgba(255,255,255,0.07);
          border-radius: 24px; padding: 48px 36px;
          box-shadow: 0 40px 100px rgba(0,0,0,0.5);
          text-align: center;
        }
        .fp-icon {
          width: 64px; height: 64px; border-radius: 18px; margin: 0 auto 24px;
          background: linear-gradient(135deg, rgba(155,109,255,0.15), rgba(61,184,224,0.15));
          border: 1px solid rgba(155,109,255,0.2);
          display: flex; align-items: center; justify-content: center; color: #b29fff;
        }
        .fp-title {
          font-family: 'Syne', sans-serif; font-size: 24px; font-weight: 700;
          color: #e8e6f0; margin-bottom: 8px;
        }
        .fp-sub { font-size: 14px; color: #7a7891; margin-bottom: 28px; }
        .fp-sub strong { color: #b29fff; }
        .fp-error {
          display: flex; align-items: center; justify-content: center; gap: 8px;
          background: rgba(255,84,112,0.08); border: 1px solid rgba(255,84,112,0.2);
          border-radius: 12px; padding: 10px 14px;
          margin-bottom: 20px; font-size: 13px; color: #ff8a9e;
        }
        .fp-input {
          width: 100%; padding: 13px 16px;
          background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.1);
          border-radius: 14px; color: #e8e6f0;
          font-family: 'DM Sans', sans-serif; font-size: 14px;
          outline: none; transition: border-color 0.2s, box-shadow 0.2s;
          margin-bottom: 16px;
        }
        .fp-input:focus {
          border-color: rgba(155,109,255,0.4);
          box-shadow: 0 0 0 3px rgba(155,109,255,0.1);
        }
        .fp-input-wrap { position: relative; }
        .fp-input-wrap .fp-input { padding-right: 46px; }
        .fp-eye {
          position: absolute; right: 13px; top: 50%; transform: translateY(-50%);
          background: none; border: none; cursor: pointer; color: #7a7891;
          padding: 4px; display: flex; border-radius: 6px;
          transition: color 0.2s;
        }
        .fp-eye:hover { color: #e8e6f0; }
        .fp-otp-row { display: flex; gap: 8px; justify-content: center; margin-bottom: 24px; }
        .fp-otp-input {
          width: 48px; height: 56px; text-align: center;
          font-family: 'Syne', sans-serif; font-size: 22px; font-weight: 700;
          background: rgba(255,255,255,0.04); border: 1.5px solid rgba(255,255,255,0.1);
          border-radius: 12px; color: #e8e6f0; outline: none;
          transition: border-color 0.2s, box-shadow 0.2s;
        }
        .fp-otp-input:focus {
          border-color: rgba(155,109,255,0.4);
          box-shadow: 0 0 0 3px rgba(155,109,255,0.1);
        }
        .fp-btn {
          width: 100%; padding: 14px; border: none; border-radius: 14px;
          font-family: 'Syne', sans-serif; font-size: 15px; font-weight: 600;
          color: white; cursor: pointer;
          background: linear-gradient(135deg, #7c3fff, #3db8e0);
          box-shadow: 0 8px 28px rgba(100,60,220,0.4);
          display: flex; align-items: center; justify-content: center; gap: 8px;
          transition: transform 0.2s, box-shadow 0.3s;
        }
        .fp-btn:hover { transform: translateY(-2px); box-shadow: 0 14px 36px rgba(100,60,220,0.55); }
        .fp-btn:disabled { opacity: 0.5; cursor: not-allowed; transform: none; }
        .fp-back {
          display: inline-flex; align-items: center; gap: 6px;
          margin-top: 20px; font-size: 13px; color: #7a7891;
          text-decoration: none; transition: color 0.2s;
        }
        .fp-back:hover { color: #b29fff; }
        .fp-resend {
          margin-top: 16px; font-size: 13px; color: #7a7891;
        }
        .fp-resend button {
          background: none; border: none; color: #9b6dff; cursor: pointer;
          font-family: inherit; font-size: 13px; font-weight: 500;
        }
        .fp-resend button:hover { color: #c4a5ff; }
        .fp-success-icon {
          width: 80px; height: 80px; border-radius: 50%; margin: 0 auto 20px;
          background: rgba(45,212,160,0.1); border: 1.5px solid rgba(45,212,160,0.25);
          display: flex; align-items: center; justify-content: center; color: #2dd4a0;
        }
        @keyframes spin { to { transform: rotate(360deg); } }
        .spinner { animation: spin 0.8s linear infinite; }
      `}</style>

      <div className="fp-root">
        <div className="fp-bg" />
        <div className="fp-card">
          {step === 1 && (
            <>
              <div className="fp-icon"><Mail size={28} /></div>
              <div className="fp-title">Forgot Password?</div>
              <p className="fp-sub">Enter your email and we'll send you a reset code.</p>
              {error && <div className="fp-error"><AlertCircle size={14} />{error}</div>}
              <form onSubmit={handleSendOtp}>
                <input
                  type="email" placeholder="you@example.com"
                  value={email} onChange={(e) => { setEmail(e.target.value); setError(""); }}
                  className="fp-input" autoFocus
                />
                <button type="submit" className="fp-btn" disabled={isLoading}>
                  {isLoading ? <><Loader2 size={18} className="spinner" />Sending...</> : "Send Reset Code"}
                </button>
              </form>
              <Link to="/login" className="fp-back"><ArrowLeft size={14} /> Back to Login</Link>
            </>
          )}

          {step === 2 && (
            <>
              <div className="fp-icon"><KeyRound size={28} /></div>
              <div className="fp-title">Enter Reset Code</div>
              <p className="fp-sub">We sent a code to <strong>{email}</strong></p>
              {error && <div className="fp-error"><AlertCircle size={14} />{error}</div>}
              <form onSubmit={handleVerifyOtp}>
                <div className="fp-otp-row">
                  {otp.map((digit, i) => (
                    <input
                      key={i}
                      ref={(el) => (inputRefs.current[i] = el)}
                      type="text" inputMode="numeric" maxLength={1}
                      value={digit}
                      onChange={(e) => handleOtpChange(i, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(i, e)}
                      onPaste={i === 0 ? handleOtpPaste : undefined}
                      className="fp-otp-input" autoFocus={i === 0}
                    />
                  ))}
                </div>
                <button type="submit" className="fp-btn">Continue</button>
              </form>
              <div className="fp-resend">
                Didn't receive the code?{" "}
                <button onClick={handleSendOtp}>Resend</button>
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <div className="fp-icon"><KeyRound size={28} /></div>
              <div className="fp-title">Set New Password</div>
              <p className="fp-sub">Choose a strong password for your account.</p>
              {error && <div className="fp-error"><AlertCircle size={14} />{error}</div>}
              <form onSubmit={handleResetPassword}>
                <div className="fp-input-wrap" style={{ marginBottom: 16 }}>
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="New password (min 8 chars)"
                    value={newPassword}
                    onChange={(e) => { setNewPassword(e.target.value); setError(""); }}
                    className="fp-input" style={{ marginBottom: 0 }}
                    autoFocus
                  />
                  <button type="button" className="fp-eye" onClick={() => setShowPassword(!showPassword)}>
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
                <input
                  type="password" placeholder="Confirm new password"
                  value={confirmPassword}
                  onChange={(e) => { setConfirmPassword(e.target.value); setError(""); }}
                  className="fp-input"
                />
                <button type="submit" className="fp-btn" disabled={isLoading}>
                  {isLoading ? <><Loader2 size={18} className="spinner" />Resetting...</> : "Reset Password"}
                </button>
              </form>
            </>
          )}

          {step === 4 && (
            <>
              <div className="fp-success-icon"><CheckCircle size={36} /></div>
              <div className="fp-title">Password Reset!</div>
              <p className="fp-sub">Your password has been reset successfully.</p>
              <button className="fp-btn" onClick={() => navigate("/login")}>
                Go to Login
              </button>
            </>
          )}
        </div>
      </div>
    </>
  );
};

export default ForgotPassword;
