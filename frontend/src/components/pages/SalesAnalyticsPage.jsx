import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
} from 'recharts';
import { IndianRupee, ShoppingBag, Percent, Award } from 'lucide-react';
import KpiCard from '../KpiCard';
import RevenueSalesChart from '../RevenueSalesChart';
import ProductBarChart from '../ProductBarChart';
import { formatINR } from '../../data/demoData';

const PIE_COLORS = ['#2563eb', '#0ea5e9', '#64748b'];

function ChannelTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null;
  const item = payload[0];
  return (
    <div className="custom-tooltip">
      <div className="custom-tooltip-title">{item.name} (Demo)</div>
      <div className="custom-tooltip-row">
        <span>Share</span>
        <strong>{item.value}%</strong>
      </div>
    </div>
  );
}

export default function SalesAnalyticsPage({ data, category }) {
  const avgOrderValue = Math.round(data.kpis.revenue.value / data.kpis.orders.value);
  const topProduct = data.productPerformance[0];
  const netMargin = ((data.kpis.netProfit.value / data.kpis.revenue.value) * 100).toFixed(1);

  return (
    <>
      <div className="kpi-grid">
        <KpiCard
          label="Monthly Revenue"
          value={formatINR(data.kpis.revenue.value)}
          delta={data.kpis.revenue.delta}
          trend="up"
          note="Demo data"
          icon={IndianRupee}
          tone="blue"
        />
        <KpiCard
          label="Total Orders"
          value={data.kpis.orders.value.toLocaleString('en-IN')}
          delta={data.kpis.orders.delta}
          trend="up"
          note={data.period}
          icon={ShoppingBag}
          tone="indigo"
        />
        <KpiCard
          label="Avg. Order Value"
          value={formatINR(avgOrderValue)}
          delta="+4.1%"
          trend="up"
          note="per order (demo)"
          icon={Award}
          tone="emerald"
        />
        <KpiCard
          label="Net Profit Margin"
          value={`${netMargin}%`}
          delta="+1.8 pts"
          trend="up"
          note="after operating costs"
          icon={Percent}
          tone="amber"
        />
      </div>

      <RevenueSalesChart data={data.monthlyTrend} category={category} />

      <div className="equal-grid">
        <ProductBarChart data={data.productPerformance} category={category} />

        <section className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Sales Channel Mix</h2>
              <p className="card-subtitle">
                Revenue share by channel for {category} (Demo Data)
              </p>
            </div>
          </div>

          <div className="chart-box short">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data.channels}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={58}
                  outerRadius={90}
                  paddingAngle={4}
                >
                  {data.channels.map((entry, idx) => (
                    <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<ChannelTooltip />} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="info-note" style={{ marginTop: 12 }}>
            <span>
              Top performer in demo records: <strong>{topProduct.name}</strong> with{' '}
              <strong>{formatINR(topProduct.revenue)}</strong> revenue across{' '}
              <strong>{topProduct.units}</strong> units sold.
            </span>
          </div>
        </section>
      </div>
    </>
  );
}

