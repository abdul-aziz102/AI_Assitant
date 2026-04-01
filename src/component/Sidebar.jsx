import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  Plus, Search, Trash2, X, MessageSquare,
  MoreHorizontal, Sun, Moon, Clock, Sparkles,
} from "lucide-react";

const Sidebar = ({
  isOpen, isMobile, toggleSidebar, startNewChat,
  history, activeHistory, loadChatFromHistory,
  deleteChatFromHistory, clearAllHistory, darkMode, toggleDarkMode,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [showMenu, setShowMenu] = useState(false);
  const { user } = useAuth();

  const filteredHistory = history.filter(
    (item) =>
      item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.messages.some((msg) => msg.text.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const formatRelativeTime = (timestamp) => {
    const diff = Math.floor((Date.now() - new Date(timestamp)) / 1000);
    if (diff < 60) return "Just now";
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
    return new Date(timestamp).toLocaleDateString();
  };

  if (!isOpen && isMobile) return null;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@600;700;800&family=DM+Sans:wght@400;500&display=swap');

        :root {
          --sb-w:      270px;
          --accent:    #9b6dff;
          --accent-2:  #3db8e0;
          --border:    rgba(255,255,255,0.06);
          --border-2:  rgba(255,255,255,0.1);
          --text:      #e8e6f0;
          --muted:     #7a7891;
          --ink:       #0b0c14;
          --ink-sb:    #0c0d1c;
          --ease-out:  cubic-bezier(0.22,1,0.36,1);
          --ease-spring: cubic-bezier(0.34,1.56,0.64,1);
        }

        /* ── OVERLAY ── */
        .sb-overlay {
          position: fixed; inset: 0; z-index: 20;
          background: rgba(0,0,0,0.65);
          backdrop-filter: blur(4px);
        }

        /* ── SIDEBAR SHELL ── */
        .sb-root {
          position: fixed; inset-y: 0; left: 0; z-index: 30;
          width: var(--sb-w);
          height: 100%;
          display: flex; flex-direction: column;
          background: var(--ink-sb);
          border-right: 1px solid var(--border);
          font-family: 'DM Sans', sans-serif;
          box-shadow: 4px 0 40px rgba(0,0,0,0.35);
        }
        .sb-root.desktop { position: relative; }

        /* subtle inner glow top */
        .sb-root::before {
          content: "";
          position: absolute; top: 0; left: 0; right: 0; height: 160px;
          background: radial-gradient(ellipse 100% 120% at 50% 0%, rgba(155,109,255,0.07) 0%, transparent 70%);
          pointer-events: none; z-index: 0;
        }

        /* ── TOP SPACER for desktop (accounts for fixed navbar) ── */
        .sb-top-pad { height: 56px; flex-shrink: 0; }

        /* ── HEADER AREA ── */
        .sb-header { padding: 12px 12px 8px; position: relative; z-index: 1; }

        /* NEW CHAT BTN */
        .sb-new-btn {
          width: 100%; padding: 10px 14px;
          display: flex; align-items: center; justify-content: center; gap: 8px;
          border: none; border-radius: 12px; cursor: pointer;
          font-family: 'DM Sans', sans-serif; font-size: 13.5px; font-weight: 600;
          color: white;
          background: linear-gradient(135deg, rgba(130,80,255,0.85) 0%, rgba(40,170,210,0.85) 100%);
          box-shadow: 0 4px 18px rgba(130,80,255,0.28), inset 0 1px 0 rgba(255,255,255,0.12);
          transition: transform 0.2s var(--ease-spring), box-shadow 0.25s, opacity 0.2s;
          position: relative; overflow: hidden;
        }
        .sb-new-btn::after {
          content: ""; position: absolute; inset: 0;
          background: linear-gradient(135deg, rgba(255,255,255,0.1) 0%, transparent 55%);
          pointer-events: none;
        }
        .sb-new-btn:hover { transform: translateY(-1px); box-shadow: 0 7px 24px rgba(130,80,255,0.42), inset 0 1px 0 rgba(255,255,255,0.15); }
        .sb-new-btn:active { transform: translateY(0); }

        /* SEARCH */
        .sb-search-wrap { position: relative; margin-top: 10px; }
        .sb-search-icon { position: absolute; left: 11px; top: 50%; transform: translateY(-50%); color: var(--muted); pointer-events: none; }
        .sb-search {
          width: 100%; padding: 9px 32px 9px 34px;
          background: rgba(255,255,255,0.04); border: 1px solid var(--border);
          border-radius: 10px; color: var(--text); font-family: 'DM Sans', sans-serif; font-size: 13px;
          outline: none; transition: background 0.2s, border-color 0.2s, box-shadow 0.2s;
        }
        .sb-search::placeholder { color: rgba(122,120,145,0.5); }
        .sb-search:focus { background: rgba(155,109,255,0.05); border-color: rgba(155,109,255,0.25); box-shadow: 0 0 0 3px rgba(155,109,255,0.08); }
        .sb-search-clear {
          position: absolute; right: 9px; top: 50%; transform: translateY(-50%);
          background: none; border: none; cursor: pointer; color: var(--muted); padding: 2px;
          border-radius: 4px; display: flex; align-items: center;
          transition: color 0.15s;
        }
        .sb-search-clear:hover { color: var(--text); }

        /* ── SECTION HEADER ── */
        .sb-section-hd {
          display: flex; align-items: center; justify-content: space-between;
          padding: 10px 14px 6px;
          position: relative; z-index: 1;
        }
        .sb-section-label {
          display: flex; align-items: center; gap: 6px;
          font-size: 10.5px; font-weight: 600; color: var(--muted);
          text-transform: uppercase; letter-spacing: 0.8px;
        }
        .sb-count {
          font-size: 10px; padding: 1px 6px; border-radius: 5px;
          background: rgba(255,255,255,0.05); color: var(--muted);
        }
        .sb-more-btn {
          padding: 4px; border: none; background: transparent; cursor: pointer;
          border-radius: 7px; color: var(--muted);
          transition: color 0.15s, background 0.15s;
          position: relative;
        }
        .sb-more-btn:hover { color: var(--text); background: rgba(255,255,255,0.06); }

        /* MORE MENU */
        .sb-more-menu {
          position: absolute; right: 0; top: calc(100% + 4px);
          width: 176px;
          background: rgba(14,15,28,0.98); border: 1px solid rgba(255,255,255,0.08);
          border-radius: 12px; padding: 6px; z-index: 10;
          box-shadow: 0 16px 44px rgba(0,0,0,0.5);
          backdrop-filter: blur(16px);
        }
        .sb-menu-item {
          display: flex; align-items: center; gap: 9px; width: 100%;
          padding: 8px 10px; border: none; background: transparent; cursor: pointer;
          border-radius: 8px; font-size: 12.5px; font-family: 'DM Sans', sans-serif;
          color: var(--muted); text-align: left;
          transition: background 0.15s, color 0.15s;
        }
        .sb-menu-item:hover { background: rgba(255,255,255,0.05); color: var(--text); }
        .sb-menu-item.danger:hover { background: rgba(255,84,112,0.1); color: #ff8a9e; }

        /* ── HISTORY LIST ── */
        .sb-list { flex: 1; overflow-y: auto; padding: 2px 8px 8px; position: relative; z-index: 1; }
        .sb-list::-webkit-scrollbar { width: 4px; }
        .sb-list::-webkit-scrollbar-track { background: transparent; }
        .sb-list::-webkit-scrollbar-thumb { background: rgba(155,109,255,0.18); border-radius: 99px; }

        /* HISTORY ITEM */
        .sb-item {
          display: flex; align-items: center; gap: 10px;
          padding: 9px 10px; border-radius: 11px; cursor: pointer;
          border: 1px solid transparent;
          transition: background 0.15s, border-color 0.15s, transform 0.15s;
          margin-bottom: 1px;
        }
        .sb-item:hover { background: rgba(255,255,255,0.04); }
        .sb-item.active {
          background: rgba(155,109,255,0.1);
          border-color: rgba(155,109,255,0.2);
        }
        .sb-item-icon { flex-shrink: 0; transition: color 0.15s; color: rgba(122,120,145,0.5); }
        .sb-item.active .sb-item-icon { color: #b29fff; }
        .sb-item-body { flex: 1; min-width: 0; }
        .sb-item-title { font-size: 12.5px; font-weight: 500; color: var(--text); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .sb-item.active .sb-item-title { color: #e0d8ff; }
        .sb-item-time { font-size: 10.5px; color: var(--muted); margin-top: 1px; }
        .sb-item-del {
          opacity: 0; padding: 4px; border: none; background: transparent; cursor: pointer;
          border-radius: 6px; color: var(--muted); flex-shrink: 0;
          transition: opacity 0.15s, color 0.15s, background 0.15s;
          display: flex; align-items: center;
        }
        .sb-item:hover .sb-item-del { opacity: 1; }
        .sb-item-del:hover { color: #ff8a9e; background: rgba(255,84,112,0.1); }

        /* EMPTY STATE */
        .sb-empty {
          display: flex; flex-direction: column; align-items: center; justify-content: center;
          height: 200px; text-align: center; padding: 0 20px;
        }
        .sb-empty-icon {
          width: 44px; height: 44px; border-radius: 14px;
          background: rgba(255,255,255,0.03); border: 1px solid var(--border);
          display: flex; align-items: center; justify-content: center; margin-bottom: 12px;
          color: rgba(122,120,145,0.5);
        }
        .sb-empty-title { font-size: 13px; font-weight: 500; color: var(--muted); }
        .sb-empty-sub { font-size: 11.5px; color: rgba(122,120,145,0.6); margin-top: 4px; line-height: 1.45; }

        /* ── FOOTER ── */
        .sb-footer {
          padding: 10px;
          border-top: 1px solid var(--border);
          position: relative; z-index: 1;
        }

        /* USER CARD */
        .sb-user-card {
          display: flex; align-items: center; gap: 10px;
          padding: 10px 11px; border-radius: 12px;
          background: rgba(255,255,255,0.03); border: 1px solid var(--border);
        }
        .sb-user-avatar {
          width: 32px; height: 32px; border-radius: 10px; flex-shrink: 0;
          background: linear-gradient(135deg, var(--accent) 0%, var(--accent-2) 100%);
          display: flex; align-items: center; justify-content: center;
          font-family: 'Syne', sans-serif; font-size: 12px; font-weight: 700; color: white;
          box-shadow: 0 3px 10px rgba(155,109,255,0.3);
        }
        .sb-user-name { font-size: 13px; font-weight: 500; color: var(--text); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .sb-user-email { font-size: 11px; color: var(--muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

        /* GUEST CTA */
        .sb-guest-cta {
          padding: 10px 12px; border-radius: 12px;
          background: rgba(155,109,255,0.05); border: 1px solid rgba(155,109,255,0.1);
          margin-bottom: 8px;
          display: flex; align-items: flex-start; gap: 8px;
        }
        .sb-guest-cta-text { font-size: 11.5px; color: rgba(200,196,220,0.75); line-height: 1.45; }
        .sb-auth-row { display: flex; gap: 7px; }
        .sb-auth-btn {
          flex: 1; padding: 8px; font-size: 12px; font-weight: 500;
          border-radius: 9px; cursor: pointer; text-align: center; text-decoration: none;
          display: flex; align-items: center; justify-content: center;
          font-family: 'DM Sans', sans-serif;
          transition: background 0.2s, border-color 0.2s, color 0.2s;
        }
        .sb-auth-btn.outline {
          background: transparent; border: 1px solid var(--border-2); color: var(--muted);
        }
        .sb-auth-btn.outline:hover { background: rgba(255,255,255,0.05); color: var(--text); }
        .sb-auth-btn.filled {
          background: linear-gradient(135deg, var(--accent) 0%, var(--accent-2) 100%);
          border: none; color: white;
          box-shadow: 0 4px 12px rgba(155,109,255,0.3);
        }
        .sb-auth-btn.filled:hover { box-shadow: 0 6px 18px rgba(155,109,255,0.45); }
      `}</style>

      {/* Mobile overlay */}
      {isOpen && isMobile && (
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          onClick={toggleSidebar}
          className="sb-overlay"
        />
      )}

      <motion.div
        initial={isMobile ? { x: -280 } : false}
        animate={{ x: isOpen ? 0 : isMobile ? -280 : 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
        className={`sb-root ${!isMobile ? "desktop" : ""}`}
      >
        {/* Spacer for fixed navbar on desktop */}
        {!isMobile && <div className="sb-top-pad" />}

        {/* Header */}
        <div className="sb-header">
          <button className="sb-new-btn" onClick={startNewChat}>
            <Plus size={15} />
            New Chat
          </button>
          <div className="sb-search-wrap">
            <Search size={13} className="sb-search-icon" />
            <input
              type="text" placeholder="Search chats…"
              value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
              className="sb-search"
            />
            {searchTerm && (
              <button className="sb-search-clear" onClick={() => setSearchTerm("")}>
                <X size={12} />
              </button>
            )}
          </div>
        </div>

        {/* Section header */}
        <div className="sb-section-hd">
          <div className="sb-section-label">
            <Clock size={11} />
            Recent
            {history.length > 0 && <span className="sb-count">{filteredHistory.length}</span>}
          </div>
          <div style={{ position: "relative" }}>
            <button className="sb-more-btn" onClick={() => setShowMenu(!showMenu)}>
              <MoreHorizontal size={14} />
            </button>
            <AnimatePresence>
              {showMenu && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: -4 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: -4 }}
                  transition={{ duration: 0.12 }}
                  className="sb-more-menu"
                >
                  <button className="sb-menu-item danger" onClick={() => { clearAllHistory(); setShowMenu(false); }}>
                    <Trash2 size={13} /> Clear all chats
                  </button>
                  <button className="sb-menu-item" onClick={() => { toggleDarkMode(); setShowMenu(false); }}>
                    {darkMode ? <Sun size={13} /> : <Moon size={13} />}
                    {darkMode ? "Light mode" : "Dark mode"}
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* History list */}
        <div className="sb-list">
          {filteredHistory.length > 0 ? (
            <AnimatePresence>
              {filteredHistory.map((item) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                  transition={{ duration: 0.18 }}
                  className={`sb-item ${activeHistory === item.id ? "active" : ""}`}
                  onClick={() => loadChatFromHistory(item)}
                >
                  <MessageSquare size={14} className="sb-item-icon" />
                  <div className="sb-item-body">
                    <div className="sb-item-title">{item.title}</div>
                    <div className="sb-item-time">{formatRelativeTime(item.timestamp)}</div>
                  </div>
                  <button
                    className="sb-item-del"
                    onClick={(e) => deleteChatFromHistory(item.id, e)}
                  >
                    <Trash2 size={12} />
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>
          ) : (
            <div className="sb-empty">
              <div className="sb-empty-icon"><MessageSquare size={18} /></div>
              <div className="sb-empty-title">No chats yet</div>
              <div className="sb-empty-sub">Start a conversation to see it here</div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="sb-footer">
          {user ? (
            <div className="sb-user-card">
              <div className="sb-user-avatar">{user.name.charAt(0).toUpperCase()}</div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="sb-user-name">{user.name}</div>
                <div className="sb-user-email">{user.email}</div>
              </div>
            </div>
          ) : (
            <>
              <div className="sb-guest-cta">
                <Sparkles size={13} style={{ color: "#b29fff", flexShrink: 0, marginTop: 1 }} />
                <span className="sb-guest-cta-text">Sign in to sync your chats across devices</span>
              </div>
              <div className="sb-auth-row">
                <Link to="/login" className="sb-auth-btn outline">Login</Link>
                <Link to="/signup" className="sb-auth-btn filled">Sign Up</Link>
              </div>
            </>
          )}
        </div>
      </motion.div>
    </>
  );
};

export default Sidebar;