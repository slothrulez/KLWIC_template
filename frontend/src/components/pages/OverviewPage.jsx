import { IndianRupee, Wallet, TrendingUp, ShoppingBag, Info } from 'lucide-react';
import KpiCard from '../KpiCard';
import RevenueSalesChart from '../RevenueSalesChart';
import ProductBarChart from '../ProductBarChart';
import InventoryAlerts from '../InventoryAlerts';
import RecentTransactions from '../RecentTransactions';
import AiInsightCard from '../AiInsightCard';
import { formatINR } from '../../data/demoData';

export default function OverviewPage({ data, category, searchQuery, onNavigate }) {
  return (
    <>
      {/* Explicit Demo Data Banner */}
      <div className="demo-banner">
        <div className="demo-banner-left">
          <Info size={16} />
          <span>
            Showing <strong>DEMO DATA</strong> for <strong>{data.storeName}</strong> — these
            figures are fictional samples, not real business data.
          </span>
        </div>
        <span className="demo-banner-meta">
          {data.location} · {data.period}
        </span>
      </div>

      {/* 4 KPI Cards */}
      <div className="kpi-grid">
        <KpiCard
          label="Total Revenue"
          value={formatINR(data.kpis.revenue.value)}
          delta={data.kpis.revenue.delta}
          trend={data.kpis.revenue.trend}
          note={data.kpis.revenue.note}
          icon={IndianRupee}
          tone="blue"
        />
        <KpiCard
          label="Total Expenses"
          value={formatINR(data.kpis.expenses.value)}
          delta={data.kpis.expenses.delta}
          trend={data.kpis.expenses.trend}
          note={data.kpis.expenses.note}
          icon={Wallet}
          tone="rose"
        />
        <KpiCard
          label="Net Profit"
          value={formatINR(data.kpis.netProfit.value)}
          delta={data.kpis.netProfit.delta}
          trend={data.kpis.netProfit.trend}
          note={data.kpis.netProfit.note}
          icon={TrendingUp}
          tone="emerald"
        />
        <KpiCard
          label="Total Orders"
          value={data.kpis.orders.value.toLocaleString('en-IN')}
          delta={data.kpis.orders.delta}
          trend={data.kpis.orders.trend}
          note={data.kpis.orders.note}
          icon={ShoppingBag}
          tone="indigo"
        />
      </div>

      {/* Main Charts Row */}
      <div className="charts-grid">
        <RevenueSalesChart data={data.monthlyTrend} category={category} />
        <ProductBarChart data={data.productPerformance} category={category} />
      </div>

      {/* Bottom Row: Transactions + Right Stack (AI Insight + Inventory Alerts) */}
      <div className="overview-bottom-grid">
        <RecentTransactions
          transactions={data.transactions}
          searchQuery={searchQuery}
        />

        <div className="overview-side-stack">
          <AiInsightCard
            insight={data.aiInsight}
            category={category}
            onOpenAdvisor={() => onNavigate('advisor')}
          />
          <InventoryAlerts
            items={data.inventoryAlerts}
            onViewAll={() => onNavigate('inventory')}
          />
        </div>
      </div>
    </>
  );
}

