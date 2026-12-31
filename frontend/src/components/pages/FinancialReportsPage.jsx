import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { IndianRupee, Wallet, TrendingUp, FileText, Download } from 'lucide-react';
import KpiCard from '../KpiCard';
import { DEMO_REPORTS, formatINR, formatShortINR } from '../../data/demoData';

function FinancialTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="custom-tooltip">
      <div className="custom-tooltip-title">{label} 2026 (Demo)</div>
      {payload.map((entry) => (
        <div key={entry.dataKey} className="custom-tooltip-row">
          <span>
            <span className="tooltip-dot" style={{ backgroundColor: entry.color }} />
            {entry.name}
          </span>
          <strong className="tabular-nums">{formatINR(entry.value)}</strong>
        </div>
      ))}
    </div>
  );
}

export default function FinancialReportsPage({ data, category }) {
  const marginPct = ((data.kpis.netProfit.value / data.kpis.revenue.value) * 100).toFixed(1);

  return (
    <>
      <div className="kpi-grid">
        <KpiCard
          label="Gross Revenue"
          value={formatINR(data.kpis.revenue.value)}
          delta={data.kpis.revenue.delta}
          trend="up"
          note="Demo P&L summary"
          icon={IndianRupee}
          tone="blue"
        />
        <KpiCard
          label="Operating Expenses"
          value={formatINR(data.kpis.expenses.value)}
          delta={data.kpis.expenses.delta}
          trend="down"
          note="COGS + overheads"
          icon={Wallet}
          tone="rose"
        />
        <KpiCard
          label="Net Profit"
          value={formatINR(data.kpis.netProfit.value)}
          delta={data.kpis.netProfit.delta}
          trend="up"
          note={`${marginPct}% margin`}
          icon={TrendingUp}
          tone="emerald"
        />
        <KpiCard
          label="Prepared Reports"
          value={DEMO_REPORTS.length}
          note="Sample templates"
          icon={FileText}
          tone="indigo"
        />
      </div>

      <div className="charts-grid">
        <section className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Revenue vs Expenses</h2>
              <p className="card-subtitle">
                Monthly comparison for {category} (Demo Data)
              </p>
            </div>
          </div>

          <div className="chart-box">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.monthlyTrend} margin={{ top: 10, right: 12, left: 0, bottom: 4 }}>
                <CartesianGrid strokeDasharray="4 4" stroke="#e2e8f0" vertical={false} />
                <XAxis
                  dataKey="month"
                  tick={{ fill: '#64748b', fontSize: 12 }}
                  axisLine={{ stroke: '#e2e8f0' }}
                  tickLine={false}
                />
                <YAxis
                  tickFormatter={formatShortINR}
                  tick={{ fill: '#64748b', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  width={60}
                />
                <Tooltip content={<FinancialTooltip />} cursor={{ fill: '#f1f5f9' }} />
                <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
                <Bar dataKey="revenue" name="Revenue" fill="#2563eb" radius={[6, 6, 0, 0]} />
                <Bar dataKey="expenses" name="Expenses" fill="#cbd5e1" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Expense Breakdown</h2>
              <p className="card-subtitle">Major cost heads (Demo Data)</p>
            </div>
          </div>

          <div className="alert-list">
            {data.expenseBreakdown.map((item) => {
              const pct = Math.round((item.value / data.kpis.expenses.value) * 100);
              return (
                <div key={item.name} className="alert-item">
                  <div className="alert-item-main">
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        gap: 10,
                        fontSize: 13.5,
                      }}
                    >
                      <span className="cell-strong">{item.name}</span>
                      <span className="cell-strong tabular-nums">
                        {formatINR(item.value)} ({pct}%)
                      </span>
                    </div>
                    <div className="stock-bar-track">
                      <div
                        className="stock-bar-fill"
                        style={{ width: `${pct}%`, background: '#2563eb' }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      <section className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Downloadable Report Templates</h2>
            <p className="card-subtitle">
              Export buttons are disabled in Demo Mode until backend reporting is connected.
            </p>
          </div>
        </div>

        <div className="alert-list">
          {DEMO_REPORTS.map((report) => (
            <div key={report.id} className="report-item">
              <div>
                <div className="cell-strong">{report.name}</div>
                <div className="card-subtitle">
                  {report.period} · {report.format}
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span className="status-badge completed">{report.status}</span>
                <button
                  type="button"
                  className="btn-secondary"
                  disabled
                  title="Connect backend API to export real reports"
                  style={{ opacity: 0.65, cursor: 'not-allowed' }}
                >
                  <Download size={14} />
                  Export
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

