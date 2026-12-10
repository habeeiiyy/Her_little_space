import {
  BookOpen,
  Feather,
  Heart,
  Home,
  LogOut,
  Mail,
  Menu,
  Sparkles,
  Wind,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NAV_ITEMS = [
  { to: '/', label: 'Sanctuary', icon: Home, end: true },
  { to: '/moods', label: 'Moods', icon: Sparkles, end: false },
  { to: '/quotes', label: 'Quotes', icon: BookOpen, end: false },
  { to: '/breathe', label: 'Breathe & Play', icon: Wind, end: false },
  { to: '/journal', label: 'Journal', icon: Feather, end: false },
  { to: '/letters', label: 'Letters', icon: Mail, end: false },
] as const;

export function Navbar() {
  const { userProfile, logout } = useAuth();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  return (
    <header className="site-header">
      <div className="site-header-inner">
        <NavLink to="/" className="brand-link">
          <span className="brand-mark" aria-hidden="true">
            <Heart size={16} />
          </span>
          <span className="brand-title">Her Little Space</span>
        </NavLink>

        <div className="nav-session-controls">
          {userProfile && (
            <span
              className="user-badge"
              data-testid="nav-current-user"
              aria-label={`Signed in as ${userProfile.displayName}`}
            >
              <span className="user-dot" aria-hidden="true" />
              <span>{userProfile.displayName}</span>
            </span>
          )}

          <button
            type="button"
            className="btn btn-ghost btn-sm nav-logout-btn"
            onClick={logout}
          >
            <LogOut size={14} aria-hidden="true" />
            <span>Log out</span>
          </button>

          <button
            type="button"
            className="mobile-menu-toggle"
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
            aria-controls="primary-navigation"
            onClick={() => setMobileMenuOpen((open) => !open)}
          >
            {mobileMenuOpen ? (
              <X size={18} aria-hidden="true" />
            ) : (
              <Menu size={18} aria-hidden="true" />
            )}
          </button>
        </div>

        <nav
          id="primary-navigation"
          className={`nav-links ${mobileMenuOpen ? 'open' : ''}`}
          aria-label="Main navigation"
        >
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => setMobileMenuOpen(false)}
              className={({ isActive }) =>
                `nav-link ${isActive ? 'active' : ''}`
              }
            >
              <Icon size={15} aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  );
}
