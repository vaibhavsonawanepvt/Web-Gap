import React, { useState } from 'react';
import {
  MapPinIcon,
  SearchIcon,
  BuildingIcon,
  SparklesIcon,
  UsersIcon,
  PhoneIcon,
} from '../components/Icons';
import { BUSINESS_CATEGORIES, POPULAR_LOCATIONS } from '../data/demoBusinesses';
import './HomePage.css';

export default function HomePage({ leads, onQuickSearch, onNavigate }) {
  const [location, setLocation] = useState('Andheri West, Mumbai');
  const [category, setCategory] = useState('All Businesses');

  const totalLeads = leads.length;
  const convertedCount = leads.filter((l) => l.status === 'Converted').length;
  const hotCount = leads.filter((l) => l.priority === 'Hot').length;
  const withEmailOrPhone = leads.filter((l) => l.phone || l.email).length;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!location.trim()) return;
    onQuickSearch(location.trim(), category);
  };

  return (
    <section className="page-container">
      <div className="home-hero">
        <div className="home-hero-badge">
          <SparklesIcon size={15} />
          <span>Google Business Profile &amp; Lead Generation</span>
        </div>

        <h1>
          Find Local Businesses by Location &amp;{' '}
          <span>Generate Qualified Leads</span>
        </h1>
        <p className="home-hero-sub">
          Enter any city, area, or pin code to pull business names, phone
          numbers, emails, websites, and ratings — then organize them in a
          color-coded Leads CRM.
        </p>

        <form className="home-search-box" onSubmit={handleSubmit}>
          <div className="home-input-group">
            <MapPinIcon size={18} />
            <input
              type="text"
              placeholder="Enter location (e.g. Pune, Andheri Mumbai, Delhi)..."
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              required
            />
          </div>

          <div className="home-input-group">
            <BuildingIcon size={18} />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {BUSINESS_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <button type="submit" className="btn btn-primary">
            <SearchIcon size={17} />
            <span>Fetch Businesses</span>
          </button>
        </form>

        <div className="home-popular-locs">
          <span className="popular-label">Popular locations:</span>
          {POPULAR_LOCATIONS.map((loc) => (
            <button
              key={loc}
              type="button"
              className="loc-chip"
              onClick={() => onQuickSearch(loc, category)}
            >
              {loc}
            </button>
          ))}
        </div>
      </div>

      <div className="home-kpi-grid">
        <div className="home-kpi-card kpi-blue">
          <div className="home-kpi-top">
            <span>Total Generated Leads</span>
            <span className="kpi-dot blue" />
          </div>
          <div className="home-kpi-value">{totalLeads}</div>
        </div>

        <div className="home-kpi-card kpi-green">
          <div className="home-kpi-top">
            <span>Converted Clients</span>
            <span className="kpi-dot green" />
          </div>
          <div className="home-kpi-value">{convertedCount}</div>
        </div>

        <div className="home-kpi-card kpi-rose">
          <div className="home-kpi-top">
            <span>Hot Priority Leads</span>
            <span className="kpi-dot amber" />
          </div>
          <div className="home-kpi-value">{hotCount}</div>
        </div>

        <div className="home-kpi-card kpi-indigo">
          <div className="home-kpi-top">
            <span>Verified Contact Info</span>
            <span className="kpi-dot purple" />
          </div>
          <div className="home-kpi-value">{withEmailOrPhone}</div>
        </div>
      </div>

      <h2 className="home-section-title">How Web Gap Works</h2>
      <div className="home-features-grid">
        <div className="feature-card">
          <div className="feature-icon indigo">
            <MapPinIcon size={20} />
          </div>
          <h3>1. Search Any Location</h3>
          <p>
            Enter any city or neighborhood. Works with your Google Places API
            key, live OpenStreetMap data, or instant demo profiles.
          </p>
        </div>

        <div className="feature-card">
          <div className="feature-icon sky">
            <PhoneIcon size={20} />
          </div>
          <h3>2. Extract Name, Phone &amp; Email</h3>
          <p>
            View color-coded contact completeness at a glance. Filter businesses
            that have phone numbers, emails, or high Google ratings.
          </p>
        </div>

        <div
          className="feature-card"
          style={{ cursor: 'pointer' }}
          onClick={() => onNavigate('leads')}
        >
          <div className="feature-icon emerald">
            <UsersIcon size={20} />
          </div>
          <h3>3. Generate &amp; Convert Leads</h3>
          <p>
            Add businesses to your Leads CRM in one click, update color-coded
            statuses, call or WhatsApp directly, and export to CSV.
          </p>
        </div>
      </div>
    </section>
  );
}
