import React, { useState, useEffect, useRef } from "react";
import { Eye, EyeOff, Loader2, AlertCircle, Sparkles, Zap, Shield, ArrowRight } from "lucide-react";
import { useNavigate, Link } from "react-router-dom";
import { motion, useMotionValue, useTransform, animate } from "framer-motion";
import { useAuth } from "../context/AuthContext";
import GoogleSignInButton from "../component/GoogleSignInButton";

/* ─────────────────────────────────────────────
   Particle Canvas Background
───────────────────────────────────────────── */
const ParticleField = () => {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let animId;
    const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
    resize();
    window.addEventListener("resize", resize);

    const particles = Array.from({ length: 60 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 1.2 + 0.3,
      dx: (Math.random() - 0.5) * 0.3,
      dy: (Math.random() - 0.5) * 0.3,
      opacity: Math.random() * 0.5 + 0.1,
    }));

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p) => {
        p.x += p.dx; p.y += p.dy;
        if (p.x < 0 || p.x > canvas.width) p.dx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.dy *= -1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(168,130,255,${p.opacity})`;
        ctx.fill();
      });
      // draw faint connecting lines
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dist = Math.hypot(particles[i].x - particles[j].x, particles[i].y - particles[j].y);
          if (dist < 120) {
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = `rgba(168,130,255,${0.07 * (1 - dist / 120)})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }
      animId = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(animId); window.removeEventListener("resize", resize); };
  }, []);
  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" style={{ pointerEvents: "none" }} />;
};

/* ─────────────────────────────────────────────
   Animated Number Counter
───────────────────────────────────────────── */
const Counter = ({ to, suffix = "" }) => {
  const [val, setVal] = useState(0);
  useEffect(() => {
    let start = 0;
    const step = Math.ceil(to / 40);
    const t = setInterval(() => { start += step; if (start >= to) { setVal(to); clearInterval(t); } else setVal(start); }, 30);
    return () => clearInterval(t);
  }, [to]);
  return <>{val}{suffix}</>;
};

