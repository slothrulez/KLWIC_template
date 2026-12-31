import { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  ScatterChart,
  Scatter,
  ZAxis,
  ComposedChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine,
} from 'recharts';
import {
  Calendar,
  Download,
  AlertTriangle,
  X,
  Info,
  MousePointerClick,
  Boxes,
  Users,
} from 'lucide-react';
import { formatINR, formatShortINR } from '../../data/demoData';

const DONUT_COLORS = ['#1d4ed8', '#2563eb', '#0ea5e9', '#38bdf8', '#64748b', '#94a3b8', '#cbd5e1'];

const RISK_COLORS = {
  critical: '#dc2626',
  low: '#d97706',
  overstock: '#6366f1',
  healthy: '#059669',
};

const RFM_COLORS = {
  VIP: '#059669',
  Regular: '#2563eb',
  New: '#0ea5e9',
  'At-Risk': '#dc2626',
};

/**
 * Triggers a CSV download of any chart's underlying data rows.
 */
function exportRowsToCsv(filename, rows) {
  if (!rows || rows.length === 0) return;
  const headers = Object.keys(rows[0]);
  const csvLines = [
    headers.join(','),
    ...rows.map((row) =>
      headers
        .map((key) => {
          const val = row[key];
          if (val == null || typeof val === 'object') return '';
          const str = String(val).replace(/"/g, '""');
          return /[",\n]/.test(str) ? `"${str}"` : str;
        })
        .join(',')
    ),
  ];
  const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

/* ---------- Custom Tooltips ---------- */
function CurrencyTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null;
  const row = payload[0].payload;
  return (
    <div className="custom-tooltip">
      <div className="custom-tooltip-title">
        {row.date || label} {row.isAnomaly ? '· ANOMALY' : ''}
      </div>
      {payload.map(
        (entry) =>
          entry.value != null && (
            <div key={entry.dataKey} className="custom-tooltip-row">
              <span>
                <span className="tooltip-dot" style={{ backgroundColor: entry.color }} />
                {entry.name}
              </span>
              <strong className="tabular-nums">
                {Array.isArray(entry.value)
                  ? `${formatINR(entry.value[0])} – ${formatINR(entry.value[1])}`
                  : formatINR(entry.value)}
              </strong>
            </div>
          )
      )}
    </div>
  );
}

function PercentTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null;
  const row = payload[0].payload;
  return (
    <div className="custom-tooltip">
      <div className="custom-tooltip-title">{row.date}</div>
      <div className="custom-tooltip-row">
        <span>Profit Margin</span>
        <strong className="tabular-nums">{row.marginPct}%</strong>
      </div>
      {row.profit != null && (
        <div className="custom-tooltip-row">
          <span>Net Profit</span>
          <strong className="tabular-nums">{formatINR(row.profit)}</strong>
        </div>
      )}
    </div>
  );
}

function DonutTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null;
  const item = payload[0];
  return (
    <div className="custom-tooltip">
      <div className="custom-tooltip-title">{item.name}</div>
      <div className="custom-tooltip-row">
        <span>Amount</span>
        <strong className="tabular-nums">{formatINR(item.value)}</strong>
      </div>
    </div>
  );
}

function InventoryTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null;
  const item = payload[0].payload;
  return (
    <div className="custom-tooltip">
      <div className="custom-tooltip-title">{item.product}</div>
      <div className="custom-tooltip-row">
        <span>Current Stock</span>
        <strong className="tabular-nums">{item.stock} units</strong>
      </div>
      <div className="custom-tooltip-row">
        <span>Avg Daily Demand</span>
        <strong className="tabular-nums">{item.dailyDemand} / day</strong>
      </div>
      {item.daysCover != null && (
        <div className="custom-tooltip-row">
          <span>Est. Days Cover</span>
          <strong className="tabular-nums">{item.daysCover} days</strong>
        </div>
      )}
      <div className="custom-tooltip-row">
        <span>Risk Status</span>
        <strong style={{ textTransform: 'capitalize' }}>{item.riskStatus}</strong>
      </div>
    </div>
  );
}

function RfmTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null;
  const c = payload[0].payload;
  return (
    <div className="custom-tooltip">
      <div className="custom-tooltip-title">
        {c.customer} ({c.segment})
      </div>
      <div className="custom-tooltip-row">
        <span>Recency</span>
        <strong className="tabular-nums">{c.recency} days ago</strong>
      </div>
      <div className="custom-tooltip-row">
        <span>Frequency</span>
        <strong className="tabular-nums">{c.frequency} orders</strong>
      </div>
      <div className="custom-tooltip-row">
        <span>Monetary</span>
        <strong className="tabular-nums">{formatINR(c.monetary)}</strong>
      </div>
    </div>
  );
}

/* ---------- Clickable Anomaly Dot ---------- */
function ClickableAnomalyDot({ cx, cy, payload, onSelectAnomaly, selectedDate }) {
  if (!payload || !payload.isAnomaly || cx == null || cy == null) {
    return null;
  }
  const isSelected = selectedDate === payload.date;
  return (
    <g
      onClick={(e) => {
        e.stopPropagation();
        onSelectAnomaly(payload);
      }}
      style={{ cursor: 'pointer' }}
    >
      <circle
        cx={cx}
        cy={cy}
        r={isSelected ? 12 : 9}
        fill="rgba(220, 38, 38, 0.18)"
      />
      <circle
        cx={cx}
        cy={cy}
        r={isSelected ? 6.5 : 5.5}
        fill="#dc2626"
        stroke="#ffffff"
        strokeWidth={2}
      />
    </g>
  );
}

/* ---------- Reusable Card Export Button ---------- */
function ChartExportBtn({ onClick, disabled }) {
  return (
    <button
      type="button"
      className="chart-export-btn"
      onClick={onClick}
      disabled={disabled}
      title="Download chart data as CSV"
    >
      <Download size={13} />
      <span>CSV</span>
    </button>
  );
}

const DATE_RANGES = [
  { id: 'all', label: 'All Days', days: null },
  { id: '21d', label: 'Last 21d', days: 21 },
  { id: '14d', label: 'Last 14d', days: 14 },
  { id: '7d', label: 'Last 7d', days: 7 },
];

