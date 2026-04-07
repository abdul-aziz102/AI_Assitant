import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Sparkles, Menu, X, LogOut, ChevronDown, Plus } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const Navbar = ({ isSidebarOpen, toggleSidebar, startNewChat }) => {
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (isProfileOpen && !e.target.closest(".nb-profile-menu")) setIsProfileOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isProfileOpen]);

  const handleLogout = async () => {
    await logout();
    setIsProfileOpen(false);
    navigate("/login");
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=DM+Sans:wght@400;500&display=swap');

        :root {
          --nb-h: 56px;
          --accent:   #9b6dff;
          --accent-2: #3db8e0;
          --border:   rgba(255,255,255,0.07);
          --text:     #e8e6f0;
          --muted:    #7a7891;
          --ink:      #0b0c14;
          --ease-out: cubic-bezier(0.22,1,0.36,1);
        }

        /* ── NAVBAR SHELL ── */
        .nb-root {
          position: fixed; top: 0; left: 0; right: 0; z-index: 50;
          height: var(--nb-h);
          display: flex; align-items: center; justify-content: space-between;
          padding: 0 16px;
          transition: background 0.3s, box-shadow 0.3s, border-color 0.3s;
          font-family: 'DM Sans', sans-serif;
        }
        .nb-root.scrolled {
          background: rgba(11,12,20,0.88);
          backdrop-filter: blur(20px) saturate(1.6);
          border-bottom: 1px solid var(--border);
          box-shadow: 0 1px 32px rgba(0,0,0,0.4);
        }
        .nb-root.flat {
          background: rgba(11,12,20,0.6);
          backdrop-filter: blur(16px);
          border-bottom: 1px solid transparent;
        }

        /* ── LEFT ── */
        .nb-left { display: flex; align-items: center; gap: 10px; }

        .nb-menu-btn {
          display: none;
          padding: 7px; border: none; cursor: pointer;
          border-radius: 10px; background: transparent;
          color: var(--muted);
          transition: color 0.2s, background 0.2s;
        }
        @media (max-width: 767px) { .nb-menu-btn { display: flex; align-items: center; justify-content: center; } }
        .nb-menu-btn:hover { color: var(--text); background: rgba(255,255,255,0.06); }

        /* ── LOGO ── */
        .nb-logo {
          display: inline-flex; align-items: center; gap: 10px;
          text-decoration: none;
        }
        .nb-logo-icon {
          width: 32px; height: 32px; border-radius: 10px;
          background: linear-gradient(135deg, var(--accent) 0%, var(--accent-2) 100%);
          display: flex; align-items: center; justify-content: center;
          box-shadow: 0 4px 14px rgba(155,109,255,0.35);
          transition: transform 0.3s cubic-bezier(0.34,1.56,0.64,1), box-shadow 0.3s;
          flex-shrink: 0;
        }
        .nb-logo:hover .nb-logo-icon { transform: rotate(-8deg) scale(1.08); box-shadow: 0 6px 20px rgba(155,109,255,0.5); }
        .nb-logo-text {
          font-family: 'Syne', sans-serif; font-size: 17px; font-weight: 800;
          background: linear-gradient(135deg, #c4a5ff 0%, #7ef0e8 100%);
          -webkit-background-clip: text; background-clip: text; -webkit-text-fill-color: transparent;
          letter-spacing: -0.3px;
        }
        .nb-beta {
          display: none; font-size: 9px; font-weight: 600; letter-spacing: 1px;
          padding: 2px 6px; border-radius: 5px;
          background: rgba(155,109,255,0.12); color: #b29fff;
          border: 1px solid rgba(155,109,255,0.2);
          text-transform: uppercase;
        }
        @media (min-width: 480px) { .nb-beta { display: inline-flex; } }

        /* ── RIGHT ── */
        .nb-right { display: flex; align-items: center; gap: 8px; }

        /* ── PROFILE BTN ── */
        .nb-profile-menu { position: relative; }
        .nb-profile-btn {
          display: flex; align-items: center; gap: 8px;
          padding: 5px 8px 5px 5px;
          background: rgba(255,255,255,0.04); border: 1px solid var(--border);
          border-radius: 12px; cursor: pointer;
          transition: background 0.2s, border-color 0.2s;
        }
        .nb-profile-btn:hover { background: rgba(255,255,255,0.07); border-color: rgba(255,255,255,0.11); }
        .nb-avatar {
          width: 26px; height: 26px; border-radius: 8px;
          background: linear-gradient(135deg, var(--accent) 0%, var(--accent-2) 100%);
          display: flex; align-items: center; justify-content: center;
          font-family: 'Syne', sans-serif; font-size: 11px; font-weight: 700; color: white;
          box-shadow: 0 2px 8px rgba(155,109,255,0.3);
          flex-shrink: 0;
        }
        .nb-username {
          display: none; font-size: 13px; font-weight: 500; color: var(--text);
          max-width: 100px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
        }
        @media (min-width: 480px) { .nb-username { display: block; } }
        .nb-chevron { color: var(--muted); transition: transform 0.25s; }
        .nb-chevron.open { transform: rotate(180deg); }

        /* ── DROPDOWN ── */
        .nb-dropdown {
          position: absolute; right: 0; top: calc(100% + 8px);
          width: 220px;
          background: rgba(14,15,28,0.97);
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 16px;
          box-shadow: 0 24px 60px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.03);
          overflow: hidden;
          backdrop-filter: blur(20px);
        }
        .nb-dropdown-header {
          padding: 14px 16px;
          border-bottom: 1px solid rgba(255,255,255,0.05);
          background: rgba(155,109,255,0.04);
        }
        .nb-dropdown-name { font-size: 13.5px; font-weight: 600; color: var(--text); }
        .nb-dropdown-email { font-size: 11.5px; color: var(--muted); margin-top: 2px; }
        .nb-dropdown-body { padding: 6px; }
        .nb-dropdown-item {
          display: flex; align-items: center; gap: 10px;
          width: 100%; padding: 9px 10px;
          border: none; background: transparent; cursor: pointer;
          border-radius: 10px; font-size: 13px; font-family: 'DM Sans', sans-serif;
          transition: background 0.15s, color 0.15s;
          text-align: left;
        }
        .nb-dropdown-item.danger { color: #ff8a9e; }
        .nb-dropdown-item.danger:hover { background: rgba(255,84,112,0.1); color: #ff5470; }

        /* ── AUTH BUTTONS ── */
        .nb-auth-login {
          padding: 7px 16px; font-size: 13px; font-weight: 500;
          border: 1px solid rgba(255,255,255,0.09); border-radius: 10px;
          background: transparent; color: rgba(232,230,240,0.7); cursor: pointer;
          font-family: 'DM Sans', sans-serif;
          transition: color 0.2s, border-color 0.2s, background 0.2s;
          text-decoration: none; display: inline-flex; align-items: center;
        }
        .nb-auth-login:hover { color: var(--text); border-color: rgba(255,255,255,0.16); background: rgba(255,255,255,0.04); }
        .nb-auth-signup {
          padding: 7px 16px; font-size: 13px; font-weight: 600;
          border: none; border-radius: 10px;
          background: linear-gradient(135deg, var(--accent) 0%, var(--accent-2) 100%);
          color: white; cursor: pointer;
          font-family: 'DM Sans', sans-serif;
          box-shadow: 0 4px 14px rgba(155,109,255,0.32);
          transition: transform 0.2s, box-shadow 0.2s, opacity 0.2s;
          text-decoration: none; display: inline-flex; align-items: center;
          position: relative; overflow: hidden;
        }
        .nb-auth-signup::after {
          content: ""; position: absolute; inset: 0;
          background: linear-gradient(135deg, rgba(255,255,255,0.12) 0%, transparent 60%);
          pointer-events: none;
        }
        .nb-auth-signup:hover { transform: translateY(-1px); box-shadow: 0 6px 20px rgba(155,109,255,0.45); }
        .nb-auth-signup:active { transform: translateY(0); }

        /* ── NEW CHAT BTN (mobile) ── */
        .nb-new-chat {
          display: none;
          padding: 7px;
          border: none;
          cursor: pointer;
          border-radius: 10px;
          background: linear-gradient(135deg, var(--accent) 0%, var(--accent-2) 100%);
          color: white;
          box-shadow: 0 3px 12px rgba(155,109,255,0.3);
          transition: transform 0.2s, box-shadow 0.2s;
          align-items: center;
          justify-content: center;
        }
        @media (max-width: 767px) { .nb-new-chat { display: flex; } }
        .nb-new-chat:hover { transform: scale(1.05); box-shadow: 0 5px 18px rgba(155,109,255,0.45); }
        .nb-new-chat:active { transform: scale(0.97); }

        /* ── DIVIDER LINE (sidebar indicator) ── */
        .nb-sidebar-indicator {
          width: 1px; height: 20px;
          background: linear-gradient(180deg, transparent, var(--border), transparent);
          margin: 0 4px;
        }
        @media (min-width: 768px) { .nb-sidebar-indicator { display: none; } }
      `}</style>

      <nav className={`nb-root ${scrolled ? "scrolled" : "flat"}`}>
        {/* LEFT */}
        <div className="nb-left">
          <button className="nb-menu-btn" onClick={toggleSidebar} aria-label="Toggle sidebar">
            {isSidebarOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
          <div className="nb-sidebar-indicator" />
          <Link to="/" className="nb-logo">
            <div className="nb-logo-icon">
              <Sparkles size={16} color="white" />
            </div>
            <span className="nb-logo-text">PAK AI</span>
            <span className="nb-beta">BETA</span>
          </Link>
        </div>

        {/* RIGHT */}
        <div className="nb-right">
          <button className="nb-new-chat" onClick={startNewChat} aria-label="New chat">
            <Plus size={18} />
          </button>
          {user ? (
            <div className="nb-profile-menu">
              <button className="nb-profile-btn" onClick={() => setIsProfileOpen(!isProfileOpen)}>
                <div className="nb-avatar">{user.name.charAt(0).toUpperCase()}</div>
                <span className="nb-username">{user.name}</span>
                <ChevronDown size={13} className={`nb-chevron ${isProfileOpen ? "open" : ""}`} />
              </button>

              <AnimatePresence>
                {isProfileOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.97 }}
                    transition={{ duration: 0.15, ease: [0.22,1,0.36,1] }}
                    className="nb-dropdown"
                  >
                    <div className="nb-dropdown-header">
                      <div className="nb-dropdown-name">{user.name}</div>
                      <div className="nb-dropdown-email">{user.email}</div>
                    </div>
                    <div className="nb-dropdown-body">
                      <button className="nb-dropdown-item danger" onClick={handleLogout}>
                        <LogOut size={14} />
                        Sign Out
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <>
              <Link to="/login" className="nb-auth-login">Login</Link>
              <Link to="/signup" className="nb-auth-signup">Sign Up</Link>
            </>
          )}
        </div>
      </nav>
    </>
  );
};

export default Navbar;