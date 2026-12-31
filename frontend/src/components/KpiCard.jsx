import { ArrowUpRight, ArrowDownRight } from 'lucide-react';

/**
 * Reusable KPI metric card used across Overview and sub-pages.
 */
export default function KpiCard({
  label,
  value,
  delta,
  trend = 'up',
  note,
  icon: Icon,
  tone = 'blue',
}) {
  const isUp = trend === 'up';

  return (
    <div className="kpi-card">
      <div className="kpi-top">
        <span className="kpi-label">{label}</span>
        <div className={`kpi-icon-wrap ${tone}`} aria-hidden="true">
          <Icon size={20} strokeWidth={2.1} />
        </div>
      </div>

      <div className="kpi-value tabular-nums">{value}</div>

      <div className="kpi-footer">
        {delta && (
          <span className={`delta-badge ${isUp ? 'up' : 'down'}`}>
            {isUp ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}
            {delta}
          </span>
        )}
        {note && <span>{note}</span>}
      </div>
    </div>
  );
}

