import React, { useState, useMemo, useEffect } from 'react';
import {
  MapPinIcon,
  SearchIcon,
  BuildingIcon,
  PhoneIcon,
  MailIcon,
  GlobeIcon,
  StarIcon,
  PlusIcon,
  CheckIcon,
  ExternalLinkIcon,
  FilterIcon,
} from '../components/Icons';
import { BUSINESS_CATEGORIES } from '../data/demoBusinesses';
import {
  searchBusinesses,
  getDataCompleteness,
  getCategoryColorClass,
  loadDemoSample,
} from '../services/businessService';
import './ExplorerPage.css';

export default function ExplorerPage({
  initialQuery,
  leads,
  settings,
  onAddLead,
  onBulkAddLeads,
  showToast,
}) {
  const [location, setLocation] = useState(
    initialQuery?.location || settings.defaultLocation || 'Andheri West, Mumbai'
  );
  const [category, setCategory] = useState(
    initialQuery?.category || 'All Businesses'
  );
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [usedSource, setUsedSource] = useState('');
  const [fallbackNote, setFallbackNote] = useState('');
  const [error, setError] = useState('');

  // Filters
  const [onlyWithPhone, setOnlyWithPhone] = useState(false);
  const [onlyWithEmail, setOnlyWithEmail] = useState(false);
  const [keywordFilter, setKeywordFilter] = useState('');
  const [viewMode, setViewMode] = useState('cards'); // 'cards' | 'table'
  const [selectedIds, setSelectedIds] = useState(new Set());

  const leadIdSet = useMemo(
    () => new Set(leads.map((l) => l.sourceBizId || l.name.toLowerCase())),
    [leads]
  );

  const runSearch = async (locValue, catValue) => {
    if (!locValue.trim()) return;
    setLoading(true);
    setError('');
    setFallbackNote('');
    setSelectedIds(new Set());

    try {
      const res = await searchBusinesses(locValue.trim(), catValue, settings);
      setResults(res.items);
      setUsedSource(res.usedSource);
      setFallbackNote(res.fallbackNote || '');
    } catch (err) {
      setError(err.message || 'Failed to fetch business profiles.');
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const loc = initialQuery?.location || location;
    const cat = initialQuery?.category || category;
    runSearch(loc, cat);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialQuery]);

  const filteredResults = useMemo(() => {
    return results.filter((biz) => {
      if (onlyWithPhone && !biz.phone) return false;
      if (onlyWithEmail && !biz.email) return false;
      if (keywordFilter.trim()) {
        const q = keywordFilter.toLowerCase();
        const hay = `${biz.name} ${biz.category} ${biz.address} ${biz.phone} ${biz.email}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [results, onlyWithPhone, onlyWithEmail, keywordFilter]);

  const toggleSelect = (id) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleBulkGenerate = () => {
    const chosen = filteredResults.filter((b) => selectedIds.has(b.id));
    if (chosen.length === 0) return;
    const addedCount = onBulkAddLeads(chosen);
    setSelectedIds(new Set());
    showToast(
      addedCount > 0
        ? `Generated ${addedCount} new lead(s) in CRM!`
        : 'Selected businesses are already in your Leads CRM.'
    );
  };

  const isSavedAsLead = (biz) =>
    leadIdSet.has(biz.id) || leadIdSet.has(biz.name.toLowerCase());

  return (
    <section className="page-container">
      <div className="explorer-header">
        <div>
          <h1>Google Business Profile Finder</h1>
          <p>
            Search any location to extract business name, phone, email, and
            generate leads directly.
          </p>
        </div>

        {usedSource && (
          <div className="source-pill">
            <span className="source-dot" />
            <span>Source: {usedSource}</span>
          </div>
        )}
      </div>

      <form
        className="explorer-search-bar"
        onSubmit={(e) => {
          e.preventDefault();
          runSearch(location, category);
        }}
      >
        <div className="explorer-field">
          <MapPinIcon size={18} />
          <input
            type="text"
            placeholder="Enter city, area, or pin code..."
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            required
          />
        </div>

        <div className="explorer-field">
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

        <button type="submit" className="btn btn-primary" disabled={loading}>
          <SearchIcon size={17} />
          <span>{loading ? 'Searching...' : 'Search Location'}</span>
        </button>
      </form>

      <div className="explorer-toolbar">
        <div className="filter-group">
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              fontSize: '0.82rem',
              fontWeight: 600,
              color: 'var(--text-muted)',
            }}
          >
            <FilterIcon size={14} /> Filters:
          </span>

          <button
            type="button"
            className={`filter-chip ${onlyWithPhone ? 'active' : ''}`}
            onClick={() => setOnlyWithPhone((v) => !v)}
          >
            <PhoneIcon size={13} /> Has Phone
          </button>

          <button
            type="button"
            className={`filter-chip ${onlyWithEmail ? 'active' : ''}`}
            onClick={() => setOnlyWithEmail((v) => !v)}
          >
            <MailIcon size={13} /> Has Email
          </button>

          <input
            type="text"
            placeholder="Filter results..."
            value={keywordFilter}
            onChange={(e) => setKeywordFilter(e.target.value)}
            style={{
              padding: '7px 12px',
              borderRadius: '9999px',
              border: '1px solid var(--border-color)',
              background: 'var(--bg-card)',
              color: 'var(--text-main)',
              fontSize: '0.82rem',
              outline: 'none',
            }}
          />
        </div>

        <div className="view-actions">
          {selectedIds.size > 0 && (
            <button
              type="button"
              className="btn btn-success btn-sm"
              onClick={handleBulkGenerate}
            >
              <PlusIcon size={15} />
              Generate {selectedIds.size} Lead{selectedIds.size > 1 ? 's' : ''}
            </button>
          )}

          <div className="view-toggle">
            <button
              type="button"
              className={viewMode === 'cards' ? 'active' : ''}
              onClick={() => setViewMode('cards')}
            >
              Cards
            </button>
            <button
              type="button"
              className={viewMode === 'table' ? 'active' : ''}
              onClick={() => setViewMode('table')}
            >
              Table
            </button>
          </div>
        </div>
      </div>

      {fallbackNote && <div className="fallback-notice">{fallbackNote}</div>}
      {error && (
        <div className="error-notice" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
          <span>{error}</span>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              setError('');
              setResults(loadDemoSample(location, category));
              setUsedSource('Demo Sample');
            }}
          >
            Load Demo Sample
          </button>
        </div>
      )}

      <div className="color-legend">
        <span style={{ color: 'var(--text-muted)' }}>Color Guide:</span>
        <span className="legend-item">
          <span className="legend-dot green" /> Complete (Phone + Email + Web)
        </span>
        <span className="legend-item">
          <span className="legend-dot amber" /> Good (2/3 Contacts)
        </span>
        <span className="legend-item">
          <span className="legend-dot slate" /> Partial (1/3 Contacts)
        </span>
        <span className="legend-item">
          <span className="legend-dot blue" /> Email Verified
        </span>
      </div>

      {loading ? (
        <div className="empty-state">
          <p>Fetching business profiles for &ldquo;{location}&rdquo;...</p>
        </div>
      ) : filteredResults.length === 0 ? (
        <div className="empty-state">
          <p>No businesses match your current location or filters.</p>
        </div>
      ) : viewMode === 'cards' ? (
        <div className="biz-grid">
          {filteredResults.map((biz) => {
            const saved = isSavedAsLead(biz);
            const completeness = getDataCompleteness(biz);
            const isSelected = selectedIds.has(biz.id);

            return (
              <article
                key={biz.id}
                className={`biz-card level-${completeness.level} ${
                  isSelected ? 'selected' : ''
                }`}
              >
                <div className="biz-card-top">
                  <div className="biz-select-wrap">
                    <input
                      type="checkbox"
                      className="biz-checkbox"
                      checked={isSelected}
                      onChange={() => toggleSelect(biz.id)}
                      aria-label={`Select ${biz.name}`}
                    />
                    <div>
                      <h3 className="biz-name">{biz.name}</h3>
                      <span className={`cat-pill ${getCategoryColorClass(biz.category)}`}>
                        {biz.category}
                      </span>
                    </div>
                  </div>

                  <span
                    className={`completeness-pill completeness-${completeness.level}`}
                  >
                    {completeness.label}
                  </span>
                </div>

                <div className="biz-meta-list">
                  <div
                    className={`biz-meta-row ${
                      biz.phone ? 'has-phone' : 'missing'
                    }`}
                  >
                    <PhoneIcon size={15} />
                    <span>{biz.phone || 'Phone not listed'}</span>
                  </div>

                  <div
                    className={`biz-meta-row ${
                      biz.email ? 'has-email' : 'missing'
                    }`}
                  >
                    <MailIcon size={15} />
                    <span>
                      {biz.email
                        ? `${biz.email}${biz.emailIsInferred ? ' (suggested)' : ''}`
                        : 'Email not listed'}
                    </span>
                  </div>

                  <div className="biz-meta-row">
                    <MapPinIcon size={15} />
                    <span>{biz.address}</span>
                  </div>

                  {biz.website && (
                    <div className="biz-meta-row has-data">
                      <GlobeIcon size={15} />
                      <a
                        href={biz.website}
                        target="_blank"
                        rel="noreferrer"
                        style={{ color: 'var(--primary)' }}
                      >
                        {biz.website.replace(/^https?:\/\/(www\.)?/, '')}
                      </a>
                    </div>
                  )}

                  {biz.rating > 0 && (
                    <div className="biz-rating">
                      <StarIcon size={14} filled />
                      {biz.rating}
                      <span>({biz.reviews} reviews)</span>
                    </div>
                  )}
                </div>

                <div className="biz-card-footer">
                  <a
                    href={biz.mapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-secondary btn-sm"
                  >
                    <ExternalLinkIcon size={14} />
                    Maps
                  </a>

                  {saved ? (
                    <button type="button" className="btn btn-secondary btn-sm" disabled>
                      <CheckIcon size={14} />
                      In Leads CRM
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => onAddLead(biz)}
                    >
                      <PlusIcon size={14} />
                      Generate Lead
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="biz-table-wrap">
          <table className="biz-table">
            <thead>
              <tr>
                <th>Business Name</th>
                <th>Category</th>
                <th>Phone</th>
                <th>Email</th>
                <th>Quality</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredResults.map((biz) => {
                const saved = isSavedAsLead(biz);
                const completeness = getDataCompleteness(biz);
                return (
                  <tr key={biz.id}>
                    <td>
                      <strong>{biz.name}</strong>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        {biz.address}
                      </div>
                    </td>
                    <td>{biz.category}</td>
                    <td>{biz.phone || '—'}</td>
                    <td>{biz.email || '—'}</td>
                    <td>
                      <span
                        className={`completeness-pill completeness-${completeness.level}`}
                      >
                        {completeness.label}
                      </span>
                    </td>
                    <td>
                      {saved ? (
                        <span className="badge badge-converted">
                          <CheckIcon size={12} /> Saved
                        </span>
                      ) : (
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => onAddLead(biz)}
                        >
                          <PlusIcon size={14} /> Generate
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
