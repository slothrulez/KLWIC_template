import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from 'recharts';
import { formatINR, formatShortINR } from '../data/demoData';

const BAR_COLORS = ['#1d4ed8', '#2563eb', '#3b82f6', '#60a5fa', '#93c5fd', '#bfdbfe'];

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null;
  const row = payload[0].payload;

  return (
    <div className="custom-tooltip">
      <div className="custom-tooltip-title">{label} (Demo)</div>
      <div className="custom-tooltip-row">
        <span>Revenue</span>
        <strong className="tabular-nums">{formatINR(row.revenue)}</strong>
      </div>
      <div className="custom-tooltip-row">
        <span>Units Sold</span>
        <strong className="tabular-nums">{row.units}</strong>
      </div>
    </div>
  );
}

/**
 * Recharts BarChart showing top-performing products for the selected category.
 */
export default function ProductBarChart({ data, category }) {
  return (
    <section className="card">
      <div className="card-header">
        <div>
          <h2 className="card-title">Product Performance</h2>
          <p className="card-subtitle">
            Top {category} items by revenue (Demo Data)
          </p>
        </div>
      </div>

      <div className="chart-box">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 10, right: 8, left: 0, bottom: 20 }}>
            <CartesianGrid strokeDasharray="4 4" stroke="#e2e8f0" vertical={false} />
            <XAxis
              dataKey="name"
              tick={{ fill: '#64748b', fontSize: 11.5 }}
              axisLine={{ stroke: '#e2e8f0' }}
              tickLine={false}
              interval={0}
              angle={-18}
              textAnchor="end"
              height={46}
            />
            <YAxis
              tickFormatter={formatShortINR}
              tick={{ fill: '#64748b', fontSize: 12 }}
              axisLine={false}
              tickLine={false}
              width={56}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: '#f1f5f9' }} />
            <Bar dataKey="revenue" name="Revenue" radius={[8, 8, 0, 0]} maxBarSize={44}>
              {data.map((entry, idx) => (
                <Cell key={entry.name} fill={BAR_COLORS[idx % BAR_COLORS.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}