/* ─────────────────────────────────────────────
   Main Login Component
───────────────────────────────────────────── */
const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [serverError, setServerError] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [focused, setFocused] = useState("");

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const cardRef = useRef(null);

  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left - rect.width / 2);
    mouseY.set(e.clientY - rect.top - rect.height / 2);
  };
  const rotateX = useTransform(mouseY, [-200, 200], [4, -4]);
  const rotateY = useTransform(mouseX, [-200, 200], [-4, 4]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    if (errors[name]) setErrors({ ...errors, [name]: "" });
    if (serverError) setServerError("");
  };

  const validateForm = () => {
    const newErrors = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email.trim()) newErrors.email = "Email is required";
    else if (!emailRegex.test(formData.email)) newErrors.email = "Please enter a valid email";
    if (!formData.password) newErrors.password = "Password is required";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    setIsLoading(true);
    setServerError("");
    try {
      const data = await login(formData.email, formData.password);
      if (data.success) {
        if (data.user && !data.user.isAccountVerified) {
          navigate("/verify-email");
        } else {
          navigate("/");
        }
      } else setServerError(data.message || "Login failed.");
    } catch (err) {
      setServerError(err.response?.data?.message || "Login failed. Please check your credentials.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=DM+Sans:ital,wght@0,300;0,400;0,500;1,300&display=swap');

        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        :root {
          --ink:        #0b0c14;
          --ink-2:      #10111e;
          --surface:    rgba(255,255,255,0.034);
          --surface-2:  rgba(255,255,255,0.06);
          --border:     rgba(255,255,255,0.07);
          --border-2:   rgba(255,255,255,0.12);
          --text:       #e8e6f0;
          --muted:      #7a7891;
          --accent:     #9b6dff;
          --accent-2:   #5ee7df;
          --accent-3:   #ff6b9d;
          --danger:     #ff5470;
          --glow-v:     rgba(155,109,255,0.35);
          --glow-c:     rgba(94,231,223,0.25);
          --font-head:  'Syne', sans-serif;
          --font-body:  'DM Sans', sans-serif;
          --radius-sm:  8px;
          --radius-md:  14px;
          --radius-lg:  22px;
          --radius-xl:  32px;
          --ease-spring: cubic-bezier(0.34,1.56,0.64,1);
          --ease-out:    cubic-bezier(0.22,1,0.36,1);
          --transition:  0.22s var(--ease-out);
        }

        /* ── PAGE ── */
        .login-root {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          background: var(--ink);
          font-family: var(--font-body);
          position: relative;
          overflow: hidden;
        }

        /* ── MESH GRADIENT BG ── */
        .bg-mesh {
          position: absolute; inset: 0; z-index: 0;
          background:
            radial-gradient(ellipse 80% 60% at 15% 20%, rgba(100,60,200,0.18) 0%, transparent 60%),
            radial-gradient(ellipse 60% 50% at 85% 75%, rgba(50,200,190,0.12) 0%, transparent 55%),
            radial-gradient(ellipse 50% 60% at 50% 50%, rgba(155,109,255,0.06) 0%, transparent 70%),
            linear-gradient(145deg, #0b0c14 0%, #0e0f1f 50%, #090e18 100%);
        }

        /* ── NOISE GRAIN OVERLAY ── */
        .bg-mesh::after {
          content: "";
          position: absolute; inset: 0;
          opacity: 0.028;
          background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='300' height='300' filter='url(%23noise)' opacity='1'/%3E%3C/svg%3E");
          pointer-events: none;
        }

        /* ── GRID LINES ── */
        .bg-grid {
          position: absolute; inset: 0; z-index: 0;
          background-image:
            linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px);
          background-size: 72px 72px;
          -webkit-mask-image: radial-gradient(ellipse 70% 70% at 50% 50%, black 30%, transparent 75%);
          mask-image: radial-gradient(ellipse 70% 70% at 50% 50%, black 30%, transparent 75%);
        }

        /* ── GLOW ORBS ── */
        .orb { position: absolute; border-radius: 50%; filter: blur(90px); pointer-events: none; animation: pulse-orb 9s ease-in-out infinite; }
        .orb-1 { width: 420px; height: 420px; top: -80px; left: -120px; background: radial-gradient(circle, rgba(130,80,255,0.22) 0%, transparent 70%); animation-delay: 0s; }
        .orb-2 { width: 360px; height: 360px; bottom: -60px; right: -80px; background: radial-gradient(circle, rgba(60,210,200,0.18) 0%, transparent 70%); animation-delay: -4s; }
        .orb-3 { width: 260px; height: 260px; top: 50%; right: 30%; background: radial-gradient(circle, rgba(255,80,140,0.1) 0%, transparent 70%); animation-delay: -7s; }
        @keyframes pulse-orb {
          0%, 100% { transform: scale(1) translateY(0px); opacity: 0.7; }
          50%       { transform: scale(1.15) translateY(-20px); opacity: 1; }
        }

        /* ── LAYOUT SPLIT ── */
        .login-shell {
          position: relative; z-index: 10;
          display: flex;
          width: min(900px, calc(100vw - 32px));
          min-height: 580px;
          border-radius: var(--radius-xl);
          overflow: hidden;
          box-shadow: 0 40px 100px rgba(0,0,0,0.6), 0 0 0 1px var(--border), inset 0 1px 0 rgba(255,255,255,0.06);
        }

        /* ── LEFT PANEL ── */
        .left-panel {
          width: 42%;
          padding: 52px 40px;
          background: linear-gradient(145deg, rgba(100,60,200,0.22) 0%, rgba(20,22,42,0.95) 60%, rgba(10,40,50,0.9) 100%);
          backdrop-filter: blur(24px) saturate(1.4);
          border-right: 1px solid var(--border);
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          position: relative;
          overflow: hidden;
        }

        .left-panel::before {
          content: "";
          position: absolute;
          top: -60px; left: -60px;
          width: 260px; height: 260px;
          background: radial-gradient(circle, rgba(155,109,255,0.25) 0%, transparent 65%);
          filter: blur(40px);
          pointer-events: none;
        }

        .left-panel::after {
          content: "";
          position: absolute;
          bottom: -40px; right: -40px;
          width: 200px; height: 200px;
          background: radial-gradient(circle, rgba(94,231,223,0.2) 0%, transparent 65%);
          filter: blur(40px);
          pointer-events: none;
        }

        /* ── LOGO ── */
        .logo-wrap {
          display: inline-flex;
          align-items: center;
          gap: 14px;
          text-decoration: none;
        }
        .logo-icon {
          width: 48px; height: 48px;
          border-radius: 14px;
          background: linear-gradient(135deg, var(--accent) 0%, var(--accent-2) 100%);
          display: flex; align-items: center; justify-content: center;
          box-shadow: 0 8px 24px rgba(155,109,255,0.4), inset 0 1px 0 rgba(255,255,255,0.2);
          transition: transform 0.3s var(--ease-spring), box-shadow 0.3s;
        }
        .logo-icon:hover { transform: scale(1.06) rotate(-3deg); box-shadow: 0 12px 32px rgba(155,109,255,0.55); }
        .logo-text {
          font-family: var(--font-head);
          font-size: 26px; font-weight: 800;
          background: linear-gradient(135deg, #c4a5ff 0%, #7ef0e8 100%);
          -webkit-background-clip: text; background-clip: text;
          -webkit-text-fill-color: transparent;
          letter-spacing: -0.5px;
        }

        /* ── LEFT HERO TEXT ── */
        .left-hero { position: relative; z-index: 1; }
        .left-hero h1 {
          font-family: var(--font-head);
          font-size: clamp(26px, 3.2vw, 34px);
          font-weight: 700;
          color: var(--text);
          line-height: 1.2;
          letter-spacing: -0.8px;
          margin-bottom: 16px;
        }
        .left-hero h1 span {
          background: linear-gradient(135deg, #b29fff 0%, #5ee7df 100%);
          -webkit-background-clip: text; background-clip: text;
          -webkit-text-fill-color: transparent;
        }
        .left-hero p { font-size: 14px; color: var(--muted); line-height: 1.65; max-width: 240px; }

        /* ── STAT PILLS ── */
        .stats-row { display: flex; flex-direction: column; gap: 12px; position: relative; z-index: 1; }
        .stat-pill {
          display: flex; align-items: center; gap: 14px;
          background: rgba(255,255,255,0.04);
          border: 1px solid var(--border-2);
          border-radius: var(--radius-md);
          padding: 12px 16px;
          backdrop-filter: blur(8px);
          transition: background var(--transition), border-color var(--transition), transform var(--transition);
          cursor: default;
        }
        .stat-pill:hover {
          background: rgba(155,109,255,0.08);
          border-color: rgba(155,109,255,0.25);
          transform: translateX(4px);
        }
        .stat-icon {
          width: 34px; height: 34px;
          border-radius: 9px;
          display: flex; align-items: center; justify-content: center;
          flex-shrink: 0;
        }
        .stat-icon.violet { background: rgba(155,109,255,0.18); color: #b29fff; }
        .stat-icon.cyan   { background: rgba(94,231,223,0.15);  color: #7ef0e8; }
        .stat-icon.rose   { background: rgba(255,107,157,0.15); color: #ff9ec4; }
        .stat-label { font-size: 11px; color: var(--muted); letter-spacing: 0.4px; text-transform: uppercase; }
        .stat-value { font-family: var(--font-head); font-size: 17px; font-weight: 700; color: var(--text); line-height: 1; }

        /* ── RIGHT PANEL (FORM) ── */
        .right-panel {
          flex: 1;
          padding: 52px 44px;
          background: rgba(12,13,24,0.94);
          backdrop-filter: blur(28px) saturate(1.2);
          display: flex;
          flex-direction: column;
          justify-content: center;
        }

        /* ── FORM HEADER ── */
        .form-header { margin-bottom: 36px; }
        .form-header h2 {
          font-family: var(--font-head);
          font-size: 28px; font-weight: 700;
          color: var(--text);
          letter-spacing: -0.6px;
          margin-bottom: 6px;
        }
        .form-header p { font-size: 14px; color: var(--muted); }

        /* ── ERROR BANNER ── */
        .error-banner {
          display: flex; align-items: center; gap: 10px;
          background: rgba(255,84,112,0.08);
          border: 1px solid rgba(255,84,112,0.22);
          border-radius: var(--radius-md);
          padding: 12px 14px;
          margin-bottom: 24px;
          font-size: 13px;
          color: #ff8a9e;
        }

        /* ── FIELD GROUP ── */
        .fields { display: flex; flex-direction: column; gap: 20px; margin-bottom: 24px; }
        .field { display: flex; flex-direction: column; gap: 8px; }
        .field label {
          font-size: 12.5px; font-weight: 500;
          color: rgba(232,230,240,0.6);
          letter-spacing: 0.3px;
          text-transform: uppercase;
        }

        /* ── INPUT WRAPPER ── */
        .input-wrap {
          position: relative;
          border-radius: var(--radius-md);
        }
        .input-wrap::before {
          content: "";
          position: absolute; inset: -1px;
          border-radius: calc(var(--radius-md) + 1px);
          padding: 1px;
          background: linear-gradient(135deg, transparent, transparent);
          -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
          -webkit-mask-composite: xor;
          mask-composite: exclude;
          transition: background 0.25s;
          pointer-events: none;
          opacity: 0;
        }
        .input-wrap.is-focused::before {
          background: linear-gradient(135deg, var(--accent), var(--accent-2));
          opacity: 1;
        }
        .input-wrap.has-error::before {
          background: linear-gradient(135deg, var(--danger), rgba(255,84,112,0.5));
          opacity: 1;
        }

        .field-input {
          width: 100%;
          padding: 13px 16px;
          background: rgba(255,255,255,0.04);
          border: 1px solid var(--border);
          border-radius: var(--radius-md);
          color: var(--text);
          font-family: var(--font-body);
          font-size: 14.5px;
          outline: none;
          transition: background var(--transition), border-color var(--transition), box-shadow var(--transition);
          -webkit-appearance: none;
        }
        .field-input::placeholder { color: rgba(122,120,145,0.6); }
        .field-input:focus {
          background: rgba(155,109,255,0.05);
          border-color: rgba(155,109,255,0.3);
          box-shadow: 0 0 0 4px rgba(155,109,255,0.08), inset 0 1px 0 rgba(255,255,255,0.04);
        }
        .field-input.has-error {
          border-color: rgba(255,84,112,0.4);
          background: rgba(255,84,112,0.04);
        }
        .field-input.has-error:focus {
          box-shadow: 0 0 0 4px rgba(255,84,112,0.1);
        }
        .field-input.pr { padding-right: 46px; }

        .eye-btn {
          position: absolute; right: 13px; top: 50%;
          transform: translateY(-50%);
          background: none; border: none; cursor: pointer;
          color: var(--muted); padding: 4px;
          display: flex; align-items: center;
          transition: color var(--transition);
          border-radius: 6px;
        }
        .eye-btn:hover { color: var(--text); }

        .field-error { font-size: 12px; color: #ff8a9e; margin-top: -4px; display: flex; align-items: center; gap: 5px; }

        /* ── OPTIONS ROW ── */
        .options-row {
          display: flex; align-items: center; justify-content: space-between;
          margin-bottom: 24px;
        }
        .remember-wrap { display: flex; align-items: center; gap: 9px; cursor: pointer; }
        .custom-checkbox {
          width: 17px; height: 17px;
          border-radius: 5px;
          border: 1.5px solid var(--border-2);
          background: rgba(255,255,255,0.04);
          appearance: none;
          cursor: pointer;
          position: relative;
          transition: background var(--transition), border-color var(--transition), box-shadow var(--transition);
          flex-shrink: 0;
        }
        .custom-checkbox:checked {
          background: linear-gradient(135deg, var(--accent), var(--accent-2));
          border-color: transparent;
          box-shadow: 0 0 0 3px rgba(155,109,255,0.2);
        }
        .custom-checkbox:checked::after {
          content: "✓";
          position: absolute; inset: 0;
          display: flex; align-items: center; justify-content: center;
          font-size: 10px; color: white; font-weight: 700;
        }
        .remember-label { font-size: 13px; color: var(--muted); user-select: none; }
        .forgot-link {
          font-size: 13px;
          color: var(--accent);
          text-decoration: none;
          position: relative;
          transition: color var(--transition);
        }
        .forgot-link::after {
          content: "";
          position: absolute; left: 0; bottom: -1px;
          width: 0; height: 1px;
          background: var(--accent-2);
          transition: width 0.3s var(--ease-out);
        }
        .forgot-link:hover { color: var(--accent-2); }
        .forgot-link:hover::after { width: 100%; }

        /* ── SUBMIT BTN ── */
        .submit-btn {
          width: 100%;
          padding: 14px 20px;
          border: none;
          border-radius: var(--radius-md);
          font-family: var(--font-head);
          font-size: 15px; font-weight: 600;
          letter-spacing: 0.2px;
          color: white;
          cursor: pointer;
          position: relative;
          overflow: hidden;
          transition: transform 0.2s var(--ease-spring), box-shadow 0.3s;
          background: linear-gradient(135deg, #7c3fff 0%, #3db8e0 100%);
          box-shadow: 0 8px 28px rgba(100,60,220,0.4), inset 0 1px 0 rgba(255,255,255,0.15);
          display: flex; align-items: center; justify-content: center; gap: 8px;
          margin-bottom: 24px;
        }
        .submit-btn::before {
          content: "";
          position: absolute; inset: 0;
          background: linear-gradient(135deg, rgba(255,255,255,0.12) 0%, rgba(255,255,255,0) 60%);
          border-radius: inherit;
          pointer-events: none;
        }
        .submit-btn::after {
          content: "";
          position: absolute;
          top: -50%; left: -60%;
          width: 40%; height: 200%;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.15), transparent);
          transform: skewX(-20deg);
          transition: left 0.5s var(--ease-out);
        }
        .submit-btn:hover::after { left: 130%; }
        .submit-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 14px 36px rgba(100,60,220,0.55), inset 0 1px 0 rgba(255,255,255,0.2);
        }
        .submit-btn:active { transform: translateY(0); }
        .submit-btn:disabled { opacity: 0.55; cursor: not-allowed; transform: none; }

        /* ── DIVIDER ── */
        .divider {
          display: flex; align-items: center; gap: 12px;
          margin-bottom: 20px;
        }
        .divider::before, .divider::after {
          content: ""; flex: 1;
          height: 1px;
          background: linear-gradient(90deg, transparent, var(--border), transparent);
        }
        .divider span { font-size: 11px; color: var(--muted); letter-spacing: 1.5px; text-transform: uppercase; }

        /* ── SIGN UP LINK ── */
        .signup-row { text-align: center; font-size: 13.5px; color: var(--muted); }
        .signup-row a {
          color: var(--accent);
          font-weight: 500;
          text-decoration: none;
          transition: color var(--transition);
          position: relative;
        }
        .signup-row a:hover { color: #c4a5ff; }

        /* ── BADGE ROW (BOTTOM LEFT) ── */
        .badge-row {
          display: flex; align-items: center; gap: 6px;
          margin-top: 32px;
          flex-wrap: wrap;
        }
        .badge {
          display: inline-flex; align-items: center; gap: 5px;
          padding: 5px 10px;
          border-radius: 100px;
          background: rgba(255,255,255,0.04);
          border: 1px solid var(--border);
          font-size: 11px; color: var(--muted);
          letter-spacing: 0.2px;
          transition: background var(--transition), border-color var(--transition), color var(--transition);
        }
        .badge:hover {
          background: rgba(155,109,255,0.09);
          border-color: rgba(155,109,255,0.2);
          color: #c4a5ff;
        }

        /* ── RESPONSIVE ── */
        @media (max-width: 640px) {
          .login-shell { flex-direction: column; width: calc(100vw - 24px); }
          .left-panel { width: 100%; padding: 36px 28px 32px; }
          .right-panel { padding: 36px 28px; }
          .stats-row { flex-direction: row; flex-wrap: wrap; gap: 8px; }
          .stat-pill { flex: 1; min-width: 120px; }
          .left-hero h1 { font-size: 22px; }
          .left-hero p { display: none; }
        }

        /* ── FOCUS VISIBLE ── */
        .field-input:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
        .submit-btn:focus-visible  { outline: 2px solid var(--accent-2); outline-offset: 3px; }

        /* ── SPIN ANIMATION ── */
        @keyframes spin { to { transform: rotate(360deg); } }
        .spinner { animation: spin 0.8s linear infinite; }

        /* ── FADE IN ── */
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(18px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .fade-up { animation: fadeUp 0.55s var(--ease-out) both; }
        .fade-up-1 { animation-delay: 0.05s; }
        .fade-up-2 { animation-delay: 0.12s; }
        .fade-up-3 { animation-delay: 0.19s; }
        .fade-up-4 { animation-delay: 0.26s; }
        .fade-up-5 { animation-delay: 0.33s; }

        /* scrollbar */
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(155,109,255,0.25); border-radius: 99px; }
      `}</style>

      <div className="login-root">
        <div className="bg-mesh" />
        <div className="bg-grid" />
        <div className="orb orb-1" />
        <div className="orb orb-2" />
        <div className="orb orb-3" />
        <ParticleField />

        <div className="login-shell">
          {/* ─── LEFT PANEL ─── */}
          <div className="left-panel">
            {/* Logo */}
            <div className="fade-up fade-up-1">
              <Link to="/" className="logo-wrap">
                <div className="logo-icon">
                  <Sparkles size={22} color="white" />
                </div>
                <span className="logo-text">PAK AI</span>
              </Link>
            </div>

            {/* Hero */}
            <div className="left-hero fade-up fade-up-2">
              <h1>
                Intelligence<br />
                <span>redefined</span><br />
                for you.
              </h1>
              <p>
                Pakistan's most advanced AI platform — fast, secure, and built for the future.
              </p>
            </div>

            {/* Stats */}
            <div className="stats-row fade-up fade-up-3">
              <div className="stat-pill">
                <div className="stat-icon violet"><Sparkles size={15} /></div>
                <div>
                  <div className="stat-label">Models active</div>
                  <div className="stat-value"><Counter to={12} />+</div>
                </div>
              </div>
              <div className="stat-pill">
                <div className="stat-icon cyan"><Zap size={15} /></div>
                <div>
                  <div className="stat-label">Avg response</div>
                  <div className="stat-value">&lt;0.8s</div>
                </div>
              </div>
              <div className="stat-pill">
                <div className="stat-icon rose"><Shield size={15} /></div>
                <div>
                  <div className="stat-label">Uptime</div>
                  <div className="stat-value"><Counter to={99} />%</div>
                </div>
              </div>
            </div>

            {/* Badges */}
            <div className="badge-row fade-up fade-up-4">
              <span className="badge"><Shield size={10} /> End-to-end encrypted</span>
              <span className="badge"><Zap size={10} /> Edge inference</span>
            </div>
          </div>

          {/* ─── RIGHT PANEL (FORM) ─── */}
          <div className="right-panel">
            <div className="form-header fade-up fade-up-1">
              <h2>Welcome back</h2>
              <p>Sign in to continue your AI journey</p>
            </div>

            {serverError && (
              <div className="error-banner fade-up">
                <AlertCircle size={15} />
                <span>{serverError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="fields">
                {/* Email */}
                <div className="field fade-up fade-up-2">
                  <label htmlFor="login-email">Email address</label>
                  <div className={`input-wrap ${focused === "email" ? "is-focused" : ""} ${errors.email ? "has-error" : ""}`}>
                    <input
                      id="login-email"
                      type="email"
                      name="email"
                      placeholder="you@example.com"
                      value={formData.email}
                      onChange={handleChange}
                      onFocus={() => setFocused("email")}
                      onBlur={() => setFocused("")}
                      autoComplete="email"
                      className={`field-input${errors.email ? " has-error" : ""}`}
                    />
                  </div>
                  {errors.email && <span className="field-error"><AlertCircle size={11} />{errors.email}</span>}
                </div>

                {/* Password */}
                <div className="field fade-up fade-up-3">
                  <label htmlFor="login-password">Password</label>
                  <div className={`input-wrap ${focused === "password" ? "is-focused" : ""} ${errors.password ? "has-error" : ""}`}>
                    <input
                      id="login-password"
                      type={showPassword ? "text" : "password"}
                      name="password"
                      placeholder="Enter your password"
                      value={formData.password}
                      onChange={handleChange}
                      onFocus={() => setFocused("password")}
                      onBlur={() => setFocused("")}
                      autoComplete="current-password"
                      className={`field-input pr${errors.password ? " has-error" : ""}`}
                    />
                    <button type="button" className="eye-btn" onClick={() => setShowPassword(!showPassword)} tabIndex={-1}>
                      {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                  </div>
                  {errors.password && <span className="field-error"><AlertCircle size={11} />{errors.password}</span>}
                </div>
              </div>

              {/* Options */}
              <div className="options-row fade-up fade-up-4">
                <label className="remember-wrap">
                  <input
                    type="checkbox"
                    className="custom-checkbox"
                    checked={rememberMe}
                    onChange={() => setRememberMe(!rememberMe)}
                  />
                  <span className="remember-label">Remember me</span>
                </label>
                <Link to="/forgot-password" className="forgot-link">Forgot password?</Link>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={isLoading}
                className="submit-btn fade-up fade-up-5"
              >
                {isLoading ? (
                  <>
                    <Loader2 size={18} className="spinner" />
                    Signing in…
                  </>
                ) : (
                  <>
                    Sign In
                    <ArrowRight size={16} />
                  </>
                )}
              </button>
            </form>

            <div className="divider fade-up fade-up-5">
              <span>or continue with</span>
            </div>

            <div className="fade-up fade-up-5" style={{ marginBottom: 20 }}>
              <GoogleSignInButton
                onSuccess={(data) => {
                  if (data.user && !data.user.isAccountVerified) {
                    navigate("/verify-email");
                  } else {
                    navigate("/");
                  }
                }}
                onError={(msg) => setServerError(msg)}
              />
            </div>

            <p className="signup-row fade-up fade-up-5">
              Don't have an account?{" "}
              <Link to="/signup">Create one →</Link>
            </p>
          </div>
        </div>
      </div>
    </>
  );
};

export default Login;