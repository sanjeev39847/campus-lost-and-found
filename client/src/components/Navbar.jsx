/**
 * Top navigation bar with responsive mobile menu and role-aware links.
 */
import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Compass, LogOut, Menu, PlusCircle, ShieldCheck, User, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  function handleLogout() {
    logout();
    setMenuOpen(false);
    navigate('/');
  }

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand" onClick={closeMenu}>
          <span className="brand-mark">
            <Compass size={20} strokeWidth={2.2} />
          </span>
          <span className="brand-text">
            <strong>Campus</strong> Lost &amp; Found
          </span>
        </Link>

        <button
          type="button"
          className="nav-toggle"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>

        <nav className={`nav-links ${menuOpen ? 'open' : ''}`}>
          <NavLink to="/" end onClick={closeMenu} className="nav-link">
            Browse Board
          </NavLink>

          {user && (
            <>
              <NavLink to="/post" onClick={closeMenu} className="nav-link">
                <PlusCircle size={16} />
                Post Item
              </NavLink>
              <NavLink to="/my-posts" onClick={closeMenu} className="nav-link">
                My Posts
              </NavLink>
            </>
          )}

          {user?.role === 'admin' && (
            <NavLink to="/admin" onClick={closeMenu} className="nav-link nav-link-admin">
              <ShieldCheck size={16} />
              Admin
            </NavLink>
          )}

          <div className="nav-spacer" />

          {user ? (
            <div className="nav-user-group">
              <span className="nav-user-pill">
                <User size={15} />
                <span>{user.name}</span>
                {user.role === 'admin' && <em className="role-tag">Admin</em>}
              </span>
              <button type="button" className="btn btn-ghost btn-sm" onClick={handleLogout}>
                <LogOut size={15} />
                Logout
              </button>
            </div>
          ) : (
            <div className="nav-auth-group">
              <Link to="/login" onClick={closeMenu} className="btn btn-ghost btn-sm">
                Log In
              </Link>
              <Link to="/register" onClick={closeMenu} className="btn btn-primary btn-sm">
                Register
              </Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
