import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { user, token, role, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate('/');
  };

  const isActive = (path) => (location.pathname === path ? 'nav-link active' : 'nav-link');

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link
          to={token ? (role === 'doctor' ? '/doctor' : '/my-appointments') : '/'}
          className="brand"
        >
          <span className="brand-mark">+</span>
          <span>MediSlot Clinic</span>
        </Link>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <nav className={`nav-links ${menuOpen ? 'open' : ''}`}>
            {!token && (
              <Link to="/" className={isActive('/')} onClick={() => setMenuOpen(false)}>
                Login
              </Link>
            )}
            {token && role !== 'doctor' && (
              <>
                <Link to="/book" className={isActive('/book')} onClick={() => setMenuOpen(false)}>
                  Book Appointment
                </Link>
                <Link
                  to="/my-appointments"
                  className={isActive('/my-appointments')}
                  onClick={() => setMenuOpen(false)}
                >
                  My Appointments
                </Link>
              </>
            )}
            {token && role === 'doctor' && (
              <Link to="/doctor" className={isActive('/doctor')} onClick={() => setMenuOpen(false)}>
                Doctor Panel
              </Link>
            )}
            {token && (
              <div className="nav-user">
                <span className="role-chip">{role}</span>
                <span style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>{user?.name}</span>
                <button type="button" className="btn btn-outline" onClick={handleLogout}>
                  Logout
                </button>
              </div>
            )}
          </nav>

          <a
            href="https://github.com/Vrund007575"
            target="_blank"
            rel="noopener noreferrer"
            className="github-icon-link"
            aria-label="GitHub Profile"
            title="GitHub: Vrund007575"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
            </svg>
          </a>

          <button
            type="button"
            className="mobile-menu-btn"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation"
          >
            &#9776;
          </button>
        </div>
      </div>
    </header>
  );
}