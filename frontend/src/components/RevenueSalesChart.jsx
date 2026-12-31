import { useState } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { formatINR, formatShortINR } from '../data/demoData';

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null;

  return (
    <div className="custom-tooltip">
      <div className="custom-tooltip-title">{label} 2026 (Demo)</div>
      {payload.map((entry) => (
        <div key={entry.dataKey} className="custom-tooltip-row">
          <span>
            <span
              className="tooltip-dot"
              style={{ backgroundColor: entry.color }}
            />
            {entry.name}
          </span>
          <strong className="tabular-nums">
            {entry.dataKey === 'sales' ? `${entry.value} orders` : formatINR(entry.value)}
          </strong>
        </div>
      ))}
    </div>
  );
}

/**
 * Recharts LineChart comparing monthly revenue and sales order volume.
 */
export default function RevenueSalesChart({ data, category }) {
  const [mode, setMode] = useState('both'); // 'both' | 'financial'

  return (
    <section className="card">
      <div className="card-header">
        <div>
          <h2 className="card-title">Revenue &amp; Sales Trend</h2>
          <p className="card-subtitle">
            {category} — 6-month illustrative trajectory (Demo Data)
          </p>
        </div>

        <div className="pill-group" role="group" aria-label="Chart view mode">
          <button
            type="button"
            className={`pill-btn ${mode === 'both' ? 'active' : ''}`}
            onClick={() => setMode('both')}
          >
            Revenue &amp; Orders
          </button>
          <button
            type="button"
            className={`pill-btn ${mode === 'financial' ? 'active' : ''}`}
            onClick={() => setMode('financial')}
          >
            Rev vs Exp
          </button>
        </div>
      </div>

      <div className="chart-box">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 10, right: 16, left: 0, bottom: 4 }}>
            <CartesianGrid strokeDasharray="4 4" stroke="#e2e8f0" vertical={false} />
            <XAxis
              dataKey="month"
              tick={{ fill: '#64748b', fontSize: 12 }}
              axisLine={{ stroke: '#e2e8f0' }}
              tickLine={false}
            />
            <YAxis
              yAxisId="left"
              tickFormatter={formatShortINR}
              tick={{ fill: '#64748b', fontSize: 12 }}
              axisLine={false}
              tickLine={false}
              width={62}
            />
            {mode === 'both' && (
              <YAxis
                yAxisId="right"
                orientation="right"
                tick={{ fill: '#64748b', fontSize: 12 }}
                axisLine={false}
                tickLine={false}
                width={44}
              />
            )}
            <Tooltip content={<CustomTooltip />} />
            <Legend
              wrapperStyle={{ fontSize: 12, paddingTop: 8 }}
              iconType="circle"
            />
            <Line
              yAxisId="left"
              type="monotone"
              dataKey="revenue"
              name="Revenue"
              stroke="#2563eb"
              strokeWidth={3}
              dot={{ r: 4, fill: '#2563eb', strokeWidth: 2, stroke: '#ffffff' }}
              activeDot={{ r: 6 }}
            />
            {mode === 'both' ? (
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="sales"
                name="Sales Orders"
                stroke="#0ea5e9"
                strokeWidth={2.5}
                strokeDasharray="5 4"
                dot={{ r: 3.5, fill: '#0ea5e9', strokeWidth: 2, stroke: '#ffffff' }}
                activeDot={{ r: 6 }}
              />
            ) : (
              <Line
                yAxisId="left"
                type="monotone"
                dataKey="expenses"
                name="Expenses"
                stroke="#f43f5e"
                strokeWidth={2.5}
                dot={{ r: 3.5, fill: '#f43f5e', strokeWidth: 2, stroke: '#ffffff' }}
                activeDot={{ r: 6 }}
              />
            )}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}

