import { AlertTriangle, ArrowRight } from 'lucide-react';

/**
 * Displays low and critical stock items requiring attention.
 */
export default function InventoryAlerts({ items, onViewAll }) {
  const flagged = items.filter((item) => item.status !== 'healthy');

  return (
    <section className="card">
      <div className="card-header">
        <div>
          <h2 className="card-title">Inventory Alerts</h2>
          <p className="card-subtitle">
            {flagged.length} item{flagged.length === 1 ? '' : 's'} below reorder threshold (Demo)
          </p>
        </div>

        {onViewAll && (
          <button type="button" className="btn-secondary" onClick={onViewAll}>
            View All
            <ArrowRight size={14} />
          </button>
        )}
      </div>

      <div className="alert-list">
        {flagged.length === 0 ? (
          <div className="empty-state">All items are currently well stocked.</div>
        ) : (
          flagged.map((item) => {
            const pct = Math.min(100, Math.round((item.stock / item.reorderLevel) * 100));
            return (
              <div key={item.id} className={`alert-item ${item.status}`}>
                <div className="alert-item-main">
                  <div className="alert-item-name">{item.name}</div>
                  <div className="alert-item-meta">
                    SKU: {item.sku} · <strong>{item.stock}</strong> / {item.reorderLevel}{' '}
                    {item.unit}
                  </div>
                  <div className="stock-bar-track">
                    <div
                      className={`stock-bar-fill ${item.status}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>

                <span className={`status-badge ${item.status}`}>
                  <AlertTriangle size={12} />
                  {item.status === 'critical' ? 'Critical' : 'Low Stock'}
                </span>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}

