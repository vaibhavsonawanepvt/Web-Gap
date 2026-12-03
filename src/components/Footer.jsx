import React from 'react';
import { MapPinIcon } from './Icons';
import './Footer.css';

export default function Footer({ onNavigate }) {
  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <div className="footer-brand">
          <MapPinIcon size={16} />
          <span>Web Gap</span>
          <span style={{ fontWeight: 500, color: 'var(--text-muted)' }}>
            — Google Business Finder &amp; Lead CRM
          </span>
        </div>

        <div className="footer-links">
          <button
            type="button"
            className="footer-link-btn"
            onClick={() => onNavigate('home')}
          >
            Home
          </button>
          <button
            type="button"
            className="footer-link-btn"
            onClick={() => onNavigate('explorer')}
          >
            Business Finder
          </button>
          <button
            type="button"
            className="footer-link-btn"
            onClick={() => onNavigate('leads')}
          >
            Leads CRM
          </button>
          <button
            type="button"
            className="footer-link-btn"
            onClick={() => onNavigate('analytics')}
          >
            Analytics
          </button>
          <button
            type="button"
            className="footer-link-btn"
            onClick={() => onNavigate('settings')}
          >
            Settings
          </button>
        </div>
      </div>
    </footer>
  );
}
