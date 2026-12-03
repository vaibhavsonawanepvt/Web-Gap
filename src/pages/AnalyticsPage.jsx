import React, { useMemo } from 'react';
import './AnalyticsPage.css';

const STATUS_LIST = ['New', 'Contacted', 'Qualified', 'Converted', 'Lost'];

export default function AnalyticsPage({ leads }) {
  const total = leads.length;

  const stats = useMemo(() => {
    const byStatus = STATUS_LIST.map((s) => {
      const count = leads.filter((l) => l.status === s).length;
      const pct = total > 0 ? Math.round((count / total) * 100) : 0;
      return { status: s, count, pct };
    });

    const locationMap = {};
    const categoryMap = {};
    for (const l of leads) {
      const loc = l.location || 'Unknown';
      const cat = l.category || 'Business';
      locationMap[loc] = (locationMap[loc] || 0) + 1;
      categoryMap[cat] = (categoryMap[cat] || 0) + 1;
    }

    const topLocations = Object.entries(locationMap)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    const topCategories = Object.entries(categoryMap)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    const withPhone = leads.filter((l) => Boolean(l.phone)).length;
    const withEmail = leads.filter((l) => Boolean(l.email)).length;
    const converted = leads.filter((l) => l.status === 'Converted').length;
    const conversionRate =
      total > 0 ? Math.round((converted / total) * 100) : 0;

    return {
      byStatus,
      topLocations,
      topCategories,
      withPhone,
      withEmail,
      conversionRate,
    };
  }, [leads, total]);

  return (
    <section className="page-container">
      <div className="analytics-header">
        <h1>Lead Analytics &amp; Coverage</h1>
        <p>
          Visual breakdown of your generated leads by status, location, and
          contact completeness.
        </p>
      </div>

      <div className="analytics-grid">
        <div className="analytics-card">
          <h2>Pipeline Status Breakdown</h2>
          <div className="bar-list">
            {stats.byStatus.map((item) => (
              <div key={item.status} className="bar-row">
                <div className="bar-label-row">
                  <span>{item.status}</span>
                  <span>
                    {item.count} ({item.pct}%)
                  </span>
                </div>
                <div className="bar-track">
                  <div
                    className={`bar-fill ${item.status.toLowerCase()}`}
                    style={{ width: `${item.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="analytics-card">
          <h2>Contact &amp; Conversion Metrics</h2>
          <div className="summary-stats">
            <div className="summary-box">
              <div className="summary-box-label">Total Leads</div>
              <div className="summary-box-val">{total}</div>
            </div>

            <div className="summary-box">
              <div className="summary-box-label">Conversion Rate</div>
              <div className="summary-box-val">{stats.conversionRate}%</div>
            </div>

            <div className="summary-box">
              <div className="summary-box-label">Leads With Phone</div>
              <div className="summary-box-val">{stats.withPhone}</div>
            </div>

            <div className="summary-box">
              <div className="summary-box-label">Leads With Email</div>
              <div className="summary-box-val">{stats.withEmail}</div>
            </div>
          </div>
        </div>

        <div className="analytics-card">
          <h2>Top Locations</h2>
          {stats.topLocations.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              Generate leads to see location insights.
            </p>
          ) : (
            <div className="bar-list">
              {stats.topLocations.map(([loc, count]) => {
                const pct = total > 0 ? Math.round((count / total) * 100) : 0;
                return (
                  <div key={loc} className="bar-row">
                    <div className="bar-label-row">
                      <span>{loc}</span>
                      <span>{count}</span>
                    </div>
                    <div className="bar-track">
                      <div
                        className="bar-fill primary"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="analytics-card">
          <h2>Top Business Categories</h2>
          {stats.topCategories.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              Generate leads to see category breakdown.
            </p>
          ) : (
            <div className="bar-list">
              {stats.topCategories.map(([cat, count]) => {
                const pct = total > 0 ? Math.round((count / total) * 100) : 0;
                return (
                  <div key={cat} className="bar-row">
                    <div className="bar-label-row">
                      <span>{cat}</span>
                      <span>{count}</span>
                    </div>
                    <div className="bar-track">
                      <div
                        className="bar-fill converted"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
