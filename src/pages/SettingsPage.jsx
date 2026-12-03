import React, { useState } from 'react';
import { CheckIcon, TrashIcon } from '../components/Icons';
import './SettingsPage.css';

export default function SettingsPage({
  settings,
  onSaveSettings,
  onClearLeads,
  leadsCount,
  showToast,
}) {
  const [form, setForm] = useState(settings);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSaveSettings(form);
    showToast('Settings saved successfully!');
  };

  return (
    <section className="page-container">
      <div className="settings-header">
        <h1>API &amp; Workspace Settings</h1>
        <p>
          Configure Google Places API for live Google Business Profiles or use
          free OpenStreetMap / Demo data.
        </p>
      </div>

      <div className="settings-grid">
        <form className="settings-card" onSubmit={handleSubmit}>
          <h2>Data Source Configuration</h2>

          <div className="settings-field">
            <label htmlFor="dataSource">Business Data Source Mode</label>
            <select
              id="dataSource"
              value={form.dataSource}
              onChange={(e) => setForm({ ...form, dataSource: e.target.value })}
            >
              <option value="auto">
                Auto (Google API if key set → OpenStreetMap Live → Demo)
              </option>
              <option value="google">Google Places API Only</option>
              <option value="osm">OpenStreetMap Live Only (Free)</option>
              <option value="demo">Demo Business Directory (Instant)</option>
            </select>
          </div>

          <div className="settings-field">
            <label htmlFor="googleApiKey">Google Places API Key (Optional)</label>
            <input
              id="googleApiKey"
              type="password"
              placeholder="AIzaSy..."
              value={form.googleApiKey}
              onChange={(e) =>
                setForm({ ...form, googleApiKey: e.target.value })
              }
            />
            <span className="settings-hint">
              Stored locally in your browser (localStorage). Never sent anywhere
              except directly to Google Places API when searching.
            </span>
          </div>

          <div className="settings-field">
            <label htmlFor="defaultLocation">Default Search Location</label>
            <input
              id="defaultLocation"
              type="text"
              value={form.defaultLocation}
              onChange={(e) =>
                setForm({ ...form, defaultLocation: e.target.value })
              }
              placeholder="e.g. Andheri West, Mumbai"
            />
          </div>

          <div className="settings-actions">
            <button type="submit" className="btn btn-primary">
              <CheckIcon size={16} />
              Save Settings
            </button>
          </div>
        </form>

        <div className="settings-card">
          <h2>How to Connect Live Google Business Profiles</h2>
          <ol className="guide-list">
            <li>
              Open <strong>Google Cloud Console</strong> and create or select a
              project.
            </li>
            <li>
              Enable <strong>Places API (New)</strong> under APIs &amp; Services.
            </li>
            <li>
              Create an API Key under Credentials and paste it in the form on
              the left.
            </li>
            <li>
              Select <strong>Auto</strong> or{' '}
              <strong>Google Places API Only</strong> and search any location!
            </li>
          </ol>

          <hr
            style={{
              border: 'none',
              borderTop: '1px solid var(--border-color)',
              width: '100%',
            }}
          />

          <h2>CRM Data Management</h2>
          <p className="settings-hint">
            You currently have <strong>{leadsCount}</strong> saved lead(s) in
            your browser storage.
          </p>
          <div>
            <button
              type="button"
              className="btn btn-danger-ghost"
              disabled={leadsCount === 0}
              onClick={onClearLeads}
            >
              <TrashIcon size={16} />
              Clear All Saved Leads
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
