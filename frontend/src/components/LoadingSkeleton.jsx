/**
 * Smooth shimmer skeleton displayed briefly during category/page transitions.
 */
export default function LoadingSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading dashboard data" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="kpi-grid">
        {[1, 2, 3, 4].map((n) => (
          <div key={n} className="kpi-card">
            <div className="skeleton skel-line" style={{ width: '55%' }} />
            <div className="skeleton skel-title" />
            <div className="skeleton skel-line" style={{ width: '70%' }} />
          </div>
        ))}
      </div>

      <div className="charts-grid">
        <div className="card">
          <div className="skeleton skel-line" style={{ width: '40%', marginBottom: 16 }} />
          <div className="skeleton skel-chart" />
        </div>
        <div className="card">
          <div className="skeleton skel-line" style={{ width: '45%', marginBottom: 16 }} />
          <div className="skeleton skel-chart" />
        </div>
      </div>
    </div>
  );
}

