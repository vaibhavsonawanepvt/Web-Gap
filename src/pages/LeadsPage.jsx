import React, { useState, useMemo } from 'react';
import {
  SearchIcon,
  PhoneIcon,
  MailIcon,
  MapPinIcon,
  DownloadIcon,
  PlusIcon,
  TrashIcon,
  CopyIcon,
  MessageCircleIcon,
  CloseIcon,
} from '../components/Icons';
import { getCategoryColorClass } from '../services/businessService';
import './LeadsPage.css';

const STATUSES = ['All', 'New', 'Contacted', 'Qualified', 'Converted', 'Lost'];
const PRIORITIES = ['Hot', 'Warm', 'Cold'];

function getStatusBadgeClass(status) {
  return `badge badge-${status.toLowerCase()}`;
}

function getPriorityBadgeClass(priority) {
  return `badge badge-${priority.toLowerCase()}`;
}

export default function LeadsPage({
  leads,
  onUpdateLead,
  onDeleteLead,
  onAddLead,
  onNavigate,
  showToast,
}) {
  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);

  const [newLead, setNewLead] = useState({
    name: '',
    category: 'Business',
    phone: '',
    email: '',
    location: '',
    priority: 'Warm',
  });

  const statusCounts = useMemo(() => {
    const counts = { All: leads.length };
    for (const s of STATUSES.slice(1)) {
      counts[s] = leads.filter((l) => l.status === s).length;
    }
    return counts;
  }, [leads]);

  const filteredLeads = useMemo(() => {
    return leads.filter((lead) => {
      if (statusFilter !== 'All' && lead.status !== statusFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        const hay = `${lead.name} ${lead.phone} ${lead.email} ${lead.location} ${lead.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [leads, statusFilter, search]);

  const handleExportCsv = () => {
    if (filteredLeads.length === 0) {
      showToast('No leads to export.');
      return;
    }
    const headers = [
      'Business Name',
      'Category',
      'Phone',
      'Email',
      'Location',
      'Address',
      'Status',
      'Priority',
      'Notes',
      'Created At',
    ];
    const rows = filteredLeads.map((l) =>
      [
        l.name,
        l.category,
        l.phone,
        l.email,
        l.location,
        l.address,
        l.status,
        l.priority,
        (l.notes || '').replace(/\n/g, ' '),
        l.createdAt,
      ]
        .map((val) => `"${String(val || '').replace(/"/g, '""')}"`)
        .join(',')
    );

    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `bizpulse-leads-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    showToast(`Exported ${filteredLeads.length} lead(s) to CSV.`);
  };

  const handleCopy = (lead) => {
    const text = `${lead.name}\nPhone: ${lead.phone || 'N/A'}\nEmail: ${
      lead.email || 'N/A'
    }\nLocation: ${lead.address || lead.location}`;
    navigator.clipboard?.writeText(text);
    showToast('Lead contact copied to clipboard!');
  };

  const handleCreateCustom = (e) => {
    e.preventDefault();
    if (!newLead.name.trim()) return;
    onAddLead({
      id: `custom-${Date.now()}`,
      name: newLead.name.trim(),
      category: newLead.category.trim() || 'Business',
      phone: newLead.phone.trim(),
      email: newLead.email.trim(),
      location: newLead.location.trim() || 'Custom',
      address: newLead.location.trim() || 'Custom',
      priority: newLead.priority,
      source: 'Manual Entry',
    });
    setNewLead({
      name: '',
      category: 'Business',
      phone: '',
      email: '',
      location: '',
      priority: 'Warm',
    });
    setShowAddModal(false);
  };

  return (
    <section className="page-container">
      <div className="leads-header">
        <div>
          <h1>Leads CRM Pipeline</h1>
          <p>
            Track, color-code, contact, and export your generated business
            leads.
          </p>
        </div>

        <div className="leads-header-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setShowAddModal(true)}
          >
            <PlusIcon size={16} />
            Add Custom Lead
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleExportCsv}
          >
            <DownloadIcon size={16} />
            Export CSV
          </button>
        </div>
      </div>

      <div className="status-tabs">
        {STATUSES.map((st) => (
          <button
            key={st}
            type="button"
            className={`status-tab ${statusFilter === st ? 'active' : ''}`}
            onClick={() => setStatusFilter(st)}
          >
            {st !== 'All' && <span className={`tab-dot ${st.toLowerCase()}`} />}
            <span>{st}</span>
            <span className="status-tab-count">{statusCounts[st] || 0}</span>
          </button>
        ))}
      </div>

      <div className="leads-search-row">
        <div className="leads-search-input">
          <SearchIcon size={17} />
          <input
            type="text"
            placeholder="Search leads by business name, phone, email, or city..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {filteredLeads.length === 0 ? (
        <div className="empty-state">
          <p style={{ marginBottom: 14 }}>
            {leads.length === 0
              ? 'No leads generated yet. Search Google Business Profiles to generate your first lead!'
              : 'No leads match the selected status or search filter.'}
          </p>
          {leads.length === 0 && (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onNavigate('explorer')}
            >
              Go to Business Finder
            </button>
          )}
        </div>
      ) : (
        <div className="leads-list">
          {filteredLeads.map((lead) => {
            const cleanWaPhone = (lead.phone || '').replace(/[^0-9]/g, '');
            return (
              <article
                key={lead.id}
                className={`lead-card status-${lead.status.toLowerCase()}`}
              >
                <div className="lead-card-top">
                  <div>
                    <h3 className="lead-title">{lead.name}</h3>
                    <div className="lead-sub" style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', marginTop: 4 }}>
                      <span className={`cat-pill ${getCategoryColorClass(lead.category)}`}>
                        {lead.category}
                      </span>
                      <span>• {lead.location}</span>
                    </div>
                  </div>

                  <div className="lead-controls">
                    <span className={getStatusBadgeClass(lead.status)}>
                      {lead.status}
                    </span>
                    <span className={getPriorityBadgeClass(lead.priority)}>
                      {lead.priority}
                    </span>
                  </div>
                </div>

                <div className="lead-contact-grid">
                  <div className={`lead-contact-item ${lead.phone ? 'phone' : ''}`}>
                    <PhoneIcon size={14} />
                    <span>{lead.phone || 'No phone'}</span>
                  </div>

                  <div className={`lead-contact-item ${lead.email ? 'email' : ''}`}>
                    <MailIcon size={14} />
                    <span>{lead.email || 'No email'}</span>
                  </div>
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    fontSize: '0.82rem',
                    color: 'var(--text-muted)',
                  }}
                >
                  <MapPinIcon size={14} />
                  <span>{lead.address || lead.location}</span>
                </div>

                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <select
                    className={`lead-select status-${lead.status.toLowerCase()}`}
                    value={lead.status}
                    onChange={(e) =>
                      onUpdateLead(lead.id, { status: e.target.value })
                    }
                    aria-label="Lead status"
                  >
                    {STATUSES.slice(1).map((s) => (
                      <option key={s} value={s}>
                        Status: {s}
                      </option>
                    ))}
                  </select>

                  <select
                    className={`lead-select priority-${lead.priority.toLowerCase()}`}
                    value={lead.priority}
                    onChange={(e) =>
                      onUpdateLead(lead.id, { priority: e.target.value })
                    }
                    aria-label="Lead priority"
                  >
                    {PRIORITIES.map((p) => (
                      <option key={p} value={p}>
                        Priority: {p}
                      </option>
                    ))}
                  </select>
                </div>

                <textarea
                  className="lead-notes"
                  placeholder="Add follow-up notes, call summary, or next steps..."
                  value={lead.notes || ''}
                  onChange={(e) =>
                    onUpdateLead(lead.id, { notes: e.target.value })
                  }
                />

                <div className="lead-actions">
                  <div className="lead-quick-links">
                    {lead.phone && (
                      <a
                        href={`tel:${lead.phone}`}
                        className="btn btn-secondary btn-sm"
                      >
                        <PhoneIcon size={13} /> Call
                      </a>
                    )}
                    {cleanWaPhone && (
                      <a
                        href={`https://wa.me/${cleanWaPhone}`}
                        target="_blank"
                        rel="noreferrer"
                        className="btn btn-secondary btn-sm"
                      >
                        <MessageCircleIcon size={13} /> WhatsApp
                      </a>
                    )}
                    {lead.email && (
                      <a
                        href={`mailto:${lead.email}`}
                        className="btn btn-secondary btn-sm"
                      >
                        <MailIcon size={13} /> Email
                      </a>
                    )}
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => handleCopy(lead)}
                    >
                      <CopyIcon size={13} /> Copy
                    </button>
                  </div>

                  <button
                    type="button"
                    className="btn btn-danger-ghost btn-sm"
                    onClick={() => onDeleteLead(lead.id)}
                    aria-label={`Delete ${lead.name}`}
                  >
                    <TrashIcon size={15} />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {showAddModal && (
        <div className="modal-backdrop" onClick={() => setShowAddModal(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Add Custom Lead</h2>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setShowAddModal(false)}
              >
                <CloseIcon size={18} />
              </button>
            </div>

            <form className="modal-form" onSubmit={handleCreateCustom}>
              <div className="modal-field">
                <label>Business Name *</label>
                <input
                  type="text"
                  required
                  value={newLead.name}
                  onChange={(e) =>
                    setNewLead({ ...newLead, name: e.target.value })
                  }
                  placeholder="e.g. Royal Dental Clinic"
                />
              </div>

              <div className="modal-field">
                <label>Phone Number</label>
                <input
                  type="text"
                  value={newLead.phone}
                  onChange={(e) =>
                    setNewLead({ ...newLead, phone: e.target.value })
                  }
                  placeholder="+91 98201 12345"
                />
              </div>

              <div className="modal-field">
                <label>Email Address</label>
                <input
                  type="email"
                  value={newLead.email}
                  onChange={(e) =>
                    setNewLead({ ...newLead, email: e.target.value })
                  }
                  placeholder="contact@business.in"
                />
              </div>

              <div className="modal-field">
                <label>Location / City</label>
                <input
                  type="text"
                  value={newLead.location}
                  onChange={(e) =>
                    setNewLead({ ...newLead, location: e.target.value })
                  }
                  placeholder="Pune, Maharashtra"
                />
              </div>

              <div className="modal-field">
                <label>Priority</label>
                <select
                  value={newLead.priority}
                  onChange={(e) =>
                    setNewLead({ ...newLead, priority: e.target.value })
                  }
                >
                  {PRIORITIES.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>

              <button type="submit" className="btn btn-primary">
                Save Lead
              </button>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
