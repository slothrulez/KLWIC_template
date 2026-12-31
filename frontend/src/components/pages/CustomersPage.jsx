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
import { Users, Crown, UserPlus, UserMinus } from 'lucide-react';
import KpiCard from '../KpiCard';
import { formatINR } from '../../data/demoData';

const SEGMENT_COLORS = ['#059669', '#2563eb', '#0ea5e9', '#ef4444'];

function SegmentTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="custom-tooltip">
      <div className="custom-tooltip-title">{label} Segment (Demo)</div>
      <div className="custom-tooltip-row">
        <span>Customers</span>
        <strong>{payload[0].value}</strong>
      </div>
    </div>
  );
}

export default function CustomersPage({ data, category, searchQuery }) {
  const total = data.customerSegments.reduce((sum, s) => sum + s.count, 0);
  const vip = data.customerSegments.find((s) => s.segment === 'VIP')?.count ?? 0;
  const newly = data.customerSegments.find((s) => s.segment === 'New')?.count ?? 0;
  const atRisk = data.customerSegments.find((s) => s.segment === 'At-Risk')?.count ?? 0;

  const query = searchQuery.trim().toLowerCase();
  const filtered = query
    ? data.customers.filter(
        (c) =>
          c.name.toLowerCase().includes(query) ||
          c.segment.toLowerCase().includes(query)
      )
    : data.customers;

  return (
    <>
      <div className="kpi-grid">
        <KpiCard
          label="Total Customers"
          value={total}
          note={`${category} demo base`}
          icon={Users}
          tone="blue"
        />
        <KpiCard
          label="VIP Repeat Buyers"
          value={vip}
          note="High lifetime value"
          icon={Crown}
          tone="emerald"
        />
        <KpiCard
          label="New Customers"
          value={newly}
          delta="+11.0%"
          trend="up"
          note="joined this month"
          icon={UserPlus}
          tone="indigo"
        />
        <KpiCard
          label="At-Risk Accounts"
          value={atRisk}
          note="No order in 21+ days"
          icon={UserMinus}
          tone="rose"
        />
      </div>

      <div className="charts-grid">
        <section className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Customer Accounts</h2>
              <p className="card-subtitle">
                Sample customer list ranked by activity (Demo Data)
              </p>
            </div>
          </div>

          <div className="table-scroll">
            {filtered.length === 0 ? (
              <div className="empty-state">No customers match &ldquo;{searchQuery}&rdquo;.</div>
            ) : (
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Customer</th>
                    <th>Segment</th>
                    <th>Orders</th>
                    <th className="text-right">Total Spend</th>
                    <th>Last Visit</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((customer) => (
                    <tr key={customer.id}>
                      <td className="cell-strong">{customer.name}</td>
                      <td>
                        <span className={`status-badge ${customer.segment.toLowerCase()}`}>
                          {customer.segment}
                        </span>
                      </td>
                      <td className="tabular-nums">{customer.orders}</td>
                      <td className="text-right cell-strong tabular-nums">
                        {formatINR(customer.spend)}
                      </td>
                      <td>{customer.lastVisit}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>

        <section className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Segment Distribution</h2>
              <p className="card-subtitle">Counts by retention bucket (Demo Data)</p>
            </div>
          </div>

          <div className="chart-box">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.customerSegments} margin={{ top: 10, right: 12, left: 0, bottom: 4 }}>
                <CartesianGrid strokeDasharray="4 4" stroke="#e2e8f0" vertical={false} />
                <XAxis
                  dataKey="segment"
                  tick={{ fill: '#64748b', fontSize: 12 }}
                  axisLine={{ stroke: '#e2e8f0' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: '#64748b', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  width={42}
                />
                <Tooltip content={<SegmentTooltip />} cursor={{ fill: '#f1f5f9' }} />
                <Bar dataKey="count" radius={[8, 8, 0, 0]} maxBarSize={52}>
                  {data.customerSegments.map((entry, idx) => (
                    <Cell key={entry.segment} fill={SEGMENT_COLORS[idx % SEGMENT_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>
    </>
  );
}

