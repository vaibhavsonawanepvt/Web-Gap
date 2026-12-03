import React, { useState, useEffect, useCallback } from 'react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';
import ExplorerPage from './pages/ExplorerPage';
import LeadsPage from './pages/LeadsPage';
import AnalyticsPage from './pages/AnalyticsPage';
import SettingsPage from './pages/SettingsPage';
import {
  loadLeads,
  saveLeads,
  loadSettings,
  saveSettings,
} from './services/businessService';

const VALID_PAGES = new Set(['home', 'explorer', 'leads', 'analytics', 'settings']);

function getPageFromHash() {
  const raw = window.location.hash.replace(/^#\/?/, '').toLowerCase();
  return VALID_PAGES.has(raw) ? raw : 'home';
}

export default function App() {
  const [currentPage, setCurrentPage] = useState(getPageFromHash);
  const [leads, setLeads] = useState(loadLeads);
  const [settings, setSettings] = useState(loadSettings);
  const [explorerQuery, setExplorerQuery] = useState(null);
  const [toast, setToast] = useState('');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', settings.theme || 'light');
  }, [settings.theme]);

  useEffect(() => {
    const onHashChange = () => setCurrentPage(getPageFromHash());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const showToast = useCallback((msg) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(''), 3000);
    return () => clearTimeout(timer);
  }, [toast]);

  const navigate = (page) => {
    const target = VALID_PAGES.has(page) ? page : 'home';
    window.location.hash = `#/${target}`;
    setCurrentPage(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleTheme = () => {
    const nextTheme = settings.theme === 'dark' ? 'light' : 'dark';
    const updated = { ...settings, theme: nextTheme };
    setSettings(updated);
    saveSettings(updated);
  };

  const handleSaveSettings = (newSettings) => {
    setSettings(newSettings);
    saveSettings(newSettings);
  };

  const handleQuickSearch = (location, category) => {
    setExplorerQuery({ location, category, ts: Date.now() });
    navigate('explorer');
  };

  const createLeadRecord = (biz) => ({
    id: `lead-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    sourceBizId: biz.id,
    name: biz.name,
    category: biz.category || 'Business',
    phone: biz.phone || '',
    email: biz.email || '',
    website: biz.website || '',
    address: biz.address || biz.location || '',
    location: biz.location || '',
    status: 'New',
    priority: biz.priority || (biz.phone && biz.email ? 'Hot' : 'Warm'),
    notes: '',
    createdAt: new Date().toISOString(),
  });

  const handleAddLead = (biz) => {
    const exists = leads.some(
      (l) =>
        (biz.id && l.sourceBizId === biz.id) ||
        l.name.toLowerCase() === biz.name.toLowerCase()
    );
    if (exists) {
      showToast('This business is already in your Leads CRM.');
      return;
    }
    const next = [createLeadRecord(biz), ...leads];
    setLeads(next);
    saveLeads(next);
    showToast(`Added "${biz.name}" to Leads CRM!`);
  };

  const handleBulkAddLeads = (bizList) => {
    const existingNames = new Set(leads.map((l) => l.name.toLowerCase()));
    const toAdd = [];
    for (const biz of bizList) {
      if (!existingNames.has(biz.name.toLowerCase())) {
        existingNames.add(biz.name.toLowerCase());
        toAdd.push(createLeadRecord(biz));
      }
    }
    if (toAdd.length > 0) {
      const next = [...toAdd, ...leads];
      setLeads(next);
      saveLeads(next);
    }
    return toAdd.length;
  };

  const handleUpdateLead = (leadId, patch) => {
    const next = leads.map((l) => (l.id === leadId ? { ...l, ...patch } : l));
    setLeads(next);
    saveLeads(next);
  };

  const handleDeleteLead = (leadId) => {
    const next = leads.filter((l) => l.id !== leadId);
    setLeads(next);
    saveLeads(next);
    showToast('Lead removed.');
  };

  const handleClearLeads = () => {
    setLeads([]);
    saveLeads([]);
    showToast('All saved leads cleared.');
  };

  return (
    <>
      <Navbar
        currentPage={currentPage}
        onNavigate={navigate}
        leadsCount={leads.length}
        theme={settings.theme}
        onToggleTheme={handleToggleTheme}
      />

      <main style={{ flex: 1 }}>
        {currentPage === 'home' && (
          <HomePage
            leads={leads}
            onQuickSearch={handleQuickSearch}
            onNavigate={navigate}
          />
        )}

        {currentPage === 'explorer' && (
          <ExplorerPage
            initialQuery={explorerQuery}
            leads={leads}
            settings={settings}
            onAddLead={handleAddLead}
            onBulkAddLeads={handleBulkAddLeads}
            showToast={showToast}
          />
        )}

        {currentPage === 'leads' && (
          <LeadsPage
            leads={leads}
            onUpdateLead={handleUpdateLead}
            onDeleteLead={handleDeleteLead}
            onAddLead={handleAddLead}
            onNavigate={navigate}
            showToast={showToast}
          />
        )}

        {currentPage === 'analytics' && <AnalyticsPage leads={leads} />}

        {currentPage === 'settings' && (
          <SettingsPage
            settings={settings}
            onSaveSettings={handleSaveSettings}
            onClearLeads={handleClearLeads}
            leadsCount={leads.length}
            showToast={showToast}
          />
        )}
      </main>

      <Footer onNavigate={navigate} />

      {toast && <div className="toast-banner">{toast}</div>}
    </>
  );
}