export default function DetectiveChartsSuite({
  charts,
  category,
  isDemoData,
  dataLabel,
  onDownloadReport,
}) {
  const [dateRange, setDateRange] = useState('all');
  const [anomalyMetric, setAnomalyMetric] = useState('revenue');
  const [productView, setProductView] = useState('rev_profit');
  const [selectedAnomaly, setSelectedAnomaly] = useState(null);
  const [selectedSku, setSelectedSku] = useState(null);
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  const rawTimeline = useMemo(() => charts?.timeline || [], [charts]);

  // Apply interactive date-range filter to timeline charts
  const filteredTimeline = useMemo(() => {
    const rangeObj = DATE_RANGES.find((r) => r.id === dateRange);
    if (!rangeObj || !rangeObj.days || rawTimeline.length <= rangeObj.days) {
      return rawTimeline;
    }
    return rawTimeline.slice(-rangeObj.days);
  }, [rawTimeline, dateRange]);

  const marginSeries = useMemo(
    () => filteredTimeline.filter((pt) => pt.marginPct != null),
    [filteredTimeline]
  );

  const avgMargin = useMemo(() => {
    if (marginSeries.length === 0) return 0;
    const total = marginSeries.reduce((s, p) => s + p.marginPct, 0);
    return Number((total / marginSeries.length).toFixed(1));
  }, [marginSeries]);

  const anomalyPointsCount = useMemo(
    () => filteredTimeline.filter((pt) => pt.isAnomaly).length,
    [filteredTimeline]
  );

  const productRevProfit = charts?.product_revenue_profit || [];
  const productComparison = charts?.product_comparison || [];
  const expenseBreakdown = useMemo(
    () => charts?.expense_breakdown || [],
    [charts]
  );
  const totalExpenses = useMemo(
    () => expenseBreakdown.reduce((sum, item) => sum + item.value, 0),
    [expenseBreakdown]
  );

  const inventoryMatrix = charts?.inventory_matrix || [];
  const customerRfm = charts?.customer_rfm || [];

  // Build Forecast range array `[ciLower, ciUpper]` for Recharts confidence band Area
  const forecastData = useMemo(
    () =>
      (charts?.forecast || []).map((pt) => ({
        ...pt,
        ciBand:
          pt.ciLower != null && pt.ciUpper != null ? [pt.ciLower, pt.ciUpper] : null,
      })),
    [charts]
  );

  const safePrefix = `${category.toLowerCase()}_${isDemoData ? 'demo' : 'uploaded'}`;

  return (
    <section className="bi-suite-wrap" aria-label="Multi-Chart Business Investigation Dashboard">
      {/* Toolbar: Date Range Filters + Source Badge + Export */}
      <div className="bi-toolbar">
        <div className="bi-toolbar-left">
          <span className="bi-section-title">Multi-Chart Investigation Suite</span>
          <span className={`demo-pill ${isDemoData ? '' : 'live-pill'}`}>
            {dataLabel}
          </span>
        </div>

        <div className="bi-toolbar-right">
          <div className="bi-range-wrap">
            <Calendar size={14} style={{ color: '#64748b' }} />
            <div className="pill-group" role="group" aria-label="Filter chart date range">
              {DATE_RANGES.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  className={`pill-btn ${dateRange === r.id ? 'active' : ''}`}
                  onClick={() => setDateRange(r.id)}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            className="btn-secondary"
            onClick={() => exportRowsToCsv(`${safePrefix}_timeline.csv`, filteredTimeline)}
            disabled={filteredTimeline.length === 0}
          >
            <Download size={14} />
            Export Chart Data
          </button>

          {onDownloadReport && (
            <button type="button" className="btn-primary" onClick={onDownloadReport}>
              <Download size={14} />
              Report (.md)
            </button>
          )}
        </div>
      </div>

      {/* 8-Chart Enterprise BI Grid (2 columns on laptop, 1 column on mobile) */}
      <div className="bi-grid">
        {/* 1. Revenue vs Expenses — Dual Line Chart */}
        <article className="card bi-card">
          <div className="card-header">
            <div>
              <h3 className="card-title">1. Revenue vs Expenses</h3>
              <p className="card-subtitle">Dual trend line in INR (₹) · {filteredTimeline.length} period(s)</p>
            </div>
            <ChartExportBtn
              onClick={() => exportRowsToCsv(`${safePrefix}_rev_vs_exp.csv`, filteredTimeline)}
              disabled={filteredTimeline.length === 0}
            />
          </div>
          {filteredTimeline.length > 0 ? (
            <div className="chart-box">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={filteredTimeline} margin={{ top: 8, right: 16, left: 0, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="4 4" stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="shortDate" tick={{ fill: '#64748b', fontSize: 11.5 }} axisLine={{ stroke: '#e2e8f0' }} tickLine={false} />
                  <YAxis tickFormatter={formatShortINR} tick={{ fill: '#64748b', fontSize: 11.5 }} axisLine={false} tickLine={false} width={58} />
                  <Tooltip content={<CurrencyTooltip />} />
                  <Legend wrapperStyle={{ fontSize: 12 }} iconType="circle" />
                  <Line type="monotone" dataKey="revenue" name="Revenue (₹)" stroke="#2563eb" strokeWidth={2.6} dot={false} activeDot={{ r: 5 }} />
                  <Line type="monotone" dataKey="expenses" name="Expenses (₹)" stroke="#e11d48" strokeWidth={2.4} dot={false} activeDot={{ r: 5 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="empty-state">Upload dated revenue/expense rows to view this chart.</div>
          )}
        </article>

        {/* 2. Profit Margin Analysis — Percentage Trend Line Chart */}
        <article className="card bi-card">
          <div className="card-header">
            <div>
              <h3 className="card-title">2. Profit Margin Analysis</h3>
              <p className="card-subtitle">
                Net margin trend (%) · Avg: <strong>{avgMargin}%</strong>
              </p>
            </div>
            <ChartExportBtn
              onClick={() => exportRowsToCsv(`${safePrefix}_margin.csv`, marginSeries)}
              disabled={marginSeries.length === 0}
            />
          </div>
          {marginSeries.length > 0 ? (
            <div className="chart-box">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={marginSeries} margin={{ top: 8, right: 16, left: 0, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="4 4" stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="shortDate" tick={{ fill: '#64748b', fontSize: 11.5 }} axisLine={{ stroke: '#e2e8f0' }} tickLine={false} />
                  <YAxis tickFormatter={(v) => `${v}%`} tick={{ fill: '#64748b', fontSize: 11.5 }} axisLine={false} tickLine={false} width={48} />
                  <Tooltip content={<PercentTooltip />} />
                  <Legend wrapperStyle={{ fontSize: 12 }} iconType="circle" />
                  <ReferenceLine y={0} stroke="#dc2626" strokeDasharray="4 4" label={{ value: '0% Breakeven', fill: '#dc2626', fontSize: 10.5, position: 'insideTopRight' }} />
                  <ReferenceLine y={avgMargin} stroke="#64748b" strokeDasharray="3 3" />
                  <Line type="monotone" dataKey="marginPct" name="Profit Margin (%)" stroke="#059669" strokeWidth={2.6} dot={{ r: 2.5 }} activeDot={{ r: 5 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="empty-state">Requires both revenue and expenses to compute margin %.</div>
          )}
        </article>

        {/* 3. Anomaly Detection — Time-Series Chart with Clickable Anomaly Points */}
        <article className="card bi-card">
          <div className="card-header">
            <div>
              <h3 className="card-title">3. Anomaly Detection</h3>
              <p className="card-subtitle">
                {anomalyPointsCount} flagged date(s) ·{' '}
                <span style={{ color: '#dc2626', fontWeight: 600 }}>Click red dots</span> to drill down
              </p>
            </div>
            <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
              <div className="pill-group" role="group" aria-label="Anomaly series">
                <button
                  type="button"
                  className={`pill-btn ${anomalyMetric === 'revenue' ? 'active' : ''}`}
                  onClick={() => setAnomalyMetric('revenue')}
                >
                  Revenue
                </button>
                <button
                  type="button"
                  className={`pill-btn ${anomalyMetric === 'expenses' ? 'active' : ''}`}
                  onClick={() => setAnomalyMetric('expenses')}
                >
                  Expenses
                </button>
              </div>
              <ChartExportBtn
                onClick={() =>
                  exportRowsToCsv(
                    `${safePrefix}_anomalies.csv`,
                    filteredTimeline.filter((p) => p.isAnomaly)
                  )
                }
                disabled={anomalyPointsCount === 0}
              />
            </div>
          </div>

          {filteredTimeline.length > 0 ? (
            <>
              <div className="chart-box">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={filteredTimeline} margin={{ top: 12, right: 16, left: 0, bottom: 4 }}>
                    <CartesianGrid strokeDasharray="4 4" stroke="#e2e8f0" vertical={false} />
                    <XAxis dataKey="shortDate" tick={{ fill: '#64748b', fontSize: 11.5 }} axisLine={{ stroke: '#e2e8f0' }} tickLine={false} />
                    <YAxis tickFormatter={formatShortINR} tick={{ fill: '#64748b', fontSize: 11.5 }} axisLine={false} tickLine={false} width={58} />
                    <Tooltip content={<CurrencyTooltip />} />
                    <Legend wrapperStyle={{ fontSize: 12 }} />
                    <Line
                      type="monotone"
                      dataKey={anomalyMetric}
                      name={anomalyMetric === 'revenue' ? 'Revenue (₹)' : 'Expenses (₹)'}
                      stroke={anomalyMetric === 'revenue' ? '#2563eb' : '#e11d48'}
                      strokeWidth={2.4}
                      dot={(props) => (
                        <ClickableAnomalyDot
                          key={`dot-${props.index}`}
                          cx={props.cx}
                          cy={props.cy}
                          payload={props.payload}
                          selectedDate={selectedAnomaly?.date}
                          onSelectAnomaly={setSelectedAnomaly}
                        />
                      )}
                      activeDot={{ r: 5 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              {/* Drill-Down Inspector for Selected Anomaly */}
              {selectedAnomaly ? (
                <div className="drilldown-box">
                  <div className="drilldown-header">
                    <span className="drilldown-title">
                      <AlertTriangle size={14} color="#dc2626" />
                      Anomaly Drill-Down: {selectedAnomaly.date}
                    </span>
                    <button
                      type="button"
                      className="search-clear-btn"
                      style={{ position: 'static' }}
                      onClick={() => setSelectedAnomaly(null)}
                      aria-label="Close anomaly details"
                    >
                      <X size={14} />
                    </button>
                  </div>
                  <div className="drilldown-metrics">
                    {selectedAnomaly.revenue != null && (
                      <span>Revenue: <strong>{formatINR(selectedAnomaly.revenue)}</strong></span>
                    )}
                    {selectedAnomaly.expenses != null && (
                      <span>Expenses: <strong>{formatINR(selectedAnomaly.expenses)}</strong></span>
                    )}
                    {selectedAnomaly.marginPct != null && (
                      <span>Margin: <strong>{selectedAnomaly.marginPct}%</strong></span>
                    )}
                  </div>
                  {(selectedAnomaly.anomalyDetails || []).map((det, idx) => (
                    <div key={idx} className="drilldown-detail-row">
                      Flagged on <strong>{det.metric}</strong> ({det.direction}) · Value:{' '}
                      <strong>{formatINR(det.value)}</strong> vs avg{' '}
                      <strong>{formatINR(det.baseline_mean)}</strong> · Score:{' '}
                      <strong>{det.z_score}</strong> ({det.method})
                    </div>
                  ))}
                </div>
              ) : (
                <div className="bi-hint-row">
                  <MousePointerClick size={13} />
                  <span>Click any highlighted red anomaly marker above to inspect root metrics.</span>
                </div>
              )}
            </>
          ) : (
            <div className="empty-state">No timeline points available for anomaly detection.</div>
          )}
        </article>

        {/* 4. Product Performance — Revenue vs Profit Bar Chart */}
        <article className="card bi-card">
          <div className="card-header">
            <div>
              <h3 className="card-title">4. Product Performance</h3>
              <p className="card-subtitle">
                {productView === 'rev_profit'
                  ? 'Revenue vs Net Profit per product (₹)'
                  : 'Previous vs Current period revenue (₹)'}
              </p>
            </div>
            <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
              <div className="pill-group" role="group" aria-label="Product chart view">
                <button
                  type="button"
                  className={`pill-btn ${productView === 'rev_profit' ? 'active' : ''}`}
                  onClick={() => setProductView('rev_profit')}
                >
                  Rev vs Profit
                </button>
                <button
                  type="button"
                  className={`pill-btn ${productView === 'period' ? 'active' : ''}`}
                  onClick={() => setProductView('period')}
                >
                  Period Comp
                </button>
              </div>
              <ChartExportBtn
                onClick={() =>
                  exportRowsToCsv(
                    `${safePrefix}_products.csv`,
                    productView === 'rev_profit' ? productRevProfit : productComparison
                  )
                }
                disabled={productRevProfit.length === 0 && productComparison.length === 0}
              />
            </div>
          </div>

          {(productView === 'rev_profit' ? productRevProfit : productComparison).length > 0 ? (
            <div className="chart-box">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={productView === 'rev_profit' ? productRevProfit : productComparison}
                  margin={{ top: 8, right: 12, left: 0, bottom: 24 }}
                >
                  <CartesianGrid strokeDasharray="4 4" stroke="#e2e8f0" vertical={false} />
                  <XAxis
                    dataKey="product"
                    tick={{ fill: '#64748b', fontSize: 11 }}
                    axisLine={{ stroke: '#e2e8f0' }}
                    tickLine={false}
                    interval={0}
                    angle={-16}
                    textAnchor="end"
                    height={50}
                  />
                  <YAxis tickFormatter={formatShortINR} tick={{ fill: '#64748b', fontSize: 11.5 }} axisLine={false} tickLine={false} width={58} />
                  <Tooltip content={<CurrencyTooltip />} cursor={{ fill: '#f1f5f9' }} />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  {productView === 'rev_profit' ? (
                    <>
                      <Bar dataKey="revenue" name="Revenue (₹)" fill="#2563eb" radius={[6, 6, 0, 0]} />
                      <Bar dataKey="profit" name="Net Profit (₹)" fill="#059669" radius={[6, 6, 0, 0]} />
                    </>
                  ) : (
                    <>
                      <Bar dataKey="previous" name="Previous Period (₹)" fill="#94a3b8" radius={[6, 6, 0, 0]} />
                      <Bar dataKey="current" name="Current Period (₹)" fill="#0ea5e9" radius={[6, 6, 0, 0]} />
                    </>
                  )}
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="empty-state">Include a &apos;product&apos; column in your CSV to compare SKUs.</div>
          )}
        </article>

        {/* 5. Expense Breakdown — Donut Chart */}
        <article className="card bi-card">
          <div className="card-header">
            <div>
              <h3 className="card-title">5. Expense Breakdown</h3>
              <p className="card-subtitle">
                Total: <strong>{formatINR(totalExpenses)}</strong> · {charts?.expense_breakdown_note}
              </p>
            </div>
            <ChartExportBtn
              onClick={() => exportRowsToCsv(`${safePrefix}_expenses.csv`, expenseBreakdown)}
              disabled={expenseBreakdown.length === 0}
            />
          </div>

          {expenseBreakdown.length > 0 ? (
            <div className="chart-box">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={expenseBreakdown}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={64}
                    outerRadius={96}
                    paddingAngle={3}
                  >
                    {expenseBreakdown.map((entry, idx) => (
                      <Cell key={entry.name} fill={DONUT_COLORS[idx % DONUT_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip content={<DonutTooltip />} />
                  <Legend wrapperStyle={{ fontSize: 12 }} iconType="circle" />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="empty-state">{charts?.expense_breakdown_note || 'No expense categories found.'}</div>
          )}
        </article>

        {/* 6. Inventory Risk Matrix — Stock vs Demand Scatter Plot */}
        <article className="card bi-card">
          <div className="card-header">
            <div>
              <h3 className="card-title">6. Inventory Risk Matrix</h3>
              <p className="card-subtitle">
                Stock (units) vs Avg Daily Demand (units/day) · Click dots for SKU details
              </p>
            </div>
            <ChartExportBtn
              onClick={() => exportRowsToCsv(`${safePrefix}_inventory_matrix.csv`, inventoryMatrix)}
              disabled={inventoryMatrix.length === 0}
            />
          </div>

          {inventoryMatrix.length > 0 ? (
            <>
              <div className="chart-box">
                <ResponsiveContainer width="100%" height="100%">
                  <ScatterChart margin={{ top: 12, right: 18, left: 0, bottom: 16 }}>
                    <CartesianGrid strokeDasharray="4 4" stroke="#e2e8f0" />
                    <XAxis
                      type="number"
                      dataKey="dailyDemand"
                      name="Avg Daily Demand"
                      unit="/d"
                      tick={{ fill: '#64748b', fontSize: 11.5 }}
                      label={{ value: 'Avg Daily Demand (units/day)', position: 'insideBottom', offset: -10, fontSize: 11, fill: '#64748b' }}
                    />
                    <YAxis
                      type="number"
                      dataKey="stock"
                      name="Current Stock"
                      tick={{ fill: '#64748b', fontSize: 11.5 }}
                      width={52}
                      label={{ value: 'Stock', angle: -90, position: 'insideLeft', fontSize: 11, fill: '#64748b' }}
                    />
                    <ZAxis type="number" dataKey="reorderLevel" range={[90, 320]} />
                    <Tooltip content={<InventoryTooltip />} cursor={{ strokeDasharray: '3 3' }} />
                    <Scatter
                      name="SKUs"
                      data={inventoryMatrix}
                      onClick={(node) => setSelectedSku(node?.payload || null)}
                      style={{ cursor: 'pointer' }}
                    >
                      {inventoryMatrix.map((entry) => (
                        <Cell
                          key={entry.product}
                          fill={RISK_COLORS[entry.riskStatus] || '#64748b'}
                        />
                      ))}
                    </Scatter>
                  </ScatterChart>
                </ResponsiveContainer>
              </div>

              <div className="bi-legend-inline">
                {Object.entries(RISK_COLORS).map(([status, color]) => (
                  <span key={status} className="bi-legend-chip">
                    <span className="tooltip-dot" style={{ backgroundColor: color }} />
                    {status.charAt(0).toUpperCase() + status.slice(1)}
                  </span>
                ))}
              </div>

              {selectedSku && (
                <div className="drilldown-box" style={{ marginTop: 10 }}>
                  <div className="drilldown-header">
                    <span className="drilldown-title">
                      <Boxes size={14} color={RISK_COLORS[selectedSku.riskStatus]} />
                      SKU Drill-Down: {selectedSku.product}
                    </span>
                    <button
                      type="button"
                      className="search-clear-btn"
                      style={{ position: 'static' }}
                      onClick={() => setSelectedSku(null)}
                    >
                      <X size={14} />
                    </button>
                  </div>
                  <div className="drilldown-metrics">
                    <span>Stock: <strong>{selectedSku.stock}</strong></span>
                    <span>Demand: <strong>{selectedSku.dailyDemand}/day</strong></span>
                    {selectedSku.reorderLevel != null && (
                      <span>Reorder: <strong>{selectedSku.reorderLevel}</strong></span>
                    )}
                    {selectedSku.daysCover != null && (
                      <span>Cover: <strong>{selectedSku.daysCover} days</strong></span>
                    )}
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="empty-state">{charts?.inventory_matrix_note || 'No stock data available.'}</div>
          )}
        </article>

        {/* 7. Customer Segmentation — RFM Scatter Plot */}
        <article className="card bi-card">
          <div className="card-header">
            <div>
              <h3 className="card-title">7. Customer Segmentation (RFM)</h3>
              <p className="card-subtitle">
                Recency (days) vs Monetary (₹), bubble size = Frequency (orders)
              </p>
            </div>
            <ChartExportBtn
              onClick={() => exportRowsToCsv(`${safePrefix}_customer_rfm.csv`, customerRfm)}
              disabled={customerRfm.length === 0}
            />
          </div>

          {customerRfm.length > 0 ? (
            <>
              <div className="chart-box">
                <ResponsiveContainer width="100%" height="100%">
                  <ScatterChart margin={{ top: 12, right: 18, left: 0, bottom: 16 }}>
                    <CartesianGrid strokeDasharray="4 4" stroke="#e2e8f0" />
                    <XAxis
                      type="number"
                      dataKey="recency"
                      name="Recency"
                      unit="d"
                      tick={{ fill: '#64748b', fontSize: 11.5 }}
                      label={{ value: 'Recency (days since last order)', position: 'insideBottom', offset: -10, fontSize: 11, fill: '#64748b' }}
                    />
                    <YAxis
                      type="number"
                      dataKey="monetary"
                      name="Monetary"
                      tickFormatter={formatShortINR}
                      tick={{ fill: '#64748b', fontSize: 11.5 }}
                      width={58}
                    />
                    <ZAxis type="number" dataKey="frequency" range={[70, 340]} name="Frequency" />
                    <Tooltip content={<RfmTooltip />} cursor={{ strokeDasharray: '3 3' }} />
                    <Scatter
                      name="Customers"
                      data={customerRfm}
                      onClick={(node) => setSelectedCustomer(node?.payload || null)}
                      style={{ cursor: 'pointer' }}
                    >
                      {customerRfm.map((entry) => (
                        <Cell
                          key={entry.customer}
                          fill={RFM_COLORS[entry.segment] || '#2563eb'}
                        />
                      ))}
                    </Scatter>
                  </ScatterChart>
                </ResponsiveContainer>
              </div>

              <div className="bi-legend-inline">
                {Object.entries(RFM_COLORS).map(([seg, color]) => (
                  <span key={seg} className="bi-legend-chip">
                    <span className="tooltip-dot" style={{ backgroundColor: color }} />
                    {seg}
                  </span>
                ))}
              </div>

              {selectedCustomer && (
                <div className="drilldown-box" style={{ marginTop: 10 }}>
                  <div className="drilldown-header">
                    <span className="drilldown-title">
                      <Users size={14} color={RFM_COLORS[selectedCustomer.segment]} />
                      {selectedCustomer.customer} ({selectedCustomer.segment})
                    </span>
                    <button
                      type="button"
                      className="search-clear-btn"
                      style={{ position: 'static' }}
                      onClick={() => setSelectedCustomer(null)}
                    >
                      <X size={14} />
                    </button>
                  </div>
                  <div className="drilldown-metrics">
                    <span>Recency: <strong>{selectedCustomer.recency} days</strong></span>
                    <span>Orders: <strong>{selectedCustomer.frequency}</strong></span>
                    <span>Total Spend: <strong>{formatINR(selectedCustomer.monetary)}</strong></span>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="empty-state">{charts?.customer_rfm_note || 'No customer data available.'}</div>
          )}
        </article>

        {/* 8. Actual vs Predicted Sales — Forecast Area Chart with Confidence Interval */}
        <article className="card bi-card">
          <div className="card-header">
            <div>
              <h3 className="card-title">8. Actual vs Predicted Sales</h3>
              <p className="card-subtitle">
                Revenue forecast (₹) with confidence band where available
              </p>
            </div>
            <ChartExportBtn
              onClick={() => exportRowsToCsv(`${safePrefix}_forecast.csv`, forecastData)}
              disabled={forecastData.length === 0}
            />
          </div>

          {forecastData.length > 0 ? (
            <>
              <div className="chart-box">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={forecastData} margin={{ top: 10, right: 16, left: 0, bottom: 4 }}>
                    <CartesianGrid strokeDasharray="4 4" stroke="#e2e8f0" vertical={false} />
                    <XAxis dataKey="shortDate" tick={{ fill: '#64748b', fontSize: 11.5 }} axisLine={{ stroke: '#e2e8f0' }} tickLine={false} />
                    <YAxis tickFormatter={formatShortINR} tick={{ fill: '#64748b', fontSize: 11.5 }} axisLine={false} tickLine={false} width={58} />
                    <Tooltip content={<CurrencyTooltip />} />
                    <Legend wrapperStyle={{ fontSize: 12 }} />
                    <Area
                      type="monotone"
                      dataKey="ciBand"
                      name="Confidence Band (90%)"
                      stroke="none"
                      fill="#93c5fd"
                      fillOpacity={0.32}
                    />
                    <Line
                      type="monotone"
                      dataKey="actual"
                      name="Actual Sales (₹)"
                      stroke="#1d4ed8"
                      strokeWidth={2.6}
                      dot={{ r: 2.5 }}
                      connectNulls={false}
                    />
                    <Line
                      type="monotone"
                      dataKey="predicted"
                      name="Baseline Prediction (₹)"
                      stroke="#0ea5e9"
                      strokeWidth={2.4}
                      strokeDasharray="6 4"
                      dot={false}
                    />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
              <div className="bi-hint-row">
                <Info size={13} />
                <span>{charts?.forecast_note}</span>
              </div>
            </>
          ) : (
            <div className="empty-state">{charts?.forecast_note || 'Insufficient data for baseline forecast.'}</div>
          )}
        </article>
      </div>
    </section>
  );
}
