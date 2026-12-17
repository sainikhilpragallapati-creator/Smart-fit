import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import SmartFitLogo from './SmartFitLogo';

export default function Navbar() {
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    setMobileOpen(false);
    navigate('/');
  }

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand-link" onClick={() => setMobileOpen(false)}>
          <SmartFitLogo size={34} />
          <span>SmartFit</span>
          <span className="brand-badge">Fit Engine</span>
        </Link>

        <nav className="nav-links" aria-label="Primary Navigation">
          <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            Home
          </NavLink>
          <NavLink to="/converter" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            Size Converter
          </NavLink>
          <NavLink to="/brands" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            Brand Charts
          </NavLink>
          {user && (
            <NavLink to="/dashboard" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              Dashboard
            </NavLink>
          )}
        </nav>

        <div className="nav-actions">
          {user ? (
            <>
              <Link to="/dashboard" className="user-pill">
                <span className="user-avatar">{user.name.charAt(0).toUpperCase()}</span>
                <span>{user.name.split(' ')[0]}</span>
              </Link>
              <button type="button" className="btn btn-ghost" onClick={handleLogout}>
                Sign Out
              </button>
            </>
          ) : (
            <>
              <Link to="/auth" className="btn btn-ghost">
                Sign In
              </Link>
              <Link to="/converter" className="btn btn-primary">
                Find My Size
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="mobile-menu-btn"
          aria-label="Toggle Menu"
          onClick={() => setMobileOpen((prev) => !prev)}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            {mobileOpen ? (
              <path d="M18 6L6 18M6 6l12 12" strokeLinecap="round" />
            ) : (
              <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
            )}
          </svg>
        </button>
      </div>

      {mobileOpen && (
        <div className="mobile-drawer">
          <NavLink to="/" end className="nav-link" onClick={() => setMobileOpen(false)}>
            Home
          </NavLink>
          <NavLink to="/converter" className="nav-link" onClick={() => setMobileOpen(false)}>
            Size Converter
          </NavLink>
          <NavLink to="/brands" className="nav-link" onClick={() => setMobileOpen(false)}>
            Brand Charts
          </NavLink>
          {user ? (
            <>
              <NavLink to="/dashboard" className="nav-link" onClick={() => setMobileOpen(false)}>
                Dashboard ({user.name.split(' ')[0]})
              </NavLink>
              <button type="button" className="btn btn-secondary" onClick={handleLogout}>
                Sign Out
              </button>
            </>
          ) : (
            <>
              <Link to="/auth" className="btn btn-secondary" onClick={() => setMobileOpen(false)}>
                Sign In / Register
              </Link>
              <Link to="/converter" className="btn btn-primary" onClick={() => setMobileOpen(false)}>
                Find My Size
              </Link>
            </>
          )}
        </div>
      )}
    </header>
  );
}
