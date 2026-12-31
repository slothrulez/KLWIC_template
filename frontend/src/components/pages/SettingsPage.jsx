import { useState } from 'react';
import { CheckCircle2, Info } from 'lucide-react';
import { BUSINESS_CATEGORIES } from '../../data/demoData';

export default function SettingsPage({ selectedCategory, onCategoryChange }) {
  const [businessName, setBusinessName] = useState('VyapaarMitra Demo Enterprise');
  const [ownerEmail, setOwnerEmail] = useState('owner@example-demo.in');
  const [currency, setCurrency] = useState('INR (₹)');
  const [lowStockAlerts, setLowStockAlerts] = useState(true);
  const [weeklyDigest, setWeeklyDigest] = useState(true);
  const [demoBadge, setDemoBadge] = useState(true);
  const [saved, setSaved] = useState(false);

  function handleSave(e) {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2600);
  }

  return (
    <div className="overview-bottom-grid">
      <section className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Workspace Settings</h2>
            <p className="card-subtitle">
              Local UI preferences for this demo session (not persisted to a database)
            </p>
          </div>
        </div>

        <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div className="form-grid">
            <label className="form-field">
              <span className="form-label">Business Display Name</span>
              <input
                type="text"
                className="text-input"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
              />
            </label>

            <label className="form-field">
              <span className="form-label">Default Business Category</span>
              <select
                className="text-input"
                value={selectedCategory}
                onChange={(e) => onCategoryChange(e.target.value)}
              >
                {BUSINESS_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </label>

            <label className="form-field">
              <span className="form-label">Contact Email (Demo)</span>
              <input
                type="email"
                className="text-input"
                value={ownerEmail}
                onChange={(e) => setOwnerEmail(e.target.value)}
              />
            </label>

            <label className="form-field">
              <span className="form-label">Currency</span>
              <input
                type="text"
                className="text-input"
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                readOnly
              />
            </label>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <button type="submit" className="btn-primary">
              Save Preferences
            </button>
            {saved && (
              <span className="toast-inline">
                <CheckCircle2 size={15} />
                Preferences updated in local state (demo)
              </span>
            )}
          </div>
        </form>
      </section>

      <div className="overview-side-stack">
        <section className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Notifications &amp; Display</h2>
              <p className="card-subtitle">Toggle dashboard behavior</p>
            </div>
          </div>

          <div>
            <div className="toggle-row">
              <div>
                <div className="cell-strong">Low-Stock Alerts</div>
                <div className="card-subtitle">Highlight items below reorder levels</div>
              </div>
              <button
                type="button"
                className={`toggle-switch ${lowStockAlerts ? 'on' : ''}`}
                onClick={() => setLowStockAlerts((v) => !v)}
                aria-label="Toggle low-stock alerts"
              >
                <span className="toggle-knob" />
              </button>
            </div>

            <div className="toggle-row">
              <div>
                <div className="cell-strong">Weekly Summary Digest</div>
                <div className="card-subtitle">Email digest placeholder preference</div>
              </div>
              <button
                type="button"
                className={`toggle-switch ${weeklyDigest ? 'on' : ''}`}
                onClick={() => setWeeklyDigest((v) => !v)}
                aria-label="Toggle weekly digest"
              >
                <span className="toggle-knob" />
              </button>
            </div>

            <div className="toggle-row">
              <div>
                <div className="cell-strong">Demo Data Indicator</div>
                <div className="card-subtitle">Keep clear demo labelling visible</div>
              </div>
              <button
                type="button"
                className={`toggle-switch ${demoBadge ? 'on' : ''}`}
                onClick={() => setDemoBadge((v) => !v)}
                aria-label="Toggle demo data indicator"
              >
                <span className="toggle-knob" />
              </button>
            </div>
          </div>
        </section>

        <div className="info-note">
          <Info size={16} style={{ flexShrink: 0, marginTop: 2, color: '#2563eb' }} />
          <span>
            Backend connection (<code>backend/app/main.py</code>) is untouched. You can wire
            live endpoints here once authentication and real datasets are configured.
          </span>
        </div>
      </div>
    </div>
  );
}

