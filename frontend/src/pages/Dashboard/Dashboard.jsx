import React, { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import "./Dashboard.css";

function Dashboard({ user = { name: "Almaz Abebe", role: "Learner", initials: "AA" }, onLogout }) {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");

  const handleNewQuestion = () => {
    navigate("/questions/ask");
  };

  const handleLogoutClick = () => {
    if (onLogout) {
      onLogout();
    } else {
      navigate("/login");
    }
  };

  return (
    <div className="dashboard-layout">
      {/* Left Sidebar / Aside */}
      <aside className="dashboard-sidebar">
        <div className="sidebar-brand">
          <div className="brand-logo">💬</div>
          <div className="brand-text">
            <h3>Evangadi Forum</h3>
            <p>Learn together. Ask with context.</p>
          </div>
        </div>

        <nav className="sidebar-nav">
          <span className="nav-label">NAVIGATE</span>
          <NavLink
            to="/dashboard/home"
            className={({ isActive }) => (isActive ? "nav-item active" : "nav-item")}
          >
            <span className="nav-icon">⊞</span> Home
          </NavLink>
          <NavLink
            to="/dashboard/your-topics"
            className={({ isActive }) => (isActive ? "nav-item active" : "nav-item")}
          >
            <span className="nav-icon">💬</span> Your Topics
          </NavLink>
          <NavLink
            to="/dashboard/knowledge-base"
            className={({ isActive }) => (isActive ? "nav-item active" : "nav-item")}
          >
            <span className="nav-icon">📄</span> Knowledge Base
          </NavLink>
        </nav>

        <div className="sidebar-footer">
          <button className="btn-new-question-sidebar" onClick={handleNewQuestion}>
            New Question
          </button>

          <div className="user-profile-row">
            <div className="avatar-circle">{user.initials}</div>
            <div className="user-info">
              <span className="user-name">{user.name}</span>
              <span className="user-role">{user.role}</span>
            </div>
          </div>

          <button className="btn-logout" onClick={handleLogoutClick}>
            <span>↪</span> Logout
          </button>
        </div>
      </aside>

      {/* Right Main Area */}
      <div className="dashboard-main">
        {/* Top Bar */}
        <header className="dashboard-topbar">
          <div className="topbar-title">
            <h2>Your topics</h2>
            <p>Questions you have posted. Open any thread to read replies or edit context.</p>
          </div>

          <div className="topbar-search">
            <span className="search-icon">🔍</span>
            <input
              type="text"
              placeholder="Search questions by keyword..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="topbar-user">
            <span className="topbar-user-name">{user.name}</span>
            <div className="avatar-circle">{user.initials}</div>
            <button className="icon-logout-btn" onClick={handleLogoutClick} title="Logout">
              ↪
            </button>
          </div>
        </header>

        {/* Dynamic Right-Side Page Content */}
        <main className="dashboard-content">
          <Outlet context={{ searchQuery, user }} />
        </main>

        {/* Footer */}
        <footer className="dashboard-footer">
          <div className="footer-left">
            <h4>Evangadi Forum</h4>
            <p>
              A practice space for technical Q&amp;A, peer feedback, and AI-assisted search,
              built for Evangadi learners and mentors.
            </p>
            <span>© 2026 Evangadi Forum. For educational use.</span>
          </div>
          <div className="footer-links">
            <a href="#about">About</a>
            <a href="#privacy">Privacy</a>
            <a href="#terms">Terms</a>
            <a href="#contact">Contact</a>
          </div>
        </footer>
      </div>
    </div>
  );
}

export default Dashboard;
