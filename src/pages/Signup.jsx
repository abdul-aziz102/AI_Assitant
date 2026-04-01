import React, { useState, useEffect, useRef } from "react";
import {
  Eye, EyeOff, Loader2, CheckCircle, AlertCircle,
  Sparkles, Zap, Shield, ArrowRight, User, Lock, Mail, Check
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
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
    const particles = Array.from({ length: 55 }, () => ({
      x: Math.random() * canvas.width, y: Math.random() * canvas.height,
      r: Math.random() * 1.2 + 0.3,
      dx: (Math.random() - 0.5) * 0.28, dy: (Math.random() - 0.5) * 0.28,
      opacity: Math.random() * 0.45 + 0.08,
    }));
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p) => {
        p.x += p.dx; p.y += p.dy;
        if (p.x < 0 || p.x > canvas.width) p.dx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.dy *= -1;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(94,231,223,${p.opacity})`; ctx.fill();
      });
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dist = Math.hypot(particles[i].x - particles[j].x, particles[i].y - particles[j].y);
          if (dist < 115) {
            ctx.beginPath(); ctx.moveTo(particles[i].x, particles[i].y); ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = `rgba(94,231,223,${0.065 * (1 - dist / 115)})`; ctx.lineWidth = 0.5; ctx.stroke();
          }
        }
      }
      animId = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(animId); window.removeEventListener("resize", resize); };
  }, []);
  return <canvas ref={canvasRef} className="sg-canvas" />;
};

/* ─────────────────────────────────────────────
   Password Strength Meter
───────────────────────────────────────────── */
const StrengthMeter = ({ password }) => {
  const checks = [
    { label: "8+ characters", pass: password.length >= 8 },
    { label: "Letter", pass: /[A-Za-z]/.test(password) },
    { label: "Number", pass: /\d/.test(password) },
    { label: "Special char", pass: /[@$!%*#?&]/.test(password) },
  ];
  const score = checks.filter(c => c.pass).length;
  const colors = ["", "#ff5470", "#ffb340", "#3db8e0", "#2dd4a0"];
  const labels = ["", "Weak", "Fair", "Good", "Strong"];
  if (!password) return null;
  return (
    <div className="sg-strength">
      <div className="sg-strength-bars">
        {[1,2,3,4].map(i => (
          <div key={i} className="sg-strength-bar" style={{ background: i <= score ? colors[score] : "rgba(255,255,255,0.07)", boxShadow: i <= score ? `0 0 6px ${colors[score]}55` : "none" }} />
        ))}
      </div>
      <div className="sg-strength-row">
        <span className="sg-strength-label" style={{ color: colors[score] }}>{labels[score]}</span>
        <div className="sg-checks">
          {checks.map((c, i) => (
            <span key={i} className={`sg-check ${c.pass ? "pass" : ""}`}>
              <Check size={9} />{c.label}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};

/* ─────────────────────────────────────────────
   Success Screen
───────────────────────────────────────────── */
const SuccessScreen = () => (
  <div className="sg-success">
    <div className="sg-success-ring">
      <div className="sg-success-icon-wrap">
        <CheckCircle size={38} />
      </div>
    </div>
    <h3 className="sg-success-title">Account Created!</h3>
    <p className="sg-success-sub">You're all set. Redirecting to your workspace…</p>
    <div className="sg-success-loader">
      <Loader2 size={20} className="sg-spinner" />
    </div>
  </div>
);

/* ─────────────────────────────────────────────
   Main Signup Component
───────────────────────────────────────────── */
const Signup = () => {
  const [formData, setFormData] = useState({ name: "", email: "", password: "", confirmPassword: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [serverError, setServerError] = useState("");
  const [focused, setFocused] = useState("");
  const navigate = useNavigate();
  const { signup } = useAuth();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    if (errors[name]) setErrors({ ...errors, [name]: "" });
    if (serverError) setServerError("");
  };

  const validateForm = () => {
    const newErrors = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@$!%*#?&]{8,}$/;
    if (!formData.name.trim()) newErrors.name = "Full name is required";
    if (!formData.email.trim()) newErrors.email = "Email is required";
    else if (!emailRegex.test(formData.email)) newErrors.email = "Please enter a valid email";
    if (!formData.password) newErrors.password = "Password is required";
    else if (!passwordRegex.test(formData.password)) newErrors.password = "Min 8 chars with at least one letter and one number";
    if (formData.password !== formData.confirmPassword) newErrors.confirmPassword = "Passwords do not match";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    setIsLoading(true);
    setServerError("");
    try {
      const data = await signup(formData.name, formData.email, formData.password);
      if (data.success) { setSuccess(true); setTimeout(() => navigate("/verify-email"), 2000); }
      else setServerError(data.message || "Signup failed.");
    } catch (err) {
      setServerError(err.response?.data?.message || "Signup failed. Please try again.");
    } finally { setIsLoading(false); }
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=DM+Sans:ital,wght@0,300;0,400;0,500;1,300&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        :root {
          --ink:        #0b0c14;
          --ink-2:      #0d0f1e;
          --surface:    rgba(255,255,255,0.034);
          --surface-2:  rgba(255,255,255,0.06);
          --border:     rgba(255,255,255,0.07);
          --border-2:   rgba(255,255,255,0.12);
          --text:       #e8e6f0;
          --muted:      #7a7891;
          --accent:     #3db8e0;
          --accent-v:   #9b6dff;
          --accent-2:   #5ee7df;
          --danger:     #ff5470;
          --success:    #2dd4a0;
          --font-head:  'Syne', sans-serif;
          --font-body:  'DM Sans', sans-serif;
          --radius-md:  14px;
          --radius-lg:  22px;
          --radius-xl:  32px;
          --ease-out:   cubic-bezier(0.22,1,0.36,1);
          --ease-spring:cubic-bezier(0.34,1.56,0.64,1);
          --transition: 0.22s var(--ease-out);
        }

        /* ── PAGE ── */
        .sg-root {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          background: var(--ink);
          font-family: var(--font-body);
          position: relative;
          overflow: hidden;
          padding: 24px 0;
        }

        /* ── BG LAYERS ── */
        .sg-bg-mesh {
          position: absolute; inset: 0; z-index: 0;
          background:
            radial-gradient(ellipse 70% 55% at 80% 15%, rgba(40,180,200,0.15) 0%, transparent 60%),
            radial-gradient(ellipse 60% 50% at 15% 80%, rgba(100,60,200,0.14) 0%, transparent 55%),
            radial-gradient(ellipse 45% 55% at 50% 50%, rgba(60,190,220,0.06) 0%, transparent 65%),
            linear-gradient(145deg, #090a13 0%, #0d0e1f 50%, #08101a 100%);
        }
        .sg-bg-mesh::after {
          content: ""; position: absolute; inset: 0; opacity: 0.028;
          background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='300' height='300' filter='url(%23n)'/%3E%3C/svg%3E");
          pointer-events: none;
        }
        .sg-bg-grid {
          position: absolute; inset: 0; z-index: 0;
          background-image: linear-gradient(rgba(255,255,255,0.022) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.022) 1px, transparent 1px);
          background-size: 72px 72px;
          -webkit-mask-image: radial-gradient(ellipse 72% 72% at 50% 50%, black 25%, transparent 75%);
          mask-image: radial-gradient(ellipse 72% 72% at 50% 50%, black 25%, transparent 75%);
        }
        .sg-orb { position: absolute; border-radius: 50%; filter: blur(90px); pointer-events: none; animation: sg-pulse 9s ease-in-out infinite; }
        .sg-orb-1 { width: 400px; height: 400px; top: -100px; right: -100px; background: radial-gradient(circle, rgba(40,180,220,0.2) 0%, transparent 70%); animation-delay: 0s; }
        .sg-orb-2 { width: 380px; height: 380px; bottom: -80px; left: -80px;  background: radial-gradient(circle, rgba(120,70,255,0.18) 0%, transparent 70%); animation-delay: -5s; }
        .sg-orb-3 { width: 240px; height: 240px; top: 40%; left: 25%;          background: radial-gradient(circle, rgba(40,212,160,0.1) 0%, transparent 70%); animation-delay: -8s; }
        @keyframes sg-pulse { 0%,100%{transform:scale(1) translateY(0);opacity:.7} 50%{transform:scale(1.14) translateY(-18px);opacity:1} }
        .sg-canvas { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 0; }

        /* ── SHELL ── */
        .sg-shell {
          position: relative; z-index: 10;
          display: flex;
          width: min(920px, calc(100vw - 32px));
          border-radius: var(--radius-xl);
          overflow: hidden;
          box-shadow: 0 40px 100px rgba(0,0,0,0.65), 0 0 0 1px var(--border), inset 0 1px 0 rgba(255,255,255,0.055);
        }

        /* ── LEFT PANEL ── */
        .sg-left {
          width: 40%;
          padding: 52px 38px;
          background: linear-gradient(155deg, rgba(20,80,120,0.28) 0%, rgba(14,16,32,0.96) 55%, rgba(50,30,100,0.18) 100%);
          backdrop-filter: blur(24px) saturate(1.5);
          border-right: 1px solid var(--border);
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          position: relative;
          overflow: hidden;
        }
        .sg-left::before {
          content: ""; position: absolute; top: -70px; right: -50px;
          width: 240px; height: 240px;
          background: radial-gradient(circle, rgba(40,190,220,0.22) 0%, transparent 65%);
          filter: blur(40px); pointer-events: none;
        }
        .sg-left::after {
          content: ""; position: absolute; bottom: -50px; left: -40px;
          width: 200px; height: 200px;
          background: radial-gradient(circle, rgba(155,109,255,0.18) 0%, transparent 65%);
          filter: blur(40px); pointer-events: none;
        }

        /* ── LOGO ── */
        .sg-logo { display: inline-flex; align-items: center; gap: 14px; text-decoration: none; }
        .sg-logo-icon {
          width: 48px; height: 48px; border-radius: 14px;
          background: linear-gradient(135deg, var(--accent) 0%, var(--accent-v) 100%);
          display: flex; align-items: center; justify-content: center;
          box-shadow: 0 8px 24px rgba(61,184,224,0.4), inset 0 1px 0 rgba(255,255,255,0.2);
          transition: transform 0.3s var(--ease-spring), box-shadow 0.3s;
        }
        .sg-logo-icon:hover { transform: scale(1.06) rotate(3deg); box-shadow: 0 12px 32px rgba(61,184,224,0.55); }
        .sg-logo-text {
          font-family: var(--font-head); font-size: 26px; font-weight: 800;
          background: linear-gradient(135deg, #7ef0e8 0%, #c4a5ff 100%);
          -webkit-background-clip: text; background-clip: text; -webkit-text-fill-color: transparent;
          letter-spacing: -0.5px;
        }

        /* ── LEFT HERO ── */
        .sg-hero { position: relative; z-index: 1; }
        .sg-hero h1 {
          font-family: var(--font-head); font-size: clamp(24px, 3vw, 32px); font-weight: 700;
          color: var(--text); line-height: 1.22; letter-spacing: -0.7px; margin-bottom: 14px;
        }
        .sg-hero h1 span {
          background: linear-gradient(135deg, #5ee7df 0%, #b29fff 100%);
          -webkit-background-clip: text; background-clip: text; -webkit-text-fill-color: transparent;
        }
        .sg-hero p { font-size: 13.5px; color: var(--muted); line-height: 1.65; max-width: 230px; }

        /* ── FEATURE LIST ── */
        .sg-features { display: flex; flex-direction: column; gap: 10px; position: relative; z-index: 1; }
        .sg-feature {
          display: flex; align-items: flex-start; gap: 12px;
          padding: 13px 15px;
          background: rgba(255,255,255,0.035);
          border: 1px solid var(--border-2);
          border-radius: var(--radius-md);
          transition: background var(--transition), border-color var(--transition), transform var(--transition);
          cursor: default;
        }
        .sg-feature:hover { background: rgba(61,184,224,0.07); border-color: rgba(61,184,224,0.22); transform: translateX(4px); }
        .sg-feature-dot {
          width: 32px; height: 32px; border-radius: 9px;
          display: flex; align-items: center; justify-content: center; flex-shrink: 0;
        }
        .sg-feature-dot.cyan   { background: rgba(61,184,224,0.16); color: #7ef0e8; }
        .sg-feature-dot.violet { background: rgba(155,109,255,0.16); color: #c4a5ff; }
        .sg-feature-dot.green  { background: rgba(45,212,160,0.16);  color: #6fedc8; }
        .sg-feature-title { font-size: 13px; font-weight: 500; color: var(--text); margin-bottom: 2px; }
        .sg-feature-sub { font-size: 11.5px; color: var(--muted); line-height: 1.4; }

        /* ── BADGE ROW ── */
        .sg-badges { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; position: relative; z-index: 1; }
        .sg-badge {
          display: inline-flex; align-items: center; gap: 5px;
          padding: 5px 10px; border-radius: 100px;
          background: rgba(255,255,255,0.04); border: 1px solid var(--border);
          font-size: 11px; color: var(--muted); letter-spacing: 0.2px;
          transition: background var(--transition), border-color var(--transition), color var(--transition);
        }
        .sg-badge:hover { background: rgba(61,184,224,0.09); border-color: rgba(61,184,224,0.22); color: #7ef0e8; }

        /* ── RIGHT PANEL ── */
        .sg-right {
          flex: 1;
          padding: 48px 44px;
          background: rgba(11,12,22,0.95);
          backdrop-filter: blur(28px) saturate(1.2);
          display: flex; flex-direction: column; justify-content: center;
          overflow-y: auto;
        }

        /* ── FORM HEADER ── */
        .sg-form-header { margin-bottom: 28px; }
        .sg-form-header h2 {
          font-family: var(--font-head); font-size: 26px; font-weight: 700;
          color: var(--text); letter-spacing: -0.6px; margin-bottom: 5px;
        }
        .sg-form-header p { font-size: 13.5px; color: var(--muted); }

        /* ── STEPS INDICATOR ── */
        .sg-steps { display: flex; align-items: center; gap: 6px; margin-bottom: 28px; }
        .sg-step { display: flex; align-items: center; gap: 6px; }
        .sg-step-dot {
          width: 26px; height: 26px; border-radius: 50%;
          display: flex; align-items: center; justify-content: center;
          font-family: var(--font-head); font-size: 11px; font-weight: 700;
          border: 1.5px solid var(--border-2);
          background: rgba(255,255,255,0.04); color: var(--muted);
          transition: all 0.3s;
        }
        .sg-step-dot.active {
          background: linear-gradient(135deg, var(--accent), var(--accent-v));
          border-color: transparent; color: white;
          box-shadow: 0 0 12px rgba(61,184,224,0.4);
        }
        .sg-step-dot.done {
          background: rgba(45,212,160,0.18); border-color: rgba(45,212,160,0.3); color: #6fedc8;
        }
        .sg-step-label { font-size: 11px; color: var(--muted); }
        .sg-step-line { flex: 1; height: 1px; background: var(--border); }

        /* ── ERROR BANNER ── */
        .sg-error {
          display: flex; align-items: center; gap: 10px;
          background: rgba(255,84,112,0.08); border: 1px solid rgba(255,84,112,0.22);
          border-radius: var(--radius-md); padding: 12px 14px;
          margin-bottom: 20px; font-size: 13px; color: #ff8a9e;
        }

        /* ── FIELD ROW (2-col) ── */
        .sg-fields { display: flex; flex-direction: column; gap: 16px; }
        .sg-field { display: flex; flex-direction: column; gap: 7px; }
        .sg-label {
          font-size: 11.5px; font-weight: 500; color: rgba(232,230,240,0.55);
          letter-spacing: 0.4px; text-transform: uppercase;
        }

        /* ── INPUT WRAP ── */
        .sg-input-wrap { position: relative; border-radius: var(--radius-md); }
        .sg-input-wrap::before {
          content: ""; position: absolute; inset: -1px;
          border-radius: calc(var(--radius-md) + 1px);
          padding: 1px;
          background: linear-gradient(135deg, transparent, transparent);
          -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
          -webkit-mask-composite: xor; mask-composite: exclude;
          transition: background 0.25s, opacity 0.25s;
          pointer-events: none; opacity: 0;
        }
        .sg-input-wrap.is-focused::before { background: linear-gradient(135deg, var(--accent), var(--accent-v)); opacity: 1; }
        .sg-input-wrap.has-error::before  { background: linear-gradient(135deg, var(--danger), rgba(255,84,112,0.5)); opacity: 1; }

        .sg-input {
          width: 100%; padding: 12px 16px;
          background: rgba(255,255,255,0.04); border: 1px solid var(--border);
          border-radius: var(--radius-md);
          color: var(--text); font-family: var(--font-body); font-size: 14px;
          outline: none; -webkit-appearance: none;
          transition: background var(--transition), border-color var(--transition), box-shadow var(--transition);
        }
        .sg-input::placeholder { color: rgba(122,120,145,0.55); }
        .sg-input:focus {
          background: rgba(61,184,224,0.045);
          border-color: rgba(61,184,224,0.28);
          box-shadow: 0 0 0 4px rgba(61,184,224,0.08), inset 0 1px 0 rgba(255,255,255,0.04);
        }
        .sg-input.has-error { border-color: rgba(255,84,112,0.38); background: rgba(255,84,112,0.04); }
        .sg-input.has-error:focus { box-shadow: 0 0 0 4px rgba(255,84,112,0.1); }
        .sg-input.pr { padding-right: 46px; }

        .sg-eye {
          position: absolute; right: 13px; top: 50%; transform: translateY(-50%);
          background: none; border: none; cursor: pointer; color: var(--muted); padding: 4px;
          display: flex; align-items: center; border-radius: 6px;
          transition: color var(--transition);
        }
        .sg-eye:hover { color: var(--text); }

        .sg-field-error { font-size: 12px; color: #ff8a9e; display: flex; align-items: center; gap: 5px; margin-top: -3px; }

        /* ── STRENGTH METER ── */
        .sg-strength { margin-top: 4px; }
        .sg-strength-bars { display: flex; gap: 4px; margin-bottom: 8px; }
        .sg-strength-bar {
          flex: 1; height: 3px; border-radius: 99px;
          transition: background 0.3s, box-shadow 0.3s;
        }
        .sg-strength-row { display: flex; align-items: center; justify-content: space-between; }
        .sg-strength-label { font-size: 11px; font-weight: 600; letter-spacing: 0.3px; text-transform: uppercase; }
        .sg-checks { display: flex; gap: 8px; flex-wrap: wrap; }
        .sg-check {
          display: inline-flex; align-items: center; gap: 3px;
          font-size: 10.5px; color: var(--muted);
          transition: color 0.2s;
        }
        .sg-check.pass { color: var(--success); }

        /* ── SUBMIT BTN ── */
        .sg-submit {
          width: 100%; padding: 14px 20px; margin-top: 8px;
          border: none; border-radius: var(--radius-md);
          font-family: var(--font-head); font-size: 15px; font-weight: 600; letter-spacing: 0.2px;
          color: white; cursor: pointer; position: relative; overflow: hidden;
          background: linear-gradient(135deg, #1aa3c8 0%, #7c3fff 100%);
          box-shadow: 0 8px 28px rgba(40,160,210,0.38), inset 0 1px 0 rgba(255,255,255,0.15);
          display: flex; align-items: center; justify-content: center; gap: 9px;
          transition: transform 0.2s var(--ease-spring), box-shadow 0.3s;
        }
        .sg-submit::before {
          content: ""; position: absolute; inset: 0;
          background: linear-gradient(135deg, rgba(255,255,255,0.12) 0%, rgba(255,255,255,0) 55%);
          border-radius: inherit; pointer-events: none;
        }
        .sg-submit::after {
          content: ""; position: absolute;
          top: -50%; left: -60%; width: 40%; height: 200%;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.14), transparent);
          transform: skewX(-20deg); transition: left 0.5s var(--ease-out);
        }
        .sg-submit:hover::after { left: 130%; }
        .sg-submit:hover { transform: translateY(-2px); box-shadow: 0 14px 36px rgba(40,160,210,0.52), inset 0 1px 0 rgba(255,255,255,0.2); }
        .sg-submit:active { transform: translateY(0); }
        .sg-submit:disabled { opacity: 0.5; cursor: not-allowed; transform: none; }

        /* ── DIVIDER ── */
        .sg-divider { display: flex; align-items: center; gap: 12px; margin: 20px 0 16px; }
        .sg-divider::before, .sg-divider::after { content: ""; flex: 1; height: 1px; background: linear-gradient(90deg, transparent, var(--border), transparent); }
        .sg-divider span { font-size: 11px; color: var(--muted); letter-spacing: 1.5px; text-transform: uppercase; }

        /* ── SIGNIN ROW ── */
        .sg-signin-row { text-align: center; font-size: 13.5px; color: var(--muted); }
        .sg-signin-row a { color: var(--accent); font-weight: 500; text-decoration: none; transition: color var(--transition); position: relative; }
        .sg-signin-row a::after { content: ""; position: absolute; left: 0; bottom: -1px; width: 0; height: 1px; background: var(--accent-2); transition: width 0.3s var(--ease-out); }
        .sg-signin-row a:hover { color: var(--accent-2); }
        .sg-signin-row a:hover::after { width: 100%; }

        /* ── SUCCESS SCREEN ── */
        .sg-success { display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 48px 24px; text-align: center; }
        .sg-success-ring {
          width: 90px; height: 90px; border-radius: 50%; margin-bottom: 24px;
          background: rgba(45,212,160,0.1); border: 1.5px solid rgba(45,212,160,0.25);
          display: flex; align-items: center; justify-content: center;
          animation: sg-ring-pulse 2s ease-in-out infinite;
          color: var(--success);
        }
        .sg-success-icon-wrap { display: flex; align-items: center; justify-content: center; }
        @keyframes sg-ring-pulse { 0%,100%{box-shadow:0 0 0 0 rgba(45,212,160,0.25)} 50%{box-shadow:0 0 0 16px rgba(45,212,160,0)} }
        .sg-success-title { font-family: var(--font-head); font-size: 24px; font-weight: 700; color: var(--text); margin-bottom: 8px; }
        .sg-success-sub   { font-size: 14px; color: var(--muted); }
        .sg-success-loader { margin-top: 24px; color: var(--accent); display: flex; justify-content: center; }
        .sg-spinner { animation: sg-spin 0.75s linear infinite; }
        @keyframes sg-spin { to { transform: rotate(360deg); } }

        /* ── FADE ANIMATIONS ── */
        @keyframes sg-fadeUp { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
        .sg-fu { animation: sg-fadeUp 0.5s var(--ease-out) both; }
        .sg-fu-1 { animation-delay: 0.04s; }
        .sg-fu-2 { animation-delay: 0.10s; }
        .sg-fu-3 { animation-delay: 0.16s; }
        .sg-fu-4 { animation-delay: 0.22s; }
        .sg-fu-5 { animation-delay: 0.28s; }
        .sg-fu-6 { animation-delay: 0.34s; }

        /* ── CUSTOM CHECKBOX ── */
        .sg-terms { display: flex; align-items: flex-start; gap: 10px; margin-top: 4px; }
        .sg-terms-check {
          width: 17px; height: 17px; border-radius: 5px; flex-shrink: 0; margin-top: 1px;
          border: 1.5px solid var(--border-2); background: rgba(255,255,255,0.04);
          appearance: none; cursor: pointer;
          transition: background var(--transition), border-color var(--transition), box-shadow var(--transition);
          position: relative;
        }
        .sg-terms-check:checked {
          background: linear-gradient(135deg, var(--accent), var(--accent-v));
          border-color: transparent; box-shadow: 0 0 0 3px rgba(61,184,224,0.18);
        }
        .sg-terms-check:checked::after {
          content: "✓"; position: absolute; inset: 0;
          display: flex; align-items: center; justify-content: center;
          font-size: 10px; color: white; font-weight: 700;
        }
        .sg-terms-label { font-size: 12.5px; color: var(--muted); line-height: 1.5; }
        .sg-terms-label a { color: var(--accent); text-decoration: none; }
        .sg-terms-label a:hover { text-decoration: underline; }

        /* ── RESPONSIVE ── */
        @media (max-width: 680px) {
          .sg-shell { flex-direction: column; width: calc(100vw - 24px); }
          .sg-left  { width: 100%; padding: 36px 28px 28px; }
          .sg-right { padding: 32px 28px; }
          .sg-features { flex-direction: row; flex-wrap: wrap; }
          .sg-feature { flex: 1; min-width: 140px; }
          .sg-feature-sub { display: none; }
          .sg-hero p { display: none; }
          .sg-hero h1 { font-size: 22px; }
        }

        ::-webkit-scrollbar { width: 5px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(61,184,224,0.22); border-radius: 99px; }
      `}</style>

      <div className="sg-root">
        <div className="sg-bg-mesh" />
        <div className="sg-bg-grid" />
        <div className="sg-orb sg-orb-1" />
        <div className="sg-orb sg-orb-2" />
        <div className="sg-orb sg-orb-3" />
        <ParticleField />

        <div className="sg-shell">

          {/* ─── LEFT PANEL ─── */}
          <div className="sg-left">
            <div className="sg-fu sg-fu-1">
              <Link to="/" className="sg-logo">
                <div className="sg-logo-icon"><Sparkles size={22} color="white" /></div>
                <span className="sg-logo-text">PAK AI</span>
              </Link>
            </div>

            <div className="sg-hero sg-fu sg-fu-2">
              <h1>Join the<br /><span>next wave</span><br />of AI.</h1>
              <p>Get full access to Pakistan's most advanced AI platform in under 60 seconds.</p>
            </div>

            <div className="sg-features sg-fu sg-fu-3">
              <div className="sg-feature">
                <div className="sg-feature-dot cyan"><Zap size={14} /></div>
                <div>
                  <div className="sg-feature-title">Blazing Fast</div>
                  <div className="sg-feature-sub">Sub-second responses via edge inference</div>
                </div>
              </div>
              <div className="sg-feature">
                <div className="sg-feature-dot violet"><Sparkles size={14} /></div>
                <div>
                  <div className="sg-feature-title">12+ AI Models</div>
                  <div className="sg-feature-sub">Switch between state-of-the-art models</div>
                </div>
              </div>
              <div className="sg-feature">
                <div className="sg-feature-dot green"><Shield size={14} /></div>
                <div>
                  <div className="sg-feature-title">End-to-End Secure</div>
                  <div className="sg-feature-sub">Your data, fully encrypted at rest</div>
                </div>
              </div>
            </div>

            <div className="sg-badges sg-fu sg-fu-4">
              <span className="sg-badge"><Shield size={10} /> SOC 2 ready</span>
              <span className="sg-badge"><Zap size={10} /> 99% uptime</span>
            </div>
          </div>

          {/* ─── RIGHT PANEL ─── */}
          <div className="sg-right">
            {success ? (
              <SuccessScreen />
            ) : (
              <>
                <div className="sg-form-header sg-fu sg-fu-1">
                  <h2>Create your account</h2>
                  <p>Start chatting with AI in seconds — it's free</p>
                </div>

                {serverError && (
                  <div className="sg-error sg-fu">
                    <AlertCircle size={15} /><span>{serverError}</span>
                  </div>
                )}

                <form onSubmit={handleSubmit}>
                  <div className="sg-fields">
                    {/* Name */}
                    <div className={`sg-field sg-fu sg-fu-2`}>
                      <label className="sg-label">Full Name</label>
                      <div className={`sg-input-wrap ${focused === "name" ? "is-focused" : ""} ${errors.name ? "has-error" : ""}`}>
                        <input
                          type="text" name="name" placeholder="Your full name"
                          value={formData.name} onChange={handleChange}
                          onFocus={() => setFocused("name")} onBlur={() => setFocused("")}
                          autoComplete="name"
                          className={`sg-input${errors.name ? " has-error" : ""}`}
                        />
                      </div>
                      {errors.name && <span className="sg-field-error"><AlertCircle size={11} />{errors.name}</span>}
                    </div>

                    {/* Email */}
                    <div className="sg-field sg-fu sg-fu-3">
                      <label className="sg-label">Email Address</label>
                      <div className={`sg-input-wrap ${focused === "email" ? "is-focused" : ""} ${errors.email ? "has-error" : ""}`}>
                        <input
                          type="email" name="email" placeholder="you@example.com"
                          value={formData.email} onChange={handleChange}
                          onFocus={() => setFocused("email")} onBlur={() => setFocused("")}
                          autoComplete="email"
                          className={`sg-input${errors.email ? " has-error" : ""}`}
                        />
                      </div>
                      {errors.email && <span className="sg-field-error"><AlertCircle size={11} />{errors.email}</span>}
                    </div>

                    {/* Password */}
                    <div className="sg-field sg-fu sg-fu-4">
                      <label className="sg-label">Password</label>
                      <div className={`sg-input-wrap ${focused === "password" ? "is-focused" : ""} ${errors.password ? "has-error" : ""}`}>
                        <input
                          type={showPassword ? "text" : "password"} name="password"
                          placeholder="Min 8 chars, letter + number"
                          value={formData.password} onChange={handleChange}
                          onFocus={() => setFocused("password")} onBlur={() => setFocused("")}
                          autoComplete="new-password"
                          className={`sg-input pr${errors.password ? " has-error" : ""}`}
                        />
                        <button type="button" className="sg-eye" onClick={() => setShowPassword(!showPassword)} tabIndex={-1}>
                          {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                      </div>
                      {errors.password && <span className="sg-field-error"><AlertCircle size={11} />{errors.password}</span>}
                      <StrengthMeter password={formData.password} />
                    </div>

                    {/* Confirm Password */}
                    <div className="sg-field sg-fu sg-fu-5">
                      <label className="sg-label">Confirm Password</label>
                      <div className={`sg-input-wrap ${focused === "confirmPassword" ? "is-focused" : ""} ${errors.confirmPassword ? "has-error" : ""}`}>
                        <input
                          type={showConfirmPassword ? "text" : "password"} name="confirmPassword"
                          placeholder="Re-enter your password"
                          value={formData.confirmPassword} onChange={handleChange}
                          onFocus={() => setFocused("confirmPassword")} onBlur={() => setFocused("")}
                          autoComplete="new-password"
                          className={`sg-input pr${errors.confirmPassword ? " has-error" : ""}`}
                        />
                        <button type="button" className="sg-eye" onClick={() => setShowConfirmPassword(!showConfirmPassword)} tabIndex={-1}>
                          {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                      </div>
                      {errors.confirmPassword && <span className="sg-field-error"><AlertCircle size={11} />{errors.confirmPassword}</span>}
                    </div>
                  </div>

                  <button type="submit" disabled={isLoading} className="sg-submit sg-fu sg-fu-6">
                    {isLoading ? (
                      <><Loader2 size={18} className="sg-spinner" />Creating account…</>
                    ) : (
                      <>Create Account<ArrowRight size={16} /></>
                    )}
                  </button>
                </form>

                <div className="sg-divider sg-fu sg-fu-6"><span>or continue with</span></div>
                <div className="sg-fu sg-fu-6" style={{ marginBottom: 16 }}>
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
                <p className="sg-signin-row sg-fu sg-fu-6">
                  Already have an account? <Link to="/login">Sign in →</Link>
                </p>
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default Signup;