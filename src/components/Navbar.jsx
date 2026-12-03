import React, { useState } from 'react';
import {
  WebGapLogo,
  SunIcon,
  MoonIcon,
  MenuIcon,
  CloseIcon,
} from './Icons';
import './Navbar.css';

const NAV_ITEMS = [
  { id: 'home', label: 'Home' },
  { id: 'explorer', label: 'Business Finder' },
  { id: 'leads', label: 'Leads CRM', showCount: true },
  { id: 'analytics', label: 'Analytics' },
  { id: 'settings', label: 'API & Settings' },
];

export default function Navbar({
  currentPage,
  onNavigate,
  leadsCount,
  theme,
  onToggleTheme,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (pageId) => {
    onNavigate(pageId);
    setMobileOpen(false);
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <div
          className="navbar-brand"
          role="button"
          tabIndex={0}
          onClick={() => handleNav('home')}
          onKeyDown={(e) => e.key === 'Enter' && handleNav('home')}
        >
          <span className="brand-logo-wrap">
            <WebGapLogo size={36} />
          </span>
          <span>Web Gap</span>
          <span className="brand-tag">Pro</span>
        </div>

        <nav className="navbar-links" aria-label="Primary Navigation">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`nav-link ${currentPage === item.id ? 'active' : ''}`}
              onClick={() => handleNav(item.id)}
            >
              <span>{item.label}</span>
              {item.showCount && leadsCount > 0 && (
                <span className="nav-count">{leadsCount}</span>
              )}
            </button>
          ))}
        </nav>

        <div className="navbar-actions">
          <button
            type="button"
            className="icon-btn"
            onClick={onToggleTheme}
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            aria-label="Toggle color theme"
          >
            {theme === 'dark' ? <SunIcon size={18} /> : <MoonIcon size={18} />}
          </button>

          <button
            type="button"
            className="icon-btn mobile-menu-btn"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <CloseIcon size={20} /> : <MenuIcon size={20} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav className="mobile-drawer" aria-label="Mobile Navigation">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`nav-link ${currentPage === item.id ? 'active' : ''}`}
              onClick={() => handleNav(item.id)}
            >
              <span>{item.label}</span>
              {item.showCount && leadsCount > 0 && (
                <span className="nav-count">{leadsCount}</span>
              )}
            </button>
          ))}
        </nav>
      )}
    </header>
  );
}
