import { useState } from 'react';
import { Boxes, AlertTriangle, CheckCircle2, PackageX } from 'lucide-react';
import KpiCard from '../KpiCard';

export default function InventoryPage({ data, category, searchQuery }) {
  const [filter, setFilter] = useState('all'); // 'all' | 'critical' | 'low' | 'healthy'

  const items = data.inventoryAlerts;
  const criticalCount = items.filter((i) => i.status === 'critical').length;
  const lowCount = items.filter((i) => i.status === 'low').length;
  const healthyCount = items.filter((i) => i.status === 'healthy').length;

  const query = searchQuery.trim().toLowerCase();
  const filtered = items.filter((item) => {
    const matchesStatus = filter === 'all' || item.status === filter;
    const matchesSearch =
      !query ||
      item.name.toLowerCase().includes(query) ||
      item.sku.toLowerCase().includes(query);
    return matchesStatus && matchesSearch;
  });

  return (
    <>
      <div className="kpi-grid">
        <KpiCard
          label="Tracked SKUs"
          value={items.length}
          note={`${category} demo catalog`}
          icon={Boxes}
          tone="blue"
        />
        <KpiCard
          label="Critical Stock"
          value={criticalCount}
          note="Immediate reorder needed"
          icon={PackageX}
          tone="rose"
        />
        <KpiCard
          label="Low Stock"
          value={lowCount}
          note="Below reorder threshold"
          icon={AlertTriangle}
          tone="amber"
        />
        <KpiCard
          label="Healthy Stock"
          value={healthyCount}
          note="Within safe buffer"
          icon={CheckCircle2}
          tone="emerald"
        />
      </div>

      <section className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">{category} Inventory Overview</h2>
            <p className="card-subtitle">
              Filter by stock health or use the top search bar (Demo Data)
            </p>
          </div>

          <div className="pill-group" role="group" aria-label="Filter inventory status">
            {[
              { id: 'all', label: 'All' },
              { id: 'critical', label: 'Critical' },
              { id: 'low', label: 'Low' },
              { id: 'healthy', label: 'Healthy' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={`pill-btn ${filter === tab.id ? 'active' : ''}`}
                onClick={() => setFilter(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="table-scroll">
          {filtered.length === 0 ? (
            <div className="empty-state">No inventory items match the current filter.</div>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>SKU</th>
                  <th>Item Name</th>
                  <th>Current Stock</th>
                  <th>Reorder Level</th>
                  <th style={{ width: 180 }}>Buffer Level</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((item) => {
                  const pct = Math.min(100, Math.round((item.stock / item.reorderLevel) * 100));
                  return (
                    <tr key={item.id}>
                      <td className="cell-strong tabular-nums">{item.sku}</td>
                      <td className="cell-strong">{item.name}</td>
                      <td className="tabular-nums">
                        {item.stock} {item.unit}
                      </td>
                      <td className="tabular-nums">
                        {item.reorderLevel} {item.unit}
                      </td>
                      <td>
                        <div className="stock-bar-track" style={{ marginTop: 0 }}>
                          <div
                            className={`stock-bar-fill ${item.status}`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </td>
                      <td>
                        <span className={`status-badge ${item.status}`}>
                          {item.status === 'critical'
                            ? 'Critical'
                            : item.status === 'low'
                              ? 'Low Stock'
                              : 'Healthy'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </section>
    </>
  );
}

