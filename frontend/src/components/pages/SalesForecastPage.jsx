import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { LineChart, TrendingUp, CalendarRange, Info } from 'lucide-react';
import KpiCard from '../KpiCard';
import { formatINR, formatShortINR } from '../../data/demoData';

function ForecastTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="custom-tooltip">
      <div className="custom-tooltip-title">{label} (Demo Projection)</div>
      {payload.map(
        (entry) =>
          entry.value != null && (
            <div key={entry.dataKey} className="custom-tooltip-row">
              <span>
                <span className="tooltip-dot" style={{ backgroundColor: entry.color }} />
                {entry.name}
              </span>
              <strong className="tabular-nums">{formatINR(entry.value)}</strong>
            </div>
          )
      )}
    </div>
  );
}

export default function SalesForecastPage({ data, category }) {
  const latestActual = data.forecast.find((p) => p.period === 'Dec')?.actual ?? 0;
  const marchForecast = data.forecast[data.forecast.length - 1]?.forecast ?? 0;
  const projectedGrowth = latestActual
    ? (((marchForecast - latestActual) / latestActual) * 100).toFixed(1)
    : '0.0';

  return (
    <>
      <div className="kpi-grid">
        <KpiCard
          label="Latest Actual (Dec)"
          value={formatINR(latestActual)}
          note="Demo baseline"
          icon={CalendarRange}
          tone="blue"
        />
        <KpiCard
          label="Projected (Mar)"
          value={formatINR(marchForecast)}
          delta={`+${projectedGrowth}%`}
          trend="up"
          note="90-day demo estimate"
          icon={LineChart}
          tone="emerald"
        />
        <KpiCard
          label="Growth Trajectory"
          value={`+${projectedGrowth}%`}
          note="vs Dec baseline"
          icon={TrendingUp}
          tone="indigo"
        />
        <KpiCard
          label="Model Status"
          value="Demo Mode"
          note="ML pipeline pending"
          icon={Info}
          tone="amber"
        />
      </div>

      <section className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">{category} 3-Month Sales Forecast</h2>
            <p className="card-subtitle">
              Actual vs projected revenue curve — illustrative DEMO DATA only
            </p>
          </div>
          <span className="demo-pill">Placeholder Forecast</span>
        </div>

        <div className="chart-box tall">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data.forecast} margin={{ top: 12, right: 16, left: 0, bottom: 4 }}>
              <defs>
                <linearGradient id="actualFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2563eb" stopOpacity={0.22} />
                  <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="forecastFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="4 4" stroke="#e2e8f0" vertical={false} />
              <XAxis
                dataKey="period"
                tick={{ fill: '#64748b', fontSize: 12 }}
                axisLine={{ stroke: '#e2e8f0' }}
                tickLine={false}
              />
              <YAxis
                tickFormatter={formatShortINR}
                tick={{ fill: '#64748b', fontSize: 12 }}
                axisLine={false}
                tickLine={false}
                width={62}
              />
              <Tooltip content={<ForecastTooltip />} />
              <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
              <Area
                type="monotone"
                dataKey="actual"
                name="Actual (Demo)"
                stroke="#2563eb"
                strokeWidth={3}
                fill="url(#actualFill)"
                connectNulls={false}
              />
              <Area
                type="monotone"
                dataKey="forecast"
                name="Forecast (Demo)"
                stroke="#0ea5e9"
                strokeWidth={2.5}
                strokeDasharray="6 4"
                fill="url(#forecastFill)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="info-note" style={{ marginTop: 14 }}>
          <Info size={16} style={{ flexShrink: 0, marginTop: 2, color: '#2563eb' }} />
          <span>
            This chart uses placeholder forecast numbers so you can preview the layout. Once
            your trained models are saved under <code>ml/saved_models/</code> and exposed via
            FastAPI, this page can render live predictions.
          </span>
        </div>
      </section>
    </>
  );
}

